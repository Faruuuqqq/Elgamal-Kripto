# ElGamal Lab

ElGamal Lab adalah aplikasi web untuk belajar cara kerja enkripsi kunci publik ElGamal. Aplikasi ini membangkitkan pasangan kunci, mengenkripsi pesan, mendekripsi pesan tersandi, dan menampilkan setiap langkah perhitungannya.

Semua perhitungan berjalan di browser: tidak ada server, tidak ada data yang dikirim, dan tidak ada library kriptografi pihak ketiga. Algoritma serta aritmetika BigInt ditulis sendiri agar prosesnya bisa diperiksa baris per baris.

Proyek ini disusun untuk Praktikum Kriptografi 2026 dan hanya untuk tujuan edukasi.

## Apa itu ElGamal?

ElGamal adalah salah satu skema enkripsi kunci publik. Setiap orang memegang dua kunci: kunci publik yang boleh dibagikan untuk mengunci pesan, dan kunci privat yang disimpan untuk membukanya.

Kunci publik aman diketahui orang lain karena memulihkan kunci privat dari sana menuntut penyelesaian logaritma diskret, yaitu menebak pangkat yang dipakai. Pada modulus yang besar, perhitungan itu sangat berat.

Aplikasi ini memperlihatkan seluruh proses tersebut, termasuk angka-angka antara yang biasanya disembunyikan oleh pustaka kriptografi siap pakai.

## Tim penyusun

| Nama | NPM | Bagian |
| --- | --- | --- |
| Achmad Faruq Mahdison | 140810240080 | Inti algoritma dan aritmetika modular |
| Aliya Zahra Nurazizah | 140810240081 | Antarmuka, visualisasi perhitungan, aplikasi mandiri |
| Muhammad Razky Nur | 140810240035 | Pengujian, evaluasi keamanan, dokumentasi |

## Menjalankan

### Tanpa instalasi

Buka `offline.html` di browser modern. Berkas itu sudah memuat seluruh kode, CSS, dan diagram, sehingga tidak membutuhkan npm, internet, atau server.

Sebagian browser membatasi berkas lokal. Jika halaman tidak tampil, jalankan server statis dari folder proyek:

```bash
python3 -m http.server 8000
```

lalu buka `http://localhost:8000/offline.html`.

### Versi pengembangan

Membutuhkan Node.js 22.13 atau lebih baru.

```bash
npm install
npm run dev      # server pengembangan
npm test         # menjalankan 18 pengujian
npm run build    # pemeriksaan tipe dan build produksi
```

`npm test` memakai test runner bawaan Node dan dapat dijalankan tanpa `npm install`.

Jika inti algoritma atau UI offline diubah, bangun ulang berkas mandiri dengan:

```bash
node scripts/build-offline.cjs
```

## Fitur

- **Pembangkitan kunci** dari prima `p`, generator `g`, dan private key `x`. `x` dapat diisi manual atau diambil dari CSPRNG.
- **Enkripsi dan dekripsi** dalam dua mode: bilangan bulat dan teks UTF-8. Mode teks memecah pesan menjadi blok per byte dan menerima panjang 1 sampai 2.048 byte.
- **Jejak perhitungan (trace)** berisi rumus, substitusi nilai, tabel square-and-multiply, tabel Extended Euclidean, dan verifikasi invers modular.
- **Test vector** berisi empat kasus acuan beserta perbandingan nilai yang diharapkan dan nilai aktual.
- **Security Lab** berisi empat eksperimen: enkripsi teracak, penggunaan ulang `k`, parameter lemah, dan manipulasi ciphertext.
- **Tampilan** responsif dengan mode terang dan gelap.

## Mencoba dalam satu menit

1. Buka halaman **Key Generation**, pilih preset *Integer / p23*, lalu klik **Generate key pair**. Dengan `p = 23`, `g = 5`, `x = 6`, diperoleh `y = 8`.
2. Lanjut ke **Encryption**. Preset sudah mengisi `m = 13` dan `k = 3`. Hasilnya `[["10","9"]]`.
3. Lanjut ke **Decryption**, klik **Decrypt**. Hasilnya kembali `13`. Buka rincian pada trace untuk melihat tabel square-and-multiply dan Extended Euclidean.
4. Pilih preset *UTF-8 / p257* untuk mencoba teks non-ASCII. Setiap byte dipetakan menjadi `m = byte + 1` dan dienkripsi dengan `k` acak yang berbeda per blok.
5. Buka **Test Vectors** lalu klik **Run tests**, dan **Security Lab** lalu klik **Run experiments**.

## Struktur berkas

```
src/
  core/
    elgamal.ts        aritmetika modular, validasi, kunci, enkripsi, dekripsi, encoding, trace
    experiments.ts    test vector latihan dan eksperimen keamanan
  main.tsx            antarmuka React
  style.css           stylesheet
tests/
  core.test.ts        18 pengujian inti
scripts/
  offline-ui.js       antarmuka versi mandiri
  build-offline.cjs   pembangun offline.html
  diagram.svg         diagram untuk versi mandiri
index.html            entri versi React
offline.html          hasil build mandiri
```

## Pengujian

Delapan belas pengujian mencakup operasi modular, uji primalitas dan generator, invers modular, round-trip enkripsi dan dekripsi, encoding UTF-8 (termasuk karakter Unicode), penolakan input tidak valid, format JSON, rentang bilangan acak, serta ketepatan trace dan hasil eksperimen.

Salah satu pengujian menjalankan seluruh kombinasi `x`, `m`, dan `k` pada `p = 23`, yaitu 21 × 22 × 21 = 9.702 kombinasi, dan memastikan setiap pesan kembali setelah dekripsi.

## Istilah

| Simbol | Arti |
| --- | --- |
| `p` | bilangan prima yang menjadi modulus grup |
| `g` | generator (primitive root) dari grup modulo `p` |
| `x` | kunci privat, dipilih dari 1 sampai `p − 2` |
| `y` | kunci publik, dihitung sebagai `g^x mod p` |
| `k` | bilangan acak sesi, dipakai sekali untuk setiap enkripsi |
| `m` | pesan yang sudah diubah menjadi bilangan |
| `c₁`, `c₂` | dua bagian pesan tersandi |
| `s` | shared secret, dihitung oleh kedua pihak |

## Batasan

Ini implementasi textbook ElGamal untuk pembelajaran. Beberapa hal yang perlu diketahui sebelum memakainya:

- **Modulus dibatasi** pada 5 sampai 4.294.967.295 agar uji primalitas dan faktorisasi `p − 1` tetap cepat. Batas ini jauh dari ukuran yang aman.
- **Trace menampilkan nilai rahasia**, termasuk `x`, `k`, dan shared secret. Jangan memakai data sensitif.
- **Tidak ada autentikasi maupun integritas.** Ciphertext dapat diubah dan tetap terdekripsi menjadi pesan lain tanpa peringatan.
- **Tidak ada klaim IND-CPA** dan tidak ada perlindungan terhadap side-channel.
- **Grup yang dipakai** adalah grup perkalian penuh modulo prima dengan generator primitive root, bukan subgrup berorde prima.
- **CSPRNG dengan rejection sampling** mengurangi bias pemilihan bilangan, tetapi tidak menjamin `k` tidak pernah berulang.
- **Test vector bersifat latihan**, bukan test vector resmi dari Panduan Project.

## Riwayat versi

- **v0.1** Implementasi inti ElGamal, aritmetika modular, dan antarmuka dasar.
- **v0.2** Tata letak engineering sheet, trace rinci, tema terang dan gelap, serta versi mandiri.
- **v0.3** Test vector, Security Lab, dan 18 pengujian otomatis.

## Referensi

- T. ElGamal, "A Public Key Cryptosystem and a Signature Scheme Based on Discrete Logarithms," *IEEE Transactions on Information Theory*, vol. 31, no. 4, 1985.
- J. Hoffstein, J. Pipher, J. H. Silverman, *An Introduction to Mathematical Cryptography*, 2nd ed., Springer, 2014.
- A. J. Menezes, P. C. van Oorschot, S. A. Vanstone, *Handbook of Applied Cryptography*, CRC Press, 1996.
