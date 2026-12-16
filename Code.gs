/************************************************************
 * PPKI POS CYBERPUNK v1.0 — Code.gs
 * Kelab Keusahawanan PPKI SMK Sg Kob
 *
 * CARA PASANG (ringkas):
 * 1. Muat naik fail Excel database ke Google Drive, buka
 *    dengan Google Sheets (File > Save as Google Sheets).
 * 2. Dalam Sheet itu: Extensions > Apps Script, tampal
 *    keseluruhan fail ini, Save.
 * 3. Deploy > New deployment > Web app
 *    Execute as: Me | Who has access: Anyone
 * 4. Salin URL Web App, tampal pada API_URL dalam index.html.
 *
 * SPREADSHEET_ID kosong = guna Sheet tempat skrip ini dibuka
 * (cara disyorkan). Isi ID hanya jika skrip berasingan.
 * JANGAN kongsi fail ini dalam repo awam.
 ************************************************************/
const SPREADSHEET_ID = "";
const VERSI_BACKEND = "1.0";

const TAB = {
  tetapan:  { nama: "TETAPAN",      kepala: ["kunci", "nilai"] },
  produk:   { nama: "PRODUK",       kepala: ["id","kod","barcode","nama","kategori","jenis","uom","kos","harga","harga_borong","harga_stokis","harga_ejen","harga_dropship","stok","paras_restok","tarikh_luput","gambar","aktif"] },
  pelanggan:{ nama: "PELANGGAN",    kepala: ["id","nama","telefon","emel","jenis","alamat","nota"] },
  pembekal: { nama: "PEMBEKAL",     kepala: ["id","nama","telefon","emel","jenis","alamat","nota"] },
  jualan:   { nama: "JUALAN",       kepala: ["client_id","no_resit","tarikh","pelanggan","juruwang","subjumlah","diskaun","cukai","jumlah","kos","bayaran","bayar","baki","status"] },
  item:     { nama: "JUALAN_ITEM",  kepala: ["client_id","no_resit","produk_id","kod","nama","kategori","qty","harga","kos","uom"] },
  ledger:   { nama: "STOK_LEDGER",  kepala: ["tarikh","produk","kod","jenis","qty","kos","rujukan","nota"] },
  belian:   { nama: "PEMBELIAN",    kepala: ["id","tarikh","produk_id","kod","produk","pembekal","qty","kos","jumlah","nota"] },
  dokumen:  { nama: "DOKUMEN",      kepala: ["id","no","jenis","tarikh","pelanggan","subjumlah","diskaun","cukai","jumlah","status","item_json"] }
};

function ss_() {
  return SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID)
                        : SpreadsheetApp.getActiveSpreadsheet();
}
function sheet_(kunci) {
  const def = TAB[kunci], buku = ss_();
  let sh = buku.getSheetByName(def.nama);
  if (!sh) {
    sh = buku.insertSheet(def.nama);
    sh.getRange(1, 1, 1, def.kepala.length).setValues([def.kepala]);
    sh.setFrozenRows(1);
  }
  return sh;
}
function baca_(kunci) {
  const def = TAB[kunci], sh = sheet_(kunci);
  const nilai = sh.getDataRange().getValues();
  if (nilai.length < 2) return [];
  const kepala = nilai[0].map(String);
  return nilai.slice(1).filter(r => r.join("") !== "").map(r => {
    const o = {};
    kepala.forEach((h, i) => { o[h] = r[i] instanceof Date ? r[i].toISOString() : r[i]; });
    return o;
  });
}
function tulisBaris_(kunci, objek) {
  const def = TAB[kunci];
  sheet_(kunci).appendRow(def.kepala.map(h => objek[h] === undefined ? "" : objek[h]));
}
function kemasKiniBaris_(kunci, medanId, nilaiId, objek) {
  const def = TAB[kunci], sh = sheet_(kunci);
  const nilai = sh.getDataRange().getValues();
  const idx = def.kepala.indexOf(medanId);
  for (let r = 1; r < nilai.length; r++) {
    if (String(nilai[r][idx]) === String(nilaiId)) {
      sh.getRange(r + 1, 1, 1, def.kepala.length)
        .setValues([def.kepala.map(h => objek[h] === undefined ? nilai[r][def.kepala.indexOf(h)] : objek[h])]);
      return true;
    }
  }
  return false;
}
function padamBaris_(kunci, medanId, nilaiId) {
  const def = TAB[kunci], sh = sheet_(kunci);
  const nilai = sh.getDataRange().getValues();
  const idx = def.kepala.indexOf(medanId);
  for (let r = nilai.length - 1; r >= 1; r--) {
    if (String(nilai[r][idx]) === String(nilaiId)) { sh.deleteRow(r + 1); return true; }
  }
  return false;
}
function tetapan_() {
  const o = {};
  baca_("tetapan").forEach(r => { o[r.kunci] = r.nilai; });
  return o;
}
function simpanTetapan_(objek) {
  const sh = sheet_("tetapan");
  const sedia = {};
  baca_("tetapan").forEach((r, i) => { sedia[r.kunci] = i + 2; });
  Object.keys(objek).forEach(k => {
    if (sedia[k]) sh.getRange(sedia[k], 2).setValue(objek[k]);
    else sh.appendRow([k, objek[k]]);
  });
}
function semakPin_(pin) {
  const betul = String(tetapan_().pin_admin || "1234");
  if (String(pin || "") !== betul) throw new Error("PIN Admin salah.");
}
function json_(objek) {
  return ContentService.createTextOutput(JSON.stringify(objek))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || "";
    if (action !== "bootstrap") {
      return json_({ ok: true, app: "PPKI POS Cyberpunk", versi: VERSI_BACKEND });
    }
    const tetapan = tetapan_();
    delete tetapan.pin_admin; // PIN tidak dihantar ke app
    const itemIkutJualan = {};
    baca_("item").forEach(i => {
      (itemIkutJualan[i.client_id] = itemIkutJualan[i.client_id] || []).push({
        id: i.produk_id, kod: i.kod, nama: i.nama, kategori: i.kategori,
        qty: Number(i.qty) || 0, harga: Number(i.harga) || 0,
        kos: Number(i.kos) || 0, uom: i.uom
      });
    });
    const jualan = baca_("jualan").slice(-500).reverse().map(j => {
      ["subjumlah","diskaun","cukai","jumlah","kos","bayar","baki"].forEach(k => j[k] = Number(j[k]) || 0);
      j.item = itemIkutJualan[j.client_id] || [];
      return j;
    });
    const dokumen = baca_("dokumen").slice(-200).reverse().map(d => {
      ["subjumlah","diskaun","cukai","jumlah"].forEach(k => d[k] = Number(d[k]) || 0);
      try { d.item = JSON.parse(d.item_json || "[]"); } catch (err) { d.item = []; }
      delete d.item_json;
      return d;
    });
    return json_({ ok: true, data: {
      tetapan: tetapan,
      produk: baca_("produk"),
      pelanggan: baca_("pelanggan"),
      pembekal: baca_("pembekal"),
      jualan: jualan,
      dokumen: dokumen,
      ledger: baca_("ledger").slice(-300).reverse()
    }});
  } catch (err) {
    return json_({ ok: false, mesej: String(err && err.message || err) });
  }
}

function doPost(e) {
  const kunci = LockService.getScriptLock();
  kunci.waitLock(30000);
  try {
    const body = JSON.parse(e.postData.contents || "{}");
    const action = body.action;
    let hasil = { ok: true };

    if (action === "sale") {
      const j = body.jualan || {};
      if (!j.client_id || !j.item || !j.item.length) throw new Error("Data jualan tidak lengkap.");
      const sedia = baca_("jualan").find(x => String(x.client_id) === String(j.client_id));
      if (sedia) { hasil.no_resit = String(sedia.no_resit); return json_(hasil); } // elak pendua semasa segerak semula

      const tetapan = tetapan_();
      const noResit = String(Number(tetapan.no_resit_seterusnya) || 10001);
      simpanTetapan_({ no_resit_seterusnya: Number(noResit) + 1 });

      const produk = baca_("produk");
      j.item.forEach(i => {
        const p = produk.find(x => String(x.id) === String(i.id) || String(x.kod) === String(i.kod));
        if (p) {
          p.stok = (Number(p.stok) || 0) - (Number(i.qty) || 0);
          kemasKiniBaris_("produk", "id", p.id, p);
        }
        tulisBaris_("item", { client_id: j.client_id, no_resit: noResit, produk_id: i.id,
          kod: i.kod, nama: i.nama, kategori: i.kategori || "", qty: i.qty,
          harga: i.harga, kos: i.kos, uom: i.uom || "" });
        tulisBaris_("ledger", { tarikh: j.tarikh, produk: i.nama, kod: i.kod, jenis: "JUALAN",
          qty: -(Number(i.qty) || 0), kos: i.kos, rujukan: "POS-" + noResit, nota: "Jualan POS" });
      });
      tulisBaris_("jualan", { client_id: j.client_id, no_resit: noResit, tarikh: j.tarikh,
        pelanggan: j.pelanggan, juruwang: j.juruwang, subjumlah: j.subjumlah, diskaun: j.diskaun,
        cukai: j.cukai, jumlah: j.jumlah, kos: j.kos, bayaran: j.bayaran, bayar: j.bayar,
        baki: j.baki, status: j.status });
      hasil.no_resit = noResit;

    } else if (action === "void_sale") {
      semakPin_(body.pin);
      const j = baca_("jualan").find(x => String(x.client_id) === String(body.client_id));
      if (!j) throw new Error("Jualan tidak dijumpai.");
      if (String(j.status).toUpperCase() === "BATAL") throw new Error("Jualan sudah dibatalkan.");
      j.status = "BATAL";
      kemasKiniBaris_("jualan", "client_id", j.client_id, j);
      const produk = baca_("produk");
      baca_("item").filter(i => String(i.client_id) === String(body.client_id)).forEach(i => {
        const p = produk.find(x => String(x.id) === String(i.produk_id) || String(x.kod) === String(i.kod));
        if (p) { p.stok = (Number(p.stok) || 0) + (Number(i.qty) || 0); kemasKiniBaris_("produk", "id", p.id, p); }
        tulisBaris_("ledger", { tarikh: new Date().toISOString(), produk: i.nama, kod: i.kod,
          jenis: "BATAL JUALAN", qty: Number(i.qty) || 0, kos: i.kos,
          rujukan: "POS-" + j.no_resit, nota: "Stok dipulangkan" });
      });

    } else if (action === "product_save") {
      const p = body.produk || {};
      if (!p.id || !p.nama || !p.kod) throw new Error("Produk tidak lengkap.");
      const pendua = baca_("produk").find(x => String(x.kod) === String(p.kod) && String(x.id) !== String(p.id));
      if (pendua) throw new Error("Kod produk sudah digunakan.");
      if (!kemasKiniBaris_("produk", "id", p.id, p)) tulisBaris_("produk", p);

    } else if (action === "product_delete") {
      semakPin_(body.pin);
      padamBaris_("produk", "id", body.id);

    } else if (action === "stock_adjust") {
      semakPin_(body.pin);
      const p = baca_("produk").find(x => String(x.id) === String(body.id));
      if (!p) throw new Error("Produk tidak dijumpai.");
      p.stok = (Number(p.stok) || 0) + (Number(body.qty) || 0);
      kemasKiniBaris_("produk", "id", p.id, p);
      tulisBaris_("ledger", { tarikh: new Date().toISOString(), produk: p.nama, kod: p.kod,
        jenis: "LARASAN", qty: Number(body.qty) || 0, kos: p.kos, rujukan: "LARAS", nota: body.nota || "" });
      hasil.stok = p.stok;

    } else if (action === "pelanggan_save" || action === "pembekal_save") {
      const kunciTab = action === "pelanggan_save" ? "pelanggan" : "pembekal";
      const r = body.rekod || {};
      if (!r.id || !r.nama) throw new Error("Rekod tidak lengkap.");
      if (!kemasKiniBaris_(kunciTab, "id", r.id, r)) tulisBaris_(kunciTab, r);

    } else if (action === "purchase") {
      const b = body.belian || {};
      const p = baca_("produk").find(x => String(x.id) === String(b.produk_id));
      if (!p || !(Number(b.qty) > 0)) throw new Error("Belian tidak lengkap.");
      p.stok = (Number(p.stok) || 0) + Number(b.qty);
      if (Number(b.kos) > 0) p.kos = Number(b.kos);
      kemasKiniBaris_("produk", "id", p.id, p);
      tulisBaris_("belian", b);
      tulisBaris_("ledger", { tarikh: b.tarikh, produk: p.nama, kod: p.kod, jenis: "BELIAN",
        qty: Number(b.qty), kos: b.kos, rujukan: b.nota || b.id, nota: "Dari " + (b.pembekal || "tunai") });
      hasil.stok = p.stok;

    } else if (action === "document_save") {
      const d = body.dokumen || {};
      if (!d.id || !d.jenis) throw new Error("Dokumen tidak lengkap.");
      const tetapan = tetapan_();
      const kunciNo = d.jenis === "Invois" ? "no_invois_seterusnya" : "no_sebut_harga_seterusnya";
      const awalan = d.jenis === "Invois" ? "INV-" : "Q-";
      const n = Number(tetapan[kunciNo]) || 10001;
      d.no = awalan + n;
      const simpan = {};
      simpan[kunciNo] = n + 1;
      simpanTetapan_(simpan);
      tulisBaris_("dokumen", { id: d.id, no: d.no, jenis: d.jenis, tarikh: d.tarikh,
        pelanggan: d.pelanggan, subjumlah: d.subjumlah, diskaun: d.diskaun, cukai: d.cukai,
        jumlah: d.jumlah, status: d.status, item_json: JSON.stringify(d.item || []) });
      hasil.no = d.no;

    } else if (action === "settings_save") {
      semakPin_(body.pin);
      const t = body.tetapan || {};
      delete t.no_resit_seterusnya; // nombor resit dikawal pelayan
      simpanTetapan_(t);

    } else {
      throw new Error("Tindakan tidak dikenali: " + action);
    }
    return json_(hasil);
  } catch (err) {
    return json_({ ok: false, mesej: String(err && err.message || err) });
  } finally {
    kunci.releaseLock();
  }
}
