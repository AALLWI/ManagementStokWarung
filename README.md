<div align="center">
  <img src="public/logo.png" alt="Logo StokWarung" width="120" />
  <h1>StokWarung</h1>
  <p><strong>Aplikasi web pengelolaan stok dan penjualan untuk Warung Madura.</strong></p>

  <img src="lookthis/1.png" alt="Halaman Produk & Stok" width="700" />
  <img src="lookthis/2.png" alt="Halaman Produk & Stok" width="700" />
 <img src="lookthis/3.png" alt="Halaman Produk & Stok" width="700" />
</div>

## Fitur

| Halaman | Yang bisa dilakukan |
| --- | --- |
| **Ringkasan Stok** | Melihat jumlah produk, stok menipis dan habis, nilai persediaan berdasarkan harga modal, total berat, serta riwayat perubahan stok terbaru |
| **Produk & Stok** | Menambah, mengubah, dan menghapus produk; mencatat stok masuk dan keluar; mencari, memfilter, mengurutkan, dan mengekspor daftar ke CSV |
| **Penjualan** | Mencatat penjualan per produk dengan pengurangan stok otomatis dan riwayat transaksi |
| **Kedaluwarsa** | Memantau tanggal kedaluwarsa setiap batch, termasuk yang jatuh tempo dalam 30 hari |




### Persyaratan

- [Node.js](https://nodejs.org/) dan npm

### Instalasi

```sh
git clone https://github.com/AALLWI/ManagementStokWarung.git
cd ManagementStokWarung
npm install
npm run dev
```

Buka alamat lokal yang ditampilkan Vite di terminal. Saat pertama kali dibuka, aplikasi sudah berisi data contoh yang bisa Anda ubah atau hapus.

## 🧰 Perintah yang tersedia

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan |
| `npm run lint` | Memeriksa kualitas kode |
| `npm run build` | Memeriksa tipe TypeScript dan membuat build produksi |
| `npm run preview` | Meninjau build produksi secara lokal |

## 💾 Penyimpanan data

Data aplikasi disimpan di `localStorage` browser, sehingga aplikasi dapat digunakan tanpa backend. Data hanya tersedia di browser dan perangkat tempat data tersebut dibuat. Menghapus data situs atau berpindah browser dapat menghilangkan akses ke data. Ekspor CSV tersedia untuk daftar produk.

> [!WARNING]
> Data hanya tersedia di browser dan perangkat tempat data tersebut dibuat. Menghapus data situs akan menghapus data aplikasi.

## Teknologi

- [React](https://react.dev/) dan [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [Redux Toolkit](https://redux-toolkit.js.org/)
- [React Router](https://reactrouter.com/)
- [Tailwind CSS](https://tailwindcss.com/)

## Struktur proyek

```text
src/
├── components/   Komponen antarmuka bersama
├── features/     State Redux
├── hooks/        Hook React Redux bertipe
├── layouts/      Tata letak halaman
├── pages/        Ringkasan, produk, penjualan, kedaluwarsa
├── types/        Definisi tipe TypeScript
└── utils/        Fungsi format dan perhitungan stok
```