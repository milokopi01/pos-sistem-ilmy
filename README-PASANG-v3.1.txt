PPKI POS CYBERPUNK v3.1 — INTERNET PERLAHAN, LUAR TALIAN & 100 PENGGUNA
======================================================================
INTERNET PERLAHAN LEBIH 3 SAAT
-----------------------------
Setiap sambungan ke database dihadkan 3 saat. Jika internet perlahan
melebihi 3 saat atau terputus, app TIDAK tersangkut: ia terus masuk
Mod Luar Talian, semua jualan/tindakan disimpan dalam peranti
(antrian kekal walaupun app ditutup), dan pengguna terus berniaga
dengan data simpanan peranti. Bila internet kembali, semua data
dihantar automatik secara pukal (20 tindakan satu permintaan) ke
Google Sheet melalui satu URL Web App yang sama. Hantar semula tidak
menggandakan data (setiap tindakan ada client_id unik, pelayan
menolak pendua). Percubaan semula automatik dengan jeda berperingkat
(backoff + jitter) supaya tidak membanjiri pelayan.

100 PENGGUNA SERENTAK
---------------------
- Semakan auto kemas kini diacak (jitter 10-18 saat) supaya 100
  peranti tidak menyerang pelayan pada saat yang sama.
- Versi data dicache 5 saat di pelayan; poll pengguna tidak
  membebankan Sheet.
- Tulis data beratur kemas melalui kunci pelayan (lock) — tiada
  pertindihan/tulis serentak yang merosakkan data.
- Antrian peranti + hantar pukal mengurangkan bilangan permintaan.
- Bacaan (bootstrap/version) tidak dikunci, jadi ramai pengguna
  boleh membaca serentak.
Nota jujur: Google Apps Script ada had pelaksanaan serentak akaun
(~30 pada satu masa). Jika 100 pengguna menulis pada saat yang sama,
sebahagian menunggu giliran beberapa saat di pelayan/antrian peranti
dan dihantar semula automatik — tiada data hilang dan app tidak
tersangkut, cuma segerak mengambil masa sedikit.

CARA KEMAS KINI DARI v3.0 (Sheet tidak perlu diganti; tab PROSES
dicipta automatik)
------------------------------------------------------------------
1. Tampal Code.gs v3.1 dalam Apps Script (ganti semua).
2. Deploy > Manage deployments > Edit > New version. URL kekal sama.
3. Ganti index.html dan sw.js v3.1 dalam hos web. Hard refresh.
4. Uji: hidupkan mod kapal terbang / internet perlahan, buat jualan
   (resit keluar serta-merta, status Luar Talian), matikan mod kapal
   terbang — data tersegerak automatik dan status kembali Dalam
   Talian dengan latensi (ms) dipaparkan.
