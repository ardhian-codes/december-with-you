# december-with-you
[README.md](https://github.com/user-attachments/files/35652401/README.md)
# December, With You. 
*A Little World Made by Ian, Dedicated to Aza.*

Website statis (HTML + CSS + JavaScript modules) dengan backend **Supabase** (Auth, PostgreSQL + RLS, Storage, Realtime). Tidak ada build step.

## Status jujur
- Kode frontend, SQL, dan RLS sudah ditulis lengkap. **Belum pernah dijalankan terhadap project Supabase asli** (butuh project dan kredensialmu). Lakukan checklist uji di bagian bawah setelah setup.
- Foto dan lagu belum ada: sisi Aza menampilkan placeholder sampai Ian upload dari dashboard.

## Struktur
```
index.html            login (animasi amplop)
pages/aza.html        dunia Aza (hash routing: #home, #letter, …)
pages/ian.html        dashboard Ian
css/                  base, login, aza, ian
js/config.js          URL + anon key Supabase (publik)
js/supabase.js auth.js
js/services/          db.js, storage.js
js/components/ui.js   toast, lightbox, efek mengetik
js/aza/ , js/ian/     app + pages per halaman
supabase/migrations/  001 schema · 002 RLS · 003 storage · 004 profil + konten awal
```

## 1. Setup Supabase
1. Buat project di supabase.com.
2. **Authentication → Providers → Email**: aktifkan, **matikan "Confirm email"**.
3. **Authentication → Users → Add user → Create new user** (centang *Auto Confirm*) untuk dua akun. Username dipetakan ke email:
   | Siapa | Username login | Email di Supabase |
   |---|---|---|
   | Ian | `debugK.id` | `debugk.id@december-with-you.app` |
   | Aza | `GembrotL.id` | `gembrotl.id@december-with-you.app` |
   Password diketik **langsung di dashboard Supabase**, tidak ada di kode/GitHub. Saran: pakai password yang lebih kuat dari kata sederhana, karena situs ini publik di internet (Ian bisa ganti dari Account Settings).
4. **SQL Editor**: jalankan berurutan `001` → `002` → `003` → `004`. (004 membuat profil, 10 alasan awal, pesan rahasia, dan time capsule contoh; jalankan sekali saja.)
5. **Project Settings → API**: salin *Project URL* dan *anon public key* ke `js/config.js`. Anon key memang publik (dijaga RLS). **Jangan pernah** menaruh `service_role` key di folder ini.

## 2. Jalankan lokal
Modul ES butuh server: `python3 -m http.server 8080` lalu buka `http://localhost:8080`.

## 3. Mengelola konten (login sebagai Ian)
- **Ganti foto**: Manage Memories → upload (dikompres otomatis), edit caption/tanggal/deskripsi, ↑↓ untuk urutan, Hapus.
- **Tambah lagu**: Music Room → upload MP3/M4A (+ cover opsional). Hanya pakai audio yang kamu punya haknya.
- **Surat, alasan, pesan rahasia, time capsule**: menu masing-masing. Surat hanya tampil ke Aza kalau *published*.
- **Surat dari Aza**: Aza's Inbox (badge + toast realtime saat ada surat baru).
- Ubah tanggal countdown beranda di `js/config.js` (`COUNTDOWN_TARGET`). Tanggal buka capsule diatur di dashboard.

## 4. Deploy
Hosting statis apa saja: **Netlify / Vercel / Cloudflare Pages / GitHub Pages**. Upload folder ini (root = folder berisi `index.html`). Domain sendiri: tambahkan di pengaturan hosting dan arahkan DNS sesuai petunjuknya. Lalu di Supabase **Authentication → URL Configuration** isi Site URL dengan domain-mu.

## Keamanan (ringkas)
- Password di-hash oleh Supabase Auth; tidak ada kredensial di source.
- Hak akses dipaksa di database lewat RLS: Aza tidak bisa menulis konten, tidak bisa membaca `incoming_letters` (bahkan miliknya sendiri), dan tidak bisa membaca `time_capsules` langsung. Isi capsule hanya dikirim function `get_time_capsule()` setelah `now()` server melewati `opens_at`.
- Bucket storage `memories` & `music` bersifat publik-baca (nama file UUID acak); hanya Ian yang bisa upload/hapus. Jangan upload hal yang tidak boleh dilihat orang yang punya link-nya.
- Guard di frontend hanya untuk kenyamanan; yang menjaga adalah RLS.

## Checklist uji setelah setup
1. Login Ian → masuk dashboard. Login Aza → masuk dunia Aza. Aza membuka `pages/ian.html` → terlempar ke login.
2. Ian publish surat → muncul di Aza; unpublish → hilang.
3. Ian upload foto + lagu → tampil di galeri/playlist Aza (musik hanya bunyi setelah tekan play).
4. Aza kirim surat → toast + badge di dashboard Ian; Aza tidak bisa membaca balik.
5. Time capsule: sebelum `opens_at` hanya amplop + countdown; di DevTools Aza `select * from time_capsules` harus kosong.
6. Buka di HP Android: tidak ada scroll horizontal.
