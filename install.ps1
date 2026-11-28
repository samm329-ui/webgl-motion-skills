param(
    [ValidateSet('OpenCode', 'Claude', 'Codex', 'Cursor', 'Gemini', 'Qwen', 'Antigravity', 'Windsurf', 'Cline', 'Qoder', 'All')]
    [string]$Harness = 'All',
    [string]$Target
)

$skill = Join-Path $PSScriptRoot 'skills\origami-hero-system'
if (-not (Test-Path $skill)) {
    throw "Skill folder not found: $skill"
}

$dirs = [ordered]@{
    OpenCode    = Join-Path $env:USERPROFILE '.config\opencode\skills'
    Claude      = Join-Path $env:USERPROFILE '.claude\skills'
    Codex       = Join-Path $env:USERPROFILE '.codex\skills'
    Cursor      = Join-Path $env:USERPROFILE '.cursor\skills'
    Gemini      = Join-Path $env:USERPROFILE '.gemini\skills'
    Qwen        = Join-Path $env:USERPROFILE '.qwen\skills'
    Antigravity = Join-Path $env:USERPROFILE '.antigravity\skills'
    Windsurf    = Join-Path $env:USERPROFILE '.windsurf\skills'
    Cline       = Join-Path $env:USERPROFILE '.cline\skills'
    Qoder       = Join-Path $env:USERPROFILE '.qoder\skills'
}

$names = if ($Harness -eq 'All') { $dirs.Keys } else { @($Harness) }

foreach ($name in $names) {
    $destination = Join-Path $dirs[$name] 'origami-hero-system'
    New-Item -ItemType Directory -Force -Path $dirs[$name] | Out-Null
    Copy-Item -Recurse -Force $skill $destination
    Write-Host "Installed -> $destination"
}

if ($Target) {
    $destination = Join-Path $Target 'origami-hero-system'
    New-Item -ItemType Directory -Force -Path $Target | Out-Null
    Copy-Item -Recurse -Force $skill $destination
    Write-Host "Installed -> $destination"
}

Write-Host "Restart your coding agent so it re-discovers the skill."
