/************************************************************
 * PPKI POS CYBERPUNK v3.6 — Code.gs
 * Kelab Keusahawanan PPKI SMK Sg Kob
 ************************************************************/
const SPREADSHEET_URL = "https://docs.google.com/spreadsheets/d/1wj-A6qNNXqJE2aJEJqNOBhPdB_Ct2MdyyZq2_BxUrnI/edit?gid=0#gid=0";
/* Baris ke-5 di atas ialah URL Google Sheet database.
 * ID Sheet diekstrak automatik oleh ss_() di bawah.
 * Jika Sheet bertukar, ganti URL pada baris ke-5 sahaja,
 * kemudian Deploy > Manage deployments > Edit > New version.
 * JANGAN kongsi fail ini dalam repo awam.
 ************************************************************/
const VERSI_BACKEND = "3.6";

const TAB = {
  tetapan:  { nama: "TETAPAN",      kepala: ["kunci", "nilai"] },
  produk:   { nama: "PRODUK",       kepala: ["id","kod","barcode","nama","kategori","jenis","uom","kos","harga","harga_borong","harga_stokis","harga_ejen","harga_dropship","stok","paras_restok","tarikh_luput","gambar","aktif","ikon","bersiri","varian","modifier","komponen","cukai_termasuk"] },
  pelanggan:{ nama: "PELANGGAN",    kepala: ["id","nama","telefon","emel","jenis","alamat","nota","mata"] },
  pembekal: { nama: "PEMBEKAL",     kepala: ["id","nama","telefon","emel","jenis","alamat","nota"] },
  jualan:   { nama: "JUALAN",       kepala: ["client_id","no_resit","tarikh","pelanggan","juruwang","subjumlah","diskaun","cukai","jumlah","kos","bayaran","bayar","baki","status","jenis_pesanan","no_meja","kod_baucar","mata_tebus"] },
  item:     { nama: "JUALAN_ITEM",  kepala: ["client_id","no_resit","produk_id","kod","nama","kategori","qty","harga","kos","uom","siri"] },
  ledger:   { nama: "STOK_LEDGER",  kepala: ["tarikh","produk","kod","jenis","qty","kos","rujukan","nota"] },
  belian:   { nama: "PEMBELIAN",    kepala: ["id","tarikh","produk_id","kod","produk","pembekal","qty","kos","jumlah","nota"] },
  dokumen:  { nama: "DOKUMEN",      kepala: ["id","no","jenis","tarikh","pelanggan","subjumlah","diskaun","cukai","jumlah","status","item_json"] },
  pengguna: { nama: "PENGGUNA",     kepala: ["id","nama","peranan","pin","aktif"] },
  syif:     { nama: "SYIF",         kepala: ["id","juruwang","mula","tamat","modal","jualan_tunai","jumlah_jualan","bil_transaksi","tunai_dijangka"] },
  pembayaran:{ nama: "PEMBAYARAN",  kepala: ["id","tarikh","pelanggan","jumlah","kaedah","nota"] },
  audit:    { nama: "AUDIT",        kepala: ["tarikh","tindakan","butiran","peranti"] },
  sesi:     { nama: "SESI",         kepala: ["token_hash","nama","peranan","mula","tamat"] },
  proses:   { nama: "PROSES",       kepala: ["client_id","tindakan","tarikh"] },
  baucar:   { nama: "BAUCAR",       kepala: ["id","kod","nilai","status","tarikh","diguna_pada"] },
  belanja:  { nama: "PERBELANJAAN", kepala: ["id","tarikh","nama","jumlah","kategori","nota"] },
  batch:    { nama: "BATCH",        kepala: ["id","produk_id","kod","tarikh_masuk","tarikh_luput","qty","kos","pembekal"] }
};

function ss_() {
  const padan = String(SPREADSHEET_URL).match(/\/spreadsheets\/d\/([A-Za-z0-9_-]+)/);
  const id = padan ? padan[1] : String(SPREADSHEET_URL).trim();
  return id ? SpreadsheetApp.openById(id)
            : SpreadsheetApp.getActiveSpreadsheet();
}
function sheet_(kunci) {
  const def = TAB[kunci], buku = ss_();
  let sh = buku.getSheetByName(def.nama);
  if (!sh) {
    sh = buku.insertSheet(def.nama);
    sh.getRange(1, 1, 1, def.kepala.length).setValues([def.kepala]);
    sh.setFrozenRows(1);
  } else {
    // Migrasi automatik: pastikan baris kepala lengkap (kolum baharu v2 di hujung)
    const kepalaSedia = sh.getRange(1, 1, 1, Math.max(def.kepala.length, sh.getLastColumn()))
      .getValues()[0].map(String);
    if (def.kepala.some((h, i) => kepalaSedia[i] !== h)) {
      sh.getRange(1, 1, 1, def.kepala.length).setValues([def.kepala]);
      sh.setFrozenRows(1);
    }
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
function audit_(tindakan, butiran, peranti) {
  try { tulisBaris_("audit", { tarikh: new Date().toISOString(), tindakan: tindakan, butiran: String(butiran || ""), peranti: String(peranti || "") }); } catch (e) {}
}
function hash_(teks) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, "PPKI-POS::" + String(teks))
    .map(b => ("0" + (b & 0xFF).toString(16)).slice(-2)).join("");
}
function pinSah_(pin, tersimpan) {
  if (!tersimpan) return false;
  return String(tersimpan) === hash_(pin) || String(tersimpan) === String(pin);
}
function sentuhData_() {
  const v = (Number(tetapan_().data_version) || 0) + 1;
  simpanTetapan_({ data_version: v });
  CacheService.getScriptCache().put("data_version", String(v), 5);
  return v;
}
function semakToken_(token) {
  if (!token) throw new Error("Sila log masuk dahulu.");
  const sesi = baca_("sesi").find(x => String(x.token_hash) === hash_(token));
  if (!sesi || new Date(sesi.tamat) < new Date()) throw new Error("Sesi tamat. Sila log masuk semula.");
  return sesi;
}
function perluAdmin_(sesi) {
  if (["Admin", "Master Admin"].indexOf(String(sesi.peranan)) < 0)
    throw new Error("Tindakan ini untuk Admin sahaja.");
}
function perluMaster_(sesi) {
  if (String(sesi.peranan) !== "Master Admin")
    throw new Error("Hanya Master Admin boleh menetapkan pengguna dan kata laluan.");
}
/* Master Admin tertanam dalam tab PENGGUNA (id MASTER, nama admin).
   Kata laluan disimpan sebagai nombor/teks biasa atas permintaan
   pemilik supaya mudah disemak dan ditukar terus dalam Sheet.
   Pengguna lain juga direkod dalam tab ini. Sheet mesti kekal
   peribadi (Restricted) kerana kata laluan boleh dibaca di sini. */
function barisMaster_() {
  return baca_("pengguna").find(x => String(x.id) === "MASTER");
}
function pastikanMaster_() {
  let m = barisMaster_();
  if (!m) {
    const pinTetapan = String(tetapan_().pin_admin || "");
    m = { id: "MASTER", nama: "admin", peranan: "Master Admin",
          pin: pinTetapan || "1234", aktif: "YA" };
    tulisBaris_("pengguna", m);
    audit_("MASTER ADMIN", "Akaun Master Admin ditanam dalam PENGGUNA");
  }
  return m;
}
function semakPin_(pin) {
  const master = pastikanMaster_();
  if (!pinSah_(pin, master.pin)) throw new Error("PIN Master Admin salah.");
  if (String(master.pin) !== String(pin)) { // hash lama ditukar ke teks biasa
    master.pin = String(pin); kemasKiniBaris_("pengguna", "id", "MASTER", master);
  }
}
function json_(objek) {
  return ContentService.createTextOutput(JSON.stringify(objek))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || "";
    if (!action) {
      return json_({ ok: true, app: "PPKI POS Cyberpunk", versi: VERSI_BACKEND });
    }
    semakToken_(e.parameter.token);
    if (action === "version") {
      const cache = CacheService.getScriptCache();
      let v = cache.get("data_version");
      if (v === null) {
        v = String(Number(tetapan_().data_version) || 0);
        cache.put("data_version", v, 5); // 100 pengguna poll tidak membebankan Sheet
      }
      return json_({ ok: true, data: { data_version: Number(v) } });
    }
    if (action === "sales_page") {
      const offset = Number(e.parameter.offset) || 0;
      const itemIkut = {};
      baca_("item").forEach(i => { (itemIkut[i.client_id] = itemIkut[i.client_id] || []).push({
        id: i.produk_id, kod: i.kod, nama: i.nama, kategori: i.kategori, qty: Number(i.qty) || 0,
        harga: Number(i.harga) || 0, kos: Number(i.kos) || 0, uom: i.uom, siri: i.siri || "" }); });
      const semua = baca_("jualan").reverse();
      const halaman = semua.slice(offset, offset + 200).map(j => {
        ["subjumlah","diskaun","cukai","jumlah","kos","bayar","baki"].forEach(k => j[k] = Number(j[k]) || 0);
        j.item = itemIkut[j.client_id] || []; return j; });
      return json_({ ok: true, data: { jualan: halaman, jumlah_rekod: semua.length } });
    }
    if (action !== "bootstrap") throw new Error("Tindakan tidak dikenali.");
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
      jualan: jualan.slice(0, 200),
      dokumen: dokumen,
      ledger: baca_("ledger").slice(-300).reverse(),
      pengguna: (pastikanMaster_(), baca_("pengguna").filter(u => String(u.id) !== "MASTER")
        .map(u => ({ id: u.id, nama: u.nama, peranan: u.peranan, aktif: u.aktif }))),
      belian: baca_("belian").slice(-300).reverse(),
      syif: baca_("syif").slice(-100).reverse(),
      pembayaran: baca_("pembayaran").slice(-300).reverse(),
      baucar: baca_("baucar").slice(-200).reverse(),
      belanja: baca_("belanja").slice(-300).reverse()
    }});
  } catch (err) {
    return json_({ ok: false, mesej: String(err && err.message || err) });
  }
}

function doPost(e) {
  const kunci = LockService.getScriptLock();
  kunci.waitLock(25000); // 100 pengguna: beratur kemas, bukan bertembung
  try {
    const body = JSON.parse(e.postData.contents || "{}");
    if (body.action === "batch") {
      semakToken_(body.token);
      const keputusan = (body.items || []).slice(0, 20).map(item => {
        try {
          const h = prosesPost_({ ...item, token: body.token, peranti: body.peranti });
          return { client_id: item.client_id, ok: true, no_resit: h.no_resit || "", no: h.no || "" };
        } catch (err) {
          return { client_id: item.client_id, ok: false, mesej: String(err && err.message || err) };
        }
      });
      return json_({ ok: true, keputusan: keputusan, data_version: Number(tetapan_().data_version) || 0 });
    }
    return json_(prosesPost_(body));
  } catch (err) {
    return json_({ ok: false, mesej: String(err && err.message || err) });
  } finally {
    kunci.releaseLock();
  }
}
function prosesPost_(body) {
  {
    const action = body.action;
    let hasil = { ok: true };
    let sesi = null;
    if (action !== "login") sesi = semakToken_(body.token);
    const ADMIN_SAHAJA = ["product_save","product_delete","stock_adjust","settings_save",
      "user_save","void_sale","refund","refund_partial","voucher_create","backup_now","purchase"];
    if (ADMIN_SAHAJA.indexOf(action) >= 0) perluAdmin_(sesi);
    if (["user_save", "settings_save", "voucher_create", "backup_now"].indexOf(action) >= 0)
      perluMaster_(sesi);
    if (body.client_id && action !== "login") {
      const sudah = baca_("proses").some(x => String(x.client_id) === String(body.client_id));
      if (sudah) return { ok: true, pendua: true }; // hantar semula tidak menggandakan data
    }

    if (action === "sale") {
      const j = body.jualan || {};
      if (!j.client_id || !j.item || !j.item.length) throw new Error("Data jualan tidak lengkap.");
      const sedia = baca_("jualan").find(x => String(x.client_id) === String(j.client_id));
      if (sedia) { hasil.no_resit = String(sedia.no_resit); return hasil; } // elak pendua semasa segerak semula

      const tetapan = tetapan_();
      const noResit = String(Number(tetapan.no_resit_seterusnya) || 10001);
      simpanTetapan_({ no_resit_seterusnya: Number(noResit) + 1 });

      const produk = baca_("produk");
      if (String(tetapan.sekat_stok_negatif || "YA").toUpperCase() === "YA") {
        j.item.forEach(i => {
          const p = produk.find(x => String(x.id) === String(i.id) || String(x.kod) === String(i.kod));
          if (p && p.jenis !== "Servis" && p.jenis !== "Kombo" && (Number(p.stok) || 0) < (Number(i.qty) || 0))
            throw new Error("Stok " + p.nama + " tidak cukup (baki " + p.stok + "). Data telah dikemas kini — semak bakul.");
        });
      }
      j.item.forEach(i => {
        const p = produk.find(x => String(x.id) === String(i.id) || String(x.kod) === String(i.kod));
        if (p && p.jenis === "Kombo" && p.komponen) {
          String(p.komponen).split(",").forEach(bahagian => {
            const bh = bahagian.split(":");
            const pk = produk.find(x => String(x.kod) === String(bh[0]).trim());
            if (pk) { pk.stok = (Number(pk.stok) || 0) - (Number(bh[1]) || 1) * (Number(i.qty) || 0);
                      kemasKiniBaris_("produk", "id", pk.id, pk); }
          });
        } else if (p && p.jenis !== "Servis" && i.jenis !== "Servis") {
          p.stok = (Number(p.stok) || 0) - (Number(i.qty) || 0);
          kemasKiniBaris_("produk", "id", p.id, p);
          // FEFO: tolak batch paling awal luput dahulu
          let perlu = Number(i.qty) || 0;
          baca_("batch").filter(b => String(b.kod) === String(i.kod) && (Number(b.qty) || 0) > 0)
            .sort((x, y) => String(x.tarikh_luput || "9999").localeCompare(String(y.tarikh_luput || "9999")))
            .forEach(b => { if (perlu <= 0) return;
              const tolak = Math.min(perlu, Number(b.qty) || 0);
              b.qty = (Number(b.qty) || 0) - tolak; perlu -= tolak;
              kemasKiniBaris_("batch", "id", b.id, b); });
        }
        tulisBaris_("item", { client_id: j.client_id, no_resit: noResit, produk_id: i.id,
          kod: i.kod, nama: i.nama, kategori: i.kategori || "", qty: i.qty,
          harga: i.harga, kos: i.kos, uom: i.uom || "", siri: i.siri || "" });
        tulisBaris_("ledger", { tarikh: j.tarikh, produk: i.nama, kod: i.kod, jenis: "JUALAN",
          qty: -(Number(i.qty) || 0), kos: i.kos, rujukan: "POS-" + noResit, nota: "Jualan POS" + (i.siri ? " • Siri " + i.siri : "") });
      });
      tulisBaris_("jualan", { client_id: j.client_id, no_resit: noResit, tarikh: j.tarikh,
        pelanggan: j.pelanggan, juruwang: j.juruwang, subjumlah: j.subjumlah, diskaun: j.diskaun,
        cukai: j.cukai, jumlah: j.jumlah, kos: j.kos, bayaran: j.bayaran, bayar: j.bayar,
        baki: j.baki, status: j.status, jenis_pesanan: j.jenis_pesanan || "", no_meja: j.no_meja || "",
        kod_baucar: j.kod_baucar || "", mata_tebus: j.mata_tebus || 0 });
      if (j.kod_baucar) {
        const bc = baca_("baucar").find(x => String(x.kod).toUpperCase() === String(j.kod_baucar).toUpperCase());
        if (bc && String(bc.status).toUpperCase() === "AKTIF") {
          bc.status = "DIGUNA"; bc.diguna_pada = noResit; kemasKiniBaris_("baucar", "id", bc.id, bc);
        }
      }
      if (j.pelanggan && j.pelanggan !== "Cash Sales") {
        const pel = baca_("pelanggan").find(x => String(x.nama) === String(j.pelanggan));
        if (pel) { pel.mata = Math.max(0, (Number(pel.mata) || 0) - (Number(j.mata_tebus) || 0) + Math.floor(Number(j.jumlah) || 0));
                   kemasKiniBaris_("pelanggan", "id", pel.id, pel); }
      }
      audit_("JUALAN", noResit + " RM" + j.jumlah + " oleh " + (j.juruwang || ""), body.peranti);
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
      tulisBaris_("batch", { id: "BAT" + Date.now().toString(36), produk_id: p.id, kod: p.kod,
        tarikh_masuk: b.tarikh, tarikh_luput: b.tarikh_luput || p.tarikh_luput || "",
        qty: Number(b.qty), kos: b.kos, pembekal: b.pembekal || "" });
      tulisBaris_("ledger", { tarikh: b.tarikh, produk: p.nama, kod: p.kod, jenis: "BELIAN",
        qty: Number(b.qty), kos: b.kos, rujukan: b.nota || b.id, nota: "Dari " + (b.pembekal || "tunai") });
      hasil.stok = p.stok;

    } else if (action === "document_save") {
      const d = body.dokumen || {};
      if (!d.id || !d.jenis) throw new Error("Dokumen tidak lengkap.");
      const tetapan = tetapan_();
      const kunciNo = d.jenis === "Invois" ? "no_invois_seterusnya"
                    : d.jenis === "Nota Penghantaran" ? "no_do_seterusnya" : "no_sebut_harga_seterusnya";
      const awalan = d.jenis === "Invois" ? "INV-" : d.jenis === "Nota Penghantaran" ? "DO-" : "Q-";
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
      delete t.data_version;
      if (t.pin_admin) {
        const master = pastikanMaster_();
        master.pin = String(t.pin_admin);
        kemasKiniBaris_("pengguna", "id", "MASTER", master);
      }
      simpanTetapan_(t);

    } else if (action === "refund") {
      semakPin_(body.pin);
      const asal = baca_("jualan").find(x => String(x.client_id) === String(body.client_id));
      if (!asal) throw new Error("Jualan asal tidak dijumpai.");
      if (String(asal.status).toUpperCase() === "BATAL") throw new Error("Jualan sudah dibatalkan.");
      const tetapanR = tetapan_();
      const noR = "R-" + String(Number(tetapanR.no_resit_seterusnya) || 10001);
      simpanTetapan_({ no_resit_seterusnya: (Number(tetapanR.no_resit_seterusnya) || 10001) + 1 });
      const produkR = baca_("produk");
      baca_("item").filter(i => String(i.client_id) === String(body.client_id)).forEach(i => {
        const p = produkR.find(x => String(x.id) === String(i.produk_id) || String(x.kod) === String(i.kod));
        if (p && p.jenis !== "Servis") { p.stok = (Number(p.stok) || 0) + (Number(i.qty) || 0); kemasKiniBaris_("produk", "id", p.id, p); }
        tulisBaris_("ledger", { tarikh: new Date().toISOString(), produk: i.nama, kod: i.kod,
          jenis: "PULANGAN", qty: Number(i.qty) || 0, kos: i.kos, rujukan: noR, nota: "Pulangan resit " + asal.no_resit });
      });
      tulisBaris_("jualan", { client_id: "R" + Date.now().toString(36), no_resit: noR,
        tarikh: new Date().toISOString(), pelanggan: asal.pelanggan, juruwang: asal.juruwang,
        subjumlah: -(Number(asal.subjumlah) || 0), diskaun: -(Number(asal.diskaun) || 0),
        cukai: -(Number(asal.cukai) || 0), jumlah: -(Number(asal.jumlah) || 0),
        kos: -(Number(asal.kos) || 0), bayaran: asal.bayaran, bayar: -(Number(asal.jumlah) || 0),
        baki: 0, status: "PULANGAN", jenis_pesanan: asal.jenis_pesanan || "", no_meja: asal.no_meja || "" });
      audit_("PULANGAN", noR + " untuk resit " + asal.no_resit);
      hasil.no_resit = noR;

    } else if (action === "debt_payment") {
      const b = body.pembayaran || {};
      if (!b.pelanggan || !(Number(b.jumlah) > 0)) throw new Error("Bayaran hutang tidak lengkap.");
      tulisBaris_("pembayaran", b);
      let bakiBayar = Number(b.jumlah);
      baca_("jualan")
        .filter(j => String(j.pelanggan) === String(b.pelanggan) && String(j.status).toUpperCase() === "HUTANG")
        .sort((x, y) => String(x.tarikh).localeCompare(String(y.tarikh)))
        .forEach(j => { if (bakiBayar >= Number(j.jumlah)) { bakiBayar -= Number(j.jumlah);
                        j.status = "DIBAYAR"; kemasKiniBaris_("jualan", "client_id", j.client_id, j); } });
      audit_("BAYAR HUTANG", b.pelanggan + " RM" + b.jumlah);

    } else if (action === "user_save") {
      semakPin_(body.pin);
      const u = body.pengguna || {};
      if (!u.id || !u.nama) throw new Error("Pengguna tidak lengkap.");
      if (/^admin$/i.test(String(u.nama).trim()) || String(u.id) === "MASTER")
        throw new Error('Akaun Master Admin tidak boleh diubah melalui senarai pengguna. Tukar kata laluannya dalam Tetapan Kedai.');
      const sediaU = baca_("pengguna").find(x => String(x.id) === String(u.id));
      if (!u.pin && sediaU) u.pin = sediaU.pin;
      else if (u.pin) u.pin = String(u.pin);
      if (!kemasKiniBaris_("pengguna", "id", u.id, u)) tulisBaris_("pengguna", u);
      audit_("PENGGUNA", u.nama + " (" + (u.peranan || "Juruwang") + ")");

    } else if (action === "login") {
      const cache = CacheService.getScriptCache();
      const kunciCuba = "login_" + String(body.nama || "admin").toLowerCase();
      const cuba = Number(cache.get(kunciCuba)) || 0;
      if (cuba >= 5) throw new Error("Terlalu banyak percubaan salah. Cuba lagi selepas 10 minit.");
      let nama = "Admin", peranan = "Master Admin", sah = false;
      const namaMasuk = String(body.nama || "").trim().toLowerCase();
      if (body.id || (body.nama && namaMasuk !== "admin" && namaMasuk !== "master admin")) {
        const u = baca_("pengguna").find(x =>
          (body.id && String(x.id) === String(body.id)) ||
          (body.nama && String(x.nama).toLowerCase() === String(body.nama).toLowerCase()));
        if (u && String(u.aktif || "YA").toUpperCase() !== "TIDAK" && pinSah_(body.pin, u.pin)) {
          sah = true; nama = u.nama; peranan = u.peranan || "Juruwang";
          if (String(u.pin) !== String(body.pin)) { u.pin = String(body.pin); kemasKiniBaris_("pengguna", "id", u.id, u); }
        }
      } else {
        // nama pengguna "admin" (atau kosong) = Master Admin dalam PENGGUNA
        const master = pastikanMaster_();
        if (String(master.aktif || "YA").toUpperCase() !== "TIDAK" && pinSah_(body.pin, master.pin)) {
          sah = true; nama = "admin"; peranan = "Master Admin";
          if (String(master.pin) !== String(body.pin)) {
            master.pin = String(body.pin);
            kemasKiniBaris_("pengguna", "id", "MASTER", master);
          }
        }
      }
      if (!sah) { cache.put(kunciCuba, String(cuba + 1), 600); throw new Error("Nama atau PIN salah."); }
      cache.remove(kunciCuba);
      const token = Utilities.getUuid() + Utilities.getUuid();
      tulisBaris_("sesi", { token_hash: hash_(token), nama: nama, peranan: peranan,
        mula: new Date().toISOString(), tamat: new Date(Date.now() + 30 * 864e5).toISOString() });
      audit_("LOG MASUK", nama, body.peranti);
      hasil.token = token; hasil.nama = nama; hasil.peranan = peranan;

    } else if (action === "shift_save") {
      const sy = body.syif || {};
      if (!sy.id) throw new Error("Syif tidak lengkap.");
      if (!kemasKiniBaris_("syif", "id", sy.id, sy)) tulisBaris_("syif", sy);
      audit_(sy.tamat ? "TUTUP SYIF" : "BUKA SYIF", (sy.juruwang || "") + " modal RM" + (sy.modal || 0));

    } else if (action === "voucher_create") {
      semakPin_(body.pin);
      const bc = body.baucar || {};
      if (!bc.kod || !(Number(bc.nilai) > 0)) throw new Error("Baucar tidak lengkap.");
      if (baca_("baucar").some(x => String(x.kod).toUpperCase() === String(bc.kod).toUpperCase()))
        throw new Error("Kod baucar sudah wujud.");
      tulisBaris_("baucar", bc); audit_("BAUCAR", bc.kod + " RM" + bc.nilai, body.peranti);

    } else if (action === "expense_save") {
      const bl = body.belanja || {};
      if (!bl.nama || !(Number(bl.jumlah) > 0)) throw new Error("Belanja tidak lengkap.");
      tulisBaris_("belanja", bl); audit_("BELANJA", bl.nama + " RM" + bl.jumlah, body.peranti);

    } else if (action === "refund_partial") {
      semakPin_(body.pin);
      const asal = baca_("jualan").find(x => String(x.client_id) === String(body.client_id));
      if (!asal) throw new Error("Jualan asal tidak dijumpai.");
      const itemP = body.item || [];
      if (!itemP.length) throw new Error("Tiada item pulangan.");
      const noRP = "R-" + String(Number(tetapan_().no_resit_seterusnya) || 10001);
      simpanTetapan_({ no_resit_seterusnya: (Number(tetapan_().no_resit_seterusnya) || 10001) + 1 });
      const produkP = baca_("produk");
      let jumlahP = 0, kosP = 0;
      itemP.forEach(i => {
        jumlahP += (Number(i.qty) || 0) * (Number(i.harga) || 0);
        kosP += (Number(i.qty) || 0) * (Number(i.kos) || 0);
        const p = produkP.find(x => String(x.id) === String(i.id) || String(x.kod) === String(i.kod));
        if (p && p.jenis !== "Servis") { p.stok = (Number(p.stok) || 0) + (Number(i.qty) || 0);
          kemasKiniBaris_("produk", "id", p.id, p); }
        tulisBaris_("ledger", { tarikh: new Date().toISOString(), produk: i.nama, kod: i.kod,
          jenis: "PULANGAN SEPARA", qty: Number(i.qty) || 0, kos: i.kos, rujukan: noRP,
          nota: "Pulangan separa resit " + asal.no_resit });
      });
      tulisBaris_("jualan", { client_id: "RP" + Date.now().toString(36), no_resit: noRP,
        tarikh: new Date().toISOString(), pelanggan: asal.pelanggan, juruwang: asal.juruwang,
        subjumlah: -jumlahP, diskaun: 0, cukai: 0, jumlah: -jumlahP, kos: -kosP,
        bayaran: asal.bayaran, bayar: -jumlahP, baki: 0, status: "PULANGAN",
        jenis_pesanan: asal.jenis_pesanan || "", no_meja: asal.no_meja || "", kod_baucar: "", mata_tebus: 0 });
      audit_("PULANGAN SEPARA", noRP + " RM" + jumlahP, body.peranti);
      hasil.no_resit = noRP;

    } else if (action === "backup_now") {
      semakPin_(body.pin);
      const fail = DriveApp.getFileById(ss_().getId());
      const nama = "Sandaran PPKI POS " + Utilities.formatDate(new Date(), "Asia/Kuala_Lumpur", "yyyy-MM-dd HHmm");
      fail.makeCopy(nama);
      audit_("SANDARAN", nama, body.peranti);
      hasil.nama = nama;

    } else {
      throw new Error("Tindakan tidak dikenali: " + action);
    }
    if (body.client_id && action !== "login")
      tulisBaris_("proses", { client_id: body.client_id, tindakan: action, tarikh: new Date().toISOString() });
    if (action !== "login") hasil.data_version = sentuhData_();
    return hasil;
  }
}

/* Jalankan SEKALI dari editor Apps Script untuk sandaran automatik mingguan. */
function pasangSandaranAuto() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === "sandaranAuto")
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("sandaranAuto").timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(2).create();
}
function sandaranAuto() {
  const fail = DriveApp.getFileById(ss_().getId());
  fail.makeCopy("Sandaran Auto PPKI POS " +
    Utilities.formatDate(new Date(), "Asia/Kuala_Lumpur", "yyyy-MM-dd"));
}
