/* Kayıtlar yalnız bu telefonda durur (IndexedDB). Uygulama hiçbir yere kayıt göndermez. */
var Depo = (function () {
  'use strict';
  var TABLO = ['is', 'odeme', 'nakliyeci', 'arac'];
  var D = { t: { is: {}, odeme: {}, nakliyeci: {}, arac: {} }, ayar: {}, saklaniyor: false, hata: '' };
  var db = null, dizin = null, dinleyen = [], kanal = null;

  function haber() { dizin = null; dinleyen.forEach(function (f) { f(); }); }
  D.dinle = function (f) { dinleyen.push(f); };

  function istek(r) { return new Promise(function (tamam, ret) { r.onsuccess = function () { tamam(r.result); }; r.onerror = function () { ret(r.error); }; }); }

  function baglan() {
    return new Promise(function (tamam, ret) {
      var r = indexedDB.open('nakliye-takip', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('kayit'); r.result.createObjectStore('ayar'); };
      r.onsuccess = function () { tamam(r.result); };
      r.onerror = function () { ret(r.error); };
      r.onblocked = function () { ret(new Error('kilitli')); };
    }).then(function (x) {
      db = x;
      db.onversionchange = function () { db.close(); db = null; };
      /* Telefon bağlantıyı kendi keserse yeniden bağlanır, bekleyenleri yazar. */
      db.onclose = function () { baglan().then(function () { kalici([], []); }, function () { D.hata = 'yazilamadi'; haber(); }); };
    });
  }
  D.ac = function () {
    return baglan().then(function () {
      var h = db.transaction(['kayit', 'ayar']);
      return Promise.all([istek(h.objectStore('kayit').getAll()), istek(h.objectStore('kayit').getAllKeys()), istek(h.objectStore('ayar').getAll()), istek(h.objectStore('ayar').getAllKeys())]);
    }).then(function (s) {
      s[1].forEach(function (k, i) { var p = String(k).split(':'); if (D.t[p[0]]) D.t[p[0]][p[1]] = s[0][i]; });
      s[3].forEach(function (k, i) { D.ayar[k] = s[2][i]; });
      D.saklaniyor = true;
      if (typeof BroadcastChannel !== 'undefined') {
        kanal = new BroadcastChannel('nakliye-takip');
        kanal.onmessage = function (e) {
          var m = e.data;
          if (m.yukle) { location.reload(); return; }
          if (m.sil) m.sil.forEach(function (a) { delete D.t[a[0]][a[1]]; });
          if (m.kayit) m.kayit.forEach(function (a) { D.t[a[0]][a[1].id] = a[1]; });
          if (m.ayar) D.ayar[m.ayar[0]] = m.ayar[1];
          haber();
        };
      }
    }).catch(function () { db = null; D.saklaniyor = false; });
  };

  /* Verilen kayıtların bellekteki son halini telefona yazar.
     Yazılamayan unutulmaz, bir sonraki yazmada yeniden denenir. */
  var bekK = {}, bekA = {};
  function kalici(kayitlar, ayarlar, mesaj) {
    if (!db) return Promise.resolve(false);
    kayitlar.forEach(function (a) { bekK[a[0] + ':' + a[1]] = a; });
    ayarlar.forEach(function (k) { bekA[k] = 1; });
    var k = bekK, a = bekA, x, h; bekK = {}; bekA = {};
    return new Promise(function (tamam) {
      function olmadi() {
        for (x in k) if (!bekK[x]) bekK[x] = k[x];
        for (x in a) bekA[x] = 1;
        D.hata = 'yazilamadi'; haber(); tamam(false);
      }
      try {
        h = db.transaction(['kayit', 'ayar'], 'readwrite', { durability: 'strict' });
        var ks = h.objectStore('kayit'), as = h.objectStore('ayar'), v;
        for (x in k) { v = D.t[k[x][0]][k[x][1]]; if (v) ks.put(v, x); else ks.delete(x); }
        for (x in a) { if (D.ayar[x] === undefined) as.delete(x); else as.put(D.ayar[x], x); }
      } catch (e) { olmadi(); return; }
      h.oncomplete = function () { if (kanal && mesaj) kanal.postMessage(mesaj); if (D.hata) { D.hata = ''; haber(); } tamam(true); };
      h.onabort = olmadi;
    });
  }

  /* Birden çok kaydı tek seferde yazar: [[tablo, id, alanlar], ...] */
  D.yazHepsi = function (l) {
    var simdi = Date.now(), cikan = l.map(function (a) {
      var eski = D.t[a[0]][a[1]] || { id: a[1], olusturma: simdi }, y = {}, k;
      for (k in eski) y[k] = eski[k];
      for (k in a[2]) { if (a[2][k] === undefined) delete y[k]; else y[k] = a[2][k]; }
      y.degisti = simdi;
      D.t[a[0]][a[1]] = y;
      return [a[0], y];
    });
    var gercek = cikan.some(function (a) { return !a[1].ornek; });
    if (gercek) D.ayar.yedeksiz = (D.ayar.yedeksiz || 0) + 1;
    haber();
    return kalici(l, gercek ? ['yedeksiz'] : [], { kayit: cikan });
  };
  D.yaz = function (tablo, id, alanlar) { D.yazHepsi([[tablo, id, alanlar]]); return D.t[tablo][id]; };
  /* Eski hali aynen geri koyar ("Geri al" için). */
  D.geriKoy = function (l) {
    l.forEach(function (a) { if (a[2]) D.t[a[0]][a[1]] = a[2]; else delete D.t[a[0]][a[1]]; });
    haber();
    return kalici(l, [], { kayit: l.filter(function (a) { return a[2]; }).map(function (a) { return [a[0], a[2]]; }), sil: l.filter(function (a) { return !a[2]; }) });
  };
  D.ayarYaz = function (k, v) {
    if (v === undefined) delete D.ayar[k]; else D.ayar[k] = v;
    return kalici([], [k], k === 'taslak' || k === 'yarim' ? null : { ayar: [k, v] });
  };

  D.al = function (tablo, id) { return D.t[tablo][id] || null; };
  D.liste = function (tablo, silinenler) {
    var r = [], o = D.t[tablo];
    for (var k in o) if (!!o[k].silindi === !!silinenler) r.push(o[k]);
    return r;
  };
  D.odemeler = function (isId) {
    if (!dizin) {
      dizin = {};
      D.liste('odeme').forEach(function (o) { (dizin[o.isId] || (dizin[o.isId] = [])).push(o); });
      for (var k in dizin) dizin[k].sort(function (a, b) { return a.tarih < b.tarih ? -1 : a.tarih > b.tarih ? 1 : a.olusturma - b.olusturma; });
    }
    return dizin[isId] || [];
  };
  D.siradakiNo = function () { var e = 0; for (var k in D.t.is) e = Math.max(e, D.t.is[k].no || 0); return e + 1; };

  D.ornekleriSil = function () {
    var l = [];
    TABLO.forEach(function (t) { for (var k in D.t[t]) if (D.t[t][k].ornek) l.push([t, k]); });
    /* Örnek işe elle yazılmış ödemeler de onunla gider. */
    for (var o in D.t.odeme) { var is = D.t.is[D.t.odeme[o].isId]; if (is && is.ornek && !D.t.odeme[o].ornek) l.push(['odeme', o]); }
    l.forEach(function (a) { delete D.t[a[0]][a[1]]; });
    haber();
    return kalici(l, [], { sil: l });
  };
  D.ornekVar = function () { return TABLO.some(function (t) { for (var k in D.t[t]) if (D.t[t][k].ornek) return true; return false; }); };

  /* ---------- yedek ---------- */
  D.yedek = function () {
    var y = { uygulama: 'nakliye-takip', surum: 1, tarih: new Date().toISOString(), ayar: { firma: D.ayar.firma, komYuzde: D.ayar.komYuzde, tahsil: D.ayar.tahsil } };
    TABLO.forEach(function (t) { y[t] = Object.keys(D.t[t]).map(function (k) { return D.t[t][k]; }).filter(function (k) { return !k.ornek; }); });
    return y;
  };
  D.yedekOku = function (metin) {
    var y; try { y = JSON.parse(String(metin).replace(/^\ufeff/, '')); } catch (h) { return null; }
    return y && y.uygulama === 'nakliye-takip' && TABLO.every(function (t) { return y[t] === undefined || Array.isArray(y[t]); }) ? y : null;
  };
  D.yedektenYukle = function (y) {
    var s = { eklenen: 0, yenilenen: 0 }, l = [];
    TABLO.forEach(function (t) {
      var r = N.yedekBirlestir(D.t[t], y[t], t);
      s[t] = r.eklenen; s.eklenen += r.eklenen; s.yenilenen += r.yenilenen;
      for (var k in r.kayitlar) if (r.kayitlar[k] !== D.t[t][k]) l.push([t, k]);
      D.t[t] = r.kayitlar;
    });
    ['firma', 'komYuzde', 'tahsil'].forEach(function (k) { if (y.ayar && y.ayar[k] != null && (D.ayar[k] == null || D.ayar[k] === '')) D.ayar[k] = y.ayar[k]; });
    haber();
    return kalici(l, ['firma', 'komYuzde', 'tahsil'], { yukle: 1 }).then(function (tamam) { s.tamam = tamam; return s; });
  };
  return D;
})();
