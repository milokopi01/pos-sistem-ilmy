PPKI POS CYBERPUNK v1.0 — PANDUAN PASANG
Kelab Keusahawanan PPKI SMK Sg Kob
Gaya: Cyberpunk 3D Obsidian & High-Tech HUD
(latar #070709, panel #121318, neon sian #00F5D4, biru elektrik #3B82F6,
 bucu terpotong sci-fi, penanda koordinat, fon Space Grotesk + JetBrains Mono)

APA DALAM ZIP INI
1. PPKI-POS-Cyberpunk-Database.xlsx — database untuk dimuat naik ke Google Sheet
2. Code.gs — backend (tampal dalam Apps Script)
3. index.html — app POS (PWA, mesra telefon)
4. manifest.json + sw.js + icon-192.png + icon-512.png — fail PWA (boleh pasang di skrin utama, berfungsi luar talian)

LANGKAH PASANG (ikut urutan)
1. Muat naik fail Excel ke Google Drive.
2. Klik kanan fail > Open with > Google Sheets, kemudian File > Save as Google Sheets.
   Fail Google Sheet baharu itulah database sebenar. Helaian PANDUAN dalam Excel
   menerangkan semuanya juga.
3. Dalam Google Sheet itu: Extensions > Apps Script. Padam kod sedia ada,
   tampal keseluruhan Code.gs, tekan Save.
4. Deploy > New deployment > Web app.
   Execute as: Me | Who has access: Anyone. Tekan Deploy, benarkan akses.
5. Salin URL Web App. Buka index.html, cari baris di bahagian atas:
       const API_URL = "";
   Tampal URL di antara tanda petik, simpan.
6. Muat naik index.html, manifest.json, sw.js, icon-192.png, icon-512.png
   ke hos web (contoh GitHub Pages) dalam folder yang sama.
7. Buka app. Lencana atas kanan mesti tulis "Dalam Talian".
   Jika tulis "Mod Demo", API_URL belum ditampal — jualan hanya tersimpan
   dalam peranti itu.
8. Tukar PIN Admin lalai 1234: menu Tetapan > isi PIN Admin baharu > Simpan
   (masukkan PIN lama 1234 bila diminta).
9. Semak stok CINCAU SEGAR (9989 unit dari sistem lama) — laras ikut kiraan
   sebenar: menu Produk & Stok > butang Stok ±.

FUNGSI (dibawa dari sistem lama PPKI POST SISTEM.xlsm, dimodenkan)
- Dashboard: jualan hari/bulan ini, untung kasar, nilai stok, amaran stok
  rendah, carta 7 hari, produk terlaris.
- POS: tekan produk / cari / imbas barcode (pengimbas USB-Bluetooth atau
  kamera telefon), paras harga Biasa/Borong/Stokis/Ejen/Dropship, diskaun,
  cukai %, tunai/QR/e-wallet/pindahan/kad/hutang, kira baki, resit terma
  58mm/80mm, jualan luar talian disegerak automatik.
- Produk & Stok: tambah/edit/padam, kos & margin, kategori, tarikh luput,
  gambar, laras stok, cetak label barcode, import/eksport CSV.
- Jualan: tapis tarikh/carian, cetak semula resit, batal jualan (stok
  dipulangkan), eksport CSV.
- Pelanggan & Pembekal: rekod, jumlah belian, hutang pelanggan.
- Stok Masuk: rekod belian dari pembekal, stok & kos dikemas kini, ledger
  pergerakan stok.
- Invois / Sebut Harga: jana dari bakul POS, cetak A4, nombor automatik.
- Laporan: jualan, kos, untung kasar, ikut kaedah bayaran & kategori.
- Tetapan: nama kedai, alamat, telefon, juruwang, cukai, saiz resit,
  nota resit, sekat stok habis, PIN Admin.

NOTA
- Data peribadi pelanggan/pembekal lama TIDAK dibawa masuk (keselamatan).
- Jangan ubah nama helaian/kolum dalam Google Sheet.
- Setiap kali Code.gs diubah: Deploy > Manage deployments > Edit >
  Version: New version (URL kekal sama, index.html tidak perlu diubah).
- Sandaran berkala: dalam Google Sheet, File > Make a copy.
- Jangan kongsi Code.gs dalam repo awam.
