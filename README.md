# ElGamal Lab — v0.3

Aplikasi praktikum kriptografi client-side. Implementasi textbook ElGamal dan operasi matematika ditulis sendiri; tidak menggunakan library kriptografi instan. Hanya untuk edukasi, bukan produksi.

## Menjalankan

**Offline:** buka `offline.html` menggunakan browser modern. Tidak membutuhkan npm, internet, atau server. Jika browser lokal membatasi file, gunakan `python3 -m http.server 8000` di folder proyek lalu akses `http://localhost:8000/offline.html`.

**React + TypeScript:** gunakan Node.js 22.13+ dan npm.

```bash
npm install
npm run dev
npm test
npm run build
```

`npm test` menggunakan Node test runner bawaan dan dapat dijalankan tanpa instalasi dependency pada Node 22.13+. Untuk membuat ulang offline HTML setelah mengubah core atau UI offline: `node scripts/build-offline.cjs` setelah `npm install`.

## Demo

1. Klik **Preset integer**; buka **Key Generation** dan klik Generate key pair. p=23, g=5, x=6 → y=8.
2. Continue to Encryption; preset menetapkan m=13, k=3 manual. Encrypt → `[["10","9"]]`.
3. Continue to Decryption; Decrypt → 13. Buka rincian square-and-multiply dan Extended Euclidean pada trace.
4. Klik **Preset UTF-8** dan gunakan Encryption → Decryption untuk teks Unicode. Setiap byte dipetakan menjadi m=byte+1, lalu dienkripsi menggunakan k acak independen.
5. Test Vectors → Run tests. Security Lab → Run experiments.

## Struktur

- `src/core/elgamal.ts`: BigInt math, validasi prima/generator, CSPRNG sampling, key generation, encryption/decryption, encoding, trace.
- `src/core/experiments.ts`: empat contoh vector latihan dan eksperimen keamanan dengan data dummy.
- `src/main.tsx`, `src/style.css`: React GUI dan stylesheet.
- `tests/core.test.ts`: 13 pengujian inti menggunakan Node test runner.
- `scripts/offline-ui.js`, `scripts/build-offline.cjs`: GUI offline yang menggunakan core TypeScript yang sama.
- `offline.html`: hasil build offline, seluruh kode dan CSS tertanam.

## Keterbatasan dan requirement pending

Slide Pertemuan 12 merujuk pada Panduan Project terpisah, khususnya Bagian 4 untuk test vector. Panduan belum tersedia; vector latihan tidak diklaim sebagai vector resmi. Encoding, padding dan detail khusus algoritma perlu disesuaikan setelah panduan tersedia. Rentang p dibatasi 5–4.294.967.295 agar trial division dan faktorisasi p−1 praktis untuk GUI edukasi. Mode teks p≥257, maksimal 2048 byte. Grup yang digunakan adalah grup perkalian penuh modulo prima dengan generator primitive root; tidak mengklaim IND-CPA, autentikasi, integritas, keamanan parameter, atau ketahanan side-channel. Trace menampilkan x/k/shared secret. Jangan gunakan data sensitif. CSPRNG dengan rejection sampling mengurangi bias, bukan menjamin tidak terjadi pengulangan k. Semua ciphertext diserialisasikan sebagai pasangan string desimal.

## Status verifikasi

13/13 Node tests lulus, termasuk 9.702 kombinasi round-trip grup kecil. Core dan experiments lolos TypeScript strict check. GUI offline diuji dengan Chromium melalui Playwright `set_content` (key generation, integer dan UTF-8 round-trip, vector latihan 4/4, security lab); akses navigasi file/localhost dibatasi kebijakan lingkungan pengujian. Instalasi npm gagal karena DNS registry tidak tersedia, sehingga React build dan pengujian UI React masih perlu dilakukan di perangkat pengguna.
