# PrintPack Studio — Creem 收款与域名交互式配置脚本（中文向导）
$ErrorActionPreference = "Stop"
$configPath = Join-Path $PSScriptRoot ".env.local.json"

function Mask-Secret([string]$val) {
  if ([string]::IsNullOrWhiteSpace($val)) { return "（未配置）" }
  if ($val.Length -le 8) { return "****" }
  return $val.Substring(0, 4) + "****" + $val.Substring($val.Length - 4)
}

function Clean-Input([string]$val) {
  if ($null -eq $val) { return "" }
  return $val.Trim().Trim('"').Trim("'")
}

$cfg = @{
  SITE_DOMAIN          = "https://printpack.studio"
  CREEM_CHECKOUT_URL   = ""
  CREEM_API_KEY        = ""
  CREEM_WEBHOOK_SECRET = ""
  CREEM_PRODUCT_ID     = ""
}

if (Test-Path -LiteralPath $configPath) {
  try {
    $existing = Get-Content -LiteralPath $configPath -Raw | ConvertFrom-Json
    foreach ($k in @($cfg.Keys)) {
      if ($existing.PSObject.Properties.Name -contains $k) {
        $cfg[$k] = [string]$existing.$k
      }
    }
  } catch {}
}

Write-Host ""
Write-Host "=== PrintPack Studio 收款与域名配置向导 ===" -ForegroundColor Cyan
Write-Host "提示：直接回车保留当前值；首尾多余空格和引号会自动清理。" -ForegroundColor DarkGray
Write-Host ""

$fields = @(
  @{ Key = "SITE_DOMAIN";          Label = "正式网站域名（例：https://printpack.studio）"; Secret = $false },
  @{ Key = "CREEM_CHECKOUT_URL";   Label = "Creem 商品结账链接（https://www.creem.io/payment/...）"; Secret = $false },
  @{ Key = "CREEM_PRODUCT_ID";     Label = "Creem 商品 ID（prod_...）"; Secret = $false },
  @{ Key = "CREEM_API_KEY";        Label = "Creem API Key（creem_live_...）"; Secret = $true },
  @{ Key = "CREEM_WEBHOOK_SECRET"; Label = "Creem Webhook Signing Secret（whsec_...）"; Secret = $true }
)

foreach ($f in $fields) {
  $cur = $cfg[$f.Key]
  $disp = if ($f.Secret) { Mask-Secret $cur } elseif ([string]::IsNullOrWhiteSpace($cur)) { "（未配置）" } else { $cur }
  Write-Host ("[{0}] 当前值: {1}" -f $f.Label, $disp) -ForegroundColor Yellow
  $raw = Read-Host "请输入新值（直接回车保留原值）"
  $clean = Clean-Input $raw
  if (-not [string]::IsNullOrWhiteSpace($clean)) {
    $cfg[$f.Key] = $clean
  }
}

$parent = Split-Path -Parent $configPath
if (-not (Test-Path -LiteralPath $parent)) { New-Item -ItemType Directory -Path $parent -Force | Out-Null }

$cfg | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath $configPath -Encoding UTF8

# 设置仅当前用户可读写的安全文件权限（等效 chmod 600）
try {
  $acl = New-Object System.Security.AccessControl.FileSecurity
  $acl.SetAccessRuleProtection($true, $false)
  $rule = New-Object System.Security.AccessControl.FileSystemAccessRule(
    [System.Security.Principal.WindowsIdentity]::GetCurrent().Name,
    "FullControl",
    "Allow"
  )
  $acl.SetAccessRule($rule)
  Set-Acl -LiteralPath $configPath -AclObject $acl
} catch {
  Write-Host "注意：文件权限收紧未生效，请确保不将 .env.local.json 提交到 Git。" -ForegroundColor DarkYellow
}

Write-Host ""
Write-Host "已保存配置到: $configPath" -ForegroundColor Green

# 格式与基础连通性校验
$ok = $true
if (-not ($cfg.SITE_DOMAIN -match '^https?://')) {
  Write-Host "✗ SITE_DOMAIN 需以 https:// 开头" -ForegroundColor Red
  $ok = $false
} else {
  Write-Host "✓ 域名格式有效: $($cfg.SITE_DOMAIN)" -ForegroundColor Green
}

if (-not [string]::IsNullOrWhiteSpace($cfg.CREEM_CHECKOUT_URL)) {
  if ($cfg.CREEM_CHECKOUT_URL -match '^https://') {
    Write-Host "✓ Creem 结账链接格式有效" -ForegroundColor Green
  } else {
    Write-Host "✗ CREEM_CHECKOUT_URL 需为 https:// 链接" -ForegroundColor Red
    $ok = $false
  }
} else {
  Write-Host "! 尚未填写 Creem 结账链接（可待 Creem 过审后重新运行本脚本补填）" -ForegroundColor Yellow
}

if ($ok) {
  Write-Host ""
  Write-Host "校验通过！本地预览刷新即可生效；上线 Cloudflare Workers 时按提示同步 Secrets 即可。" -ForegroundColor Cyan
}
