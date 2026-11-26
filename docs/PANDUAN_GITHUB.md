# Mengirim Tahap 1 ke GitHub

Paket ini berisi satu proyek untuk repository ppdb-kb-puspa-ligar, bukan beberapa repository terpisah. Folder bertingkat dikirim sekaligus lewat Git.

## Jika sudah clone repository

1. Simpan salinan folder kerja lama.
2. Salin isi paket ini ke folder clone repository. Jangan salin node_modules, .next atau file environment dari komputer lain. Pertahankan folder .git milik clone.
3. Buka terminal VS Code di folder yang berisi package.json dan .git, lalu:

```powershell
git status
git add .
git diff --cached --name-only
git diff --cached --stat
```

Pastikan .env.local, password, API key, node_modules dan .next tidak masuk daftar. .env.example berisi nama variabel kosong boleh di-commit.

```powershell
git commit -m "Implementasi tahap 1 akun autentikasi dan informasi periode"
git push origin main
```

## Jika folder belum merupakan repository Git

Cara yang aman karena GitHub sudah memiliki commit: clone dahulu ke folder baru, lalu salin isi paket ke folder clone.

```powershell
cd ..
git clone https://github.com/utamiretno/ppdb-kb-puspa-ligar.git ppdb-kb-puspa-ligar-github
cd ppdb-kb-puspa-ligar-github
code .
```

Salin isi paket ini ke folder ppdb-kb-puspa-ligar-github, lalu jalankan langkah git status sampai push di atas. Login GitHub jika diminta oleh Git Credential Manager. Jangan memakai force push. Jika push ditolak karena perubahan tim, tarik perubahan dan selesaikan konflik bersama tim sebelum mencoba lagi.

Jangan meng-upload .env.local melalui halaman Upload files. Perintah cd .. hanya pindah ke folder induk; tidak memperbaiki folder yang belum mempunyai .git.
