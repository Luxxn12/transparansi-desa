# Transparansi Griya Chandra Resident

Website transparansi keuangan dan kegiatan Griya Chandra Resident berbasis **Next.js App Router**.

## Tech Stack

- Next.js 16 App Router + TypeScript
- Tailwind CSS
- shadcn/ui components
- Recharts untuk grafik
- Google Sheets API sebagai database
- Auth admin sederhana via cookie session HTTP-only
- Deploy-ready untuk Vercel

## Fitur

### Publik (`/`)

- Landing page modern (navbar, hero, CTA)
- Statistik utama: saldo, pemasukan, pengeluaran, jumlah kegiatan
- Statistik pemasukan berdasarkan jenis (Kas Desa, Donasi, Bantuan Pemerintah, CSR, Iuran Warga, Lainnya)
- Grafik:
  - Pemasukan vs pengeluaran per bulan
  - Pie chart pengeluaran per kategori
  - Pie chart distribusi pemasukan per jenis
- Kegiatan terbaru
- Galeri foto
- Tabel transaksi transparansi terbaru

### Admin

- `/admin/login`
- `/admin/dashboard`
- `/admin/pemasukan`
- `/admin/pengeluaran`
- `/admin/kegiatan`
- `/admin/galeri`

Fitur admin:
- Login/logout
- Proteksi route admin via `proxy.ts` (konvensi Next.js 16)
- CRUD pemasukan (termasuk `jenis_pemasukan`)
- CRUD pengeluaran
- CRUD kegiatan
- Tambah/hapus galeri

## Instalasi

```bash
npm install
```

## Setup Environment

1. Copy file environment:

```bash
cp .env.example .env.local
```

2. Isi nilai berikut di `.env.local`:

```env
ADMIN_USERNAME=...
ADMIN_PASSWORD=...
ADMIN_SESSION_SECRET=...

GOOGLE_CLIENT_EMAIL=...
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GOOGLE_SHEET_ID=...
```

Catatan:
- `GOOGLE_PRIVATE_KEY` harus menyimpan newline dengan `\n`.
- Aplikasi otomatis mengubah `\n` menjadi newline asli pada server.

## Setup Google Sheets

1. Buat Google Sheet baru.
2. Buat 4 tab dengan nama persis:
   - `pemasukan`
   - `pengeluaran`
   - `kegiatan`
   - `galeri`
3. Baris pertama tiap tab adalah header kolom.
4. Share spreadsheet ke `GOOGLE_CLIENT_EMAIL` (service account) sebagai **Editor**.

### Struktur Kolom Sheet

#### 1) `pemasukan`

`id | tanggal | sumber | jenis_pemasukan | jumlah | keterangan | created_at | updated_at`

#### 2) `pengeluaran`

`id | tanggal | kategori | jumlah | keterangan | created_at | updated_at`

#### 3) `kegiatan`

`id | tanggal | judul | lokasi | status | anggaran | foto_url | deskripsi | created_at | updated_at`

#### 4) `galeri`

`id | tanggal | judul | foto_url | keterangan | created_at`

## Jalankan Project

```bash
npm run dev
```

Buka:
- Publik: `http://localhost:3000`
- Admin login: `http://localhost:3000/admin/login`

## Seed Data Contoh

Untuk mengisi data contoh otomatis ke Google Sheets:

```bash
npm run seed:sheets
```

Perilaku:
- Jika tab sudah berisi data, seed akan di-`skip` (aman, tidak menimpa data lama).
- Jika ingin reset dan isi ulang seluruh data contoh:

```bash
npm run seed:sheets:force
```

## API Routes

- `GET /api/pemasukan`
- `POST /api/pemasukan`
- `PUT /api/pemasukan/[id]`
- `DELETE /api/pemasukan/[id]`

- `GET /api/pengeluaran`
- `POST /api/pengeluaran`
- `PUT /api/pengeluaran/[id]`
- `DELETE /api/pengeluaran/[id]`

- `GET /api/kegiatan`
- `POST /api/kegiatan`
- `PUT /api/kegiatan/[id]`
- `DELETE /api/kegiatan/[id]`

- `GET /api/galeri`
- `POST /api/galeri`
- `DELETE /api/galeri/[id]`

Write API (`POST/PUT/DELETE`) hanya bisa dipakai admin yang sudah login.

## Fallback Mock Data

Jika env Google Sheets belum diisi, aplikasi tetap berjalan menggunakan mock data agar UI tetap terisi (`Belum ada data.` akan muncul jika list kosong).

## Deploy ke Vercel

1. Push project ke GitHub.
2. Import repository di Vercel.
3. Set environment variables yang sama seperti `.env.local` di dashboard Vercel.
4. Deploy.

## Catatan Next.js 16

Project ini memakai `proxy.ts` untuk proteksi route admin karena pada Next.js 16 konvensi `middleware.ts` telah digantikan oleh `proxy.ts`.
