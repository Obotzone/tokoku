# Dokumentasi Deploy & Penggunaan EdgeKey

## Daftar Isi

1. [Deploy ke Cloudflare](#deploy-ke-cloudflare)
2. [Pengaturan Awal](#pengaturan-awal)
3. [Panduan Penggunaan Admin](#panduan-penggunaan-admin)
4. [Panduan Penggunaan Toko](#panduan-penggunaan-toko)
5. [Troubleshooting](#troubleshooting)

---

## Deploy ke Cloudflare

### Metode 1: One-Click Deploy (Direkomendasikan)

1. Klik tombol deploy di bawah:

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/34892002/edgeKey)

2. Login ke akun Cloudflare/GitHub Anda
3. Ubah `AUTH_SECRET` di wizard untuk keamanan
4. Tunggu proses deploy selesai (biasanya 1-2 menit)
5. URL situs akan muncul di log deploy

### Metode 2: Manual Deploy

```bash
# 1. Login Cloudflare
bunx wrangler login

# 2. Buat database
bunx wrangler d1 create edgekey-db

# 3. Masukkan database_id ke wrangler.jsonc

# 4. Jalankan migrasi dan seed
bun run db:migrations:remote
bun run db:seed:remote

# 5. Konfigurasi AUTH_SECRET
bunx wrangler secret put AUTH_SECRET

# 6. Build dan deploy
bun run db:generate
bun run up
```

### Kredensial Default

| Field | Nilai |
|---|---|
| URL Admin | `https://YOUR-DOMAIN/admin` |
| Username | `admin` |
| Password | `admin123456` |

> **PENTING:** Segera ubah kata sandi setelah login pertama!

---

## Pengaturan Awal

### 1. Ubah Kata Sandi Admin

1. Login ke panel admin (`/admin`)
2. Klik menu **Profil Saya** di sidebar
3. Masukkan kata sandi saat ini dan kata sandi baru
4. Klik **Simpan**

### 2. Pengaturan Situs

1. Buka menu **Pengaturan Situs** di panel admin
2. Isi informasi berikut:
   - **Nama Situs**: Nama toko Anda
   - **Subjudul**: Deskripsi singkat toko
   - **Alamat Website**: URL lengkap situs Anda (mis. `https://tokoku.workers.dev`)
   - **Zona Waktu**: Zona waktu untuk统计数据
3. Klik **Simpan Pengaturan**

### 3. Konfigurasi Pembayaran

1. Buka menu **Konfigurasi Pembayaran**
2. Pilih metode pembayaran yang ingin diaktifkan:
   - **Epay**: Isi URL Gateway, PID, dan Key
   - **Alipay**: Isi App ID, Kunci Privat, dan Kunci Publik
   - **BEpusdt**: Isi URL Gateway dan App Secret
   - **Stripe**: Isi kredensial Stripe
3. Aktifkan metode pembayaran yang sudah dikonfigurasi
4. Klik **Simpan**

### 4. Konfigurasi Email

1. Buka menu **Kelola Email**
2. Pilih tipe email:
   - **API**: Gunakan Brevo atau Resend
   - **SMTP**: Gunakan server SMTP Anda
   - **Cloudflare**: Gunakan Cloudflare Email Routing
3. Isi konfigurasi yang diperlukan
4. Kirim email uji untuk memverifikasi
5. Aktifkan notifikasi email untuk pesanan dibayar, pengiriman berhasil, dan pengiriman gagal

### 5. Upload File (S3/R2)

1. Buka menu **Kelola File**
2. Klik **Konfigurasi S3**
3. Isi informasi penyimpanan:
   - **Endpoint**: URL endpoint S3/R2
   - **Access Key ID**: Kunci akses
   - **Secret Access Key**: Kunci rahasia
   - **Nama Bucket**: Nama bucket penyimpanan
4. Klik **Uji Koneksi** untuk memverifikasi
5. Simpan konfigurasi

---

## Panduan Penggunaan Admin

### Manajemen Kategori

1. Buka **Kelola Kategori** di sidebar
2. Klik **Tambah Kategori** untuk membuat baru
3. Isi nama, slug (opsional), deskripsi, dan urutan
4. Klik **Simpan Kategori**

### Manajemen Produk

1. Buka **Kelola Produk** di sidebar
2. Klik **Buat Produk Baru**
3. Isi informasi produk:
   - **Nama Produk**: Nama yang ditampilkan di toko
   - **Harga**: Dalam satuan sen (contoh: 10000 = Rp 100,00)
   - **Kategori**: Pilih kategori yang sesuai
   - **Tipe Pengiriman**:
     - **Kartu Otomatis**: Kirim kartu key otomatis dari stok
     - **Kartu Tetap**: Kirim konten tetap (mis. link download)
     - **Manual**: Admin mengirim manual setelah pembayaran
     - **Ekspres**: Pembeli isi alamat pengiriman, admin input resi
4. Atur batas beli minimum dan maksimum
5. Klik **Simpan**

### Manajemen Stok Kartu

1. Buka **Kelola Kartu** di sidebar
2. Pilih produk untuk ditambah stok
3. **Tambah Kartu**: Masukkan satu kartu per baris
4. **Impor Massal**: Paste banyak kartu (satu per baris)
5. Stok akan otomatis berkurang saat pesanan dibayar

### Manajemen Pesanan

1. Buka **Kelola Pesanan** di sidebar
2. Gunakan filter untuk mencari pesanan
3. Klik **Detail** untuk melihat informasi lengkap
4. Untuk produk manual/ekspres:
   - Buka detail pesanan
   - Masukkan konten pengiriman (mis. nomor resi)
   - Klik **Kirim**

### Manajemen Kode Diskon

1. Buka **Kelola Kode Diskon** di sidebar
2. Klik **Buat Kode Diskon Baru**
3. Isi informasi:
   - **Kode Diskon**: Kode unik (huruf besar & angka)
   - **Tipe**: Nominal Tetap atau Persentase
   - **Nilai Diskon**: Jumlah diskon
   - **Batas Produk** (opsional): Batasi hanya untuk produk tertentu
   - **Kedaluwarsa** (opsional): Tanggal berakhir diskon
4. Klik **Buat**

---

## Panduan Penggunaan Toko

### Bagi Pembeli

1. **Browse Produk**: Buka halaman utama, pilih kategori atau gulir ke bawah
2. **Pilih Produk**: Klik kartu produk untuk melihat detail
3. **Beli**: Masukkan jumlah, email, dan catatan (opsional)
4. **Bayar**: Pilih metode pembayaran dan selesaikan pembayaran
5. **Terima Produk**: Untuk kartu otomatis, kartu akan langsung ditampilkan dan dikirim via email
6. **Cek Pesanan**: Buka `/query`, masukkan nomor pesanan dan token pencarian

### Fitur Pesanan Lokal

- Pesanan akan otomatis tersimpan di browser
- Status akan disinkronkan otomatis saat halaman dibuka
- Dapat dilihat di tab **Pesanan Lokal** di halaman cek pesanan

---

## Troubleshooting

### Error saat login admin

- Pastikan `AUTH_SECRET` sudah dikonfigurasi
- Periksa apakah Turnstile sudah dikonfigurasi dengan benar
- Jika lupa kata sandi, reset melalui D1 Console

### Email tidak terkirim

- Periksa log di Cloudflare Dashboard → Workers → Observability
- Pastikan konfigurasi email sudah benar
- Kirim email uji untuk memverifikasi

### Pembayaran tidak masuk

- Periksa URL callback/notifikasi di konfigurasi gateway pembayaran
- Pastikan signature/secret sudah benar
- Cek log pembayaran di Cloudflare Dashboard

### Stok habis tetapi masih bisa dibeli

- Untuk produk kartu otomatis, pesanan akan otomatis gagal jika stok tidak cukup
- Periksa stok di **Kelola Kartu**

### Database error

- Pastikan migrasi sudah dijalankan: `bun run db:migrations:remote`
- Pastikan seed sudah dijalankan: `bun run db:seed:remote`
- Cek log error di Cloudflare Dashboard
