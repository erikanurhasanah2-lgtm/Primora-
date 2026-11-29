# 🧭 PRIME ADVENTURE: Misi Penjelajah Bilangan

Game edukasi petualangan berbasis web untuk belajar **teori bilangan** bagi siswa **SMP kelas VII–IX**.
Siswa menjelajahi lima dunia bersama maskot **Primo**, menyelesaikan misi, mengumpulkan XP & bintang,
membuka level baru, lalu menempuh evaluasi akhir untuk memperoleh sertifikat digital.

## 🎯 Tujuan Pembelajaran

Siswa mampu:
1. Membedakan bilangan prima, komposit, dan bilangan 1.
2. Menentukan bilangan prima dengan **Saringan Eratosthenes**.
3. Menentukan faktor, faktor prima, dan **faktorisasi prima** (pohon faktor & pembagian berulang).
4. Memahami **Teorema Dasar Aritmatika** (faktorisasi prima tunggal).
5. Melakukan **uji primalitas** dengan pembagi prima ≤ √n.

## 🌍 Lima Dunia

| Dunia | Materi | Contoh misi |
|---|---|---|
| 🌲 Hutan Bilangan Prima | Bilangan, prima, komposit, 1 & 2 | Memilih bilangan prima 1–20, drag & drop prima/komposit, teka-teki |
| 🕳️ Gua Saringan Eratosthenes | Sejarah & langkah saringan, batas √n | Simulasi 1–100 (mulai/jeda/maju/mundur/ulang/hasil), menyaring 1–30, 1–50, 1–100 |
| ⛰️ Lembah Faktorisasi | Faktor, kelipatan, pohon faktor, pangkat, pembagian berulang | Menyusun pohon faktor 12, 18, 36, 100, 360; tangga pembagian 48, 60, 120 |
| 🏰 Kerajaan Teori Dasar Aritmatika | Teorema Dasar Aritmatika | Penyusun pangkat, **kode rahasia kerajaan**, teka-teki teorema |
| 🗼 Menara Uji Primalitas | Uji pembagi, batas √n | Uji 29, 91, 97, 143, 211 langkah demi langkah; temukan kesalahan |

Setiap dunia memiliki materi (slide + animasi interaktif), misi utama berurutan, dan **misi tambahan** opsional.

## ✨ Fitur

- **Login & registrasi** (validasi, tampilkan/sembunyikan password, password di-hash SHA-256 + salt).
- **Dashboard**: sapaan Primo, level, XP, bintang, progres, daftar dunia, lencana, tantangan harian.
- **Peta petualangan**: Primo berjalan ke dunia aktif, pintu dunia terbuka saat dunia baru terbuka.
- **Sistem game**: XP, 1–3 bintang per misi, 5 tingkatan pemain (Penjelajah Angka → Penjaga Kerajaan Bilangan),
  13 lencana, bonus dunia, tantangan harian (soal berganti setiap hari).
- **Nyawa yang ramah**: 3 hati per misi; jika habis, Primo mengisi ulang (bintang maksimal menjadi 2) — siswa tidak gagal.
- **12 jenis soal**: pilihan ganda, benar/salah, isian, memilih bilangan, drag & drop (mouse & layar sentuh),
  menyaring papan bilangan, pohon faktor, pembagian berulang, penyusun pangkat, kode rahasia, uji primalitas, temukan kesalahan.
  Tingkat kesulitan mudah/sedang/sulit, umpan balik langsung, petunjuk, dan pembahasan.
- **Pemeriksa faktorisasi** menerima urutan bebas dan berbagai penulisan (`2 × 2 × 3`, `3*2^2`, `2²×3`, `2.2.3`).
- **Audio nyata** (tanpa file): musik latar & efek suara disintesis dengan Web Audio API; suara Primo berbahasa
  Indonesia dengan Web Speech API. Musik/efek/suara dapat dimatikan dan diatur volumenya; suara tidak bertumpuk.
- **Evaluasi akhir** 20 soal (5 topik), nilai 0–100, KKM 70, pembahasan per soal, **sertifikat digital** (unduh PNG / cetak).
- **Profil**: statistik, dunia selesai, lencana, nilai evaluasi, riwayat permainan, logout, reset progres (dengan konfirmasi).
- Responsif untuk laptop, tablet, dan HP; menghormati pengaturan *reduced motion*.

## 📲 Memasang Aplikasi (PWA)

Setelah dibuka dari alamat web (https), aplikasi bisa **dipasang** seperti aplikasi biasa dan tetap bisa dibuka **offline**:
- **Android / laptop (Chrome, Edge):** tekan tombol **📲 Pasang Aplikasi** di aplikasi, atau menu ⋮ → *Instal aplikasi*.
- **iPhone / iPad (Safari):** tombol *Bagikan* → *Tambah ke Layar Utama*.

Pemasangan tidak berfungsi jika `index.html` dibuka langsung dari file (`file://`).

## 🛠️ Teknologi

HTML5, CSS3, dan JavaScript murni (tanpa framework, tanpa proses build, tanpa dependensi).
Web Audio API, Web Speech API, Canvas API, LocalStorage.

## ▶️ Cara Menjalankan

**Cara 1 — langsung:** klik dua kali `index.html` (buka di Chrome/Edge/Firefox).

**Cara 2 — Visual Studio Code (disarankan):**
1. Buka folder proyek di VS Code (`File → Open Folder`).
2. Pasang ekstensi **Live Server** (VS Code akan menyarankannya otomatis).
3. Klik kanan `index.html` → **Open with Live Server**.

**Cara 3 — server lokal lain:** `python -m http.server 8000` lalu buka `http://localhost:8000`.

> Musik dimulai setelah klik pertama (kebijakan autoplay peramban). Suara Primo memakai suara bahasa
> Indonesia bawaan perangkat; jika tidak tersedia, peramban memakai suara lain.

## ✅ Pengujian

Buka `tests/test.html` di peramban. Lebih dari 800 pemeriksaan otomatis dijalankan:
- algoritma `isPrime`, Saringan Eratosthenes, faktorisasi prima, dan uji primalitas dibandingkan dengan metode naif (hingga 5000);
- validasi semua kunci jawaban konten & evaluasi;
- simulasi menyelesaikan **setiap soal** di semua misi (termasuk papan saringan, pohon faktor, pembagian berulang);
- alur aplikasi: daftar → login → materi → tamat → evaluasi → sertifikat → reset.

Data LocalStorage asli dicadangkan dan dipulihkan setelah pengujian.

## 📁 Struktur Folder

```
├── index.html              # Halaman utama (memuat semua skrip)
├── css/style.css           # Seluruh tampilan & animasi
├── assets/favicon.svg
├── js/
│   ├── core/               # math.js (teori bilangan), storage.js (akun & progres), audio.js, game.js
│   ├── ui/                 # dom.js, primo.js (maskot SVG), effects.js (modal, konfeti, toast)
│   ├── tasks/              # jenis soal: basic, sieve, factor, primality
│   ├── content/            # world1–5.js (materi & misi), evaluation.js (20 soal + tantangan harian)
│   ├── pages/              # auth, home, map (+dunia), mission, runner, evaluation (+sertifikat), profile
│   └── app.js              # router & navigasi
├── tests/                  # test.html + test.js
└── .github/workflows/pages.yml   # publikasi otomatis ke GitHub Pages
```

**Menambah soal:** tambahkan objek ke array `tasks` di `js/content/worldN.js`, misalnya
`{ type: 'input', difficulty: 'sedang', q: 'Pertanyaan…', answer: 42, explain: 'Pembahasan…' }`.

## 🔒 Catatan Keamanan & Data

Ini **prototipe**: akun dan progres disimpan di LocalStorage perangkat masing-masing, bukan di server, dan
tidak ada data siswa yang ikut terunggah ke repository. Semua akses data melewati `PA.auth` dan `PA.store`
(`js/core/storage.js`) yang sudah berbentuk asinkron, sehingga dapat diganti dengan backend sungguhan
(Firebase, Supabase, atau REST API) tanpa mengubah halaman. Untuk pemakaian nyata, autentikasi **wajib**
dipindahkan ke server.

## 🌐 Publikasi (GitHub Pages)

Workflow `.github/workflows/pages.yml` menerbitkan aplikasi setiap kali ada push ke cabang `main`.
Aktifkan sekali di GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
Alamatnya nanti: `https://erikanurhasanah2-lgtm.github.io/Primora-/`.

---
Dibuat untuk pembelajaran matematika SMP — Teori Bilangan. 🧮
