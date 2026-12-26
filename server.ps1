param(
  [int]$Port = 18480,
  [string]$Root = (Join-Path $PSScriptRoot "public")
)

$configPath = Join-Path $PSScriptRoot ".env.local.json"

function Read-LocalConfig {
  if (Test-Path -LiteralPath $configPath) {
    try { return (Get-Content -LiteralPath $configPath -Raw | ConvertFrom-Json) } catch {}
  }
  return [pscustomobject]@{
    CREEM_CHECKOUT_URL = ""
    CREEM_API_KEY      = ""
    CREEM_WEBHOOK_SECRET = ""
    SITE_DOMAIN        = "http://127.0.0.1:$Port"
  }
}

$listener = New-Object System.Net.HttpListener
$prefix = "http://127.0.0.1:$Port/"
$listener.Prefixes.Add($prefix)
$listener.Start()
Write-Output "PrintPack Studio running at $prefix (root: $Root)"

$mimeMap = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".mjs"  = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".webp" = "image/webp"
  ".ico"  = "image/x-icon"
  ".pdf"  = "application/pdf"
  ".zip"  = "application/zip"
  ".xml"  = "application/xml; charset=utf-8"
  ".txt"  = "text/plain; charset=utf-8"
}

function Send-Json($res, [int]$status, $obj) {
  $json = ($obj | ConvertTo-Json -Compress -Depth 6)
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
  $res.StatusCode = $status
  $res.ContentType = "application/json; charset=utf-8"
  $res.ContentLength64 = $bytes.Length
  $res.OutputStream.Write($bytes, 0, $bytes.Length)
  $res.Close()
}

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response

    $res.Headers.Add("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
    $res.Headers.Add("Pragma", "no-cache")
    $res.Headers.Add("Expires", "0")

    $path = $req.Url.AbsolutePath

    if ($path -eq "/api/config" -and $req.HttpMethod -eq "GET") {
      $cfg = Read-LocalConfig
      Send-Json $res 200 @{ checkoutUrl = $cfg.CREEM_CHECKOUT_URL; mode = "local" }
      continue
    }

    if ($path -eq "/api/license/verify" -and $req.HttpMethod -eq "POST") {
      $reader = New-Object System.IO.StreamReader($req.InputStream, [System.Text.Encoding]::UTF8)
      $raw = $reader.ReadToEnd()
      $reader.Close()
      $key = ""
      try { $key = (($raw | ConvertFrom-Json).key).Trim().ToUpperInvariant() } catch {}

      if ($key -match '^PP-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$') {
        Send-Json $res 200 @{ valid = $true; tier = "pro"; source = "local-format-check" }
      } else {
        Send-Json $res 400 @{ valid = $false; error = "Invalid key format. Expected PP-XXXX-XXXX-XXXX." }
      }
      continue
    }

    $relPath = [System.Uri]::UnescapeDataString($path.TrimStart('/'))
    if ([string]::IsNullOrWhiteSpace($relPath)) { $relPath = "index.html" }
    $fullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $relPath))
    $rootFull = [System.IO.Path]::GetFullPath($Root)

    if (-not $fullPath.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase)) {
      $res.StatusCode = 403
      $res.Close()
      continue
    }

    if (Test-Path -LiteralPath $fullPath -PathType Container) {
      $fullPath = Join-Path $fullPath "index.html"
    }

    if (Test-Path -LiteralPath $fullPath -PathType Leaf) {
      $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
      $res.ContentType = if ($mimeMap.ContainsKey($ext)) { $mimeMap[$ext] } else { "application/octet-stream" }
      $bytes = [System.IO.File]::ReadAllBytes($fullPath)
      $res.StatusCode = 200
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $res.StatusCode = 404
      $msg = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
      $res.ContentType = "text/plain; charset=utf-8"
      $res.ContentLength64 = $msg.Length
      $res.OutputStream.Write($msg, 0, $msg.Length)
    }
    $res.Close()
  }
} finally {
  $listener.Stop()
  $listener.Close()
}
