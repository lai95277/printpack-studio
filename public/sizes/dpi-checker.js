// Interactive 300 DPI Readiness Checker embedded on all PrintPack SEO size pages
(function () {
  const root = document.getElementById('dpi-checker');
  if (!root) return;

  const targetInW = Number(root.dataset.inW || 24);
  const targetInH = Number(root.dataset.inH || 36);
  const reqPxW = Math.round(targetInW * 300);
  const reqPxH = Math.round(targetInH * 300);

  const inW = document.getElementById('chk-w');
  const inH = document.getElementById('chk-h');
  const badge = document.getElementById('chk-badge');
  const detail = document.getElementById('chk-detail');

  function evaluate() {
    const w = Math.max(1, Number(inW.value) || 0);
    const h = Math.max(1, Number(inH.value) || 0);
    // Normalize portrait/landscape orientation automatically
    const srcShort = Math.min(w, h);
    const srcLong = Math.max(w, h);
    const tgtShort = Math.min(targetInW, targetInH);
    const tgtLong = Math.max(targetInW, targetInH);

    const effDpi = Math.floor(Math.min(srcShort / tgtShort, srcLong / tgtLong));
    const maxW = (srcShort / 300).toFixed(1);
    const maxH = (srcLong / 300).toFixed(1);

    if (effDpi >= 300) {
      badge.textContent = `${effDpi} DPI · Print-Ready`;
      badge.className = 'pill pill-success tabular';
      detail.textContent = `Exceeds 300 DPI requirement (${reqPxW} × ${reqPxH} px). Crisp up to ${maxW} × ${maxH} in.`;
    } else if (effDpi >= 200) {
      badge.textContent = `${effDpi} DPI · Acceptable for Wall Viewing`;
      badge.className = 'pill pill-warning tabular';
      detail.textContent = `Slightly under 300 DPI (${reqPxW} × ${reqPxH} px needed). True 300 DPI max print: ${maxW} × ${maxH} in.`;
    } else {
      badge.textContent = `${effDpi} DPI · Too Low`;
      badge.className = 'pill pill-error tabular';
      detail.textContent = `Risk of pixelation at ${targetInW}×${targetInH}". Needed: ${reqPxW} × ${reqPxH} px. Safe 300 DPI max: ${maxW} × ${maxH} in.`;
    }
  }

  inW.addEventListener('input', evaluate);
  inH.addEventListener('input', evaluate);
  evaluate();
})();
