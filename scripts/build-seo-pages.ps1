# Generates 10 high-intent, non-thin Etsy 300 DPI SEO tool pages + updates sitemap.xml
$ErrorActionPreference = "Stop"
$baseUrl = "https://printpack-studio.printpack.workers.dev"
$publicDir = Join-Path $PSScriptRoot "..\public"
$sizesDir = Join-Path $publicDir "sizes"
New-Item -ItemType Directory -Path $sizesDir -Force | Out-Null

$pages = @(
  @{
    Slug = "24x36-pixels-300-dpi.html"
    Short = "24×36 in (2:3)"
    Title = "24x36 Inches in Pixels at 300 DPI — Exact Etsy Poster Specs"
    H1 = "24×36 Inches in Pixels at 300 DPI"
    Desc = "24x36 inches at 300 DPI is exactly 7200 x 10800 pixels (60.96 x 91.44 cm). Check your artwork DPI and package all 2:3 Etsy ratios under 20 MB."
    InW = 24; InH = 36; Cm = "60.96 × 91.44 cm"; Px = "7200 × 10800 px"; Ratio = "2:3 Ratio Master"
    Downscales = "4×6, 6×9, 8×12, 12×18, 16×24, 20×30, and 24×36 in"
    Why = "24×36 inches is the largest standard poster frame sold at IKEA, Michaels, and Target. Exporting one 24×36 master file at 300 DPI covers every smaller 2:3 frame without cropping."
    Tip = "At 7200×10800 px, an uncompressed PNG often exceeds 45 MB and fails Etsy's 20 MB upload cap. Export as quality-tuned 300 DPI JPG (~12–16 MB) with intact JFIF density headers."
    FaqQ1 = "How many pixels is 24x36 inches at 300 DPI?"
    FaqA1 = "Multiply 24 by 300 (7200 px) and 36 by 300 (10800 px). A true 300 DPI 24x36 print file is exactly 7200 x 10800 pixels."
    FaqQ2 = "Can a 24x36 file print cleanly at 8x12 or 12x18?"
    FaqA2 = "Yes. Because 24x36, 16x24, 12x18, 8x12, and 4x6 all share the exact 2:3 aspect ratio, one 24x36 master scales down cleanly with zero cropping."
  },
  @{
    Slug = "18x24-pixels-300-dpi.html"
    Short = "18×24 in (3:4)"
    Title = "18x24 Inches in Pixels at 300 DPI — Etsy 3:4 Ratio Master Guide"
    H1 = "18×24 Inches in Pixels at 300 DPI"
    Desc = "18x24 inches at 300 DPI equals 5400 x 7200 pixels (45.72 x 60.96 cm). Verify your file resolution and export 3:4 Etsy printable wall art under 20 MB."
    InW = 18; InH = 24; Cm = "45.72 × 60.96 cm"; Px = "5400 × 7200 px"; Ratio = "3:4 Ratio Master"
    Downscales = "6×8, 9×12, 12×16, 15×20, and 18×24 in"
    Why = "18×24 inches is one of the highest-converting gallery wall sizes on Etsy and anchors the entire 3:4 ratio family used across US and European frames."
    Tip = "Never reuse a 2:3 artwork file for an 18×24 frame — buyers will lose 12.5% of the top/bottom artwork if they print without a dedicated 3:4 crop."
    FaqQ1 = "What is 18x24 inches in pixels at 300 DPI?"
    FaqA1 = "18 x 300 = 5400 pixels wide by 24 x 300 = 7200 pixels tall (38.88 megapixels total)."
    FaqQ2 = "What aspect ratio is an 18x24 poster?"
    FaqA2 = "18x24 is an exact 3:4 aspect ratio, matching 6x8, 9x12, 12x16, and 15x20 inch frames."
  },
  @{
    Slug = "16x20-pixels-300-dpi.html"
    Short = "16×20 in (4:5)"
    Title = "16x20 Inches in Pixels at 300 DPI — Etsy 4:5 Print Ratio Specs"
    H1 = "16×20 Inches in Pixels at 300 DPI"
    Desc = "16x20 inches at 300 DPI is 4800 x 6000 pixels (40.64 x 50.8 cm). Check resolution and export 4:5 Etsy print packs covering 8x10 to 16x20 frames."
    InW = 16; InH = 20; Cm = "40.64 × 50.80 cm"; Px = "4800 × 6000 px"; Ratio = "4:5 Ratio Master"
    Downscales = "4×5, 8×10, 12×15, and 16×20 in (plus 40×50 cm IKEA frames)"
    Why = "The 4:5 ratio covers both 8×10 (the #1 tabletop frame in North America) and 16×20 (a staple bedroom/living room print size). Delivering one 4800×6000 master handles both."
    Tip = "If your artwork has text or borders near the edges, preview the 4:5 crop explicitly — 4:5 is noticeably squarer than 2:3 and requires balanced side margins."
    FaqQ1 = "How many pixels is 16x20 inches at 300 DPI?"
    FaqA1 = "16x20 inches at 300 DPI is exactly 4800 x 6000 pixels (28.8 megapixels)."
    FaqQ2 = "Does a 16x20 file fit an 8x10 frame without cropping?"
    FaqA2 = "Yes, 16x20 and 8x10 share the exact 4:5 aspect ratio so an 8x10 print prints cleanly from a 16x20 master."
  },
  @{
    Slug = "11x14-pixels-300-dpi.html"
    Short = "11×14 in"
    Title = "11x14 Inches in Pixels at 300 DPI — Why Etsy Needs a Separate 11x14 File"
    H1 = "11×14 Inches in Pixels at 300 DPI"
    Desc = "11x14 inches at 300 DPI is exactly 3300 x 4200 pixels (27.94 x 35.56 cm). Learn why 11x14 requires its own Etsy ratio file and export it automatically."
    InW = 11; InH = 14; Cm = "27.94 × 35.56 cm"; Px = "3300 × 4200 px"; Ratio = "11:14 Standalone Ratio"
    Downscales = "11×14 in standard US matted frames"
    Why = "11×14 inches is hugely popular in US retail stores, yet its 0.7857 ratio does NOT match 2:3 (0.667), 3:4 (0.75), or 4:5 (0.80). Omitting a dedicated 11×14 file is the #1 cause of Etsy buyer messages."
    Tip = "At 3300×4200 px, an 11×14 300 DPI JPG usually weighs only 4–7 MB, making it effortless to bundle inside a single sub-20 MB Etsy ZIP."
    FaqQ1 = "What is 11x14 in pixels at 300 DPI?"
    FaqA1 = "11 x 300 = 3300 pixels wide by 14 x 300 = 4200 pixels tall."
    FaqQ2 = "Why can't buyers print 8x10 or 18x24 files in an 11x14 frame?"
    FaqA2 = "11:14 has a unique aspect ratio (0.786) between 3:4 (0.75) and 4:5 (0.80), so using another ratio forces awkward white bars or edge cropping."
  },
  @{
    Slug = "8x10-pixels-300-dpi.html"
    Short = "8×10 in (4:5)"
    Title = "8x10 Inches in Pixels at 300 DPI — Etsy Printable Size Guide"
    H1 = "8×10 Inches in Pixels at 300 DPI"
    Desc = "8x10 inches at 300 DPI is 2400 x 3000 pixels (20.32 x 25.4 cm). Verify your artwork DPI and export 8x10 alongside all 5 Etsy print ratios."
    InW = 8; InH = 10; Cm = "20.32 × 25.40 cm"; Px = "2400 × 3000 px"; Ratio = "4:5 Ratio Family"
    Downscales = "4×5 and 8×10 in (upgrade to 16×20 master 4800×6000 px to cover larger frames too)"
    Why = "8×10 is the single most common home frame size in the US and Canada. However, delivering only 2400×3000 px limits buyers who want a matching 16×20 wall statement."
    Tip = "Always export the 4:5 ratio at 16×20 (4800×6000 px) when your source allows — it prints razor-sharp at 8×10 AND supports 12×15 and 16×20 in one file."
    FaqQ1 = "How many pixels is an 8x10 photo at 300 DPI?"
    FaqA1 = "Exactly 2400 x 3000 pixels (7.2 megapixels)."
    FaqQ2 = "Should I upload a separate 8x10 file if I already include a 16x20 file?"
    FaqA2 = "No. A 16x20 file has the exact same 4:5 aspect ratio and scales down cleanly to 8x10, saving Etsy upload slots while keeping your ZIP organized."
  },
  @{
    Slug = "5x7-pixels-300-dpi.html"
    Short = "5×7 in (ISO / 5:7)"
    Title = "5x7 Inches in Pixels at 300 DPI — Print & ISO Ratio Specs"
    H1 = "5×7 Inches in Pixels at 300 DPI"
    Desc = "5x7 inches at 300 DPI is 1500 x 2100 pixels (12.7 x 17.78 cm). Check DPI readiness and see how 5x7 aligns closely with ISO A-series prints."
    InW = 5; InH = 7; Cm = "12.70 × 17.78 cm"; Px = "1500 × 2100 px"; Ratio = "5:7 / Near-ISO Ratio"
    Downscales = "5×7 in desk frames, greeting cards, and ISO A5/A4/A3/A2 (1:1.414)"
    Why = "5×7 has an aspect ratio of 1:1.40, virtually identical to international ISO A-series paper (1:1.414). Including an ISO A-series file in your Etsy listing lets buyers print crisp 5×7, A5, A4, A3, and A2 frames."
    Tip = "Because 5×7 is small (1500×2100 px), even mid-resolution artworks pass 300 DPI easily — use the checker below to confirm how large your file can scale."
    FaqQ1 = "What is 5x7 inches in pixels at 300 DPI?"
    FaqA1 = "5 x 300 = 1500 pixels wide by 7 x 300 = 2100 pixels tall."
    FaqQ2 = "Does an ISO A4/A3 file work for 5x7 frames?"
    FaqA2 = "Yes — 5:7 (1:1.40) and ISO A-series (1:1.414) differ by less than 1%, so buyers routinely print 5x7 from an ISO A-series master file."
  },
  @{
    Slug = "a4-pixels-300-dpi.html"
    Short = "ISO A4"
    Title = "A4 Size in Pixels at 300 DPI — Exact Millimeters, Inches & Etsy ISO Guide"
    H1 = "A4 Size in Pixels at 300 DPI"
    Desc = "ISO A4 at 300 DPI is 2480 x 3508 pixels (210 x 297 mm / 8.27 x 11.69 in). Check your artwork and package full ISO A5-to-A2 Etsy print packs."
    InW = 8.27; InH = 11.69; Cm = "21.0 × 29.7 cm"; Px = "2480 × 3508 px"; Ratio = "ISO 216 (1:1.414)"
    Downscales = "A6, A5, and A4 (export A2 master 4961×7016 px to cover A5–A2 in one file)"
    Why = "A4 is the standard home printer and retail frame size across the UK, EU, Australia, and Asia. Etsy sellers targeting international buyers should always ship an ISO A-series file."
    Tip = "Exporting your ISO file at A2 (4961×7016 px) lets international buyers print A5, A4, A3, and A2 seamlessly from a single 300 DPI master."
    FaqQ1 = "How many pixels is A4 at 300 DPI?"
    FaqA1 = "A4 (210 x 297 mm) at 300 DPI is exactly 2480 x 3508 pixels."
    FaqQ2 = "What is A4 in inches?"
    FaqA2 = "A4 measures 8.27 x 11.69 inches, which is taller and narrower than US Letter (8.5 x 11 inches)."
  },
  @{
    Slug = "a3-pixels-300-dpi.html"
    Short = "ISO A3"
    Title = "A3 Size in Pixels at 300 DPI — Exact Dimensions for Etsy Wall Art"
    H1 = "A3 Size in Pixels at 300 DPI"
    Desc = "ISO A3 at 300 DPI is 3508 x 4961 pixels (297 x 420 mm / 11.69 x 16.54 in). Check artwork resolution and bundle ISO A-series prints automatically."
    InW = 11.69; InH = 16.54; Cm = "29.7 × 42.0 cm"; Px = "3508 × 4961 px"; Ratio = "ISO 216 (1:1.414)"
    Downscales = "A5, A4, and A3 international poster frames"
    Why = "A3 (29.7 × 42 cm) is the bestseller framed poster size in Europe, UK, and Australia. Every ISO paper size shares the √2 ratio, so A3 scales down cleanly to A4 and A5."
    Tip = "Need A2 support as well? Choose Poster Mode in PrintPack Studio to export the 4961×7016 px A2 master, covering A5 through A2 in one file."
    FaqQ1 = "What is A3 size in pixels at 300 DPI?"
    FaqA1 = "ISO A3 (297 x 420 mm) at 300 DPI is 3508 x 4961 pixels."
    FaqQ2 = "Can I print A4 from an A3 300 DPI file?"
    FaqA2 = "Yes, A3 and A4 have the exact same 1:1.414 aspect ratio, so an A3 file prints at A4 with zero distortion or cropping."
  },
  @{
    Slug = "a2-pixels-300-dpi.html"
    Short = "ISO A2"
    Title = "A2 Size in Pixels at 300 DPI — ISO Master Print Guide for Etsy"
    H1 = "A2 Size in Pixels at 300 DPI"
    Desc = "ISO A2 at 300 DPI is 4961 x 7016 pixels (420 x 594 mm / 16.54 x 23.39 in). Check DPI readiness and package A5-A2 Etsy ZIP files under 20 MB."
    InW = 16.54; InH = 23.39; Cm = "42.0 × 59.4 cm"; Px = "4961 × 7016 px"; Ratio = "ISO 216 Master"
    Downscales = "A5, A4, A3, and A2 international frames (plus 5×7 in)"
    Why = "A2 is the sweet-spot ISO master file for Etsy digital downloads: large enough for European statement wall frames while staying compact enough to fit inside a 20 MB ZIP."
    Tip = "Always verify the embedded JFIF 300 DPI metadata — many European print shops reject 72 DPI exports even when the pixel count is 4961×7016."
    FaqQ1 = "How many pixels is A2 at 300 DPI?"
    FaqA1 = "ISO A2 (420 x 594 mm) at 300 DPI is exactly 4961 x 7016 pixels."
    FaqQ2 = "Why use A2 instead of A1 for Etsy ISO masters?"
    FaqA2 = "A2 covers A5, A4, A3, and A2 at 300 DPI while keeping file size comfortably under Etsy's 20 MB limit alongside your other 4 ratio files."
  },
  @{
    Slug = "etsy-5-aspect-ratios-guide.html"
    Short = "5 Etsy Ratios Guide"
    Title = "The 5 Aspect Ratios Every Etsy Printable Wall Art Listing Needs"
    H1 = "The 5 Aspect Ratios for Etsy Printable Wall Art"
    Desc = "Complete 2026 guide to the 5 standard Etsy printable wall art ratios (2:3, 3:4, 4:5, 11x14, ISO A), exact 300 DPI pixels, and how to stay under 20 MB."
    InW = 24; InH = 36; Cm = "Up to 60 × 90 cm"; Px = "5 Master Files @ 300 DPI"; Ratio = "Complete 5-Ratio Pack"
    Downscales = "Over 25 US & International standard frame sizes from 4×5 in to 24×36 in and A5–A2"
    Why = "Top-selling Etsy printable shops never upload 25 separate files. Instead, they ship 5 clean ratio master JPGs at 300 DPI + a 1-page Buyer Print Guide PDF so customers pick the matching frame instantly."
    Tip = "With PrintPack Studio, drop 1 high-resolution artwork and automatically generate all 5 ratios, true 300 DPI binary headers, <20 MB ZIP sizing, a buyer PDF guide, and 3 framed gallery mockups locally in seconds."
    FaqQ1 = "What are the 5 standard aspect ratios for Etsy wall art?"
    FaqA1 = "The 5 standard Etsy printable ratios are 2:3 (up to 24x36), 3:4 (up to 18x24), 4:5 (up to 16x20), 11x14 inches, and International ISO A-series (A5 to A2)."
    FaqQ2 = "Why does Etsy limit digital downloads to 20 MB?"
    FaqA2 = "Etsy caps each uploaded digital file at 20 MB (up to 5 files per listing). Using adaptive 300 DPI JPG compression keeps your packs directly downloadable on Etsy without external Google Drive links."
  }
)

# Build shared cross-link nav HTML
$crossLinks = ($pages | ForEach-Object {
  "<a href=`"/sizes/$($_.Slug)`" class=`"pill pill-subtle`">$($_.Short)</a>"
}) -join "`n        "

foreach ($p in $pages) {
  $canonical = "$baseUrl/sizes/$($p.Slug)"
  $defaultPxW = [math]::Round($p.InW * 300)
  $defaultPxH = [math]::Round($p.InH * 300)

  $jsonLd = @{
    "@context" = "https://schema.org"
    "@type" = "FAQPage"
    "mainEntity" = @(
      @{
        "@type" = "Question"
        "name" = $p.FaqQ1
        "acceptedAnswer" = @{ "@type" = "Answer"; "text" = $p.FaqA1 }
      },
      @{
        "@type" = "Question"
        "name" = $p.FaqQ2
        "acceptedAnswer" = @{ "@type" = "Answer"; "text" = $p.FaqA2 }
      }
    )
  } | ConvertTo-Json -Depth 6 -Compress

  $html = @"
<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>$($p.Title) — PrintPack Studio</title>
  <meta name="description" content="$($p.Desc)" />
  <link rel="canonical" href="$canonical" />
  <meta property="og:title" content="$($p.Title)" />
  <meta property="og:description" content="$($p.Desc)" />
  <meta property="og:url" content="$canonical" />
  <meta property="og:type" content="article" />
  <link rel="stylesheet" href="/styles.css" />
  <script type="application/ld+json">$jsonLd</script>
</head>
<body>
  <header class="app-header">
    <a href="/" class="brand">
      <div class="brand-mark"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18M3 15h18"/></svg></div>
      <span class="brand-name">PrintPack</span>
    </a>
    <div class="header-actions">
      <a href="/size-chart.html" class="btn btn-outline desktop-only">All Sizes</a>
      <a href="/" class="btn btn-warm">Open 300 DPI Studio</a>
    </div>
  </header>

  <main class="main-wrap" style="max-width:860px;display:flex;flex-direction:column;gap:18px;">
    <article class="card card-body" style="display:flex;flex-direction:column;gap:16px;">
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
        <span class="pill pill-subtle">$($p.Ratio)</span>
        <span class="pill pill-success tabular">$($p.Px)</span>
      </div>
      <h1 style="margin:0;font-size:24px;letter-spacing:-0.02em;">$($p.H1)</h1>

      <!-- Key Spec Cards -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;" class="tabular">
        <div style="padding:12px;border-radius:10px;background:var(--surface-subtle);border:1px solid var(--border);">
          <div class="row-meta">300 DPI Pixels</div>
          <div style="font-size:16px;font-weight:700;margin-top:2px;">$($p.Px)</div>
        </div>
        <div style="padding:12px;border-radius:10px;background:var(--surface-subtle);border:1px solid var(--border);">
          <div class="row-meta">Inches</div>
          <div style="font-size:16px;font-weight:700;margin-top:2px;">$($p.InW) × $($p.InH) in</div>
        </div>
        <div style="padding:12px;border-radius:10px;background:var(--surface-subtle);border:1px solid var(--border);">
          <div class="row-meta">Centimeters</div>
          <div style="font-size:16px;font-weight:700;margin-top:2px;">$($p.Cm)</div>
        </div>
      </div>

      <!-- Interactive 300 DPI Checker -->
      <section id="dpi-checker" data-in-w="$($p.InW)" data-in-h="$($p.InH)" style="padding:16px;border-radius:12px;background:var(--surface-subtle);border:1px solid var(--border);display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
          <strong style="font-size:14px;">Instant Artwork DPI Readiness Checker</strong>
          <span id="chk-badge" class="pill pill-success tabular">300 DPI · Print-Ready</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">
          <label style="display:flex;flex-direction:column;gap:4px;">
            <span class="row-meta">Your Artwork Width (px)</span>
            <input id="chk-w" class="text-input tabular" type="number" min="100" max="30000" value="$defaultPxW" />
          </label>
          <label style="display:flex;flex-direction:column;gap:4px;">
            <span class="row-meta">Your Artwork Height (px)</span>
            <input id="chk-h" class="text-input tabular" type="number" min="100" max="30000" value="$defaultPxH" />
          </label>
        </div>
        <div id="chk-detail" class="row-meta tabular"></div>
      </section>

      <div style="display:flex;flex-direction:column;gap:10px;color:var(--text-muted);font-size:14px;">
        <p style="margin:0;"><strong style="color:var(--text);">Supported Frame Sizes:</strong> $($p.Downscales).</p>
        <p style="margin:0;"><strong style="color:var(--text);">Why It Matters on Etsy:</strong> $($p.Why)</p>
        <p style="margin:0;"><strong style="color:var(--text);">20 MB Upload Tip:</strong> $($p.Tip)</p>
      </div>

      <!-- FAQ -->
      <div style="border-top:1px solid var(--border);padding-top:14px;display:flex;flex-direction:column;gap:10px;">
        <h2 style="margin:0;font-size:16px;">Frequently Asked Questions</h2>
        <div>
          <div style="font-weight:600;">$($p.FaqQ1)</div>
          <div class="row-meta" style="margin-top:2px;">$($p.FaqA1)</div>
        </div>
        <div>
          <div style="font-weight:600;">$($p.FaqQ2)</div>
          <div class="row-meta" style="margin-top:2px;">$($p.FaqA2)</div>
        </div>
      </div>

      <!-- Studio Conversion CTA -->
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding:16px;border-radius:12px;background:var(--surface-subtle);border:1px solid var(--border);">
        <div>
          <div style="font-weight:700;">Export all 5 Etsy print ratios at 300 DPI automatically</div>
          <div class="row-meta">100% browser-local · &lt;20 MB ZIP auto-cap · Buyer PDF guide &amp; 3× framed mockups</div>
        </div>
        <a href="/" class="btn btn-warm">Package Your Art Free</a>
      </div>
    </article>

    <!-- Internal SEO Cross-Link Hub -->
    <section class="card card-body" style="display:flex;flex-direction:column;gap:10px;">
      <div style="font-weight:600;font-size:13px;">More Etsy 300 DPI Print Size Guides</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        $crossLinks
        <a href="/size-chart.html" class="pill pill-subtle">Full Size Chart</a>
        <a href="/etsy-20mb-guide.html" class="pill pill-subtle">Etsy 20 MB Guide</a>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <span>© 2026 PrintPack Studio · 100% Browser-Local 300 DPI Engine</span>
    <div class="footer-links">
      <a href="/">Studio</a>
      <a href="/size-chart.html">Size Chart</a>
      <a href="/etsy-20mb-guide.html">Etsy 20 MB Guide</a>
      <a href="/terms.html">Terms</a>
      <a href="/privacy.html">Privacy</a>
      <a href="/refund.html">Refund Policy</a>
    </div>
  </footer>

  <script src="/sizes/dpi-checker.js"></script>
</body>
</html>
"@

  Set-Content -LiteralPath (Join-Path $sizesDir $p.Slug) -Value $html -Encoding UTF8
  Write-Output "Generated /sizes/$($p.Slug)"
}

# Regenerate sitemap.xml including all 10 SEO pages
$urls = @(
  @{ loc = "$baseUrl/"; prio = "1.0" },
  @{ loc = "$baseUrl/size-chart.html"; prio = "0.9" },
  @{ loc = "$baseUrl/etsy-20mb-guide.html"; prio = "0.9" }
)
foreach ($p in $pages) {
  $urls += @{ loc = "$baseUrl/sizes/$($p.Slug)"; prio = "0.85" }
}
$urls += @(
  @{ loc = "$baseUrl/terms.html"; prio = "0.3" },
  @{ loc = "$baseUrl/privacy.html"; prio = "0.3" },
  @{ loc = "$baseUrl/refund.html"; prio = "0.3" }
)

$xmlLines = @('<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
foreach ($u in $urls) {
  $xmlLines += "  <url><loc>$($u.loc)</loc><priority>$($u.prio)</priority></url>"
}
$xmlLines += '</urlset>'
Set-Content -LiteralPath (Join-Path $publicDir "sitemap.xml") -Value ($xmlLines -join "`n") -Encoding UTF8
Write-Output "Updated sitemap.xml ($($urls.Count) URLs)"
