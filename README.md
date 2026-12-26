# PrintPack Studio

100% browser-local 300 DPI Etsy printable wall art packager.

## Features
- **True 300 DPI JFIF Metadata**: Pure-JS binary JPEG APP0 density writer.
- **5 Standard Etsy Ratios**: `2:3`, `3:4`, `4:5`, `11×14"`, and `ISO A-Series` with automatic portrait/landscape orientation detection.
- **Etsy 20 MB Auto-Cap**: Adaptive binary-search JPEG quality tuning so every ZIP stays under Etsy's 20 MB upload ceiling.
- **Buyer Print Guide PDF**: Zero-dependency PDF 1.4 size & print instructions generated directly in the browser.
- **3× Framed Gallery Mockups**: `2000×2000 px` Oak Frame, Minimal Black Frame, and "5 Ratios Included" Etsy infographic card.
- **Creem MoR Monetization**: Cloudflare Worker backend for Creem webhook provisioning (`POST /api/creem/webhook`) and Pro license verification (`POST /api/license/verify`).

## Local Preview (No Node/Python Required on Windows)
```powershell
powershell -ExecutionPolicy Bypass -File .\server.ps1 -Port 18480
```
Open `http://127.0.0.1:18480/`.

## Interactive Creem Configuration
```powershell
powershell -ExecutionPolicy Bypass -File .\setup-creem.ps1
```
