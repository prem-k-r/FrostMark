$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$dist = Join-Path $root "dist"
$minifyScript = Join-Path $root "minify.mjs"
$hasNode = [bool](Get-Command node -ErrorAction SilentlyContinue)

$targets = @(
    @{ Name = "chrome"; Manifest = "manifest.json" },
    @{ Name = "firefox"; Manifest = "manifest.firefox.json" },
    @{ Name = "opera"; Manifest = "manifest.opera.json" }
)

$copyItems = @("_locales", "icons", "scripts", "styles", "background.js", "sidebar.html")

foreach ($target in $targets) {
    $outDir = Join-Path $dist $target.Name
    if (Test-Path $outDir) {
        Remove-Item -Recurse -Force $outDir
    }
    New-Item -ItemType Directory -Force -Path $outDir | Out-Null

    foreach ($item in $copyItems) {
        $src = Join-Path $root $item
        if (Test-Path $src) {
            Copy-Item -Recurse -Force $src (Join-Path $outDir $item)
        }
    }

    Copy-Item -Force (Join-Path $root $target.Manifest) (Join-Path $outDir "manifest.json")

    if ($hasNode -and (Test-Path $minifyScript)) {
        node $minifyScript $outDir
        if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    }

    Write-Host "Built $($target.Name) -> $outDir"
}
