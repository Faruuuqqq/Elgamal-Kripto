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

## v0.2 — Engineering sheet & expanded trace

- Design adapted from the supplied ArtCraft DESIGN.md: warm paper, 1px rules, sharp corners, mono labels, sticky top navigation and numbered chapter bar, blue scroll indicator, light/dark themes. The orbit is a compact static mathematical drafting diagram rather than the source site's 3D marketing hero. Font families use locally installed fonts or system fallbacks; no font files are bundled.
- Trace opens expanded by default. It includes symbolic equations, substitutions, explanations, binary exponent, square-and-multiply tables, EEA quotient and Bézout-coefficient tables, modular reduction and inverse verification. Data is produced by the real core functions. Expand/collapse all controls are available.
- Mode text traces the first UTF-8 byte (one block); subsequent blocks are processed with independent random k. Small groups may repeat k by chance. Trace discloses secrets; educational use only.
- Regenerate standalone: `node scripts/build-offline.cjs` after installing dependencies. Official test vectors and encoding rules remain pending the separate Panduan Project.

## v0.3 — Test vectors & security lab

Each exercise vector includes input parameters, expected/actual values, exact serialized comparison for ciphertext, and trace from the actual operation. Expand/collapse individual tests or all tests. The Security Lab renders mathematical tuples, outcome values and findings in structured grids rather than inline JSON. The core encryption/decryption behavior is unchanged. The official guide is still pending.

Verification v0.3: 18/18 Node tests pass. Standalone Chromium verified: all four vector previews, expand/collapse, actual trace tables, raw JSON, security results, dark mode, and mobile width. React TSX syntax checked; full React dependency build not verified here. Use `npm install && npm run build` locally.
