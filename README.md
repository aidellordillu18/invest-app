# INvest — Cordova (iOS)

Isi: `www/` (aplikasi, semua library & font sudah lokal → jalan offline), `config.xml`, `res/icon.png`.

## A. Cara tercepat di iPhone TANPA Mac (PWA)
1. Upload isi folder `www/` ke hosting HTTPS (GitHub Pages / Netlify / Vercel).
2. Buka link-nya di Safari iPhone → tombol Share → "Add to Home Screen".
   Tampil layar penuh seperti aplikasi.

## B. Build Cordova asli untuk iPhone (butuh Mac + Xcode)
```bash
npm i -g cordova
cd invest-app
cordova platform add ios
cordova plugin add cordova-plugin-file cordova-plugin-x-socialsharing cordova-plugin-statusbar
cordova prepare ios
open platforms/ios/INvest.xcworkspace
```
Di Xcode: Signing & Capabilities → pilih Team (Apple ID biasa cukup) → ganti Bundle Identifier
kalau bentrok → colok iPhone → Run. Di iPhone: Settings → General → VPN & Device Management → Trust.
Catatan: Apple ID gratis → aplikasi kedaluwarsa tiap 7 hari (tinggal Run lagi).

## C. Android (kalau butuh APK)
```bash
cordova platform add android
cordova plugin add cordova-plugin-file cordova-plugin-x-socialsharing cordova-plugin-statusbar
cordova build android
```

## D. APK tanpa install apa-apa di laptop (GitHub Actions)
1. Buat repo GitHub baru, upload SELURUH isi folder invest-app (termasuk folder `.github`).
2. Tab Actions → "Build APK" → tunggu ±5-8 menit sampai hijau.
3. Klik run-nya → bagian Artifacts → download `INvest-apk` (zip berisi `app-debug.apk`).
4. Kirim ke HP Android, buka, izinkan "Install unknown apps" bila diminta.

Setelah build hijau, buka tab **Releases** (sisi kanan halaman repo) di Chrome HP,
ketuk `app-debug.apk` untuk download langsung (tanpa zip), lalu install.
