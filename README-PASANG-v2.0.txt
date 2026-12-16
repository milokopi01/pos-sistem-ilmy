PPKI POS CYBERPUNK v2.0 — PANDUAN KEMAS KINI & PASANG
Kelab Keusahawanan PPKI SMK Sg Kob

KEMAS KINI DARI v1.1 (Sheet sedia ada TIDAK perlu diganti)
1. Tampal Code.gs v2.0 dalam Apps Script > Deploy > Manage deployments
   > Edit > Version: New version. URL Web App kekal sama.
   Kolum/tab baharu (ikon, bersiri, mata, PENGGUNA, SYIF, PEMBAYARAN,
   AUDIT) ditambah automatik pada Sheet sedia ada.
2. Ganti index.html + sw.js + manifest.json v2.0 dalam hos web, hard refresh.
3. Tema lalai kini PUTIH. 4 tema lain: Cyberpunk Obsidian, Navy Korporat,
   Hijau Zamrud, Ungu Royal — tukar dalam Tetapan > Templet Warna App,
   kemudian Simpan Tetapan.
4. Tetapan > Printer & Resit: pilih jenis printer (Pelayar/Bluetooth/USB),
   saiz kertas 58/80/A4, salinan, auto cetak, laci tunai, dan custom
   keseluruhan resit (logo, kepala, kaki, juruwang, pelanggan, cukai,
   diskaun, barcode, saiz font). Pratonton contoh resit berubah serta-merta.
5. Produk: boleh muat naik gambar barangan (dimampatkan automatik) atau
   pilih ikon. Jenis Servis tidak tolak stok. Item bersiri minta no. siri.

SATU URL SAHAJA
- index.html baris ke-5: satu-satunya URL Web App (API_URL). Semua data
  database melalui URL ini sahaja.
- Code.gs baris ke-5: URL Google Sheet database (SPREADSHEET_URL).

GADGET POS YANG DISOKONG
- Pengimbas barcode USB/Bluetooth (mod papan kekunci): imbas di mana-mana
  skrin, item terus masuk bakul. Kamera telefon/tablet juga boleh.
- Printer terma 58/80mm: Bluetooth & USB ESC/POS terus (Chrome/Edge),
  atau dialog cetak pelayar. Label barcode, tiket dapur, resit A4.
- Laci tunai melalui printer terma (manual + automatik selepas tunai).
- Paparan pelanggan skrin kedua (Tetapan > Paparan Pelanggan).
- Pintasan: F2 POS, F4 cari, F9 bayar, Esc tutup.
- Telefon, tablet, laptop, desktop, TV: susun atur ikut saiz skrin,
  butang besar mesra sentuh, PWA boleh pasang & berfungsi luar talian
  (jualan disegerak automatik bila internet kembali).

FUNGSI BAHARU v2.0 (setanding POS antarabangsa)
Pengguna/juruwang + PIN log masuk pilihan, buka/tutup syif + Laporan Z,
tahan/panggil bil, bayaran berpecah, diskaun RM/%, bundar tunai 5 sen,
jenis pesanan + no. meja, tiket dapur, pulangan barang, bayar hutang,
ledger pelanggan & pembekal, penyata akaun, nota penghantaran (DO),
mata ganjaran pelanggan, kira stok fizikal (opname), amaran tarikh luput,
import pelanggan CSV, resit WhatsApp, sandaran JSON, audit log,
medan TIN/No. SST untuk persediaan e-Invois.

NOTA
- PIN Admin lalai 1234 — tukar dalam Tetapan Kedai.
- Bluetooth/USB printer perlu Chrome/Edge; iPhone/iPad guna jenis Pelayar.
- Jangan kongsi Code.gs dalam repo awam. Sandaran Sheet berkala:
  File > Make a copy.
