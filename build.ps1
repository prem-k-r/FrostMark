$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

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

    $manifestData = Get-Content -Raw (Join-Path $outDir "manifest.json") | ConvertFrom-Json
    $zipPath = Join-Path $dist "frostmark-$($target.Name)-v$($manifestData.version).zip"
    Get-ChildItem -Path $dist -Filter "frostmark-$($target.Name)*.zip" -ErrorAction SilentlyContinue | Remove-Item -Force
    $zipArchive = [System.IO.Compression.ZipFile]::Open(
        $zipPath,
        [System.IO.Compression.ZipArchiveMode]::Create
    )
    try {
        $baseLen = $outDir.TrimEnd('\', '/').Length + 1
        foreach ($file in Get-ChildItem -Path $outDir -Recurse -File) {
            $entryName = $file.FullName.Substring($baseLen).Replace('\', '/')
            [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
                $zipArchive,
                $file.FullName,
                $entryName,
                [System.IO.Compression.CompressionLevel]::Optimal
            ) | Out-Null
        }
    } finally {
        $zipArchive.Dispose()
    }

    Write-Host "Built $($target.Name) -> $outDir ($zipPath)"
}
