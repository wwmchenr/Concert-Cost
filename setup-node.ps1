# Downloads Node.js into .tools/node so start-dev.bat works without a global install.
$ErrorActionPreference = "Stop"
$projectRoot = $PSScriptRoot
$toolsDir = Join-Path $projectRoot ".tools"
$zipPath = Join-Path $env:TEMP "node-win-x64.zip"
$nodeVersion = "v22.15.0"
$extractedName = "node-$nodeVersion-win-x64"
$dest = Join-Path $toolsDir "node"

if (Test-Path (Join-Path $dest "node.exe")) {
  Write-Host "Node already installed in .tools\node"
  exit 0
}

Write-Host "Downloading Node.js $nodeVersion..."
$url = "https://nodejs.org/dist/$nodeVersion/node-$nodeVersion-win-x64.zip"
Invoke-WebRequest -Uri $url -OutFile $zipPath -UseBasicParsing

Write-Host "Extracting..."
New-Item -ItemType Directory -Force -Path $toolsDir | Out-Null
Expand-Archive -Path $zipPath -DestinationPath $toolsDir -Force
Rename-Item -Path (Join-Path $toolsDir $extractedName) -NewName "node" -Force
Remove-Item $zipPath -Force -ErrorAction SilentlyContinue

Write-Host "Done. Double-click start-dev.bat to run the app."
