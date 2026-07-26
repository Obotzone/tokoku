# EdgeKey

EdgeKey adalah sistem toko kartu key full-stack yang dibangun dengan framework Vike, dapat langsung deploy ke Cloudflare. Satu codebase mencakup halaman frontend, SSR rendering, dan endpoint API backend, semuanya berjalan di Cloudflare Workers.

## Fitur

- 🚀 **Benar-Benar Gratis** — Tanpa server atau beli domain. Berjalan di jaringan edge global Cloudflare. Deploy sekali klik, langsung online.
- 🌍 **Zero Ops** — Dibangun di atas Workers + D1. Free tier cukup untuk operasional harian tanpa tagihan tak terduga.
- 🛍️ **Manajemen Produk** — Mendukung kategori, tampil/nonaktifkan produk, mode stok (terbatas/tidak terbatas), dan batas beli minimum/maksimum.
- 🔑 **Manajemen Kartu Key** — Impor massal kartu key, pengiriman otomatis setelah pembayaran, peringatan stok real-time.
- 📦 **Manajemen Pesanan** — Daftar pesanan, kirim ulang manual, tutup otomatis pesanan kedaluwarsa, dan log pembayaran detail.
- 💳 **Gateway Pembayaran Ganda** — BEpusdt (USDT) dan Epay (pembayaran agregat) built-in, dapat diperluas dengan gaya plugin.
- 📧 **Notifikasi Email** — Mendukung SMTP / API / Cloudflare Email, dengan log pengiriman email detail.
- ⚙️ **Pengaturan Situs** — Konfigurasi fleksibel untuk nama situs, logo, pengumuman, dan kontak dukungan.
- 🔐 **Panel Admin** — Sistem akun administrator yang aman dengan autentikasi dua faktor.

## Dokumentasi

- [Panduan Deploy Cepat](./docs/fast_deploy/start.md)
- Pembayaran: [BEpusdt](./docs/pay/bepusdt/start.md), [Epay](./docs/pay/epay/start.md), [Alipay](./docs/pay/alipay/start.md), [Alipay Face Pay](./docs/pay/alipay-face/start.md), [Stripe](./docs/pay/stripe/start.md)
- [Changelog](./CHANGELOG.md)

## Mulai Cepat

Tiga metode deploy didukung, diurutkan berdasarkan rekomendasi:

| Metode | Cocok Untuk | Kemudahan |
|---|---|---|
| **One-Click Deploy** (direkomendasikan) | Deploy pertama kali, tanpa environment lokal | ⭐⭐⭐ Termudah, otomatis sepenuhnya |
| **Git Auto Deploy** | Iterasi berkelanjutan, auto-update saat push | ⭐⭐ Otomatis setelah setup pertama |
| **Manual Deploy** | Pengembangan kustom, kontrol penuh | ⭐ Butuh environment lokal dan CLI |

### One-Click Deploy ke Cloudflare Workers

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/34892002/edgeKey)

> **Setelah mengklik tombol, wizard deploy Cloudflare Workers akan terbuka:**
> 1. Login dan otorisasi akun Git Anda (GitHub/GitLab). Akan otomatis membuat repository baru di akun Anda.
> 2. Untuk keamanan, ubah secret default (`AUTH_SECRET`) di wizard.
> 3. Jika tidak mengikat database D1 yang sudah ada, akan otomatis membuat dan menginisialisasi database baru (termasuk akun admin), tanpa langkah manual.
> 4. Setelah deploy, cari log seperti `Deployed edgekey triggers (0.38 sec) https://edgekey.youraccount.workers.dev` — URL tersebut adalah situs Anda.
> 5. `https://edgekey.youraccount.workers.dev/admin` adalah halaman login admin. Kredensial default: `admin` / `admin123456`. **Segera ubah kata sandi setelah login pertama!**

**FAQ One-Click Deploy**

Jika Cloudflare menampilkan error seperti "Unable to fetch repository content", biasanya karena otorisasi GitHub Anda sudah kedaluwarsa. Unbind dan otorisasi ulang akun Git Anda.

One-click deploy dan manual deploy memiliki konfigurasi yang konflik di `wrangler.jsonc`. Perintah yang diawali `wrangler d1` memerlukan `database_id` yang sudah dikonfigurasi. Isi [Database ID](#cara-mendapatkan-database-id), jika tidak akan terjadi error.

**Update Setelah One-Click Deploy**

a. Update pertama:
```bash
git remote add upstream https://github.com/34892002/edgeKey.git
git fetch upstream
git merge upstream/main --allow-unrelated-histories
git push origin main
```

b. Update selanjutnya:
```bash
git fetch upstream
git merge upstream/main
git push origin main
```

> Jalankan perintah di atas di repository Anda untuk update ke kode terbaru. Setelah `git push origin main`, Cloudflare akan otomatis mendeteksi perubahan dan memicu deploy.

### Git-Connected Cloudflare Auto Deploy

Jika Anda menggunakan integrasi Git Cloudflare Workers (auto-deploy saat push ke GitHub/GitCloudflare), lengkapi prasyarat berikut:

### Cloudflare Turnstile (CAPTCHA Login Admin)

Proyek ini mendukung integrasi widget Cloudflare Turnstile di **halaman login admin** untuk memblokir serangan brute-force otomatis.

Anda perlu membuat site di Cloudflare Dashboard Turnstile dan mengkonfigurasi variabel environment berikut:

- `TURNSTILE_SITE_KEY`: Site Key widget frontend
- `TURNSTILE_SECRET_KEY`: Secret Key verifikasi server-side

Gunakan perintah berikut untuk mengkonfigurasi Turnstile:
```bash
wrangler secret put TURNSTILE_SITE_KEY
wrangler secret put TURNSTILE_SECRET_KEY
```
Catatan:
- Saat kedua variabel belum dikonfigurasi, Turnstile dinonaktifkan secara default dan tidak mempengaruhi alur login yang ada
- Saat kedua variabel dikonfigurasi dengan benar, halaman login admin akan otomatis menampilkan widget Turnstile dengan penguatan server-side
- Jika hanya satu variabel yang dikonfigurasi, sistem menganggapnya sebagai belum dikonfigurasi

**0. Prasyarat: Buat Database D1 di Cloudflare Dashboard**

1. [Buat database](#cara-membuat-database) dengan nama `edgekey-db`
2. Catat [database ID](#cara-mendapatkan-database-id) `database_id` untuk perintah deploy

Skema tabel dan seed data akan diinisialisasi secara otomatis oleh skrip `deploy` pada deploy pertama.

**1. Perintah Deploy**

Karena `wrangler.jsonc` memerlukan `database_id` D1 yang sebenarnya, atur perintah build di "Build Configuration" Cloudflare ke:

```bash
sed -i 's/"database_name": "edgekey-db"/"database_name": "edgekey-db", "database_id": "YOUR_DATABASE_ID"/' wrangler.jsonc && bun run deploy
```

**2. Konfigurasi Variabel Environment AUTH_SECRET**

Di integrasi Git Cloudflare Workers "Advanced Settings":
1. Tambahkan nama variabel `AUTH_SECRET`
2. Masukkan string secret sebagai value
3. Centang opsi "Encrypt"

### Manual Build & Deploy

Sebelum deploy pertama kali ke Cloudflare, buat dan inisialisasi database D1:

1. **Login dan buat database**
   ```bash
   bunx wrangler login
   bunx wrangler d1 create edgekey-db
   ```

2. **Ikat Database ID**
   Salin `database_id` dari output terminal ke `wrangler.jsonc`:

```jsonc
"d1_databases": [
	{
		"binding": "DB",
		"database_name": "edgekey-db",
		"database_id": "YOUR_UUID_HERE", // <-- tambahkan baris ini
		"migrations_dir": "prisma/migrations"
	}
]
```

3. **Inisialisasi skema tabel remote**
   ```bash
   bun run db:migrations:remote
   ```

4. **Seed akun admin dan data awal**
   ```bash
   bun run db:seed:remote
   ```

5. **Konfigurasi AUTH_SECRET**
   Jalankan perintah dan masukkan string secret saat diminta:
   ```bash
   bunx wrangler secret put AUTH_SECRET
   ```

6. **Generate Prisma Client dan deploy**
   ```bash
   bun run db:generate
   bun run up
   ```

`bun run up` setara dengan build + publish:
- `vike build`
- `wrangler deploy`

Lihat `wrangler.jsonc` untuk konfigurasi deploy.

## Catatan Keamanan (Penting)

Proyek ini menggunakan login username/password admin. Sebelum menggunakan di produksi:
- `AUTH_SECRET` **harus** dikonfigurasi di environment production Cloudflare. Tanpa ini, exception dilempar dan login admin diblokir.
- Lihat bagian deploy di atas untuk instruksi konfigurasi.
- Perintah production: `wrangler secret put AUTH_SECRET`
- Kredensial admin default: `admin / admin123456` — **Segera ubah kata sandi setelah login pertama.**

### Lupa Kata Sandi?

Reset kata sandi ke `admin123456` melalui D1 Console di Cloudflare Dashboard. [Cara menjalankan SQL](#cara-menjalankan-sql):

```sql
UPDATE Admin SET passwordHash = '$2b$10$viMe8RgcpM30gmmF9OpOcuA/QgleSIUk5VRtqjOulfSIbgK5jQCI6' WHERE username = 'admin';
```

4. Login dan segera ubah kata sandi Anda.

## Pengembangan Lokal

Bun direkomendasikan (npm/pnpm/yarn juga bisa).

```bash
bun install
```

Karena proyek ini menggunakan Cloudflare D1, Anda harus menginisialisasi skema simulasi D1 lokal sebelum menjalankan dev server pertama kali:

```bash
# 1. Generate Prisma Client (wajib setelah install pertama)
bun run db:generate

# 2. Terapkan semua migrasi ke simulasi Wrangler lokal
bun run db:migrations:local

# 3. Seed akun admin dan data awal
bun run db:seed

# 4. Siapkan file .env
# Isi variabel environment yang diperlukan (mis. AUTH_SECRET) di env.example, lalu salin ke env.

# 5. Jalankan dev server
bun run dev
```

## Operasi Cloudflare Platform

### Cara Membuat Database

1. Buka [dash.cloudflare.com](https://dash.cloudflare.com) → **Storage & Databases** → **D1**
2. Klik **Create** di sisi kanan untuk masuk ke halaman pembuatan database D1
3. Isi nama database di **Name**, untuk **Location** biasanya pilih "Automatic... nearest available region" jika tidak ada kebutuhan khusus

#### Cara Mendapatkan Database ID

1. Buka [dash.cloudflare.com](https://dash.cloudflare.com) → **Storage & Databases** → **D1**
2. Semua database yang telah dibuat akan ditampilkan di sisi kanan
3. Temukan database yang ingin dioperasikan, mis. `edgekey-db`, dan klik `UUID` yang sesuai untuk menyalin ID

### Cara Menjalankan SQL

1. Buka [dash.cloudflare.com](https://dash.cloudflare.com) → **Storage & Databases** → **D1**
2. Semua database yang telah dibuat akan ditampilkan di sisi kanan. Klik nama database yang ingin dioperasikan, mis. `edgekey-db`
3. Klik tab atas → **Console**

### Cloudflare D1 + Prisma Local Dev Workflow

Proyek ini mengikuti panduan resmi [Prisma + Cloudflare D1](https://www.prisma.io/docs/guides/deployment/cloudflare-d1).

### Limitasi Transaksi D1 & Solusi

> [!WARNING]
> **Cloudflare D1 tidak sepenuhnya mendukung transaksi interaktif Prisma** (`prisma.$transaction(async (tx) => {...})`)

Menurut [Cloudflare Workers SDK Issue #2733](https://github.com/cloudflare/workers-sdk/issues/2733), D1 memiliki dukungan transaksi yang terbatas.

**Solusi proyek ini: Compensating Transaction**

Untuk skenario yang memerlukan konsistensi data (seperti pembuatan pesanan + inisialisasi pembayaran), proyek ini menggunakan pola berikut:

```typescript
// 1. Jalankan operasi utama terlebih dahulu
const order = await createOrderRecord(prisma, {...});
// 2. Coba operasi terkait
try {
  const result = await createPaymentForOrder(order.orderNo, prisma);
  return result;
} catch (error) {
  // 3. Jika gagal, jalankan operasi kompensasi (hapus record yang dibuat)
  await prisma.order.delete({ where: { id: order.id } })
    .catch(e => logger.error("Compensating delete failed:", e));
  throw error;
}
```

### Alur Kerja Database yang Benar

Saat mengubah skema database, ikuti proses ini secara ketat:

**Langkah 1: Modifikasi schema dan buat SQL migrasi**

Setelah memodifikasi `prisma/schema.prisma`, jangan gunakan `migrate dev` biasa. Gunakan `migrate diff` untuk membuat skrip SQL:

```bash
bunx prisma migrate diff \
  --from-migrations prisma/migrations \
  --to-schema prisma/schema.prisma \
  --script > prisma/migrations/0002_xxx.sql
```

**Langkah 2: Sinkronkan ke simulasi D1 lokal**

```bash
bun run db:migrations:local
```

**Langkah 3: Sinkronkan ke Cloudflare remote**

```bash
bun run db:migrations:remote
```

### Perintah Harian

```bash
bun dev
```

## Stack Teknologi

- **Framework & Rendering:** Vike (file routing + SSR), Vue 3
- **Server / Runtime:** Hono, Photon, Wrangler
- **Data & Mutations:** Telefunc, Prisma, D1 (SQLite native Cloudflare)
- **UI:** Tailwind CSS, daisyUI
- **Auth:** Auth.js (login username/password admin)

## Struktur Proyek

```
.
├─ assets/                 # Aset statis
├─ components/             # Komponen reusable
├─ pages/                  # Routing file Vike
│  ├─ +config.ts           # Konfigurasi global
│  ├─ +Layout.vue          # Layout global
│  ├─ index/+Page.vue      # Beranda toko (/)
│  ├─ product/+Page.vue    # Detail produk (/product/:slug)
│  ├─ query/+Page.vue      # Cek pesanan (/query)
│  ├─ order/+Page.vue      # Detail pesanan (/order/:orderNo)
│  ├─ admin/               # Panel admin (/admin)
│  └─ _error/+Page.vue     # Halaman error
├─ server/                 # Server entry (Hono) dan middleware
├─ lib/                    # Logika bisnis
├─ modules/                # Modul fitur
├─ scripts/                # Skrip bantu
├─ prisma/                 # Skema Prisma dan migrasi SQL
├─ vite.config.ts          # Konfigurasi plugin Vite
├─ wrangler.jsonc          # Konfigurasi Cloudflare Workers
└─ package.json            # Script dan dependensi
```

## Pengakuan

Terima kasih kepada komunitas [Linux.do](https://linux.do/) dan [NodeSeek](https://www.nodeseek.com/) atas dukungannya.

Terima kasih kepada proyek-proyek open source berikut:
- [BEpusdt](https://github.com/v03413/BEpusdt) — Dukungan transaksi cryptocurrency
- [worker-mailer](https://github.com/zou-yu/worker-mailer) — Dukungan email SMTP di environment Workers

## Bergabung
- Grup Telegram: https://t.me/edgeKeyChannel
- Kanal Telegram: https://t.me/edgeKeyGroup
