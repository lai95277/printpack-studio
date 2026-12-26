// PrintPack Studio — Pure Client-Side 300 DPI Binary Metadata & Ratio Packer

export const RATIO_SPECS = [
  {
    id: '2:3',
    label: '2:3 Ratio',
    shortLabel: '2:3',
    free: true,
    wRatio: 2,
    hRatio: 3,
    masterIn: [24, 36],
    standardIn: [16, 24],
    sizesIn: '4×6, 6×9, 8×12, 12×18, 16×24, 24×36"',
    sizesCm: '10×15, 20×30, 30×45, 40×60, 60×90 cm',
    fileSlug: '2x3_Ratio_UpTo_24x36in'
  },
  {
    id: '3:4',
    label: '3:4 Ratio',
    shortLabel: '3:4',
    free: true,
    wRatio: 3,
    hRatio: 4,
    masterIn: [18, 24],
    standardIn: [15, 20],
    sizesIn: '6×8, 9×12, 12×16, 15×20, 18×24"',
    sizesCm: '15×20, 22×30, 30×40, 45×60 cm',
    fileSlug: '3x4_Ratio_UpTo_18x24in'
  },
  {
    id: '4:5',
    label: '4:5 Ratio',
    shortLabel: '4:5',
    free: false,
    wRatio: 4,
    hRatio: 5,
    masterIn: [16, 20],
    standardIn: [12, 15],
    sizesIn: '4×5, 8×10, 12×15, 16×20"',
    sizesCm: '10×12.5, 20×25, 30×37.5, 40×50 cm',
    fileSlug: '4x5_Ratio_UpTo_16x20in'
  },
  {
    id: '11x14',
    label: '11×14" Frame',
    shortLabel: '11×14"',
    free: false,
    wRatio: 11,
    hRatio: 14,
    masterIn: [11, 14],
    standardIn: [11, 14],
    sizesIn: '11×14 in Standard Matte Frame',
    sizesCm: '27.9×35.6 cm',
    fileSlug: '11x14in_Frame'
  },
  {
    id: 'ISO',
    label: 'ISO A-Series',
    shortLabel: 'ISO A',
    free: false,
    wRatio: 594,
    hRatio: 841,
    masterIn: [16.54, 23.39], // A2 @ 300 DPI = 4961x7016 (scales down cleanly to A3/A4/A5)
    standardIn: [11.69, 16.54], // A3 @ 300 DPI = 3508x4961
    sizesIn: 'A5, A4, A3, A2 (ISO International)',
    sizesCm: '14.8×21, 21×29.7, 29.7×42, 42×59.4 cm',
    fileSlug: 'ISO_A_Series_A5_to_A2'
  }
];

/**
 * Inject or patch APP0 JFIF segment in a JPEG Uint8Array to set true 300 DPI metadata.
 */
export function setJpegDpi(jpegBytes, dpi = 300) {
  if (jpegBytes.length < 4 || jpegBytes[0] !== 0xff || jpegBytes[1] !== 0xd8) {
    return jpegBytes;
  }
  const hi = (dpi >> 8) & 0xff;
  const lo = dpi & 0xff;

  let offset = 2;
  while (offset + 4 < jpegBytes.length) {
    if (jpegBytes[offset] !== 0xff) break;
    const marker = jpegBytes[offset + 1];
    if (marker === 0xda) break; // Start of Scan

    const segLen = (jpegBytes[offset + 2] << 8) | jpegBytes[offset + 3];
    if (marker === 0xe0 && segLen >= 16) {
      // Check "JFIF\0"
      if (
        jpegBytes[offset + 4] === 0x4a &&
        jpegBytes[offset + 5] === 0x46 &&
        jpegBytes[offset + 6] === 0x49 &&
        jpegBytes[offset + 7] === 0x46 &&
        jpegBytes[offset + 8] === 0x00
      ) {
        const patched = new Uint8Array(jpegBytes);
        patched[offset + 11] = 0x01; // units = dots per inch
        patched[offset + 12] = hi;
        patched[offset + 13] = lo;
        patched[offset + 14] = hi;
        patched[offset + 15] = lo;
        return patched;
      }
    }
    offset += 2 + segLen;
  }

  // No APP0 JFIF segment found; insert a valid 18-byte JFIF header after SOI
  const app0 = new Uint8Array([
    0xff, 0xe0, 0x00, 0x10,
    0x4a, 0x46, 0x49, 0x46, 0x00,
    0x01, 0x01,
    0x01, // DPI units
    hi, lo,
    hi, lo,
    0x00, 0x00
  ]);
  const out = new Uint8Array(jpegBytes.length + app0.length);
  out.set(jpegBytes.subarray(0, 2), 0);
  out.set(app0, 2);
  out.set(jpegBytes.subarray(2), 2 + app0.length);
  return out;
}

/**
 * Compute target output pixel dimensions for a ratio spec, respecting orientation
 * and browser canvas safety caps.
 */
export function computeTargetDimensions(spec, isLandscape, highPosterMode = true) {
  const pair = highPosterMode ? spec.masterIn : spec.standardIn;
  let wIn = isLandscape ? pair[1] : pair[0];
  let hIn = isLandscape ? pair[0] : pair[1];

  let pxW = Math.round(wIn * 300);
  let pxH = Math.round(hIn * 300);

  // Guard mobile / Safari canvas area limits (~16.5 MP on iOS)
  const isMobile = typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  const maxPixels = isMobile ? 14_500_000 : 80_000_000;
  if (pxW * pxH > maxPixels) {
    const scale = Math.sqrt(maxPixels / (pxW * pxH));
    pxW = Math.round(pxW * scale);
    pxH = Math.round(pxH * scale);
  }

  return { width: pxW, height: pxH, wIn, hIn };
}

/**
 * Render center-cropped image onto an offscreen canvas and export 300 DPI JPEG bytes
 * constrained under maxBytes via binary search on JPEG quality.
 */
export async function renderRatioJpeg(imgSource, spec, options = {}) {
  const {
    isLandscape = false,
    highPosterMode = true,
    maxBytes = 18.5 * 1024 * 1024,
    cropMode = 'cover' // 'cover' or 'contain'
  } = options;

  const { width, height } = computeTargetDimensions(spec, isLandscape, highPosterMode);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  const srcW = imgSource.naturalWidth || imgSource.width;
  const srcH = imgSource.naturalHeight || imgSource.height;
  const srcRatio = srcW / srcH;
  const dstRatio = width / height;

  if (cropMode === 'contain') {
    let drawW = width;
    let drawH = height;
    if (srcRatio > dstRatio) {
      drawH = Math.round(width / srcRatio);
    } else {
      drawW = Math.round(height * srcRatio);
    }
    const dx = Math.round((width - drawW) / 2);
    const dy = Math.round((height - drawH) / 2);
    ctx.drawImage(imgSource, 0, 0, srcW, srcH, dx, dy, drawW, drawH);
  } else {
    // Smart center cover crop
    let sx = 0, sy = 0, sw = srcW, sh = srcH;
    if (srcRatio > dstRatio) {
      sw = Math.round(srcH * dstRatio);
      sx = Math.round((srcW - sw) / 2);
    } else {
      sh = Math.round(srcW / dstRatio);
      sy = Math.round((srcH - sh) / 2);
    }
    ctx.drawImage(imgSource, sx, sy, sw, sh, 0, 0, width, height);
  }

  const toJpegBytes = (quality) =>
    new Promise((resolve, reject) => {
      canvas.toBlob(
        async (blob) => {
          if (!blob) return reject(new Error('Canvas JPEG export failed'));
          const buf = new Uint8Array(await blob.arrayBuffer());
          resolve(setJpegDpi(buf, 300));
        },
        'image/jpeg',
        quality
      );
    });

  let bestBytes = await toJpegBytes(0.93);
  let usedQuality = 0.93;

  if (bestBytes.length > maxBytes) {
    let low = 0.66;
    let high = 0.92;
    for (let i = 0; i < 5; i++) {
      const mid = Number(((low + high) / 2).toFixed(3));
      const candidate = await toJpegBytes(mid);
      if (candidate.length <= maxBytes) {
        bestBytes = candidate;
        usedQuality = mid;
        low = mid;
      } else {
        high = mid;
      }
    }
    if (bestBytes.length > maxBytes) {
      bestBytes = await toJpegBytes(0.66);
      usedQuality = 0.66;
    }
  }

  // Release canvas backing memory promptly
  canvas.width = 1;
  canvas.height = 1;

  return {
    bytes: bestBytes,
    width,
    height,
    quality: usedQuality,
    sizeBytes: bestBytes.length
  };
}
