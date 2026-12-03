# سكريبت نسخ ملفات تطبيق المسجد إلى أصول مشروع Android TV قبل بناء الـ APK
$src = Split-Path -Parent $PSScriptRoot
$dst = Join-Path $PSScriptRoot "app\src\main\assets\www"
New-Item -ItemType Directory -Force -Path $dst | Out-Null
Copy-Item (Join-Path $src "index.html") $dst -Force
Copy-Item (Join-Path $src "manifest.json") $dst -Force
Copy-Item (Join-Path $src "css") $dst -Recurse -Force
Copy-Item (Join-Path $src "js") $dst -Recurse -Force
Copy-Item (Join-Path $src "assets") $dst -Recurse -Force
Write-Host "Synced Mosque TV assets to Android TV project: $dst" -ForegroundColor Green
