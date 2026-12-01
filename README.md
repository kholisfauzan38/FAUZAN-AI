# Kholis AI

Website asisten AI statis berbasis HTML, CSS, dan JavaScript. Tidak membutuhkan Python, Flask, atau server backend.

## Fitur
- Chat AI
- Mode Belajar
- Ringkas teks
- Terjemahan
- Bantuan coding
- Pengaturan API Key melalui tampilan website
- Riwayat percakapan sementara selama halaman terbuka
- Tampilan responsif untuk laptop dan HP

## Model AI
Secara default menggunakan `gemini-3.5-flash-lite` melalui Gemini API `generateContent`. ID model dapat diganti pada bagian konstanta `MODEL` di `script.js` jika Google AI Studio menampilkan model lain yang tersedia untuk project API milikmu.

## Cara menjalankan di VS Code
1. Ekstrak ZIP.
2. Buka folder `Kholis-AI` di VS Code.
3. Buka `index.html` menggunakan ekstensi Live Server, atau buka file tersebut langsung di browser.
4. Tekan tombol **API Key** di bagian kanan atas.
5. Masukkan Gemini API Key milikmu, lalu simpan.
6. Mulai chat atau pilih fitur di sidebar.

Buat Gemini API Key di: https://aistudio.google.com/app/apikey

## Upload ke GitHub Pages
Upload seluruh isi folder ini ke root repository GitHub. Buka **Settings → Pages → Deploy from a branch**, pilih branch `main` dan folder `/ (root)`, lalu Save. Setelah deployment selesai, website dapat dibuka dari URL GitHub Pages repository tersebut.

## Catatan keamanan penting
- Jangan menulis API Key di dalam `script.js`, `index.html`, atau repository GitHub.
- Pengguna memasukkan API Key masing-masing melalui website. Key disimpan di `localStorage` browser perangkat tersebut dan dikirim langsung dari browser ke Google Gemini API.
- `localStorage` bukan tempat penyimpanan rahasia yang aman. Jangan masukkan API Key pribadi di perangkat umum atau perangkat yang dipakai bersama.
- Karena API dipanggil langsung dari browser, pengguna memerlukan koneksi internet dan API Key Gemini yang aktif. Kuota dan biaya (jika ada) mengikuti akun/project Google pemilik key.
- Website statis ini tidak menyembunyikan API Key dari pemilik browser dan tidak menyediakan proteksi backend terhadap penyalahgunaan.
