# Status modul terhadap SRS v1.1

| Modul | Kebutuhan SRS | Status di kode saat ini |
|---|---|---|
| M-01 Akun & autentikasi | FR-01–FR-03; NFR-02, NFR-10 | Registrasi orang tua, login/logout RBAC, akun internal Admin/Kepala Sekolah, reset password sekali pakai, sesi idle 15 menit. Email reset memerlukan konfigurasi SMTP. |
| M-02 Informasi & periode | FR-04–FR-05 | Informasi publik serta pengelolaan informasi/periode oleh Admin tersedia. Tanggal menggunakan WIB dan periode tidak boleh bertumpang tindih. |
| M-03 Pendaftaran online & unggah | FR-06–FR-08; NFR-03, NFR-08–NFR-09 | Formulir, perhitungan kelompok, persetujuan, unggah tiga berkas privat, transaksi kirim, status dan riwayat tersedia. Perbaikan data dan pengiriman ulang oleh orang tua belum tersedia. Berkas ditampilkan sebagai nama pada ringkasan; pratinjau isi berkas belum tersedia. |
| M-04 Verifikasi & pengelolaan pendaftar | FR-09–FR-10 | Fondasi SQL untuk transisi status dan penghapusan tersedia. Daftar/detail Admin, cari/filter, edit, ubah kelompok, tambah pendaftar langsung, arsip, dan aksi hapus belum tersedia di UI/aksi aplikasi. |
| M-05 Bukti & notifikasi | FR-11–FR-12 | Bukti PDF dapat dibuat/dibuat ulang dan diunduh pemilik, tetapi belum menampilkan status awal seperti yang diwajibkan FR-11. Notifikasi dashboard serta percobaan email ada saat kirim awal. Email perubahan status belum terhubung. |
| M-06 Laporan & monitoring | FR-13 | Belum tersedia. Dashboard Kepala Sekolah masih berupa halaman informasi dan belum menampilkan laporan. |

## Kebutuhan non-fungsional

| ID | Status |
|---|---|
| NFR-01 | Waktu tampil kurang dari 3 detik belum diukur. Prioritas bertentangan di SRS: Tabel 6 menyebut Must, sedangkan riwayat revisi dan Tabel 19 menyebut Should. Perlu dikonfirmasi tim/klien. |
| NFR-02 | Hash password, RBAC, dan pembatasan akses sudah diterapkan; HTTPS dan konfigurasi deployment produksi belum diverifikasi pada layanan tim. |
| NFR-03 | Validasi MIME, ekstensi, ukuran, dan magic bytes diterapkan pada unggahan. |
| NFR-04 | Batas penyelesaian pendaftaran 15 menit belum diukur dengan pengguna. |
| NFR-05 | Target uptime 95% dan pemantauan uptime belum disiapkan. |
| NFR-06 | Tata letak 360 px dan Chromium tercakup dalam hasil lokal; Firefox dan Edge belum diverifikasi. |
| NFR-07 | Backup mingguan dan sebelum penutupan periode belum diimplementasikan sebagai proses terjadwal. |
| NFR-08 | Bucket privat, signed URL singkat, pemeriksaan pemilik/Admin, dan penolakan akses Kepala Sekolah diterapkan di server. Integrasi Supabase produksi tetap perlu diverifikasi. |
| NFR-09 | Persetujuan wajib diperiksa di client dan transaksi server. |
| NFR-10 | Sesi berakhir setelah 15 menit tanpa aktivitas tepercaya; polling tidak memperpanjang sesi. |

Rincian FR, batas implementasi, dan urutan kerja berikutnya ada di STATUS_IMPLEMENTASI_SRS.md. Modul yang belum tersedia tidak dianggap selesai hanya karena sebagian fungsi database sudah ada.
