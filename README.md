# nyutnyut,YUKK — Marketplace E-Commerce Modern Indonesia

Aplikasi web & mobile-responsive e-commerce marketplace modern bergaya Tokopedia yang dibangun menggunakan **Next.js 15 (App Router)**, **React 19**, **Tailwind CSS v4**, dan **API Full-Stack**.

## Fitur Utama
- **Halaman Utama (`/`)**: Header sticky dengan pencarian autocomplete live, banner promo carousel otomatis/manual, 6 kategori pilihan, Flash Sale / Kejar Diskon dengan countdown timer & progress bar stok, serta katalog **194 produk unik** lengkap dengan tombol *Muat Lebih Banyak* (Load More).
- **Detail Produk (`/product/[id]`)**: Galeri foto dengan Lightbox zoom, varian warna/ukuran interaktif, ulasan pembeli, info toko, dan sticky action card (`+ Keranjang` & `Beli Langsung`).
- **Keranjang Belanja (`/cart`)**: Produk dikelompokkan per toko, checkbox pilih semua/sebagian, ubah jumlah, hapus barang, dan catatan penjual.
- **Checkout & Pembayaran (`/checkout`)**: Pilih/tambah alamat pengiriman, pilihan kurir per toko (*Reguler, Instan/Same Day, Kargo*), dan modal metode pembayaran (*Virtual Account BCA/Mandiri/BNI/BRI, GoPay, OVO, DANA, QRIS*).
- **Riwayat & Lacak Pesanan (`/orders`)**: Filter status pesanan, detail transaksi, dan simulasi modal pelacakan resi (tracking timeline).
- **Dashboard Penjual / Toko Saya (`/seller`)**: Tambah produk baru langsung tayang ke beranda dan kelola pesanan masuk (*Terima Pesanan* → *Kirim Barang* → *Selesai*).

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` di browser Anda.

## Deploy ke Vercel
Proyek ini sudah siap di-deploy ke **Vercel** langsung dari repository GitHub (storage otomatis beradaptasi ke lingkungan serverless).
