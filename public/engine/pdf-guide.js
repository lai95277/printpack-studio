// PrintPack Studio — Zero-Dependency Valid PDF 1.4 "How to Print" Buyer Guide Generator

function pdfEscape(str) {
  return String(str || '')
    .replace(/[^\x20-\x7e]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

/**
 * Build a crisp US-Letter (612 x 792 pt) Buyer Print Guide PDF as Uint8Array.
 */
export function buildBuyerPrintGuidePdf({
  shopName = 'PrintPack Studio',
  artworkTitle = 'Wall Art Edition',
  includedRatios = []
}) {
  const shop = pdfEscape(shopName.trim() || 'Digital Print Studio');
  const title = pdfEscape(artworkTitle.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));

  const cmds = [];
  const line = (s) => cmds.push(s);

  // Subtle top accent bar
  line('0.10 0.10 0.09 rg 48 734 516 2 re f');

  // Header
  line('BT /F2 10 Tf 0.42 0.40 0.37 rg 48 746 Td (' + shop.toUpperCase() + '  |  DIGITAL PRINT GUIDE) Tj ET');
  line('BT /F2 24 Tf 0.08 0.08 0.07 rg 48 696 Td (How to Print Your Artwork) Tj ET');
  line('BT /F1 11 Tf 0.38 0.36 0.33 rg 48 675 Td (Artwork: ' + title + '   -   300 DPI High-Resolution Files) Tj ET');

  // Section 1: Included Files & Frame Size Chart
  line('BT /F2 12 Tf 0.08 0.08 0.07 rg 48 634 Td (1. CHOOSE THE RIGHT FILE FOR YOUR FRAME) Tj ET');
  line('0.94 0.93 0.90 rg 48 598 516 24 re f');
  line('BT /F2 9.5 Tf 0.25 0.24 0.22 rg 58 606 Td (FILE RATIO) Tj 170 606 Td (STANDARD INCHES) Tj 375 606 Td (METRIC / CM) Tj ET');

  const rows = includedRatios.length
    ? includedRatios
    : [
        { label: '2:3 Ratio', sizesIn: '4x6, 8x12, 12x18, 16x24, 24x36"', sizesCm: '20x30, 40x60, 60x90 cm' },
        { label: '3:4 Ratio', sizesIn: '6x8, 9x12, 12x16, 15x20, 18x24"', sizesCm: '15x20, 30x40, 45x60 cm' },
        { label: '4:5 Ratio', sizesIn: '4x5, 8x10, 12x15, 16x20"', sizesCm: '20x25, 30x37.5, 40x50 cm' },
        { label: '11x14" Frame', sizesIn: '11x14 in Standard Frame', sizesCm: '27.9x35.6 cm' },
        { label: 'ISO A-Series', sizesIn: 'A5, A4, A3, A2 International', sizesCm: '14.8x21 to 42x59.4 cm' }
      ];

  let y = 576;
  rows.forEach((r, idx) => {
    if (idx % 2 === 1) {
      line(`0.97 0.97 0.95 rg 48 ${y - 7} 516 24 re f`);
    }
    line(`BT /F2 10 Tf 0.10 0.10 0.09 rg 58 ${y} Td (${pdfEscape(r.label)}) Tj ET`);
    line(`BT /F1 9.5 Tf 0.25 0.24 0.22 rg 170 ${y} Td (${pdfEscape(r.sizesIn)}) Tj ET`);
    line(`BT /F1 9.5 Tf 0.25 0.24 0.22 rg 375 ${y} Td (${pdfEscape(r.sizesCm)}) Tj ET`);
    line(`0.88 0.87 0.84 RG 0.5 w 48 ${y - 8} m 564 ${y - 8} l S`);
    y -= 28;
  });

  // Section 2: Printing Recommendations
  const s2Y = Math.min(y - 24, 400);
  line(`BT /F2 12 Tf 0.08 0.08 0.07 rg 48 ${s2Y} Td (2. RECOMMENDED PAPER & PRINT SETTINGS) Tj ET`);

  const tips = [
    ['Paper Weight:', 'Use 200-300 gsm archival matte paper, heavyweight cardstock, or cotton rag fine-art paper.'],
    ['Printer Scale:', 'Select "Actual Size" or "100%" scale and "Best / High Quality" mode. Disable auto-crop.'],
    ['Color Fidelity:', 'Colors vary slightly between backlit screens and matte paper. Request matte finish at print shops.'],
    ['Where to Print:', 'Home inkjet printer, local print shop (FedEx, Staples, Officeworks), or online (Printful, Mpix, Posterjack).']
  ];

  let ty = s2Y - 26;
  tips.forEach(([head, body]) => {
    line(`BT /F2 10 Tf 0.10 0.10 0.09 rg 48 ${ty} Td (${pdfEscape(head)}) Tj ET`);
    line(`BT /F1 10 Tf 0.30 0.29 0.26 rg 138 ${ty} Td (${pdfEscape(body)}) Tj ET`);
    ty -= 24;
  });

  // Section 3: Personal Use License Footer
  const footerY = 110;
  line(`0.94 0.93 0.90 rg 48 ${footerY - 18} 516 58 re f`);
  line(`BT /F2 10 Tf 0.10 0.10 0.09 rg 62 ${footerY + 20} Td (PERSONAL USE LICENSE) Tj ET`);
  line(`BT /F1 9 Tf 0.35 0.34 0.31 rg 62 ${footerY + 4} Td (This digital artwork is licensed for personal home or gift printing only.) Tj ET`);
  line(`BT /F1 9 Tf 0.35 0.34 0.31 rg 62 ${footerY - 9} Td (Reselling, sharing, or commercial redistribution of the digital files is not permitted.) Tj ET`);

  line('BT /F1 8.5 Tf 0.50 0.48 0.45 rg 48 54 Td (Thank you for supporting independent art  -  ' + shop + ') Tj ET');

  const streamContent = cmds.join('\n') + '\n';
  const encoder = new TextEncoder();
  const streamBytes = encoder.encode(streamContent);

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n${streamContent}endstream\nendobj\n`
  ];

  const header = '%PDF-1.4\n';
  let body = header;
  const offsets = [0];

  for (const obj of objects) {
    offsets.push(encoder.encode(body).length);
    body += obj;
  }

  const xrefOffset = encoder.encode(body).length;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    xref += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  }
  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return encoder.encode(body + xref + trailer);
}
