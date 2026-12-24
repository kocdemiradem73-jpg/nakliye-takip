/* Nakliye Takip: hesaplar ve kurallar.
   Bu dosya ekrana hiç dokunmaz; testler doğrudan bunu çalıştırır. */
var N = (function () {
  'use strict';
  var N = {};

  /* ---------- yazı ---------- */
  var HARF = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
  N.sade = function (s) {
    return String(s == null ? '' : s).toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, function (c) { return HARF[c]; });
  };
  N.sikis = function (s) { return N.sade(s).replace(/[^a-z0-9]/g, ''); };
  N.tertemiz = function (s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); };

  N.kimlik = function (on) {
    var a = new Uint8Array(12), s = '';
    crypto.getRandomValues(a);
    for (var i = 0; i < a.length; i++) s += (a[i] % 36).toString(36);
    return on + '_' + Date.now().toString(36) + s;
  };

  /* ---------- telefon ---------- */
  N.telCoz = function (s) {
    var t = String(s == null ? '' : s).trim();
    var r = t.replace(/\D/g, '');
    var disHat = t.charAt(0) === '+' || r.slice(0, 2) === '00';
    if (r.slice(0, 2) === '00') r = r.slice(2);
    if (disHat && r.slice(0, 2) !== '90') {
      return r.length >= 8 && r.length <= 15 ? { wa: r, goster: '+' + r, cep: true } : null;
    }
    if (r.length === 12 && r.slice(0, 2) === '90') r = r.slice(2);
    if (r.length === 11 && r.charAt(0) === '0') r = r.slice(1);
    if (r.length !== 10 || r.charAt(0) === '0') return null;
    return {
      wa: '90' + r,
      goster: '0' + r.slice(0, 3) + ' ' + r.slice(3, 6) + ' ' + r.slice(6, 8) + ' ' + r.slice(8),
      cep: r.charAt(0) === '5'
    };
  };
  N.telYaz = function (s) { var t = N.telCoz(s); return t ? t.goster : N.tertemiz(s); };

  /* ---------- plaka ---------- */
  function plakaHarf(s) {
    return String(s == null ? '' : s).toLocaleUpperCase('tr')
      .replace(/[İIı]/g, 'I').replace(/Ş/g, 'S').replace(/Ç/g, 'C').replace(/Ğ/g, 'G').replace(/Ü/g, 'U').replace(/Ö/g, 'O');
  }
  function plakaUygun(il, harf, rakam) {
    if (il < 1 || il > 81) return false;
    if (harf === 1) return rakam === 4 || rakam === 5;
    if (harf === 2) return rakam === 3 || rakam === 4;
    return harf === 3 && (rakam === 2 || rakam === 3);
  }
  N.plakaCoz = function (s) {
    var temiz = plakaHarf(s).replace(/[^A-Z0-9 ]/g, ' ').replace(/ +/g, ' ').trim();
    var m = /^(\d{2})([A-Z]{1,3})(\d{2,5})$/.exec(temiz.replace(/ /g, ''));
    if (!m) return { yaz: temiz, gecerli: false };
    return { yaz: m[1] + ' ' + m[2] + ' ' + m[3], gecerli: plakaUygun(+m[1], m[2].length, m[3].length) };
  };

  /* Nakliyecinin WhatsApp cevabından plaka, şoför ve telefon ayıklar.
     T.C. kimlik numarası gelirse bilerek alınmaz. */
  var PLAKA_DEGIL = { TON: 1, KG: 1, TL: 1, NO: 1, KAT: 1, BIN: 1, LIRA: 1, SAAT: 1, GUN: 1, KM: 1, LT: 1, AD: 1, ADET: 1, TC: 1, TEL: 1, VE: 1, SN: 1 };
  /* Ekleriyle birlikte atılanlar ("şoförümüz", "aracımızın"), sonra tek başına atılanlar. */
  var ISIM_DEGIL = /^((plaka|arac|araba|cekici|dorse|sofor|surucu|kaptan|telefon|numara|bilgi|belge|kimlik|kamyon|panelvan|soyad|isim|gelecek|geliyor|merhaba|selam|tesekkur|gonder|hazir)[a-z]*|ismi|ad(i|imiz|soyad|isoyadi)?|tel|cep|gsm|no|nolu|tc|t|c|abi(m|cim)?|usta(m)?|hoca(m)?|tamam(dir)?|tmm|ok|bey|su|bu|ve|ile|var|yok|olur|olarak|benim|bizim|size|icin|yarin|bugun|k1|k3|src|tir|kirkayak|teker|on|alti|iyi|gunler|aksamlar|sabahlar|gunaydin|aleykum|as|sa|allah|razi|olsun)$/;
  N.mesajdanArac = function (metin) {
    var ham = String(metin == null ? '' : metin), kalan = ham, plakalar = [], tel = '';
    var p = /(^|[^0-9A-Za-zÇĞİÖŞÜçğıöşü])(\d{2})[\s.\-]{0,2}([A-Za-zÇĞİÖŞÜçğıöşü]{1,3})[\s.\-]{0,2}(\d{2,5})(?![0-9A-Za-zÇĞİÖŞÜçğıöşü])/g, m;
    while ((m = p.exec(ham))) {
      var harf = plakaHarf(m[3]);
      if (!PLAKA_DEGIL[harf] && plakaUygun(+m[2], harf.length, m[4].length)) {
        var once = N.sade(ham.slice(Math.max(0, m.index - 14), m.index + m[1].length));
        plakalar.push({ yaz: m[2] + ' ' + harf + ' ' + m[4], dorse: /dorse[a-z]*\W*(plaka[a-z]*)?\W*$/.test(once) });
        kalan = kalan.replace(m[0].slice(m[1].length), ' \n ');
      } else p.lastIndex = m.index + m[1].length + 2;
    }
    var t = /(?:\+|00)?(?:90)?[\s(]*0?[\s(]*5\d{2}[\s)\-.]*\d{3}[\s\-.]*\d{2}[\s\-.]*\d{2}(?!\d)/g;
    while ((m = t.exec(kalan))) {
      if (/\d/.test(kalan.charAt(m.index - 1))) continue;
      var c = N.telCoz(m[0]);
      if (c) { tel = c.goster; kalan = kalan.replace(m[0], ' \n '); break; }
    }
    var cekici = plakalar.filter(function (x) { return !x.dorse; });
    var dorse = plakalar.filter(function (x) { return x.dorse; })[0] || cekici[1] || null;
    var ad = '';
    kalan.split(/[\n,;:|/]+/).forEach(function (satir) {
      var k = satir.split(/[\s.]+/).filter(function (w) {
        return w && /^[A-Za-zÇĞİÖŞÜçğıöşüâîû'’-]+$/.test(w) && w.length > 1 && !ISIM_DEGIL.test(N.sade(w).replace(/['’].*$/, ''));
      });
      if (k.length >= 1 && k.length <= 4 && (k.length > ad.split(' ').length || !ad)) ad = k.join(' ');
    });
    ad = ad.split(' ').filter(Boolean).map(function (w) {
      return w.charAt(0).toLocaleUpperCase('tr') + w.slice(1).toLocaleLowerCase('tr');
    }).join(' ');
    return {
      plaka: cekici[0] ? cekici[0].yaz : '',
      dorse: dorse && (!cekici[0] || dorse.yaz !== cekici[0].yaz) ? dorse.yaz : '',
      soforAd: ad, soforTel: tel
    };
  };

  /* ---------- para (yalnız tam lira) ---------- */
  function bol(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, '.'); }
  N.sayi = function (n) { n = Math.round(Number(n) || 0); return (n < 0 ? '−' : '') + bol(Math.abs(n)); };
  N.lira = function (n) { return N.sayi(n) + '\u00a0₺'; };
  N.liraMesaj = function (n) { return N.sayi(n) + ' TL'; };
  /* Yazarken nokta her zaman binlik ayırıcıdır. Yapıştırmada sondaki kuruş atılır. */
  N.paraOku = function (s, yapistir) {
    var t = String(s == null ? '' : s).trim();
    if (yapistir && /[.,]\d{1,2}\D*$/.test(t)) t = t.replace(/[.,]\d{1,2}(\D*)$/, '$1');
    t = t.split(',')[0].replace(/\D/g, '').slice(0, 9);
    return t === '' ? null : parseInt(t, 10);
  };

  /* ---------- tarih (yerel gün, "2026-12-24") ---------- */
  var AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var AYK = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  var GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  function iki(n) { return (n < 10 ? '0' : '') + n; }
  N.iso = function (d) { return d.getFullYear() + '-' + iki(d.getMonth() + 1) + '-' + iki(d.getDate()); };
  N.bugun = function () { return N.iso(new Date()); };
  function gunSay(iso) { var p = iso.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); }
  N.gunFark = function (a, b) { return gunSay(b) - gunSay(a); };
  N.gunEkle = function (iso, n) { return new Date((gunSay(iso) + n) * 864e5).toISOString().slice(0, 10); };
  N.gunAdi = function (iso) { return GUN[(gunSay(iso) + 4) % 7]; };
  N.tarihUzun = function (iso) { var p = iso.split('-'); return +p[2] + ' ' + AY[+p[1] - 1] + ' ' + p[0] + ' ' + N.gunAdi(iso); };
  N.tarihKisa = function (iso, bugun) {
    if (!iso) return 'Tarih belli değil';
    var p = iso.split('-'), f = N.gunFark(bugun || N.bugun(), iso);
    if (f === 0) return 'Bugün'; if (f === 1) return 'Yarın'; if (f === -1) return 'Dün';
    var y = p[0] === (bugun || N.bugun()).slice(0, 4) ? '' : ' ' + p[0];
    return +p[2] + ' ' + AY[+p[1] - 1] + y + (f > 1 && f < 7 ? ' ' + N.gunAdi(iso) : '');
  };
  N.ayYaz = function (ay) { var p = ay.split('-'); return AY[+p[1] - 1] + ' ' + p[0]; };
  N.ayKisa = function (ay) { return AYK[+ay.split('-')[1] - 1]; };
  N.ayEkle = function (ay, n) { var p = ay.split('-'), t = +p[0] * 12 + (+p[1] - 1) + n; return Math.floor(t / 12) + '-' + iki(t % 12 + 1); };
  N.anYaz = function (ms, bugun) { var d = new Date(ms); return N.tarihKisa(N.iso(d), bugun) + ' ' + iki(d.getHours()) + ':' + iki(d.getMinutes()); };

  /* ---------- sabitler ---------- */
  N.DURUM = { teklif: 'Teklif', onay: 'Onaylandı', yolda: 'Yolda', bitti: 'Bitti', iptal: 'İptal' };
  N.SIRADAKI = { teklif: ['onay', 'Müşteri onayladı'], onay: ['yolda', 'Yola çıktı'], yolda: ['bitti', 'Teslim edildi'] };
  N.TUR = { ev: 'Ev eşyası', parca: 'Parça eşya', ofis: 'Ofis, işyeri', yuk: 'Ticari yük', diger: 'Diğer' };
  N.ARAC = ['Panelvan', 'Kamyonet', 'Kamyon', '10 teker', 'Kırkayak', 'TIR'];
  N.ASANSOR = { var: 'asansör var', yok: 'asansör yok', dis: 'dış cephe asansörü gerekir' };
  N.YON = {
    musteriden: 'Müşteriden alındı', nakliyeciden: 'Nakliyeciden alındı',
    nakliyeciye: 'Nakliyeciye ödendi', gider: 'Gider'
  };

  /* ---------- yer ---------- */
  N.yerAra = function (q, enCok) {
    var s = N.sade(q).trim(), sonuc = [];
    if (!s) return sonuc;
    ILLER.forEach(function (il) {
      var i = N.sade(il.ad), p = i.indexOf(s) === 0 ? 0 : i.indexOf(s) > 0 ? 3 : -1;
      if (p >= 0) sonuc.push({ il: il.ad, ilce: '', p: p, u: i.length });
      il.ilceler.forEach(function (c) {
        if (c === 'Merkez') {
          if (p >= 0 && s.length > 2) sonuc.push({ il: il.ad, ilce: c, p: p + 1.5, u: 99 });
          return;
        }
        var k = N.sade(c), ikili = k + ' ' + i, tersi = i + ' ' + k, b;
        if (k.indexOf(s) === 0) b = k === s ? 0.5 : 1;
        else if (s.indexOf(' ') > 0 && (ikili.indexOf(s) === 0 || tersi.indexOf(s) === 0)) b = 0.5;
        else if (k.indexOf(s) > 0) b = 3.5;
        else return;
        sonuc.push({ il: il.ad, ilce: c, p: b, u: k.length });
      });
    });
    sonuc.sort(function (a, b) { return a.p - b.p || a.u - b.u || a.il.localeCompare(b.il, 'tr'); });
    return sonuc.slice(0, enCok || 7);
  };
  /* uc: 'c' çıkış, 'v' varış */
  N.yer = function (is, uc) {
    return { il: is[uc + 'Il'] || '', ilce: is[uc + 'Ilce'] || '', koy: is[uc + 'Koy'] || '', adres: is[uc + 'Adres'] || '', kat: is[uc + 'Kat'] || '', asansor: is[uc + 'Asansor'] || '' };
  };
  N.yerAlt = function (y) { return [y.ilce, y.koy].filter(Boolean).join(', '); };
  N.yerTek = function (y) { return (y.ilce ? y.ilce + ' / ' : '') + y.il; };
  N.guzergah = function (is) { return (is.cIl || '?') + ' → ' + (is.vIl || '?'); };
  function katYaz(y) {
    var k = String(y.kat || '').trim();
    var a = [k ? (/^-?\d+$/.test(k) ? (k === '0' ? 'giriş kat' : k + '. kat') : k) : '', N.ASANSOR[y.asansor] || ''].filter(Boolean);
    return a.join(', ');
  }
  N.katYaz = katYaz;
  function yerMesaj(y, acik) {
    var s = N.yerTek(y) + (y.koy ? ', ' + y.koy : '');
    if (acik && y.adres) s += ', ' + y.adres;
    var k = katYaz(y);
    return s + (k ? ' (' + k + ')' : '');
  }

  /* ---------- para hesabı ---------- */
  N.komisyon = function (is) {
    var f = Number(is.fiyat) || 0, d = Number(is.komDeger) || 0;
    if (is.kim !== 'pas' || is.komDeger == null || is.komDeger === '') return 0;
    if (is.komTip === 'tutar') return d;
    if (is.komTip === 'net') return f ? f - d : 0;
    return Math.round(f * d / 100);
  };
  N.komYok = function (is) { return is.kim === 'pas' && (is.komDeger == null || is.komDeger === ''); };
  /* musteriBorc: müşterinin bize borcu. nakliyeciBorc: artıysa nakliyeci bize, eksiyse biz ona borçluyuz. */
  N.hesap = function (is, odemeler) {
    var t = { musteriden: 0, nakliyeciden: 0, nakliyeciye: 0, gider: 0 };
    (odemeler || []).forEach(function (o) { if (!o.silindi && t[o.yon] != null) t[o.yon] += Number(o.tutar) || 0; });
    var fiyat = Number(is.fiyat) || 0, pas = is.kim === 'pas', kom = N.komisyon(is);
    var r = { fiyat: fiyat, komisyon: kom, toplam: t, musteriBorc: 0, nakliyeciBorc: 0, nakliyeciToplayacak: 0, net: pas && !N.komYok(is) ? fiyat - kom : 0 };
    r.kazanc = (pas ? kom : fiyat) - t.gider;
    if (is.durum === 'teklif' || is.durum === 'iptal') {
      r.kasada = t.musteriden + t.nakliyeciden - t.nakliyeciye;
      return r;
    }
    if (!pas) r.musteriBorc = fiyat - t.musteriden;
    else if (is.tahsil === 'biz') {
      r.musteriBorc = fiyat - t.musteriden;
      r.nakliyeciBorc = kom - (fiyat + t.nakliyeciden - t.nakliyeciye);
    } else {
      r.nakliyeciToplayacak = Math.max(0, fiyat - t.musteriden);
      r.nakliyeciBorc = kom - (t.musteriden + t.nakliyeciden - t.nakliyeciye);
    }
    r.kasada = t.musteriden + t.nakliyeciden - t.nakliyeciye;
    return r;
  };

  /* Kişi kişi alacak ve borç. "simdi" bitmiş işlerden, "sonra" süren işlerden gelir. */
  N.alacaklar = function (isler, odemeBul) {
    var g = {}, r = { alSimdi: 0, alSonra: 0, verSimdi: 0, verSonra: 0, gruplar: [] };
    function ekle(tur, anahtar, ad, tel, is, tutar) {
      if (!tutar) return;
      var k = tur + '|' + anahtar, bitti = is.durum === 'bitti';
      var x = g[k] || (g[k] = { tur: tur, anahtar: anahtar, ad: ad, tel: tel, simdi: 0, sonra: 0, isler: [] });
      if (!x.tel) x.tel = tel;
      x.isler.push({ is: is, tutar: tutar, bitti: bitti });
      if (bitti) x.simdi += tutar; else x.sonra += tutar;
    }
    isler.forEach(function (is) {
      if (is.silindi || is.durum === 'teklif' || is.durum === 'iptal') return;
      var h = N.hesap(is, odemeBul(is.id));
      ekle('musteri', N.sikis(is.musteriTel) || N.sikis(is.musteriAd) || is.id, is.musteriAd || 'Adı yazılmamış müşteri', is.musteriTel, is, h.musteriBorc);
      ekle('nakliyeci', is.nakliyeciId || is.id, is.nakliyeciAd || 'Nakliyeci belli değil', '', is, h.nakliyeciBorc);
    });
    Object.keys(g).forEach(function (k) {
      var x = g[k];
      if (x.simdi > 0) r.alSimdi += x.simdi; else r.verSimdi -= x.simdi;
      if (x.sonra > 0) r.alSonra += x.sonra; else r.verSonra -= x.sonra;
      x.isler.sort(function (a, b) { return String(a.is.tarih || '9').localeCompare(String(b.is.tarih || '9')); });
      r.gruplar.push(x);
    });
    r.gruplar.sort(function (a, b) { return Math.abs(b.simdi) - Math.abs(a.simdi) || Math.abs(b.sonra) - Math.abs(a.sonra); });
    return r;
  };

  N.isAyi = function (is) { return is.tarih ? is.tarih.slice(0, 7) : is.zBitti ? N.iso(new Date(is.zBitti.t)).slice(0, 7) : ''; };
  N.ayOzeti = function (isler, odemeBul, ay) {
    var r = { ay: ay, biz: 0, pas: 0, ciro: 0, gider: 0, kendi: 0, komisyon: 0, toplam: 0, bekleyen: 0, surenIs: 0, surenKazanc: 0, nakliyeciler: [] }, n = {};
    isler.forEach(function (is) {
      if (is.silindi || N.isAyi(is) !== ay) return;
      var h = N.hesap(is, odemeBul(is.id));
      if (is.durum === 'onay' || is.durum === 'yolda') { r.surenIs++; r.surenKazanc += h.kazanc; return; }
      if (is.durum !== 'bitti') return;
      if (is.kim === 'pas') {
        r.pas++; r.komisyon += h.kazanc;
        var x = n[is.nakliyeciId || '?'] || (n[is.nakliyeciId || '?'] = { id: is.nakliyeciId, ad: is.nakliyeciAd || 'Belli değil', is: 0, komisyon: 0 });
        x.is++; x.komisyon += h.komisyon;
      } else { r.biz++; r.ciro += h.fiyat; r.gider += h.toplam.gider; r.kendi += h.kazanc; }
      r.bekleyen += Math.max(0, h.musteriBorc) + Math.max(0, h.nakliyeciBorc);
    });
    r.toplam = r.kendi + r.komisyon;
    r.nakliyeciler = Object.keys(n).map(function (k) { return n[k]; }).sort(function (a, b) { return b.komisyon - a.komisyon || b.is - a.is; });
    return r;
  };

  /* ---------- arama ve sıralama ---------- */
  N.isAra = function (is, q) {
    var tek = N.sade(q).trim(); if (!tek) return true;
    var y = N.sade([is.musteriAd, is.cIl, is.cIlce, is.cKoy, is.vIl, is.vIlce, is.vKoy, is.nakliyeciAd, is.soforAd, is.esya, is.not, is.no ? '#' + is.no : ''].join(' '));
    var s = N.sikis(is.plaka) + ' ' + N.sikis(is.dorse) + ' ' + N.sikis(is.musteriTel) + ' ' + N.sikis(is.soforTel);
    if (N.sikis(tek).length > 2 && /\d/.test(tek) && s.indexOf(N.sikis(tek)) >= 0) return true;
    if (/^#?\d{1,4}$/.test(tek) && String(is.no) === tek.replace('#', '')) return true;
    return tek.split(/\s+/).every(function (p) { return y.indexOf(p) >= 0 || (p.length > 2 && s.indexOf(N.sikis(p)) >= 0 && N.sikis(p)); });
  };
  N.isSirala = function (a, b) {
    var x = a.tarih || '9999', y = b.tarih || '9999';
    return x < y ? -1 : x > y ? 1 : String(a.saat || '99').localeCompare(String(b.saat || '99')) || (a.olusturma || 0) - (b.olusturma || 0);
  };

  /* Nakliyeciyi işe göre sırala: çıkış ilinde olan, varış ilinden dönecek olan, o hatta çalışan. */
  N.uygunluk = function (n, cIl, vIl) {
    var b = n.bolgeler || [];
    if (cIl && n.il === cIl) return { p: 4, neden: 'Çıkış ilinde' };
    if (vIl && n.il === vIl) return { p: 3, neden: 'Varış ilinden, dönüş yükü olur' };
    if ((cIl && b.indexOf(cIl) >= 0) || (vIl && b.indexOf(vIl) >= 0)) return { p: 2, neden: 'Bu hatta çalışıyor' };
    if (b.indexOf('*') >= 0) return { p: 1, neden: 'Tüm Türkiye' };
    return { p: 0, neden: '' };
  };
  N.nakliyeciAra = function (n, q) {
    var t = N.sade(q).trim(); if (!t) return { uyar: true, p: 0, neden: '' };
    var plaka = (n.araclar || []).map(function (a) { return N.sikis(a.plaka) + ' ' + N.sade(a.sofor); }).join(' ');
    var il = N.sade(n.il), illeri = (n.bolgeler || []).filter(function (b) { return b !== '*'; });
    if (il.indexOf(t) === 0) return { uyar: true, p: 4, neden: n.il + ' merkezli' };
    if (N.sade(n.ad + ' ' + (n.yetkili || '') + ' ' + (n.ilce || '') + ' ' + (n.not || '')).indexOf(t) >= 0) return { uyar: true, p: 5, neden: '' };
    if (N.sikis(t).length > 2 && (N.sikis(n.tel).indexOf(N.sikis(t)) >= 0 || plaka.indexOf(N.sikis(t)) >= 0)) return { uyar: true, p: 5, neden: '' };
    var b = illeri.filter(function (x) { return N.sade(x).indexOf(t) === 0; })[0];
    if (b) return { uyar: true, p: 3, neden: b + ' tarafına çalışıyor' };
    var ilMi = ILLER.filter(function (x) { return N.sade(x.ad).indexOf(t) === 0; })[0];
    if (ilMi && (n.bolgeler || []).indexOf('*') >= 0) return { uyar: true, p: 1, neden: 'Tüm Türkiye' };
    return { uyar: false, p: 0, neden: '' };
  };
  N.nakliyeciPuani = function (id, isler) {
    var t = 0, s = 0, is = 0;
    isler.forEach(function (x) {
      if (x.silindi || x.kim !== 'pas' || x.nakliyeciId !== id || x.durum === 'teklif' || x.durum === 'iptal') return;
      is++; if (x.puan) { t += Number(x.puan); s++; }
    });
    return { puan: s ? t / s : 0, oy: s, is: is };
  };

  /* ---------- bugün bakılacaklar ---------- */
  N.uyari = function (is, h, bugun, simdi) {
    if (is.silindi) return null;
    var f = is.tarih ? N.gunFark(bugun, is.tarih) : null, gun = function (ms) { return ms ? Math.floor((simdi - ms) / 864e5) : 0; };
    if (is.durum === 'onay') {
      if (f != null && f < 0) return { p: 1, kod: 'gecti', metin: 'Yükleme günü geçti. Yola çıktı mı?' };
      var belirsiz = !is.kim || (is.kim === 'pas' && !is.nakliyeciId);
      if (belirsiz && (f == null || f <= 7)) return { p: 2, kod: 'tasiyan', metin: is.kim === 'pas' ? 'Nakliyecisi belli değil' : 'Kim taşıyacak belli değil' };
      if (is.kim === 'pas' && !is.plaka && f != null && f <= 2) return { p: 3, kod: 'plaka', metin: 'Plaka ve şoför girilmedi' };
    }
    if (is.durum === 'yolda' && f != null && f <= -3) return { p: 4, kod: 'teslim', metin: (-f) + ' gündür yolda. Teslim edildi mi?' };
    if (is.durum === 'onay' || is.durum === 'yolda' || (is.durum === 'bitti' && is.zBitti && gun(is.zBitti.t) <= 30)) {
      if (!is.fiyat && !(is.kim === 'pas' && is.komTip === 'tutar' && is.komDeger)) return { p: 4.5, kod: 'fiyat', metin: 'Fiyat yazılmadı' };
      if (N.komYok(is)) return { p: 4.5, kod: 'komisyon', metin: 'Komisyon yazılmadı' };
    }
    if (is.durum === 'teklif') {
      if (f != null && f < 0) return { p: 6, kod: 'eskiTeklif', metin: 'Teklifin günü geçti, cevap gelmedi' };
      if (gun(is.olusturma) >= 2) return { p: 5, kod: 'cevap', metin: gun(is.olusturma) + ' gündür teklife cevap yok' };
    }
    return null;
  };

  /* ---------- WhatsApp yazıları ---------- */
  function esyaYaz(is) { return [N.TUR[is.tur], is.esya].filter(Boolean).join(', '); }
  N.esyaYaz = esyaYaz;
  function zaman(is) { return is.tarih ? N.tarihUzun(is.tarih) + (is.saat ? ', saat ' + is.saat : '') : 'Tarih konuşulacak'; }
  function selam(ad) { return 'Merhaba' + (ad ? ' ' + ad : '') + ','; }
  function satirlar(a) { return a.filter(function (x) { return x !== null && x !== undefined && x !== false; }).join('\n'); }
  N.MESAJ = {
    teklif: function (is, h, firma) {
      return satirlar([selam(is.musteriAd), (firma ? firma + ' olarak ' : '') + 'taşıma teklifimiz:', '',
        'Nereden: ' + yerMesaj(N.yer(is, 'c')), 'Nereye: ' + yerMesaj(N.yer(is, 'v')), 'Tarih: ' + zaman(is),
        esyaYaz(is) ? 'Eşya: ' + esyaYaz(is) : null, is.fiyat ? 'Fiyat: ' + N.liraMesaj(is.fiyat) : null, '',
        'Uygunsa onayınızı yazmanız yeterli.']);
    },
    teklifSor: function (is) {
      return satirlar([selam(is.musteriAd), N.guzergah(is) + ' taşımanız için verdiğimiz teklife bakabildiniz mi? Araç ayarlayabilmemiz için cevabınızı bekliyoruz.']);
    },
    aracBilgi: function (is) {
      var t = N.telCoz(is.soforTel);
      return satirlar([selam(is.musteriAd), N.guzergah(is) + ' taşımanız için araç bilgisi:', '',
        'Tarih: ' + zaman(is), is.plaka ? 'Plaka: ' + is.plaka : null, is.aracTip ? 'Araç: ' + is.aracTip : null,
        is.soforAd ? 'Şoför: ' + is.soforAd : null, is.soforTel ? 'Şoför telefonu: ' + (t ? t.goster : is.soforTel) : null]);
    },
    /* İş kesinleşmeden önce: müşterinin adı, telefonu ve açık adresi yazılmaz. */
    isSor: function (is, h) {
      return satirlar([selam(is.nakliyeciAd), 'elimizde bir iş var:', '',
        'Yükleme: ' + yerMesaj(N.yer(is, 'c')), 'İndirme: ' + yerMesaj(N.yer(is, 'v')), 'Tarih: ' + zaman(is),
        esyaYaz(is) ? 'Yük: ' + esyaYaz(is) : null, h.net > 0 ? 'Size kalan: ' + N.liraMesaj(h.net) : null, '',
        'Uygunsa haber verir misiniz?']);
    },
    isVer: function (is, h) {
      var t = N.telCoz(is.musteriTel), biz = is.tahsil === 'biz';
      return satirlar([selam(is.nakliyeciAd), 'iş sizde. Bilgiler:', '',
        'Yükleme: ' + yerMesaj(N.yer(is, 'c'), true), 'İndirme: ' + yerMesaj(N.yer(is, 'v'), true), 'Tarih: ' + zaman(is),
        esyaYaz(is) ? 'Yük: ' + esyaYaz(is) : null,
        is.musteriAd || is.musteriTel ? 'Müşteri: ' + [is.musteriAd, t ? t.goster : is.musteriTel].filter(Boolean).join(', ') : null, '',
        biz ? (h.net > 0 ? 'Size ödenecek: ' + N.liraMesaj(h.net) : null) : h.nakliyeciToplayacak ? 'Müşteriden alacağınız: ' + N.liraMesaj(h.nakliyeciToplayacak) : null,
        !biz && h.nakliyeciBorc > 0 ? 'Bize ödeyeceğiniz komisyon: ' + N.liraMesaj(h.nakliyeciBorc) : null,
        !is.plaka ? '\nPlakayı, şoförün adını ve telefonunu yazar mısınız?' : null]);
    },
    plakaSor: function (is) {
      return satirlar([selam(is.nakliyeciAd), (is.tarih ? N.tarihUzun(is.tarih) + ' günü ' : '') + N.guzergah(is) + ' işi için aracın plakasını, şoförün adını ve telefonunu yazar mısınız?']);
    },
    hatirlat: function (grup) {
      var nak = grup.tur === 'nakliyeci', l = grup.isler.filter(function (x) { return x.bitti && x.tutar > 0; });
      return satirlar([selam(grup.ad), nak ? 'şu işlerin komisyonu görünüyor:' : 'şu taşımanın ödemesi görünüyor:', '']
        .concat(l.map(function (x) { return N.guzergah(x.is) + (x.is.tarih ? ', ' + N.tarihUzun(x.is.tarih).replace(/ \S+$/, '') : '') + ': ' + N.liraMesaj(x.tutar); }))
        .concat([l.length > 1 ? 'Toplam: ' + N.liraMesaj(l.reduce(function (a, x) { return a + x.tutar; }, 0)) : null, '', 'Müsait olduğunuzda gönderebilir misiniz?']));
    }
  };
  N.waAdres = function (tel, metin) {
    var t = N.telCoz(tel);
    return 'https://wa.me/' + (t ? t.wa : '') + '?text=' + encodeURIComponent(metin || '');
  };

  /* ---------- yedekten yükleme ----------
     Aynı kayıt iki yerde varsa en son değişen kalır, hiçbir kayıt silinmez. */
  /* Bozulmuş bir yedek uygulamayı çökertmesin diye her alan beklenen türe çevrilir. */
  var ALANLAR = {
    is: ['durum kim cIl cIlce cKoy cAdres cKat cAsansor vIl vIlce vKoy vAdres vKat vAsansor saat tur esya musteriAd musteriTel komTip tahsil nakliyeciId nakliyeciAd plaka dorse aracTip soforAd soforTel not oncekiDurum', 'no fiyat komDeger puan', 'zOnay zYolda zBitti zIptal'],
    odeme: ['isId yon yontem aciklama', 'tutar', ''],
    nakliyeci: ['ad yetkili tel il ilce belge not', '', ''],
    arac: ['plaka tip soforAd soforTel', '', '']
  };
  function yazi(v) { return typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, 1000) : ''; }
  N.temizKayit = function (tablo, x) {
    var a = ALANLAR[tablo], y = { id: x.id, olusturma: Number(x.olusturma) || 0, degisti: Number(x.degisti) || 0 };
    a[0].split(' ').forEach(function (k) { if (typeof x[k] === 'string' || typeof x[k] === 'number') y[k] = yazi(x[k]); });
    a[1].split(' ').filter(Boolean).forEach(function (k) { var n = Number(x[k]); if (x[k] != null && x[k] !== '' && isFinite(n) && n >= 0) y[k] = n; });
    a[2].split(' ').filter(Boolean).concat('silindi').forEach(function (k) { if (x[k]) y[k] = { t: Number(x[k].t) || 0 }; });
    var t = /^\d{4}-(\d\d)-(\d\d)$/.exec(yazi(x.tarih)); if (t && +t[1] >= 1 && +t[1] <= 12 && +t[2] >= 1 && +t[2] <= 31) y.tarih = t[0];
    if (tablo === 'is') {
      if (!N.DURUM[y.durum]) y.durum = 'teklif';
      if (y.oncekiDurum && !N.DURUM[y.oncekiDurum]) delete y.oncekiDurum;
      if (y.kim !== 'biz' && y.kim !== 'pas') y.kim = '';
      if (y.puan > 5) delete y.puan;
    }
    if (tablo === 'odeme') { if (!N.YON[y.yon] || !y.isId || !y.tutar) return null; y.tarih = y.tarih || N.bugun(); y.tutar = Math.round(y.tutar); }
    if (tablo === 'nakliyeci') {
      var dizi = function (v) { return Array.isArray(v) ? v.map(yazi).filter(Boolean) : []; };
      y.ad = y.ad || 'Adı yok'; y.bolgeler = dizi(x.bolgeler); y.aracTipleri = dizi(x.aracTipleri);
      y.araclar = (Array.isArray(x.araclar) ? x.araclar : []).filter(function (r) { return r && r.plaka; }).map(function (r) { return { plaka: yazi(r.plaka), tip: yazi(r.tip), sofor: yazi(r.sofor), tel: yazi(r.tel) }; });
      if (x.engelli) y.engelli = true;
    }
    return y;
  };
  N.yedekBirlestir = function (eldeki, gelen, tablo) {
    var r = {}, eklenen = 0, yenilenen = 0, k;
    for (k in eldeki) r[k] = eldeki[k];
    (gelen || []).forEach(function (x) {
      if (!x || typeof x !== 'object' || !/^[a-z]{1,10}_[a-z0-9]{1,40}$/.test(x.id)) return;
      if (tablo && !(x = N.temizKayit(tablo, x))) return;
      if (!r[x.id]) { r[x.id] = x; eklenen++; }
      else if ((Number(x.degisti) || 0) > (Number(r[x.id].degisti) || 0)) { r[x.id] = x; yenilenen++; }
    });
    return { kayitlar: r, eklenen: eklenen, yenilenen: yenilenen };
  };

  /* ---------- Excel dosyası (Türkçe Excel noktalı virgül bekler) ---------- */
  N.csv = function (satirlar) {
    return '\ufeff' + satirlar.map(function (s) {
      return s.map(function (h) {
        if (typeof h === 'number') return String(h);
        var t = String(h == null ? '' : h);
        if (/^[=+\-@\t\r]/.test(t)) t = "'" + t;
        return /[";\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
      }).join(';');
    }).join('\r\n');
  };
  return N;
})();
if (typeof globalThis !== 'undefined') globalThis.N = N;
