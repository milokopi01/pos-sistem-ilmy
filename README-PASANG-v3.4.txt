PPKI POS CYBERPUNK v3.4 — KATA LALUAN TEKS BIASA DALAM PENGGUNA
==============================================================
Kata laluan Master Admin dan semua pengguna disimpan sebagai
nombor/teks biasa dalam tab PENGGUNA (kolum pin), atas permintaan
pemilik supaya mudah disemak dan ditukar terus dalam Sheet.
Contoh baris Master Admin:
  MASTER | admin | Master Admin | 1234 | YA

- Naim boleh tukar kata laluan terus dalam kolum pin tab PENGGUNA,
  atau dalam app: Tetapan Kedai (Master) / Tetapan > Pengguna &
  Syif (pengguna lain, Master Admin sahaja).
- Jika kata laluan lama masih berbentuk hash panjang, ia akan
  ditukar automatik kepada teks biasa selepas log masuk berjaya.
- PENTING: kerana kata laluan boleh dibaca dalam Sheet, Sheet ini
  mesti kekal peribadi — Share mesti Restricted, hanya akaun Naim.
  Jangan kongsi Sheet atau tangkapan skrin tab PENGGUNA kepada
  sesiapa.

CARA KEMAS KINI
---------------
1. Tampal Code.gs v3.4 dalam Apps Script (ganti semua).
2. Deploy > Manage deployments > Edit > New version. URL kekal sama.
3. Ganti index.html dan sw.js v3.4 dalam hos web. Hard refresh.
4. Log masuk admin + PIN Naim. Semak tab PENGGUNA: baris MASTER
   dengan kata laluan teks biasa.
