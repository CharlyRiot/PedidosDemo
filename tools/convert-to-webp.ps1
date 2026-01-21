param(
  [string]$InputDir = "src/img",
  [int]$Quality = 82,
  [switch]$Recurse
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path $InputDir)) {
  Write-Host "Input directory not found: $InputDir"
  exit 1
}

function Get-Encoder {
  if (Get-Command magick -ErrorAction SilentlyContinue) { return "magick" }
  if (Get-Command cwebp -ErrorAction SilentlyContinue) { return "cwebp" }
  if (Get-Command ffmpeg -ErrorAction SilentlyContinue) { return "ffmpeg" }
  return $null
}

$encoder = Get-Encoder
if (-not $encoder) {
  Write-Host "No encoder found. Install one of: ImageMagick (magick), cwebp, or ffmpeg."
  Write-Host "Then re-run this script."
  exit 2
}

$searchOption = if ($Recurse) { "AllDirectories" } else { "TopDirectoryOnly" }
$files = Get-ChildItem -Path $InputDir -File -Include *.jpg, *.jpeg, *.png -Recurse:$Recurse

if ($files.Count -eq 0) {
  Write-Host "No .jpg/.jpeg/.png files found in $InputDir"
  exit 0
}

foreach ($file in $files) {
  $outPath = [System.IO.Path]::ChangeExtension($file.FullName, ".webp")
  Write-Host "Converting $($file.FullName) -> $outPath"

  switch ($encoder) {
    "magick" {
      magick $file.FullName -quality $Quality $outPath
    }
    "cwebp" {
      cwebp -q $Quality $file.FullName -o $outPath
    }
    "ffmpeg" {
      ffmpeg -y -i $file.FullName -c:v libwebp -quality $Quality $outPath
    }
  }
}

Write-Host "Done."
