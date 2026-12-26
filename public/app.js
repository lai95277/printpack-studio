import { RATIO_SPECS, computeTargetDimensions, renderRatioJpeg } from './engine/dpi-writer.js';
import { buildZipBlob } from './engine/zip-builder.js';
import { buildBuyerPrintGuidePdf } from './engine/pdf-guide.js';
import { buildGalleryMockups } from './engine/mockup-studio.js';

const STORAGE_LICENSE = 'printpack_pro_license_v1';
const STORAGE_THEME = 'printpack_theme_v1';

const state = {
  tier: 'free',
  licenseKey: '',
  checkoutUrl: '',
  theme: localStorage.getItem(STORAGE_THEME) || 'light',
  page: 'studio',
  files: [], // { id, name, img, objectUrl, width, height, isLandscape }
  activeIdx: 0,
  previewRatio: '2:3',
  cropMode: 'cover',
  roomFrame: false,
  highPosterMode: true,
  cap20Mb: true,
  includePdf: false,
  includeMockups: false,
  unit: 'in',
  isExporting: false
};

const $ = (id) => document.getElementById(id);

function showToast(msg, duration = 2600) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(window._ppToast);
  window._ppToast = setTimeout(() => el.classList.add('hidden'), duration);
}

function sanitizeSlug(str) {
  return String(str || '')
    .trim()
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'Artwork';
}

function formatBytes(bytes) {
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

async function initConfigAndLicense() {
  try {
    const res = await fetch('/api/config?t=' + Date.now());
    if (res.ok) {
      const cfg = await res.json();
      if (cfg.checkoutUrl) state.checkoutUrl = cfg.checkoutUrl;
    }
  } catch {
    // Running as pure static preview without Worker API
  }

  const savedKey = localStorage.getItem(STORAGE_LICENSE);
  if (savedKey) {
    state.licenseKey = savedKey;
    state.tier = 'pro';
    state.includePdf = true;
    state.includeMockups = true;
  }
}

function loadImageFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
        name: file.name,
        img,
        objectUrl,
        width: img.naturalWidth,
        height: img.naturalHeight,
        isLandscape: img.naturalWidth > img.naturalHeight
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Unable to read ${file.name}`));
    };
    img.src = objectUrl;
  });
}

async function handleFiles(fileList) {
  const valid = Array.from(fileList || []).filter((f) =>
    /^image\/(jpeg|png|webp)$/i.test(f.type) || /\.(jpe?g|png|webp)$/i.test(f.name)
  );
  if (!valid.length) {
    showToast('Please select JPG, PNG, or WebP artwork files.');
    return;
  }

  const toLoad = state.tier === 'pro' ? valid : valid.slice(0, 1);
  if (state.tier !== 'pro' && valid.length > 1) {
    showToast('Loaded 1st file. Batch queue unlocks with Pro ($19 once).');
  }

  for (const f of toLoad) {
    try {
      const loaded = await loadImageFile(f);
      if (state.tier !== 'pro') {
        state.files.forEach((old) => URL.revokeObjectURL(old.objectUrl));
        state.files = [loaded];
        state.activeIdx = 0;
      } else {
        state.files.push(loaded);
        state.activeIdx = state.files.length - 1;
      }
    } catch (err) {
      showToast(err.message);
    }
  }
  syncUI();
}

function drawPreview() {
  const active = state.files[state.activeIdx];
  if (!active) return;

  const spec = RATIO_SPECS.find((r) => r.id === state.previewRatio) || RATIO_SPECS[0];
  const target = computeTargetDimensions(spec, active.isLandscape, state.highPosterMode);

  const canvas = $('preview-canvas');
  const ctx = canvas.getContext('2d');
  const maxDim = 340;
  const aspect = target.width / target.height;
  let cw, ch;
  if (aspect >= 1) {
    cw = maxDim;
    ch = Math.round(maxDim / aspect);
  } else {
    ch = maxDim;
    cw = Math.round(maxDim * aspect);
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(cw * dpr);
  canvas.height = Math.round(ch * dpr);
  canvas.style.width = cw + 'px';
  canvas.style.height = ch + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, cw, ch);

  const srcRatio = active.width / active.height;
  if (state.cropMode === 'contain') {
    let dw = cw, dh = ch;
    if (srcRatio > aspect) dh = cw / srcRatio;
    else dw = ch * srcRatio;
    ctx.drawImage(active.img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
  } else {
    let sx = 0, sy = 0, sw = active.width, sh = active.height;
    if (srcRatio > aspect) {
      sw = active.height * aspect;
      sx = (active.width - sw) / 2;
    } else {
      sh = active.width / aspect;
      sy = (active.height - sh) / 2;
    }
    ctx.drawImage(active.img, sx, sy, sw, sh, 0, 0, cw, ch);
  }

  $('active-filename').textContent = active.name;
  $('crop-px').textContent = `${target.width} × ${target.height} px`;
  $('crop-in').textContent = `${target.wIn} × ${target.hIn} in @ 300 DPI`;
  $('source-dim').textContent = `Source ${active.width}×${active.height}`;

  const scaleRatio = Math.max(target.width / active.width, target.height / active.height);
  const pill = $('dpi-status-pill');
  if (scaleRatio <= 1.25) {
    pill.textContent = '300 DPI Crisp';
    pill.className = 'pill pill-success tabular';
  } else if (scaleRatio <= 2.2) {
    pill.textContent = '300 DPI Resampled';
    pill.className = 'pill pill-warning tabular';
  } else {
    pill.textContent = 'Low-Res Source';
    pill.className = 'pill pill-error tabular';
  }
}

function renderQueue() {
  const wrap = $('queue-thumbs');
  wrap.innerHTML = '';
  state.files.forEach((item, idx) => {
    const btn = document.createElement('div');
    btn.className = 'thumb-item' + (idx === state.activeIdx ? ' active' : '');
    btn.innerHTML = `
      <img class="thumb-img" src="${item.objectUrl}" alt="" />
      <span>${item.name.length > 18 ? item.name.slice(0, 15) + '…' : item.name}</span>
      <button class="thumb-remove" type="button" aria-label="Remove file">×</button>
    `;
    btn.addEventListener('click', (e) => {
      if (e.target.classList.contains('thumb-remove')) {
        URL.revokeObjectURL(item.objectUrl);
        state.files.splice(idx, 1);
        state.activeIdx = Math.max(0, Math.min(state.activeIdx, state.files.length - 1));
        syncUI();
        return;
      }
      state.activeIdx = idx;
      syncUI();
    });
    wrap.appendChild(btn);
  });
  $('queue-count').textContent = `${state.files.length} ${state.files.length === 1 ? 'file' : 'files'}`;
}

function renderSizeTable() {
  const tbody = $('size-table-body');
  tbody.innerHTML = RATIO_SPECS.map((r) => {
    const wIn = r.masterIn[0];
    const hIn = r.masterIn[1];
    const master = state.unit === 'in'
      ? `${wIn} × ${hIn} in`
      : `${(wIn * 2.54).toFixed(1)} × ${(hIn * 2.54).toFixed(1)} cm`;
    const sizes = state.unit === 'in' ? r.sizesIn : r.sizesCm;
    const px = `${Math.round(wIn * 300)} × ${Math.round(hIn * 300)}`;
    return `
      <tr>
        <td style="font-weight:600;">${r.label}</td>
        <td>${master}</td>
        <td style="color:var(--text-muted);">${sizes}</td>
        <td>${px} px</td>
      </tr>
    `;
  }).join('');
}

function getSelectedSpecs() {
  const checkedKeys = new Set(
    Array.from(document.querySelectorAll('.ratio-check:checked')).map((el) => el.dataset.key)
  );
  return RATIO_SPECS.filter((r) => checkedKeys.has(r.id) && (state.tier === 'pro' || r.free));
}

function updateExportButtons() {
  const selected = getSelectedSpecs();
  $('selected-count').textContent = `${selected.length} / 5 Ratios`;
  const countTxt = state.files.length > 1 ? ` (${state.files.length} Files)` : '';
  const label = state.tier === 'pro'
    ? `Export Etsy Pack · ${selected.length} Ratios${countTxt}`
    : `Export ${selected.length} Free Ratios (ZIP)`;
  $('desktop-export-btn').textContent = label;
  $('mobile-export-btn').textContent = label;
  $('desktop-export-btn').disabled = selected.length === 0 || state.isExporting;
  $('mobile-export-btn').disabled = selected.length === 0 || state.isExporting;
}

function syncUI() {
  document.documentElement.setAttribute('data-theme', state.theme);
  localStorage.setItem(STORAGE_THEME, state.theme);

  ['studio', 'sizes', 'pricing'].forEach((p) => {
    $('page-' + p).classList.toggle('hidden', state.page !== p);
  });
  document.querySelectorAll('[data-page]').forEach((b) => {
    b.classList.toggle('active', b.dataset.page === state.page);
  });

  const hasFiles = state.files.length > 0;
  $('state-empty').classList.toggle('hidden', hasFiles || state.isExporting);
  $('state-loading').classList.toggle('hidden', !state.isExporting);
  $('state-normal').classList.toggle('hidden', !hasFiles || state.isExporting);

  const mobileCta = $('mobile-sticky-cta');
  mobileCta.classList.toggle('hidden', !(state.page === 'studio' && hasFiles && !state.isExporting));

  const isPro = state.tier === 'pro';
  const hBtn = $('header-tier-btn');
  hBtn.textContent = isPro ? 'Pro Active' : 'Unlock Pro · $19';
  hBtn.className = isPro ? 'btn btn-outline' : 'btn btn-warm';
  const mProLabel = document.querySelector('.m-nav-btn[data-page="pricing"] span');
  if (mProLabel) mProLabel.textContent = isPro ? 'Pro Active' : 'Pro $19';

  $('desktop-upgrade-btn').classList.toggle('hidden', isPro);
  document.querySelectorAll('.tier-lock-tag').forEach((el) => el.classList.toggle('hidden', isPro));
  document.querySelectorAll('[data-pro-row="true"]').forEach((row) => row.classList.toggle('locked', !isPro));
  document.querySelectorAll('.pro-badge-cell').forEach((b) => {
    b.textContent = isPro ? 'Included' : 'Pro';
    b.className = isPro ? 'pill pill-success pro-badge-cell' : 'pill pill-warm pro-badge-cell';
  });
  document.querySelectorAll('.pro-input').forEach((inp) => {
    const wasDisabled = inp.disabled;
    inp.disabled = !isPro;
    if (isPro && wasDisabled) inp.checked = true;
    if (!isPro) inp.checked = false;
  });

  document.querySelector('[data-switch="cap20"]').setAttribute('aria-checked', String(state.cap20Mb));
  document.querySelector('[data-switch="pdf"]').setAttribute('aria-checked', String(isPro && state.includePdf));
  document.querySelector('[data-switch="mockups"]').setAttribute('aria-checked', String(isPro && state.includeMockups));

  if (hasFiles) {
    renderQueue();
    drawPreview();
  }
  updateExportButtons();
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function runExportPack() {
  const selectedSpecs = getSelectedSpecs();
  if (!state.files.length || !selectedSpecs.length || state.isExporting) return;

  state.isExporting = true;
  syncUI();

  const shopPrefix = sanitizeSlug($('shop-prefix').value);
  const hasPrefix = $('shop-prefix').value.trim().length > 0;
  const totalSteps =
    state.files.length *
    (selectedSpecs.length + (state.tier === 'pro' && state.includePdf ? 1 : 0) + (state.tier === 'pro' && state.includeMockups ? 1 : 0));
  let doneSteps = 0;

  const setProgress = (title, detail) => {
    const pct = Math.min(99, Math.round((doneSteps / Math.max(1, totalSteps)) * 100));
    $('progress-title').textContent = title;
    $('progress-detail').textContent = detail;
    $('progress-fill').style.width = pct + '%';
  };

  try {
    const entries = [];
    // Keep total ZIP safely under 19.3 MB per artwork when 20 MB Etsy cap is ON
    const perArtworkBudget = state.cap20Mb ? 18.8 * 1024 * 1024 : 80 * 1024 * 1024;
    const perRatioBudget = Math.floor(perArtworkBudget / Math.max(1, selectedSpecs.length));

    for (const fileItem of state.files) {
      const baseSlug = sanitizeSlug(fileItem.name);
      const folder = state.files.length > 1 ? `${baseSlug}/` : '';

      for (const spec of selectedSpecs) {
        setProgress(`Packaging ${fileItem.name}`, `Rendering ${spec.label} at 300 DPI…`);
        await new Promise((r) => setTimeout(r, 16));

        const rendered = await renderRatioJpeg(fileItem.img, spec, {
          isLandscape: fileItem.isLandscape,
          highPosterMode: state.highPosterMode,
          maxBytes: perRatioBudget,
          cropMode: state.cropMode
        });

        const prefixPart = hasPrefix ? `${shopPrefix}_` : '';
        const outName = `${folder}${prefixPart}${baseSlug}_${spec.fileSlug}_300DPI.jpg`;
        entries.push({ name: outName, data: rendered.bytes });
        doneSteps++;
        setProgress(`Packaging ${fileItem.name}`, `${spec.label} ready (${formatBytes(rendered.sizeBytes)})`);
      }

      if (state.tier === 'pro' && state.includePdf) {
        setProgress(`Packaging ${fileItem.name}`, 'Generating Buyer Print Guide PDF…');
        const pdfBytes = buildBuyerPrintGuidePdf({
          shopName: $('shop-prefix').value.trim() || 'Digital Art Studio',
          artworkTitle: fileItem.name,
          includedRatios: selectedSpecs
        });
        entries.push({ name: `${folder}How-to-Print-Guide.pdf`, data: pdfBytes });
        doneSteps++;
      }

      if (state.tier === 'pro' && state.includeMockups) {
        setProgress(`Packaging ${fileItem.name}`, 'Rendering 3× Framed Gallery Previews…');
        await new Promise((r) => setTimeout(r, 16));
        const mockups = await buildGalleryMockups(fileItem.img, {
          shopName: $('shop-prefix').value.trim(),
          includedRatios: selectedSpecs
        });
        mockups.forEach((m) => entries.push({ name: `${folder}${m.name}`, data: m.data }));
        doneSteps++;
      }
    }

    $('progress-fill').style.width = '100%';
    $('progress-detail').textContent = 'Assembling ZIP archive…';
    const zipBlob = buildZipBlob(entries);
    const zipName =
      (hasPrefix ? `${shopPrefix}_` : '') +
      (state.files.length === 1 ? sanitizeSlug(state.files[0].name) : `Etsy_Batch_${state.files.length}_Prints`) +
      '_PrintPack_300DPI.zip';

    triggerDownload(zipBlob, zipName);
    showToast(`Downloaded ${zipName} (${formatBytes(zipBlob.size)})`, 3400);
  } catch (err) {
    showToast('Export error: ' + err.message, 4000);
  } finally {
    state.isExporting = false;
    syncUI();
  }
}

function openModal() {
  $('license-msg').classList.add('hidden');
  $('license-modal').classList.remove('hidden');
}
function closeModal() {
  $('license-modal').classList.add('hidden');
}

async function verifyLicenseKey(key) {
  const cleanKey = key.trim().toUpperCase();
  const msgEl = $('license-msg');
  msgEl.classList.remove('hidden');
  msgEl.style.color = 'var(--text-muted)';
  msgEl.textContent = 'Verifying license key…';

  try {
    const res = await fetch('/api/license/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: cleanKey })
    });
    const data = await res.json();
    if (res.ok && data.valid) {
      localStorage.setItem(STORAGE_LICENSE, cleanKey);
      state.licenseKey = cleanKey;
      state.tier = 'pro';
      state.includePdf = true;
      state.includeMockups = true;
      closeModal();
      syncUI();
      showToast('Pro Lifetime activated on this browser.');
      return;
    }
    msgEl.style.color = 'var(--error)';
    msgEl.textContent = data.error || 'Invalid or inactive license key.';
  } catch {
    msgEl.style.color = 'var(--error)';
    msgEl.textContent = 'Unable to reach license server. Check your connection and retry.';
  }
}

function bindEvents() {
  // Upload & Drag/Drop
  const dropzone = $('state-empty');
  const fileInput = $('file-input');

  $('empty-upload-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.click();
  });
  dropzone.addEventListener('click', () => fileInput.click());
  dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') fileInput.click();
  });
  $('add-more-btn').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => {
    handleFiles(e.target.files);
    fileInput.value = '';
  });

  ['dragenter', 'dragover'].forEach((evt) => {
    document.addEventListener(evt, (e) => {
      e.preventDefault();
      dropzone.classList.add('drag-over');
    });
  });
  ['dragleave', 'drop'].forEach((evt) => {
    document.addEventListener(evt, (e) => {
      e.preventDefault();
      dropzone.classList.remove('drag-over');
    });
  });
  document.addEventListener('drop', (e) => {
    if (e.dataTransfer?.files?.length) {
      state.page = 'studio';
      handleFiles(e.dataTransfer.files);
    }
  });

  // Navigation & Theme
  document.querySelectorAll('[data-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.page = btn.dataset.page;
      syncUI();
    });
  });
  document.querySelectorAll('[data-nav-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.page = btn.dataset.navJump;
      syncUI();
    });
  });
  $('theme-toggle-btn').addEventListener('click', () => {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    syncUI();
  });

  // Stage Controls
  document.querySelectorAll('.ratio-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.previewRatio = btn.dataset.ratio;
      document.querySelectorAll('.ratio-pill').forEach((b) => b.classList.toggle('active', b === btn));
      drawPreview();
    });
  });
  $('toggle-fit-btn').addEventListener('click', (e) => {
    state.cropMode = state.cropMode === 'cover' ? 'contain' : 'cover';
    e.target.textContent = state.cropMode === 'cover' ? 'Crop: Fill' : 'Crop: Fit';
    drawPreview();
  });
  $('toggle-frame-btn').addEventListener('click', (e) => {
    state.roomFrame = !state.roomFrame;
    $('art-frame').classList.toggle('room-frame', state.roomFrame);
    e.target.textContent = state.roomFrame ? 'Flat' : 'Frame';
  });

  // Size target & checkboxes
  document.querySelectorAll('[data-size-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.highPosterMode = btn.dataset.sizeMode === 'poster';
      document.querySelectorAll('[data-size-mode]').forEach((b) => b.classList.toggle('active', b === btn));
      drawPreview();
    });
  });
  document.querySelectorAll('.ratio-check').forEach((cb) => cb.addEventListener('change', updateExportButtons));

  document.querySelectorAll('.switch').forEach((sw) => {
    sw.addEventListener('click', (e) => {
      e.stopPropagation();
      const key = sw.dataset.switch;
      if (sw.classList.contains('pro-switch') && state.tier !== 'pro') {
        openModal();
        return;
      }
      if (key === 'cap20') state.cap20Mb = !state.cap20Mb;
      if (key === 'pdf') state.includePdf = !state.includePdf;
      if (key === 'mockups') state.includeMockups = !state.includeMockups;
      syncUI();
    });
  });

  document.querySelectorAll('[data-pro-row="true"]').forEach((row) => {
    row.addEventListener('click', (e) => {
      if (state.tier !== 'pro' && !e.target.closest('.info-wrap')) openModal();
    });
  });

  // Unit toggle
  document.querySelectorAll('[data-unit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.unit = btn.dataset.unit;
      document.querySelectorAll('[data-unit]').forEach((b) => b.classList.toggle('active', b === btn));
      renderSizeTable();
    });
  });

  // Info popovers
  document.querySelectorAll('.info-trigger').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const pop = $(trigger.dataset.info);
      const willOpen = pop.classList.contains('hidden');
      document.querySelectorAll('.info-popover').forEach((p) => p.classList.add('hidden'));
      document.querySelectorAll('.info-trigger').forEach((t) => t.setAttribute('aria-expanded', 'false'));
      if (willOpen) {
        pop.classList.remove('hidden');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });
  document.addEventListener('click', () => {
    document.querySelectorAll('.info-popover').forEach((p) => p.classList.add('hidden'));
    document.querySelectorAll('.info-trigger').forEach((t) => t.setAttribute('aria-expanded', 'false'));
  });

  // Export & Modal
  $('desktop-export-btn').addEventListener('click', runExportPack);
  $('mobile-export-btn').addEventListener('click', runExportPack);

  $('header-tier-btn').addEventListener('click', () => {
    if (state.tier === 'pro') {
      showToast(`Pro Lifetime active (${state.licenseKey.slice(0, 7)}••••)`);
    } else {
      openModal();
    }
  });
  $('desktop-upgrade-btn').addEventListener('click', openModal);
  $('pricing-buy-btn').addEventListener('click', openModal);
  $('open-key-btn').addEventListener('click', openModal);
  $('close-modal-btn').addEventListener('click', closeModal);
  $('license-modal').addEventListener('click', (e) => {
    if (e.target === $('license-modal')) closeModal();
  });

  $('modal-checkout-btn').addEventListener('click', () => {
    if (state.checkoutUrl) {
      window.open(state.checkoutUrl, '_blank', 'noopener,noreferrer');
    } else {
      const msgEl = $('license-msg');
      msgEl.classList.remove('hidden');
      msgEl.style.color = 'var(--warning)';
      msgEl.textContent = 'Creem checkout URL not configured yet. Run setup-creem.ps1 after Creem store approval.';
    }
  });

  $('license-form').addEventListener('submit', (e) => {
    e.preventDefault();
    verifyLicenseKey($('license-input').value);
  });
}

(async function boot() {
  bindEvents();
  renderSizeTable();
  await initConfigAndLicense();
  syncUI();
})();
