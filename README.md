# Tugas Web

Front-end aplikasi Daftar Tugas (pertemuan terakhir Hitlab): HTML + Vanilla JavaScript + Pure CSS, tanpa build, tanpa dependensi. Data diambil dan dikirim ke API Express (repo `tugas-api`, di Vercel); database-nya di Supabase (repo `tugas-db`).

Kalau kalian perhatikan: kode ini pola lama semua — pegang elemen, pasang event, `fetch`, render ulang. Tidak ada satu konsep baru pun dari empat pertemuan; yang baru hanyalah arsitektur di belakangnya.

## 1. Struktur

```
├── index.html       halaman + kerangka UI
├── css/style.css    seluruh tampilan (Pure CSS)
├── js/config.js     SATU tempat mengatur alamat API
├── js/app.js        seluruh logika (Vanilla JS)
└── netlify.toml     memberi tahu Netlify: situs statis, publish dari akar
```

## 2. Menjalankan lokal

Prasyarat: API sudah jalan lokal (`tugas-api`, `npm run dev`).

1. Buka `js/config.js`, pastikan mengarah ke server lokal:
   ```js
   const API_URL = "http://localhost:3000/api";
   ```
2. Jalankan halaman lewat server statis, jangan buka file langsung (`file://`). Pilih salah satu:
   - VS Code + ekstensi Live Server: klik kanan `index.html` → Open with Live Server, atau
   - `npx serve .` atau `python -m http.server`
3. Buka halamannya: status harus berwarna hijau ("N tugas dimuat") dan 4 tugas awal tampil.

## 3. Ubah alamat API sebelum deploy

Setelah API di-deploy ke Vercel dan alamatnya kalian punya (misalnya `https://tugas-api-xxxx.vercel.app`):

1. Edit `js/config.js`:
   ```js
   const API_URL = "https://tugas-api-xxxx.vercel.app/api";
   ```
   Wajib `https://` — halaman Netlify dijalankan lewat HTTPS, dan browser menolak memanggil alamat `http://` dari halaman HTTPS (mixed content).
2. Commit dan push (lihat bagian berikutnya).

## 4. Push ke GitHub

Buat repo kosong bernama `tugas-web` di GitHub, lalu:

```bash
git remote add origin https://github.com/USERNAME/tugas-web.git
git push -u origin main
```

Kalau memakai GitHub CLI: `gh repo create tugas-web --public --source . --push`

## 5. Deploy ke Netlify

Cara utama — import dari Git (deploy otomatis setiap push):

1. Masuk ke netlify.com dengan akun GitHub → **Add new site** → **Import an existing project**.
2. Pilih GitHub → repo `tugas-web`.
3. Build command: kosongkan. Publish directory: `.` (sudah terisi otomatis dari `netlify.toml`). Tekan **Deploy**.
4. Setelah selesai kalian dapat alamat, misalnya `https://tugas-web-xxxx.netlify.app`. Buka: tugas-tugas awal harus tampil.

Cara cepat tanpa Git — drag and drop: buka `app.netlify.com/drop`, seret folder `tugas-web` ke situ. Cocok untuk uji cepat; kelemahannya, setiap perubahan harus diseret ulang.

## 6. Setelah semua jalan: kunci CORS (opsional tapi bagus)

Sekarang alamat Netlify sudah diketahui. Di Vercel (`tugas-api`):

1. Settings → Environment Variables → perbarui `CORS_ORIGIN` menjadi:
   ```
   https://NAMA-SITUS.netlify.app,http://localhost:5500
   ```
2. Deployments → deploy terbaru → **Redeploy**.

Setelah itu, hanya front-end kalian yang boleh memanggil API ini.

## 7. Pemecahan masalah

| Gejala | Penyebab paling sering | Obat |
| --- | --- | --- |
| Status merah "Gagal mengambil data" | `API_URL` salah / API belum deploy | Cek `js/config.js`, buka `.../api/ping` langsung di browser |
| Konsol browser: blocked by CORS | `CORS_ORIGIN` belum memuat alamat Netlify | Isi di Vercel, Redeploy API |
| Konsol: mixed content | `API_URL` masih `http://` | Ganti ke `https://` |
| Data tidak berubah setelah edit `config.js` | Browser cache | Hard refresh (`Ctrl+F5`) atau deploy ulang |

## 8. Latihan lanjutan

- Tombol **Edit** memakai `prompt()` (modul 1) + `PUT /api/tugas/:id` dengan `{ teks }`.
- Urutkan yang belum selesai ke atas: sortir di `renderTugas()` atau `order by selesai, id` di API.
- Konfirmasi sebelum hapus: `confirm()` bawaan browser.
- Hitung "N tugas, M selesai" di kepala halaman — bonus M6 modul 1, versi server.
