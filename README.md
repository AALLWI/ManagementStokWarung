<div align="center">
  <img src="public/logo.png" alt="Logo StokWarung" width="120" />
  <h1>StokWarung</h1>
  <p><strong>Kelola stok warung dengan lebih mudah dan teratur.</strong></p>
  <p>Aplikasi sederhana untuk membantu Warung Madura mencatat produk, memantau persediaan, dan merekam penjualan.</p>

  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white" alt="React 18" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white" alt="Vite 5" />
</div>

## ✨ Fitur utama

- **Ringkasan stok** — lihat jumlah produk, stok menipis atau habis, nilai persediaan, serta berat total stok.
- **Manajemen produk** — tambah, edit, hapus, cari, filter, urutkan, dan ekspor daftar produk ke CSV.
- **Pencatatan stok** — catat stok masuk dan keluar beserta catatan perubahan.
- **Penjualan** — catat transaksi per produk; jumlah stok akan diperbarui otomatis.
- **Pemantauan kedaluwarsa** — kelola tanggal kedaluwarsa per batch. Saat penjualan, batch dengan tanggal terdekat digunakan lebih dahulu dan stok kedaluwarsa tidak dapat dijual.
- **Riwayat dan notifikasi** — pantau perubahan stok dan peringatan stok minimum.
- **Mode gelap** — pilih tampilan yang nyaman digunakan.

## 🚀 Mulai menggunakan

### Persyaratan

- [Node.js](https://nodejs.org/) dan npm

### Instalasi

```sh
git clone https://github.com/AALLWI/ManagementStokWarung.git
cd ManagementStokWarung
npm install
npm run dev
```

Buka alamat lokal yang ditampilkan Vite di terminal untuk menggunakan aplikasi.

## 🧰 Perintah yang tersedia

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan |
| `npm run lint` | Memeriksa kualitas kode |
| `npm run build` | Memeriksa tipe TypeScript dan membuat build produksi |
| `npm run preview` | Meninjau build produksi secara lokal |

## 💾 Penyimpanan data

Data aplikasi disimpan di `localStorage` browser, sehingga aplikasi dapat digunakan tanpa backend. Data hanya tersedia di browser dan perangkat tempat data tersebut dibuat. Menghapus data situs atau berpindah browser dapat menghilangkan akses ke data. Ekspor CSV tersedia untuk daftar produk.

## 🛠️ Teknologi

- React + TypeScript
- Vite
- Redux Toolkit
- Tailwind CSS

---

<div align="center">
  Dibuat untuk membantu pengelolaan stok Warung Madura.
</div>
