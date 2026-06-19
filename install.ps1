<#
.SYNOPSIS
    Interactive installer for the design-video-render Claude Code skill.
.DESCRIPTION
    Copies the skill files into ~/.claude/skills/design-video-render, installs
    the Node dependencies (Puppeteer + ffmpeg-static + Babel standalone), and
    pre-downloads Chromium so the first real render is fast.

    Prerequisites:
    - Windows 10/11 (macOS works too — use install.sh)
    - Node.js 18+ on PATH
    - Claude Code installed (https://claude.com/claude-code)

.EXAMPLE
    Right-click install.ps1 -> "Run with PowerShell"
.NOTES
    Uninstall : Remove-Item -Recurse -Force "$env:USERPROFILE\.claude\skills\design-video-render"
#>

$ErrorActionPreference = "Stop"
$here = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  design-video-render - Interactive installer" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Repository: https://github.com/Hectelion-SA/claude-design-video-render"
Write-Host ""

# ============================================================
# 1) Check Node.js
# ============================================================
Write-Host "[1/4] Checking Node.js..." -ForegroundColor Yellow
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCmd) {
    Write-Host "  ERROR: Node.js not found on PATH." -ForegroundColor Red
    Write-Host "  Install Node.js 18+ from https://nodejs.org and retry."
    exit 1
}
$nodeVersion = & node --version 2>&1
Write-Host "  Found: Node $nodeVersion ($($nodeCmd.Source))" -ForegroundColor Green

# ============================================================
# 2) Copy skill files into ~/.claude/skills/design-video-render/
# ============================================================
Write-Host "[2/4] Installing skill into Claude Code skills folder..." -ForegroundColor Yellow

$skillsRoot = Join-Path $env:USERPROFILE ".claude\skills"
$skillDest = Join-Path $skillsRoot "design-video-render"

if (-not (Test-Path $skillsRoot)) {
    New-Item -ItemType Directory -Path $skillsRoot -Force | Out-Null
    Write-Host "  Created: $skillsRoot" -ForegroundColor Gray
}

if (Test-Path $skillDest) {
    $ans = Read-Host "  Folder $skillDest already exists. Overwrite skill files? (y/N)"
    if ($ans -ne "y" -and $ans -ne "Y") {
        Write-Host "  Aborted by user." -ForegroundColor Yellow
        exit 0
    }
    Remove-Item -Recurse -Force $skillDest
}
New-Item -ItemType Directory -Path $skillDest -Force | Out-Null

# Copy skill/* (SKILL.md, scripts/)
Copy-Item -Path (Join-Path $here "skill\*") -Destination $skillDest -Recurse -Force
Write-Host "  Copied to: $skillDest" -ForegroundColor Green

# ============================================================
# 3) Install Node dependencies (Puppeteer downloads Chromium here)
# ============================================================
Write-Host "[3/4] Installing Node packages (puppeteer, ffmpeg-static, @babel/standalone)..." -ForegroundColor Yellow
$scriptsDir = Join-Path $skillDest "scripts"
Push-Location $scriptsDir
try {
    & npm install --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ERROR: npm install failed." -ForegroundColor Red
        Write-Host "  Run manually: cd `"$scriptsDir`" ; npm install"
        exit 1
    }
} finally {
    Pop-Location
}
Write-Host "  Dependencies installed (Chromium cached in ~/.cache/puppeteer)." -ForegroundColor Green

# ============================================================
# 4) Done
# ============================================================
Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  Installation complete!" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "To render a Claude Design export, from any Claude Code project run:"
Write-Host "  /design-video-render" -ForegroundColor White
Write-Host ""
Write-Host "Then point it at your export folder. The skill copies scripts/ into the"
Write-Host "export as _render/, adjusts the per-export CONFIG (source file, size,"
Write-Host "duration), and runs build -> render -> encode to produce the .mp4."
Write-Host ""
Write-Host "Skill installed at:"
Write-Host "  $skillDest" -ForegroundColor White
Write-Host ""
Write-Host "Uninstall:"
Write-Host "  Remove-Item -Recurse -Force `"$skillDest`"" -ForegroundColor White
Write-Host ""
