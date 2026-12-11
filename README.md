# StokWarung

Aplikasi pencatatan stok untuk Warung Madura. Data produk disimpan di browser menggunakan `localStorage`, jadi belum memerlukan backend.

## Fitur

- Melihat ringkasan produk aktif, stok menipis, dan stok habis.
- Melihat nilai persediaan berdasarkan harga modal.
- Menambah, mengubah, dan menghapus produk.
- Menghitung stok produk dalam pcs dan berat total persediaan dari berat per pcs.
- Mencatat stok masuk dan keluar beserta catatan perubahan.
- Mengelola tanggal kedaluwarsa per batch dan mengutamakan batch terdekat saat penjualan.
- Mencatat transaksi satu produk dan mengurangi stok otomatis.
- Mengosongkan produk dan riwayat stok untuk memulai uji coba dari nol (kategori tetap tersedia).
- Mencari, memfilter, mengurutkan, dan mengekspor produk ke CSV.
- Melihat notifikasi stok dan riwayat perubahan stok.

## Menjalankan aplikasi

Pastikan Node.js dan npm sudah terpasang, lalu jalankan:

```sh
npm install
npm run dev
```

## Pemeriksaan

```sh
npm run lint
npm run build
```

Data disimpan di browser perangkat yang digunakan. Menghapus data situs atau menggunakan browser lain tidak akan memindahkan data tersebut.
