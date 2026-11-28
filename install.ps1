param(
    [ValidateSet('OpenCode', 'Claude', 'Codex', 'All')]
    [string]$Harness = 'All'
)

$skill = Join-Path $PSScriptRoot 'skills\origami-hero-system'
if (-not (Test-Path $skill)) {
    throw "Skill folder not found: $skill"
}

$targets = @()
switch ($Harness) {
    'OpenCode' { $targets += Join-Path $env:USERPROFILE '.config\opencode\skills' }
    'Claude'   { $targets += Join-Path $env:USERPROFILE '.claude\skills' }
    'Codex'    { $targets += Join-Path $env:USERPROFILE '.codex\skills' }
    'All' {
        $targets += Join-Path $env:USERPROFILE '.config\opencode\skills'
        $targets += Join-Path $env:USERPROFILE '.claude\skills'
        $targets += Join-Path $env:USERPROFILE '.codex\skills'
    }
}

foreach ($target in $targets) {
    New-Item -ItemType Directory -Force -Path $target | Out-Null
    $destination = Join-Path $target 'origami-hero-system'
    Copy-Item -Recurse -Force $skill $destination
    Write-Host "Installed -> $destination"
}

Write-Host "Restart your coding agent so it re-discovers the skill."
