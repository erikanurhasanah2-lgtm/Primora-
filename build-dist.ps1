# =========================================================
# PRIME ADVENTURE — Membuat versi siap-unggah di folder "dist"
# Semua CSS & JavaScript digabung ke dalam SATU index.html,
# sehingga aman diunggah ke GitHub tanpa struktur folder.
# Jalankan: klik kanan file ini -> "Run with PowerShell"
# =========================================================
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$dist = Join-Path $root 'dist'
if (Test-Path $dist) { Remove-Item $dist -Recurse -Force }
New-Item -ItemType Directory $dist | Out-Null
$utf8 = New-Object System.Text.UTF8Encoding($false)

$html = [IO.File]::ReadAllText((Join-Path $root 'index.html'), $utf8)

# CSS -> <style>
$css = [IO.File]::ReadAllText((Join-Path $root 'css\style.css'), $utf8)
$html = $html.Replace('<link rel="stylesheet" href="css/style.css">', "<style>`n$css`n</style>")

# Setiap <script src="js/..."> -> <script> isi file </script>
$matches = [regex]::Matches($html, '<script src="(js/[^"]+)"></script>')
foreach ($m in $matches) {
  $code = [IO.File]::ReadAllText((Join-Path $root ($m.Groups[1].Value -replace '/', '\')), $utf8)
  if ($code -match '</script') { throw "File $($m.Groups[1].Value) berisi teks </script>" }
  $html = $html.Replace($m.Value, "<script>/* $($m.Groups[1].Value) */`n$code`n</script>")
}

# Ikon tanpa folder
$html = $html.Replace('href="assets/favicon.svg"', 'href="favicon.svg"').Replace('href="assets/icon-192.png"', 'href="icon-192.png"')
[IO.File]::WriteAllText((Join-Path $dist 'index.html'), $html, $utf8)

foreach ($f in 'favicon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png') { Copy-Item (Join-Path $root "assets\$f") $dist }
New-Item -ItemType File (Join-Path $dist '.nojekyll') | Out-Null

$manifest = [IO.File]::ReadAllText((Join-Path $root 'manifest.webmanifest'), $utf8).Replace('assets/', '')
[IO.File]::WriteAllText((Join-Path $dist 'manifest.webmanifest'), $manifest, $utf8)

$version = 'pa-' + (Get-Date -Format 'yyyyMMddHHmm')
$sw = @"
/* PRIME ADVENTURE — Service Worker (versi satu file) */
const VERSION = '$version';
const FILES = ['./', './index.html', './manifest.webmanifest', './favicon.svg', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined))));
});
"@
[IO.File]::WriteAllText((Join-Path $dist 'sw.js'), $sw, $utf8)

Write-Host "Selesai! Unggah SEMUA isi folder dist ke GitHub:" -ForegroundColor Green
Get-ChildItem $dist -Force | ForEach-Object { Write-Host ("  " + $_.Name + "  (" + [math]::Round($_.Length / 1KB) + " KB)") }
