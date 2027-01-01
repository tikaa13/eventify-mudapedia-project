# Eventify — Platform Informasi & Manajemen Kegiatan

Aplikasi full-stack **Eventify** dibuat sebagai bagian dari *Technical Assessment* seleksi magang **MudaPedia**. Eventify memudahkan pengunjung menemukan kegiatan (seminar, workshop, kompetisi, organisasi, sosial, dan lainnya) sekaligus memudahkan penyelenggara mengelola publikasi acara dalam satu platform.

## Kesesuaian dengan Ketentuan Assessment

| Ketentuan | Implementasi |
| --- | --- |
| Full-stack monolitik | **Next.js 16 (App Router)** — frontend React 19 & backend API Route Handlers dalam satu proyek |
| Autentikasi Google OAuth | **NextAuth v5** (`@auth/prisma-adapter`) dengan strategi sesi database |
| API CRUD lengkap | Entitas **Event** (`GET`, `POST`, `PATCH`, `DELETE`) terhubung penuh ke dashboard & halaman publik |
| Proteksi akses CRUD | Semua halaman `/dashboard/*` dan endpoint mutasi (`POST`/`PATCH`/`DELETE`) serta `?mine=true` mengecek sesi & kepemilikan data (`userId`) |
| Upload media | **Cloudinary** (REST signed upload + cleanup otomatis saat poster diganti/dihapus) — tanpa storage provider lain |
| Database cloud | **Neon PostgreSQL** dengan **Prisma ORM 7** (`@prisma/adapter-pg`) |
| Keamanan secret | File `.env*` masuk `.gitignore`; template tanpa nilai rahasia disediakan di `.env.example` |

## Fitur Utama

### Halaman Publik (Tanpa Login)
- **Beranda (`/`)**: Ringkasan platform, hero, 3 kegiatan terbaru yang sudah dipublikasikan, dan ringkasan keunggulan Eventify.
- **Katalog Kegiatan (`/events`)**: Menampilkan kegiatan `PUBLISHED` dengan filter kategori dan pencarian (judul, penyelenggara, atau lokasi).
- **Detail Kegiatan (`/events/[id]`)**: Informasi lengkap kegiatan beserta poster (kegiatan `DRAFT` tidak dapat diakses publik).
- **Tentang Eventify (`/tentang`)**: Penjelasan lengkap manfaat untuk peserta & penyelenggara, fitur utama, alur penggunaan 3 langkah, dan daftar kategori.

### Dashboard Pengguna (Wajib Login Google)
- **Ringkasan (`/dashboard`)**: Kartu statistik (*Total*, *Dipublikasikan*, *Draft*) yang terhubung langsung ke tab filter terkait, serta daftar 5 aktivitas terbaru.
- **Kelola Kegiatan (`/dashboard/events`)**:
  - Tab filter status (*Semua*, *Dipublikasikan*, *Draft*) lengkap dengan jumlah data.
  - Satu klik untuk mengubah status **Draft ↔ Dipublikasikan**.
  - Aksi **Lihat** (mendukung preview Draft), **Edit**, dan **Hapus** dengan modal konfirmasi.
- **Tambah & Edit Kegiatan (`/dashboard/events/create`, `/dashboard/events/[id]/edit`)**:
  - Formulir bersama (`components/EventForm.tsx`) berlayout 2 kolom.
  - Validasi tipe file (JPG/PNG/WEBP) dan ukuran (maks. 5 MB).
  - Kompresi otomatis poster besar ke **WebP** di browser sebelum upload agar cepat dan hemat kuota.
  - Pembersihan otomatis file poster jika penyimpanan ke database gagal atau ketika poster diganti/dihapus.
- **Detail Pemilik (`/dashboard/events/[id]`)**: Preview kegiatan baik `DRAFT` maupun `PUBLISHED`, tombol publikasi cepat, dan tautan *Lihat Publik*.
- **Profil (`/dashboard/profile`)**: Menampilkan foto profil Google (dengan *fallback* inisial), nama, email, metode login, tanggal bergabung, dan jumlah kegiatan yang dibuat.

## Struktur Proyek

```text
app/
├── actions/auth.ts                     # Server Actions login/logout Google
├── api/
│   ├── auth/[...nextauth]/route.ts     # Handler NextAuth Google OAuth
│   ├── events/route.ts                 # GET (publik / ?mine=true) & POST event
│   ├── events/[id]/route.ts            # GET, PATCH (lengkap / status), DELETE event
│   └── upload/route.ts                 # POST & DELETE media Cloudinary (signed)
├── dashboard/
│   ├── layout.tsx                      # Proteksi sesi & shell sidebar dashboard
│   ├── page.tsx                        # Ringkasan & statistik kegiatan
│   ├── profile/page.tsx                # Profil akun Google
│   └── events/
│       ├── page.tsx                    # Kelola kegiatan (tabel & filter)
│       ├── create/page.tsx             # Tambah kegiatan baru
│       └── [id]/
│           ├── page.tsx                # Detail kegiatan (pemilik)
│           └── edit/page.tsx           # Edit kegiatan
├── events/
│   ├── page.tsx                        # Katalog kegiatan publik
│   └── [id]/page.tsx                   # Detail kegiatan publik
├── login/page.tsx                      # Halaman masuk Google OAuth
├── tentang/page.tsx                    # Halaman informasi Eventify
└── page.tsx                            # Beranda

components/
├── DashboardEventsTable.tsx            # Tabel CRUD interaktif & tab filter
├── DashboardShell.tsx                  # Sidebar responsif & drawer mobile
├── DeleteEventButton.tsx               # Tombol hapus dengan modal konfirmasi
├── EventCard.tsx                       # Kartu kegiatan publik
├── EventForm.tsx                       # Form bersama Create/Edit + upload poster
├── Footer.tsx                          # Footer bersama
├── Navbar.tsx / NavbarClient.tsx       # Navbar publik responsif + dropdown akun
├── StatusToggleButton.tsx              # Toggle Draft / Dipublikasikan
└── UserAvatar.tsx                      # Avatar Google (no-referrer + fallback inisial)

lib/
├── auth-user.ts                        # Helper auth dengan React cache()
├── cloudinary.ts                       # Konfigurasi, ekstraksi error & cleanup Cloudinary
├── events.ts                           # Konstanta kategori, status & formatter tanggal
├── image-compress.ts                   # Kompresi poster otomatis di browser
└── prisma.ts                           # Singleton Prisma Client (adapter-pg)

prisma/
├── schema.prisma                       # Model User, Account, Session, VerificationToken, Event
└── migrations/                         # Riwayat migrasi PostgreSQL
```

## Keputusan Teknis

1. **Arsitektur Monolitik Next.js 16 (App Router)** — Menggabungkan UI Server/Client Components dan API Route Handlers dalam satu repositori sehingga tipe data, autentikasi, dan konfigurasi terpusat.
2. **NextAuth v5 + Strategi Sesi Database (Prisma Adapter)** — Sesi disimpan langsung di Neon PostgreSQL sehingga lebih mudah dikontrol/di-revoke, sekaligus menyinkronkan foto & nama Google terbaru setiap kali pengguna login.
3. **REST Signed Upload ke Cloudinary** — Menggunakan `POST https://api.cloudinary.com/v1_1/<cloud>/image/upload` dengan signature SHA-1 (`cloudinary.utils.api_sign_request`) agar pesan error spesifik (termasuk HTTP `403` dan header `x-cld-error`) terbaca penuh dan bisa diberi *timeout* (`AbortSignal.timeout`) supaya tidak menggantung.
4. **Kompresi Gambar di Sisi Client** — Poster berukuran besar (`> 350 KB`) diubah dimensinya (maks. `1600px`) dan dikompres ke WebP di browser sebelum dikirim ke server, memangkas ukuran file dan waktu upload secara signifikan.
5. **Deduplikasi Auth & Invalidasi Cache** — `getAuthenticatedUser()` dibungkus `React.cache()` agar tidak menjalankan query berulang antara *layout* dan *page*, serta setiap mutasi API memanggil `revalidatePath()` agar tampilan selalu sinkron.
6. **Keamanan Media per Pengguna** — Poster disimpan dalam folder `eventify/flyers/<userId>/`. Setiap endpoint create/update/delete memverifikasi bahwa URL berasal dari `res.cloudinary.com` dan `publicId` benar-benar berada di folder milik pengguna tersebut.

## Endpoint API

| Method | Endpoint | Akses | Keterangan |
| --- | --- | --- | --- |
| `GET` | `/api/events` | Publik | Daftar kegiatan `PUBLISHED` (mendukung `?category=` & `?q=`) |
| `GET` | `/api/events?mine=true` | Login | Daftar seluruh kegiatan milik pengguna (`DRAFT` & `PUBLISHED`, mendukung `?status=`, `?category=`, `?q=`) |
| `POST` | `/api/events` | Login | Membuat kegiatan baru |
| `GET` | `/api/events/[id]` | Publik / Pemilik | Detail kegiatan (`DRAFT` hanya dapat diakses pemilik) |
| `PATCH` | `/api/events/[id]` | Pemilik | Memperbarui data lengkap atau khusus `{ status }` |
| `DELETE` | `/api/events/[id]` | Pemilik | Menghapus kegiatan sekaligus poster di Cloudinary |
| `POST` | `/api/upload` | Login | Mengunggah poster ke Cloudinary |
| `DELETE` | `/api/upload` | Login (pemilik folder) | Menghapus poster yang tidak terpakai |

## Skema Database

- **`User`**, **`Account`**, **`Session`**, **`VerificationToken`**: Model standar NextAuth Prisma Adapter untuk autentikasi Google OAuth.
- **`Event`**: `id`, `title`, `slug` (unik), `organizer`, `category`, `description`, `eventDate`, `location`, `flyerUrl`, `cloudinaryPublicId`, `status` (`DRAFT` / `PUBLISHED`), `userId` (relasi ke `User` dengan `onDelete: Cascade`), `createdAt`, `updatedAt`.

## Cara Menjalankan Secara Lokal

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Siapkan environment variables**
   Salin `.env.example` menjadi `.env`, lalu isi kredensial Neon, Google OAuth, dan Cloudinary milikmu:
   ```bash
   cp .env.example .env
   ```
   > Pastikan `AUTH_SECRET` dibuat dengan string acak yang aman (contoh: `openssl rand -base64 32`) dan API Key Cloudinary memiliki izin upload & hapus (*create* & *delete*).

3. **Generate Prisma Client & jalankan migrasi**
   ```bash
   npx prisma generate --config prisma7.config.ts
   npx prisma migrate deploy --config prisma7.config.ts
   ```

4. **Jalankan server development**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000`.

5. **Pemeriksaan kode**
   ```bash
   npx tsc --noEmit
   npm run lint
   ```

## Keamanan Secret

- File `.env` dan `.env*.local` dikecualikan dari Git melalui `.gitignore`.
- Tidak ada kredensial atau secret yang ditulis secara langsung (*hardcode*) di dalam kode sumber.
- Pastikan saat deploy (misalnya ke Vercel), seluruh variabel pada `.env.example` ditambahkan melalui pengaturan **Environment Variables** platform hosting, dan URL callback Google OAuth (`https://<domain>/api/auth/callback/google`) didaftarkan di Google Cloud Console.
