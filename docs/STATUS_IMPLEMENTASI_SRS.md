# Pemetaan implementasi terhadap SRS v1.1 Final

Dokumen ini mencocokkan kebutuhan pada SRS v1.1 Final dengan kode yang ada di repo. Status menggambarkan keberadaan alur aplikasi, bukan kelulusan UAT atau verifikasi layanan produksi.

## Kebutuhan fungsional

| ID | Status saat ini | Yang tersedia dan celah utama |
|---|---|---|
| FR-01 | Sebagian besar tersedia | Registrasi orang tua dan kelola akun Admin/Kepala Sekolah ada. Akun Admin pertama dibuat melalui seed. |
| FR-02 | Tersedia | Login, logout, pengalihan sesuai peran, pemeriksaan RBAC di server, dan batas sesi tersedia. |
| FR-03 | Tersedia dengan prasyarat layanan | Token reset satu kali, berlaku 60 menit dan disimpan sebagai hash. Email nyata bergantung pada server SMTP dan alamat pengirim yang dikonfigurasi. |
| FR-04 | Tersedia | Beranda publik memuat informasi sekolah, persyaratan, periode dan jadwal dari basis data. |
| FR-05 | Tersedia | Admin dapat membuat/mengubah periode; validasi tanggal dan larangan periode bertumpang tindih diterapkan. |
| FR-06 | Tersedia | Formulir orang tua memvalidasi NIK, data anak dan orang tua, persetujuan, serta kelompok sementara. Server menghitung kembali kelompok pada tanggal WIB saat pengiriman. |
| FR-07 | Sebagian tersedia | Upload KK, akta dan foto memeriksa MIME, ekstensi, ukuran dan magic bytes; objek berada di bucket privat. Ringkasan menampilkan nama berkas, tetapi pratinjau isi berkas seperti yang disebut SRS belum ada. |
| FR-08 | Sebagian tersedia | Orang tua dapat melihat status, catatan dan riwayat milik sendiri. Formulir untuk memperbaiki data dan mengirim ulang belum dibuat. |
| FR-09 | Sebagian tersedia | Database memiliki aturan transisi status dan riwayat. Layar serta aksi Admin untuk memeriksa dokumen, mengubah status dan mengirim notifikasi belum tersedia. Keputusan diterima/ditolak tetap berasal dari Kepala KB di luar sistem dan dicatat Admin. |
| FR-10 | Sebagian tersedia | Skema dan beberapa fungsi SQL menyiapkan dasar transaksi/penghapusan. UI daftar/detail, pencarian NIK/nama/nomor, filter, edit, pengubahan kelompok, pendaftar langsung, arsip dan hapus belum dibuat. |
| FR-11 | Sebagian tersedia | Bukti PDF dibuat sesudah pengiriman, dapat dibuat ulang saat diminta, dan diunduh pemilik. Isi PDF saat ini belum menampilkan status awal yang diwajibkan SRS. |
| FR-12 | Sebagian tersedia | Notifikasi dashboard dibuat atomik dan email awal dicoba setelah pengiriman. Email untuk setiap perubahan status, termasuk catatan perbaikan/penolakan, belum terhubung. Keberhasilan email nyata belum diverifikasi. |
| FR-13 | Belum tersedia | Laporan tabel, filter periode/status/kelompok, ringkasan dashboard, cetak/PDF, dan monitoring read-only Kepala Sekolah belum dibuat. |

## Kebutuhan non-fungsional

| ID | Status saat ini |
|---|---|
| NFR-01 | Target kurang dari 3 detik belum diukur. SRS sendiri tidak konsisten: Tabel 6 menulis Must, sedangkan riwayat revisi dan Tabel 19 menulis Should. Jangan menetapkan prioritas final sebelum dikonfirmasi. |
| NFR-02 | Hash password, RBAC dan beberapa kontrol keamanan diterapkan. HTTPS pada deployment produksi belum diverifikasi. |
| NFR-03 | Batas jenis/ukuran file serta validasi isi awal diterapkan; ini bukan pemindaian antivirus. |
| NFR-04 | Waktu penyelesaian mandiri 15 menit belum diukur. |
| NFR-05 | Uptime minimal 95% per bulan belum dipantau atau dibuktikan. |
| NFR-06 | Layout 360 px pernah diuji di Chromium lokal. Firefox dan Edge belum diverifikasi pada perangkat tim. |
| NFR-07 | Backup basis data dan berkas minimal mingguan serta sebelum penutupan periode belum disediakan. Operasi manual belum merupakan proses backup terjadwal yang bisa dibuktikan. |
| NFR-08 | Bucket tidak publik; unduhan memerlukan sesi dan otorisasi pemilik/Admin, Kepala Sekolah ditolak. Integrasi akun Supabase produksi belum diverifikasi. |
| NFR-09 | Persetujuan penggunaan data wajib pada formulir dan diperiksa kembali oleh server. |
| NFR-10 | Sesi server berakhir setelah 15 menit tanpa aktivitas tepercaya; pemeriksaan/polling tidak memperpanjang sesi. |

## Catatan arsitektur yang relevan

- Sistem tidak membuat keputusan penerimaan otomatis. Kepala KB memutuskan Diterima/Ditolak di luar aplikasi; Admin mencatat hasilnya.
- Email reset dan email pendaftaran awal memakai SMTP. Pada pengiriman awal, kegagalan email tidak membatalkan transaksi; notifikasi dashboard tetap tersimpan dan status email dicatat.
- Tabel notifikasi dan fungsi SQL perubahan status sudah tersedia sebagai fondasi, tetapi belum ada aksi Admin di aplikasi yang memanggil transisi tersebut. Karena itu email perubahan status juga belum terpicu.
- Perbaikan FR-08 perlu menggunakan status dan data yang sama; orang tua hanya boleh mengubah pendaftar miliknya sendiri, lalu status kembali ke Data Terkirim.
- Unggahan sementara berlaku 60 menit. Formulir tidak menyimpan draf permanen; refresh atau menutup halaman menghapus isian lokal yang belum terkirim.
- Dua periode dengan tahun awal yang sama dapat menghasilkan awalan nomor pendaftaran yang sama. Nomor unik global membuat benturan ditolak basis data; aturan ini masih perlu keputusan sebelum skenario tersebut digunakan.
- SRS menetapkan backup mingguan. Repo saat ini belum mengotomatisasi backup atau mencatat bukti backup.

## Arah kerja sesuai fokus tim

1. Siapkan SMTP untuk email reset dan pemberitahuan setelah pendaftaran; pastikan kegagalan email dicatat tanpa membatalkan transaksi.
2. Stabilkan unggah dokumen milik orang tua dan perjelas pemilihan berkas; bucket tetap privat dengan pemeriksaan akses server.
3. Bangun aksi dan UI Admin untuk daftar/detail serta pemeriksaan pendaftar dan transisi status, dengan catatan wajib untuk Perlu Perbaikan/Ditolak. Sambungkan perubahan status ke riwayat, notifikasi dashboard, dan email.
4. Lanjutkan pengelolaan FR-10: cari/filter, edit, kelompok, pendaftar langsung, arsip, dan hapus terkonfirmasi; pendaftar Diterima hanya boleh diarsipkan. Setelah itu lanjutkan alur perbaikan/pengiriman ulang orang tua, laporan Admin/Kepala Sekolah, dan rencana backup NFR-07.

Email perubahan status memerlukan jalur Admin yang aman untuk mengubah status. Tabel ini mencatat urutan kerja tim; tidak mengubah prioritas kebutuhan pada SRS.
