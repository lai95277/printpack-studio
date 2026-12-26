// PrintPack Studio — Framed Etsy Gallery Mockups & "Sizes Included" Infographic Generator

import { setJpegDpi } from './dpi-writer.js';

function canvasTo300DpiJpeg(canvas, quality = 0.9) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      async (blob) => {
        if (!blob) return reject(new Error('Mockup export failed'));
        const bytes = new Uint8Array(await blob.arrayBuffer());
        resolve(setJpegDpi(bytes, 300));
      },
      'image/jpeg',
      quality
    );
  });
}

function drawCoverImage(ctx, img, x, y, w, h) {
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  const srcRatio = srcW / srcH;
  const dstRatio = w / h;
  let sx = 0, sy = 0, sw = srcW, sh = srcH;
  if (srcRatio > dstRatio) {
    sw = srcH * dstRatio;
    sx = (srcW - sw) / 2;
  } else {
    sh = srcW / dstRatio;
    sy = (srcH - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function renderFramedScene(img, style) {
  const size = 2000;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { alpha: false });

  // Architectural wall background with subtle studio lighting gradient
  const grad = ctx.createLinearGradient(0, 0, size, size);
  if (style === 'oak') {
    grad.addColorStop(0, '#f3efe7');
    grad.addColorStop(1, '#e2dacb');
  } else {
    grad.addColorStop(0, '#f4f4f2');
    grad.addColorStop(1, '#dfe0dc');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle sunlit diagonal light shaft
  const sun = ctx.createLinearGradient(0, 0, size * 0.9, size * 0.7);
  sun.addColorStop(0, 'rgba(255,255,255,0.34)');
  sun.addColorStop(0.55, 'rgba(255,255,255,0.0)');
  sun.addColorStop(1, 'rgba(0,0,0,0.05)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, size, size);

  const isLandscape = (img.naturalWidth || img.width) > (img.naturalHeight || img.height);
  const frameW = isLandscape ? 1320 : 1040;
  const frameH = isLandscape ? 980 : 1380;
  const fx = (size - frameW) / 2;
  const fy = (size - frameH) / 2 - 30;

  // Realistic soft wall shadow
  ctx.save();
  ctx.shadowColor = 'rgba(20, 18, 14, 0.26)';
  ctx.shadowBlur = 72;
  ctx.shadowOffsetX = 18;
  ctx.shadowOffsetY = 36;
  ctx.fillStyle = style === 'oak' ? '#b8926a' : '#1b1b1a';
  ctx.fillRect(fx, fy, frameW, frameH);
  ctx.restore();

  // Outer frame border
  const frameThickness = style === 'oak' ? 54 : 38;
  ctx.fillStyle = style === 'oak' ? '#c29b70' : '#1c1c1b';
  ctx.fillRect(fx, fy, frameW, frameH);

  // Inner wood/metal bevel highlight
  ctx.strokeStyle = style === 'oak' ? 'rgba(255,244,225,0.38)' : 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 4;
  ctx.strokeRect(fx + 2, fy + 2, frameW - 4, frameH - 4);

  // Museum white mat board
  const matX = fx + frameThickness;
  const matY = fy + frameThickness;
  const matW = frameW - frameThickness * 2;
  const matH = frameH - frameThickness * 2;
  ctx.fillStyle = '#faf9f6';
  ctx.fillRect(matX, matY, matW, matH);

  // Subtle inner shadow of frame on mat
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 5;
  ctx.strokeRect(matX + 2, matY + 2, matW - 4, matH - 4);

  // Artwork aperture inside mat
  const matPad = style === 'oak' ? 86 : 72;
  const artX = matX + matPad;
  const artY = matY + matPad;
  const artW = matW - matPad * 2;
  const artH = matH - matPad * 2;

  drawCoverImage(ctx, img, artX, artY, artW, artH);

  // Crisp mat bevel cut line around artwork
  ctx.strokeStyle = 'rgba(0,0,0,0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(artX, artY, artW, artH);

  // Minimalist tabletop / gallery shelf hint at bottom
  ctx.fillStyle = style === 'oak' ? '#d8cebe' : '#d2d3ce';
  ctx.fillRect(0, size - 150, size, 150);
  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  ctx.fillRect(0, size - 150, size, 6);

  return canvas;
}

function renderSizesInfographic(shopName, includedRatios) {
  const size = 2000;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { alpha: false });

  ctx.fillStyle = '#f8f6f1';
  ctx.fillRect(0, 0, size, size);

  // Outer gallery border
  ctx.strokeStyle = '#dfd9cd';
  ctx.lineWidth = 4;
  ctx.strokeRect(72, 72, size - 144, size - 144);

  // Header typography
  ctx.fillStyle = '#6b655c';
  ctx.font = '600 32px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText((shopName || 'INSTANT DIGITAL DOWNLOAD').toUpperCase(), size / 2, 200);

  ctx.fillStyle = '#171614';
  ctx.font = '700 84px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('5 Printable Ratios Included', size / 2, 310);

  ctx.fillStyle = '#6b655c';
  ctx.font = '500 36px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('300 DPI High-Resolution JPGs  •  Ready to Frame Worldwide', size / 2, 384);

  // Draw 5 crisp proportional ratio cards
  const cards = [
    { ratio: '2:3', w: 220, h: 330, sub: 'Up to 24×36"' },
    { ratio: '3:4', w: 240, h: 320, sub: 'Up to 18×24"' },
    { ratio: '4:5', w: 248, h: 310, sub: 'Up to 16×20"' },
    { ratio: '11×14"', w: 242, h: 308, sub: '11×14 in' },
    { ratio: 'ISO A', w: 226, h: 320, sub: 'A5 to A2' }
  ];

  const startX = 185;
  const stepX = 335;
  const baseY = 920;

  cards.forEach((c, idx) => {
    const cx = startX + idx * stepX;
    const x = cx - c.w / 2;
    const y = baseY - c.h;

    ctx.save();
    ctx.shadowColor = 'rgba(20,19,17,0.08)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, c.w, c.h);
    ctx.restore();

    ctx.strokeStyle = '#181715';
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, c.w, c.h);

    ctx.fillStyle = '#181715';
    ctx.font = '700 44px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(c.ratio, cx, y + c.h / 2 + 14);

    ctx.fillStyle = '#6b655c';
    ctx.font = '600 28px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(c.sub, cx, baseY + 62);
  });

  // Clean summary detail table below
  const rows = includedRatios.length
    ? includedRatios
    : [
        { label: '2:3 Ratio', sizesIn: '4×6, 6×9, 8×12, 12×18, 16×24, 24×36"' },
        { label: '3:4 Ratio', sizesIn: '6×8, 9×12, 12×16, 15×20, 18×24"' },
        { label: '4:5 Ratio', sizesIn: '4×5, 8×10, 12×15, 16×20"' },
        { label: '11×14" Frame', sizesIn: '11×14 in Standard Matte Frame' },
        { label: 'ISO A-Series', sizesIn: 'A5, A4, A3, A2 International Paper Sizes' }
      ];

  let ry = 1150;
  rows.forEach((r) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(180, ry - 48, 1640, 82);
    ctx.strokeStyle = '#e5e0d5';
    ctx.lineWidth = 2;
    ctx.strokeRect(180, ry - 48, 1640, 82);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#181715';
    ctx.font = '700 32px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(r.label, 224, ry + 5);

    ctx.fillStyle = '#57534c';
    ctx.font = '500 30px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(r.sizesIn, 560, ry + 5);

    ry += 108;
  });

  // Footer pill
  ctx.fillStyle = '#181715';
  ctx.fillRect(620, 1745, 760, 84);
  ctx.fillStyle = '#faf9f6';
  ctx.textAlign = 'center';
  ctx.font = '600 30px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('NO PHYSICAL ITEM  •  INSTANT DOWNLOAD', size / 2, 1798);

  return canvas;
}

/**
 * Generate 3 listing-ready 2000x2000 Etsy gallery preview JPGs.
 */
export async function buildGalleryMockups(img, { shopName = '', includedRatios = [] } = {}) {
  const oakCanvas = renderFramedScene(img, 'oak');
  const oakBytes = await canvasTo300DpiJpeg(oakCanvas, 0.9);
  oakCanvas.width = 1; oakCanvas.height = 1;

  const blackCanvas = renderFramedScene(img, 'black');
  const blackBytes = await canvasTo300DpiJpeg(blackCanvas, 0.9);
  blackCanvas.width = 1; blackCanvas.height = 1;

  const infoCanvas = renderSizesInfographic(shopName, includedRatios);
  const infoBytes = await canvasTo300DpiJpeg(infoCanvas, 0.9);
  infoCanvas.width = 1; infoCanvas.height = 1;

  return [
    { name: 'Listing_Mockups/01_Oak_Gallery_Frame.jpg', data: oakBytes },
    { name: 'Listing_Mockups/02_Minimal_Black_Frame.jpg', data: blackBytes },
    { name: 'Listing_Mockups/03_Sizes_Included_Card.jpg', data: infoBytes }
  ];
}
