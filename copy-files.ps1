$sourcePath = "e:\Study 2025\HairSalon\code\frontend\src"
$destPath = "e:\Study 2025\HairSalon\packages\shared-frontend\src"

$files = Get-ChildItem -Path $sourcePath -Recurse -File
$count = 0

foreach ($file in $files) {
    $relativePath = $file.FullName.Substring($sourcePath.Length)
    $destFilePath = $destPath + $relativePath
    $destDir = Split-Path $destFilePath -Parent

    if (!(Test-Path $destDir)) {
        New-Item -ItemType Directory -Path $destDir -Force | Out-Null
    }

    # Skip App.jsx and api.js since we created new versions
    if ($file.Name -ne "App.jsx" -and $file.Name -ne "api.js") {
        Copy-Item -Path $file.FullName -Destination $destFilePath -Force
        $count++
    }
}

Write-Host "Copied $count files to $destPath"
