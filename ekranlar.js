/* Nakliye Takip: ekranlar. */
(function () {
'use strict';
const $ = (s, k) => (k || document).querySelector(s);
const $$ = (s, k) => [...(k || document).querySelectorAll(s)];

/* Kayıttan gelen her yazı burada kaçırılır; yalnız ham() olduğu gibi basılır. */
const ham = s => ({ __h: s });
const KACIS = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const yaz = v => v == null || v === false || v === true ? '' : Array.isArray(v) ? v.map(yaz).join('')
  : v.__h != null ? v.__h : String(v).replace(/[&<>"']/g, c => KACIS[c]);
const h = (p, ...d) => ham(p.reduce((s, x, i) => s + yaz(d[i - 1]) + x));
const koy = (el, x) => { el.innerHTML = yaz(x); };

const CIZIM = {
  bugun: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3v4M15.5 3v4M8 14.5h4"/>',
  isler: '<path d="M4 7h10M4 12h16M4 17h12"/>',
  arti: '<path d="M12 5v14M5 12h14"/>',
  nakliyeci: '<path d="M2.5 16.5V6.5h11v10M13.5 10h4.2l3.8 3.6v2.9H20"/><path d="M8.6 16.5h6.8"/><circle cx="6.5" cy="17" r="2.1"/><circle cx="17.7" cy="17" r="2.1"/>',
  para: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 12h.01M17.5 12h.01"/>',
  ayar: '<path d="M4 7h8M17 7h3M4 17h3M12 17h8"/><circle cx="14.5" cy="7" r="2.3"/><circle cx="9.5" cy="17" r="2.3"/>',
  geri: '<path d="M19 12H5M11 6l-6 6 6 6"/>', sag: '<path d="M9 5l7 7-7 7"/>',
  ara: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  tel: '<path d="M6.4 3.5h3l1.5 4.6-2 1.5a12.4 12.4 0 0 0 5.5 5.5l1.5-2 4.6 1.5v3a2.1 2.1 0 0 1-2.3 2.1A16.7 16.7 0 0 1 4.3 5.8a2.1 2.1 0 0 1 2.1-2.3z"/>',
  mesaj: '<path d="M4 20l1.3-4A8 8 0 1 1 8.4 19z"/><path d="M8.5 10.5h7M8.5 13.5h4.5"/>',
  menu: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.4"/>',
  kapat: '<path d="M6 6l12 12M18 6L6 18"/>', kisi: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20c.8-3.8 3.7-6 7.5-6s6.7 2.2 7.5 6"/>',
  harita: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  yildiz: '<path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1-5.4-3-5.4 3 1.1-6.1L3.2 9.6l6.1-.8z"/>',
  pano: '<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5V3.5h6V5M9 11h6M9 15h4"/>'
};
const simge = ad => ham(`<svg class="s" viewBox="0 0 24 24" aria-hidden="true">${CIZIM[ad]}</svg>`);
const OK = ham('<svg class="ok" viewBox="0 0 30 22" aria-hidden="true"><path d="M2 11h22M16 3l9 8-9 8"/></svg>');

/* ================= durum ve gezinme ================= */
const E = { sekme: 'bugun', alt: null, durum: 'acik', kim: '', q: '', nq: '', para: 'borc', ay: N.bugun().slice(0, 7), adet: 40 };
const ana = $('#ana'), yan = $('#yan'), dlg = $('#sayfa');
let cizilenSekme = '', cizilenAlt = '', sayfaAcik = false, sayfaSonra = null, form = null;
/* geriBekler: geri isteği verildi ama henüz gerçekleşmedi. İkinci dokunuş bir adım daha geri götürmesin. */
let geriBekler = false, geriZaman, sonGecis = -1e4;
const geriYap = () => { if (geriBekler) return false; geriBekler = true; clearTimeout(geriZaman); geriZaman = setTimeout(() => { geriBekler = false; }, 800); history.back(); return true; };

/* Yazılan kaybolmasın: yeni iş taslak olarak, düzenleme "yarım" olarak telefonda durur. WhatsApp'a geçince Android
   uygulamayı kapatsa bile form açılınca yazılanlar geri gelir. Yarım olanlar Bugün ekranında görünür. */
let yarimZ = 0;
/* İki form hali arasında değişen alanlar. Boş, null ve hiç yazılmamış aynı sayılır. */
function fark(a, b) {
  const y = {}, m = x => JSON.stringify(x == null || x === '' ? null : x);
  Object.keys({ ...a, ...b }).forEach(k => { if (m(a[k]) !== m(b[k])) y[k] = b[k] == null ? '' : b[k]; });
  return y;
}
const yarimYer = () => (E.alt || []).slice(0, 2).join('|');
const yarimAl = () => { const y = (Depo.ayar.yarim || {})[yarimYer()]; return y ? y.F : null; };
function yarimSil() {
  clearTimeout(yarimZ); const y = { ...Depo.ayar.yarim }; if (!y[yarimYer()]) return;
  delete y[yarimYer()]; Depo.ayarYaz('yarim', Object.keys(y).length ? y : undefined);
}
function yarimYaz() {
  clearTimeout(yarimZ); if (!form || !form.sor || !E.alt) return;
  if (form.degisti()) Depo.ayarYaz('yarim', { ...Depo.ayar.yarim, [yarimYer()]: { yer: E.alt.slice(), F: JSON.parse(JSON.stringify(form.yazilan())) } }); else yarimSil();
}
const yarimPlan = () => { clearTimeout(yarimZ); if (form && form.sor) yarimZ = setTimeout(yarimYaz, 300); };
const yarimNot = y => y ? h`<p class="kutu">Kaydetmediğin değişiklikler duruyor. <button type="button" class="yazi" data-e="yarimBirak">Eski haline dön</button></p>` : '';
const formSakla = () => { if (form && form.taslakYaz) form.taslakYaz(); yarimYaz(); };
/* Ekran bir anda kapanırsa veritabanına yazmaya vakit kalmaz. Son hali localStorage'a hemen yazılır, açılışta oradan alınır. */
const SON = 'nakliye-takip-son';
function sonYaz() {
  formSakla(); if (!form) return; const k = yarimYer();
  try { localStorage.setItem(SON, JSON.stringify(form.sor ? { yarim: { [k]: (Depo.ayar.yarim || {})[k] } } : { taslak: Depo.ayar.taslak })); } catch (x) { }
}
function sonAl() {
  let s = null; try { s = JSON.parse(localStorage.getItem(SON)); localStorage.removeItem(SON); } catch (x) { }
  if (s && s.taslak && JSON.stringify(s.taslak) !== JSON.stringify(Depo.ayar.taslak)) Depo.ayarYaz('taslak', s.taslak);
  if (s && s.yarim) { const y = { ...Depo.ayar.yarim, ...s.yarim }; if (Object.keys(y).length && JSON.stringify(y) !== JSON.stringify(Depo.ayar.yarim)) Depo.ayarYaz('yarim', y); }
}
const sonSil = () => { try { localStorage.removeItem(SON); } catch (x) { } };
function yarimListe() {
  const r = [], t = Depo.ayar.taslak, y = Depo.ayar.yarim || {};
  if (t && (t.cIl || t.vIl || t.musteriAd || t.musteriTel)) r.push({ e: 'yeniIs', id: '', ad: 'Yeni iş yarım kaldı', alt: [t.cIl || t.vIl ? N.guzergah(t) : '', t.musteriAd || t.musteriTel].filter(Boolean).join(', ') });
  Object.keys(y).forEach(k => {
    const [ekran, id] = y[k].yer, nak = ekran === 'nakliyeciForm', x = id ? Depo.al(nak ? 'nakliyeci' : 'is', id) : {};
    if (x && !x.silindi) r.push({ e: 'yarimAc', id: k, ad: 'Değişiklik kaydedilmedi', alt: nak ? y[k].F.ad || x.ad || 'Yeni nakliyeci' : `${N.guzergah(x)}, ${musteriYaz(x)}` });
  });
  return r;
}

const git = (...alt) => { if (E.alt && E.alt.join('|') === alt.join('|')) return; formSakla(); form = null; history.pushState({ sekme: E.sekme, alt }, ''); E.alt = alt; ciz(); };
const yerineGit = (...alt) => { history.replaceState({ sekme: E.sekme, alt }, ''); E.alt = alt; ciz(); };
const geri = () => geriYap();
function sekmeAc(ad) {
  const once = E.sekme, acik = !!E.alt; formSakla();
  E.sekme = ad; E.alt = null; E.adet = 40; form = null;
  const d = { sekme: ad, alt: null };
  if (once === 'bugun' && ad !== 'bugun' && !acik) history.pushState(d, ''); else history.replaceState(d, '');
  ciz(); scrollTo(0, 0);
}
addEventListener('popstate', e => {
  geriBekler = false;
  const d = e.state || { sekme: 'bugun', alt: null };
  if (sayfaAcik) {
    sayfaAcik = false; if (dlg.open) dlg.close(); koy(dlg, '');
    const f = sayfaSonra; sayfaSonra = null;
    if (d.sekme === E.sekme && (d.alt || []).join('|') === (E.alt || []).join('|')) { if (f) f(); return; }
  }
  if (form && form.sor && form.degisti()) {
    history.pushState({ sekme: E.sekme, alt: E.alt }, '');
    sayfa(h`<h2>Değişiklikler kaydedilsin mi?</h2><div class="alt-alta"><button class="ana" data-e="formKaydet">Kaydet</button><button data-e="formBirak">Kaydetmeden çık</button></div>`);
    return;
  }
  formSakla();
  form = null; E.sekme = d.sekme; E.alt = d.alt; ciz();
});

/* Alttan açılan sayfa. Android geri tuşu önce bunu kapatır. */
function sayfa(icerik, bagla) {
  if (sayfaAcik && geriBekler) { sayfaSonra = () => sayfa(icerik, bagla); return; }
  koy(dlg, h`<div class="tutamak"></div>${icerik}`);
  if (!sayfaAcik) { history.pushState(Object.assign({}, history.state, { sayfa: 1 }), ''); sayfaAcik = true; }
  if (!dlg.open) { dlg.showModal(); sonGecis = performance.now(); }
  dlg.scrollTop = 0;
  const b = $('h2', dlg); if (b) { b.id = 'sayfaB'; b.tabIndex = -1; b.focus({ preventScroll: true }); }
  if (bagla) bagla(dlg);
}
function sayfaKapat(sonra) { if (!sayfaAcik) { if (sonra) sonra(); return; } geriYap(); if (!sayfaSonra) sayfaSonra = sonra || null; }
/* Telefonun geri tuşu veya Esc sayfayı kendisi kapattıysa geçmişi de eşitle.
   Bu haber geç gelebilir: o arada yeni sayfa açıldıysa (dlg.open) bir şey yapma. */
dlg.addEventListener('close', () => { if (sayfaAcik && !dlg.open) geriYap(); });
dlg.addEventListener('click', e => { if (e.target === dlg) sayfaKapat(); });
/* Çift dokunan birinin ikinci dokunuşu yeni açılan ekrandaki düğmeye basmasın. */
addEventListener('click', e => { if (e.detail && performance.now() - sonGecis < 400) { e.preventDefault(); e.stopPropagation(); } }, true);

let bildirZaman;
function bildir(metin, geriAl) {
  const b = $('#bildirim'); clearTimeout(bildirZaman);
  koy(b, h`<span>${metin}</span>${geriAl ? h`<button id="geriAl">Geri al</button>` : ''}`); b.hidden = false;
  if (geriAl) $('#geriAl').onclick = () => { b.hidden = true; geriAl(); };
  bildirZaman = setTimeout(() => { b.hidden = true; }, geriAl ? 7000 : 3500);
}
function yazGeri(l, metin) {
  const once = l.map(a => [a[0], a[1], Depo.al(a[0], a[1])]);
  Depo.yazHepsi(l); bildir(metin, () => Depo.geriKoy(once));
}

/* ================= ortak parçalar ================= */
const hes = is => N.hesap(is, Depo.odemeler(is.id));
const isler = () => Depo.liste('is');
const renk = is => is.durum === 'iptal' ? 'iptal' : is.kim === 'biz' ? 'biz' : is.kim === 'pas' && (is.nakliyeciId || is.nakliyeciAd) ? 'pas' : 'bos';
const plaka = (p, b) => p ? h`<span class="plaka ${b || ''}"><i>TR</i><b>${p}</b></span>` : '';
const yildiz = n => h`<span class="puan">${simge('yildiz')}${String(Math.round(n * 10) / 10).replace('.', ',')}</span>`;
function levha(is, b) {
  const c = N.yer(is, 'c'), v = N.yer(is, 'v'), a = c.il.length || 1, z = v.il.length || 1, uzun = a + z > 18;
  return h`<span class="levha ${renk(is)} ${b || ''} ${uzun ? 'uzun' : ''}" style="--n:${uzun ? Math.max(a, z) : a + z}"><span class="il">${c.il || '?'}</span>${OK}<span class="il">${v.il || '?'}</span>${
    N.yerAlt(c) || N.yerAlt(v) ? h`<span class="ilce">${N.yerAlt(c)}</span><span class="ilce v">${N.yerAlt(v)}</span>` : ''}</span>`;
}
const ASAMA = ['teklif', 'onay', 'yolda', 'bitti'];
function asama(is) {
  if (is.durum === 'iptal') return h`<span class="asama iptal"><b>İptal edildi</b></span>`;
  const s = ASAMA.indexOf(is.durum);
  return h`<span class="asama">${ASAMA.map((d, i) => h`<i class="${i <= s ? 'dolu' : ''}"></i>`)}<b>${N.DURUM[is.durum]}</b></span>`;
}
const kimYaz = is => is.kim === 'biz' ? 'Biz taşıyoruz' : is.kim === 'pas' ? (is.nakliyeciAd || 'Nakliyeci belli değil') : 'Taşıyan belli değil';
const musteriYaz = is => is.musteriAd || N.telYaz(is.musteriTel) || 'Müşteri yazılmadı';
function isKart(is) {
  const r = hes(is);
  return h`<li><button class="is" data-e="is" data-id="${is.id}">${levha(is)}
    <span class="sat"><span><b>${N.tarihKisa(is.tarih)}</b>${is.saat ? ' ' + is.saat : ''}</span><b class="tut">${is.fiyat ? N.lira(is.fiyat) : ''}</b></span>
    <span class="sat"><span>${musteriYaz(is)}</span>${is.kim === 'pas' && r.komisyon ? h`<span class="tut">komisyon ${N.lira(r.komisyon)}</span>` : ''}</span>
    ${is.kim ? h`<span class="sat orta"><span class="kim">${plaka(is.plaka)}<span>${kimYaz(is)}</span></span></span>` : ''}${asama(is)}</button></li>`;
}
const liste = l => h`<ul class="isler">${l.map(isKart)}</ul>`;
const bos = (metin, dugme) => h`<div class="bosluk"><p>${metin}</p>${dugme || ''}</div>`;
const araDugme = (tel, ad) => N.telCoz(tel) ? h`<a class="yuvar" href="tel:+${N.telCoz(tel).wa}" aria-label="${ad || ''} ara">${simge('tel')}</a>` : '';
const waDugme = (tel, ad, metin) => N.telCoz(tel) ? h`<a class="yuvar" target="_blank" rel="noopener" href="${N.waAdres(tel, metin || '')}" aria-label="${ad || ''} WhatsApp">${simge('mesaj')}</a>` : '';
const altUst = (baslik, ek) => h`<header class="altUst"><button class="yuvar" data-e="geri" aria-label="Geri">${simge('geri')}</button><h1 tabindex="-1">${baslik}</h1>${ek || h`<span></span>`}</header>`;
/* Büyük rakamlarda ₺ küçük ve bitişik durur. */
const iri = n => h`<b>${N.sayi(n)}<i class="tl">₺</i></b>`;
const YON_KIM = { nakliyeci: 'nakliyeciden', musteri: 'musteriden' };

/* ================= sekmeler ================= */
const SEKME = {};
SEKME.bugun = {
  iskelet: () => h`<header class="ust"><div><h1>Bugün</h1><p>${N.tarihUzun(N.bugun()).replace(/ \d{4} /, ' ')}</p></div><button class="yuvar" data-e="ayarlar" aria-label="Ayarlar">${simge('ayar')}</button></header><div id="ic"></div>`,
  doldur() {
    const b = N.bugun(), l = isler().sort(N.isSirala), simdi = Date.now();
    const uy = l.map(is => ({ is, u: N.uyari(is, null, b, simdi) })).filter(x => x.u).sort((x, y) => x.u.p - y.u.p || N.isSirala(x.is, y.is));
    const g = { bugun: [], yolda: [], yarin: [], hafta: [], tarihsiz: [], sonra: 0, teklif: 0 };
    l.forEach(is => {
      if (is.durum === 'yolda') g.yolda.push(is);
      else if (is.durum === 'teklif') g.teklif++;
      else if (is.durum === 'onay') {
        const f = is.tarih ? N.gunFark(b, is.tarih) : null;
        if (f == null) g.tarihsiz.push(is); else if (f <= 0) g.bugun.push(is); else if (f === 1) g.yarin.push(is); else if (f <= 7) g.hafta.push(is); else g.sonra++;
      }
    });
    const a = N.alacaklar(l, Depo.odemeler), yedek = yedekGecti(), yarim = yarimListe(), kac = uy.length + yarim.length + (yedek ? 1 : 0);
    const bol = (ad, x) => x.length ? h`<section><h2>${ad}</h2>${liste(x)}</section>` : '';
    const bakK = kac ? h`<section class="bak"><h2>Bakılacak ${kac} şey var</h2><ul>${yarim.map(y => h`<li><button data-e="${y.e}" data-id="${y.id}"><span><b>${y.ad}</b><small>${y.alt}</small></span>${simge('sag')}</button></li>`)}${uy.slice(0, 6).map(({ is, u }) => h`<li><button data-e="is" data-id="${is.id}"><span><b>${u.metin}</b><small>${N.guzergah(is)}, ${musteriYaz(is)}</small></span>${simge('sag')}</button></li>`)}
        ${yedek ? h`<li><button data-e="yedekGonder"><span><b>${yedek}</b><small>Telefon bozulursa kayıtlar gider. Yedeği göndermek için dokun.</small></span>${simge('sag')}</button></li>` : ''}</ul></section>` : '';
    koy($('#ic'), !l.length ? h`${bakK}${bos(h`Henüz iş yok. Müşteri arayınca alttaki <b>Yeni iş</b> düğmesine dokun.`, kurDugme())}` : h`${bakK}
      ${a.alSimdi || a.verSimdi ? h`<button class="paraSerit" data-e="sekme" data-id="para">${a.alSimdi ? h`<span>Alınacak${iri(a.alSimdi)}</span>` : ''}${a.verSimdi ? h`<span>Ödenecek${iri(a.verSimdi)}</span>` : ''}${simge('sag')}</button>` : ''}
      ${bol('Bugün yüklenecek', g.bugun)}${bol('Yolda', g.yolda)}${bol('Yarın', g.yarin)}${bol('Bu hafta', g.hafta)}${bol('Tarihi belli olmayan', g.tarihsiz)}
      ${g.teklif || g.sonra ? h`<p class="not">${[g.teklif && g.teklif + ' teklif cevap bekliyor', g.sonra && g.sonra + ' iş daha ileri tarihte'].filter(Boolean).join(', ')}. <button class="yazi" data-e="sekme" data-id="isler">İşlere bak</button></p>` : ''}
      ${!g.bugun.length && !g.yolda.length && !g.yarin.length && !g.hafta.length && !g.tarihsiz.length ? h`<p class="not">Önümüzdeki 7 günde onaylanmış iş yok.</p>` : ''}
      ${kurDugme()}`);
  }
};

const DURUM_CIP = { acik: 'Açık', teklif: 'Teklif', onay: 'Onaylandı', yolda: 'Yolda', bitti: 'Bitti', iptal: 'İptal' };
SEKME.isler = {
  iskelet: () => h`<header class="ust"><h1>İşler</h1></header>
    <label class="ara">${simge('ara')}<input id="q" type="search" placeholder="Müşteri, plaka, il, telefon" aria-label="İşlerde ara" value="${E.q}" autocomplete="off" enterkeyhint="search"></label>
    <div id="suz"></div><div id="ic"></div>`,
  bagla() { $('#q').oninput = e => { E.q = e.target.value; E.adet = 40; this.doldur(); }; },
  doldur() {
    const silinen = Depo.liste('is', true).length, ara = E.q.trim();
    if (E.durum === 'silinen' && !silinen) E.durum = 'acik';
    koy($('#suz'), ara ? '' : h`<div class="kay" role="group" aria-label="Durum">${Object.entries(silinen ? { ...DURUM_CIP, silinen: 'Silinen' } : DURUM_CIP).map(([k, v]) => h`<button class="cp" aria-pressed="${String(E.durum === k)}" data-e="suz" data-id="${k}">${v}</button>`)}</div>
      <div class="kay" role="group" aria-label="Taşıyan">${[['', 'Hepsi'], ['biz', 'Biz'], ['pas', 'Paslanan']].map(([k, v]) => h`<button class="cp" aria-pressed="${String(E.kim === k)}" data-e="suzKim" data-id="${k}">${v}</button>`)}</div>`);
    let l = ara ? isler().filter(is => N.isAra(is, ara)) : E.durum === 'silinen' ? Depo.liste('is', true)
      : isler().filter(is => (E.durum === 'acik' ? is.durum !== 'bitti' && is.durum !== 'iptal' : is.durum === E.durum) && (!E.kim || is.kim === E.kim));
    const ters = ara || ['bitti', 'iptal', 'silinen'].includes(E.durum);
    l.sort(N.isSirala); if (ters) l.reverse();
    const goster = l.slice(0, E.adet); let ay = null;
    koy($('#ic'), h`<p class="not say" role="status">${ara ? (l.length ? l.length + ' iş bulundu' : '') : l.length ? l.length + ' iş' : ''}</p>
      ${!l.length ? bos(ara ? h`“${ara}” için iş bulunamadı.` : isler().length ? 'Bu seçimde iş yok.' : 'Henüz iş yok.') : ''}
      <ul class="isler">${goster.map(is => { const m = N.isAyi(is), b = ters && m !== ay ? h`<li class="ayB"><h2>${m ? N.ayYaz(m) : 'Tarihsiz'}</h2></li>` : ''; ay = m; return [b, isKart(is)]; })}</ul>
      ${l.length > goster.length ? h`<button class="genis" data-e="dahaFazla">Daha fazla göster</button>` : ''}`);
  }
};

function nakliyeciSatir(n, neden, ek) {
  const p = N.nakliyeciPuani(n.id, isler());
  return h`<li class="nk"><button data-e="${ek ? ek.e : 'nakliyeci'}" data-id="${n.id}"><b>${n.ad}</b>
    <span>${[n.il, (n.aracTipleri || []).join(', ')].filter(Boolean).join(', ')}</span>
    <span class="kim">${p.oy ? yildiz(p.puan) : ''}${p.is ? h`<span>${p.is} iş</span>` : ''}${n.engelli ? h`<span class="kotu">İş verme</span>` : neden ? h`<span class="iyi">${neden}</span>` : ''}</span></button>${ek ? ek.sag : araDugme(n.tel, n.ad)}</li>`;
}
SEKME.nakliyeciler = {
  iskelet: () => h`<header class="ust"><h1>Nakliyeciler</h1><button class="kucuk" data-e="nakliyeciYeni">${simge('arti')}Ekle</button></header>
    <label class="ara">${simge('ara')}<input id="nq" type="search" placeholder="İl, ad veya plaka" aria-label="Nakliyecilerde ara" value="${E.nq}" autocomplete="off" enterkeyhint="search"></label><div id="ic"></div>`,
  bagla() { $('#nq').oninput = e => { E.nq = e.target.value; this.doldur(); }; },
  doldur() {
    const tum = Depo.liste('nakliyeci');
    const l = tum.map(n => ({ n, a: N.nakliyeciAra(n, E.nq) })).filter(x => x.a.uyar)
      .sort((x, y) => !!x.n.engelli - !!y.n.engelli || y.a.p - x.a.p || x.n.ad.localeCompare(y.n.ad, 'tr'));
    koy($('#ic'), l.length ? h`<ul class="nkler">${l.map(x => nakliyeciSatir(x.n, x.a.neden))}</ul>`
      : bos(tum.length ? h`“${E.nq}” için nakliyeci yok.` : 'İş pasladığın nakliyecileri buraya yaz. İli yazınca oraya çalışanlar çıkar.', h`<button class="ana" data-e="nakliyeciYeni">Nakliyeci ekle</button>`));
  }
};

SEKME.para = {
  iskelet: () => h`<header class="ust"><h1>Para</h1></header><div class="bolmeli" role="group" aria-label="Görünüm">${[['borc', 'Alacak ve borç'], ['ay', 'Aylık kazanç']].map(([k, v]) => h`<button data-e="paraSekme" data-id="${k}">${v}</button>`)}</div><div id="ic"></div>`,
  doldur() {
    $$('.bolmeli button', ana).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === E.para)));
    koy($('#ic'), E.para === 'borc' ? this.borc() : this.ay());
    if (E.para !== 'borc') { const s = $('.sutunlar'); if (s) s.scrollLeft = 9999; }
  },
  borc() {
    const a = N.alacaklar(isler(), Depo.odemeler);
    if (!a.gruplar.length) return bos('Açık hesap yok. Onaylanan işlerin alacağı ve komisyonu burada toplanır.');
    const grup = (g, simdi) => {
      const t = simdi ? g.simdi : g.sonra, al = t > 0, l = g.isler.filter(x => x.bitti === simdi);
      if (!t && !l.length) return '';
      const nak = g.tur === 'nakliyeci' ? Depo.al('nakliyeci', g.anahtar) : null, tel = g.tel || (nak && nak.tel);
      return h`<li><details><summary><span><b>${g.ad}</b><small>${g.tur === 'nakliyeci' ? (al ? 'Komisyon' : 'Nakliyeciye ödenecek') : (al ? 'Müşteri ödemesi' : 'Müşteriye iade')}, ${l.length} iş</small></span><b class="tut ${al ? '' : 'kotu'}">${N.lira(Math.abs(t))}</b>${simge('sag')}</summary>
        <ul class="alt">${l.map(x => h`<li><button class="yazi" data-e="is" data-id="${x.is.id}">${N.guzergah(x.is)}, ${N.tarihKisa(x.is.tarih)}</button><button class="kucuk" data-e="odeme" data-id="${x.is.id}" data-yon="${x.tutar > 0 ? YON_KIM[g.tur] : 'nakliyeciye'}" data-tutar="${Math.abs(x.tutar)}">${N.lira(Math.abs(x.tutar))} ${x.tutar > 0 ? 'aldım' : 'ödedim'}</button></li>`)}</ul>
        ${al && simdi && tel ? h`<a class="genis" target="_blank" rel="noopener" href="${N.waAdres(tel, N.MESAJ.hatirlat({ ...g, ad: nak && nak.yetkili || g.ad }))}">${simge('mesaj')}WhatsApp'tan hatırlat</a>` : ''}</details></li>`;
    };
    const simdi = a.gruplar.filter(g => g.isler.some(x => x.bitti)), sonra = a.gruplar.filter(g => g.isler.some(x => !x.bitti));
    return h`<div class="iki"><div><span>Alınacak</span>${iri(a.alSimdi)}</div><div><span>Ödenecek</span>${iri(a.verSimdi)}</div></div>
      ${simdi.length ? h`<section><h2>Biten işlerden</h2><ul class="hesap">${simdi.map(g => grup(g, true))}</ul></section>` : h`<p class="not">Biten işlerde açık hesap yok.</p>`}
      ${sonra.length ? h`<section><h2>Süren işlerden</h2><p class="not">İş bitince alınacak ${N.lira(a.alSonra)}${a.verSonra ? h`, ödenecek ${N.lira(a.verSonra)}` : ''}.</p><ul class="hesap">${sonra.map(g => grup(g, false))}</ul></section>` : ''}`;
  },
  ay() {
    const l = isler(), son = N.bugun().slice(0, 7), alti = ay => [5, 4, 3, 2, 1, 0].map(n => N.ayEkle(ay, -n));
    const aylar = alti(son).includes(E.ay) ? alti(son) : alti(E.ay);
    const o = aylar.map(m => N.ayOzeti(l, Depo.odemeler, m)), en = Math.max(1, ...o.map(x => Math.max(0, x.kendi) + Math.max(0, x.komisyon))), r = o[aylar.indexOf(E.ay)];
    const kisa = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' mn' : n >= 1000 ? Math.round(n / 1000) + ' bin' : N.sayi(n);
    return h`<div class="ayS"><button class="yuvar" data-e="ay" data-id="-1" aria-label="Önceki ay">${simge('geri')}</button><h2 role="status">${N.ayYaz(E.ay)}</h2><button class="yuvar ters" data-e="ay" data-id="1" aria-label="Sonraki ay" ${E.ay >= son ? ham('disabled') : ''}>${simge('geri')}</button></div>
      <p class="buyukS"><span>Bize kalan</span>${iri(r.toplam)}</p>
      <div class="grafik"><div class="sutunlar" role="group" aria-label="Aylara göre bize kalan">${o.map(x => { const k = Math.max(0, x.kendi), c = Math.max(0, x.komisyon); return h`<button data-e="aySec" data-id="${x.ay}" aria-pressed="${String(x.ay === E.ay)}" aria-label="${N.ayYaz(x.ay)}: bize kalan ${N.sayi(x.toplam)} lira, kendi taşımamız ${N.sayi(x.kendi)}, komisyon ${N.sayi(x.komisyon)}"><span class="deger">${x.toplam ? kisa(x.toplam) : ''}</span><span class="cubuk">${c ? h`<i class="pas" style="height:${(c / en * 100).toFixed(1)}%"></i>` : ''}${k ? h`<i class="biz" style="height:${(k / en * 100).toFixed(1)}%"></i>` : ''}</span><span>${N.ayKisa(x.ay)}</span></button>`; })}</div>
      <p class="acikla"><span><i class="biz"></i>Kendi taşımamız</span><span><i class="pas"></i>Komisyon</span></p></div>
      <table class="tablo"><tbody>
        <tr><th>Kendi taşıdığımız ${r.biz} iş</th><td>${N.lira(r.ciro)}</td></tr>
        <tr><th>Bu işlerin gideri</th><td>${r.gider ? '−' : ''}${N.lira(r.gider)}</td></tr>
        <tr><th>Pasladığımız ${r.pas} işten komisyon</th><td>${N.lira(r.komisyon)}</td></tr>
        <tr class="son"><th>Bize kalan</th><td>${N.lira(r.toplam)}</td></tr>
        ${r.bekleyen ? h`<tr><th>Henüz alınmayan</th><td>${N.lira(r.bekleyen)}</td></tr>` : ''}
        ${r.surenIs ? h`<tr><th>Süren ${r.surenIs} işten beklenen</th><td>${N.lira(r.surenKazanc)}</td></tr>` : ''}</tbody></table>
      ${r.nakliyeciler.length ? h`<section><h2>İş pasladıklarımız</h2><table class="tablo"><tbody>${r.nakliyeciler.map(n => h`<tr><th>${n.ad}<small>${n.is} iş</small></th><td>${N.lira(n.komisyon)}</td></tr>`)}</tbody></table></section>` : ''}
      <p class="not">Biten işler yükleme tarihine göre sayılır.</p>`;
  }
};

/* ================= alt ekranlar ================= */
const ALT = {};
const satir = (ad, d) => d ? h`<div class="bilgi"><span>${ad}</span><div>${d}</div></div>` : '';
const haritaYer = y => [y.koy, y.ilce, y.il, 'Türkiye'].filter(Boolean).join(', ');
ALT.is = {
  ciz(id) {
    const is = Depo.al('is', id);
    if (!is) return h`${altUst('İş')}${bos('Bu iş bulunamadı.')}`;
    const r = hes(is), od = Depo.odemeler(id), s = N.SIRADAKI[is.durum], u = N.uyari(is, r, N.bugun(), Date.now()), c = N.yer(is, 'c'), v = N.yer(is, 'v');
    const nak = is.nakliyeciId ? Depo.al('nakliyeci', is.nakliyeciId) : null, pas = is.kim === 'pas', nakTel = nak && nak.tel;
    const acik = is.durum !== 'teklif' && is.durum !== 'iptal', kapali = is.silindi || is.durum === 'iptal';
    const msj = (tur, ad) => h`<button data-e="mesaj" data-id="${id}" data-tur="${tur}">${simge('mesaj')}${ad}</button>`;
    const yerK = (y, ad) => h`<div class="yer"><h3>${ad}</h3><b>${N.yerTek(y) || '?'}</b>${y.koy ? h`<span>${y.koy}</span>` : ''}${y.adres ? h`<span>${y.adres}</span>` : ''}${N.katYaz(y) ? h`<span>${N.katYaz(y)}</span>` : ''}</div>`;
    return h`${altUst(is.no ? 'İş #' + is.no : 'İş', h`<button class="yuvar" data-e="isMenu" data-id="${id}" aria-label="Diğer işlemler">${simge('menu')}</button>`)}
      ${levha(is, 'buyuk')}
      ${is.silindi ? h`<div class="kutu"><p>Bu iş silinmiş.</p><button class="ana" data-e="isGeriGetir" data-id="${id}">Geri getir</button></div>` : ''}
      <p class="zaman"><b>${N.tarihKisa(is.tarih)}</b>${is.saat ? ' saat ' + is.saat : ''}${N.esyaYaz(is) ? h`<span>${N.esyaYaz(is)}</span>` : ''}</p>
      ${asama(is)}
      ${u && !is.silindi ? h`<p class="kutu sari">${u.metin}</p>` : ''}
      ${s && !is.silindi ? h`<button class="ana genis" data-e="ilerlet" data-id="${id}">${s[1]}</button>` : ''}
      ${is.durum === 'iptal' && !is.silindi ? h`${r.kasada ? h`<p class="kutu sari">Bu iş iptal, elinde ${N.lira(r.kasada)} duruyor.</p>` : ''}<button class="genis" data-e="iptalGeri" data-id="${id}">İptali geri al</button>` : ''}

      <section><h2>Taşıyan</h2>
      ${is.kim ? h`<div class="tasiyan">${is.plaka ? h`<div class="plakalar">${plaka(is.plaka, 'iri')}${is.aracTip ? h`<span>${is.aracTip}</span>` : ''}${is.dorse ? h`<span class="dorse">dorse ${plaka(is.dorse)}</span>` : ''}</div>` : ''}
          ${pas ? h`<div class="kisi"><div><b>${is.nakliyeciAd || 'Nakliyeci belli değil'}</b>${nak ? h`<button class="yazi" data-e="nakliyeci" data-id="${nak.id}">Nakliyeciyi aç</button>` : ''}</div>${araDugme(nakTel, is.nakliyeciAd)}${waDugme(nakTel, is.nakliyeciAd)}</div>` : h`<p><b>Biz taşıyoruz</b></p>`}
          ${is.soforAd || is.soforTel ? h`<div class="kisi"><div><b>${is.soforAd || 'Şoför'}</b><span>${[is.soforAd ? 'Şoför' : '', N.telYaz(is.soforTel)].filter(Boolean).join(', ')}</span></div>${araDugme(is.soforTel, is.soforAd || 'Şoförü')}${waDugme(is.soforTel, is.soforAd || 'Şoför')}</div>` : ''}
          ${is.aracTip && !is.plaka ? h`<p>${is.aracTip}</p>` : ''}
          ${kapali ? '' : h`<div class="dugmeler"><button data-e="tasiyan" data-id="${id}" data-kim="${is.kim}">${is.plaka ? 'Taşıyanı, plakayı değiştir' : 'Plaka ve şoför yaz'}</button>${pas && !is.plaka && is.nakliyeciId ? msj('plakaSor', 'Plakayı sor') : ''}</div>`}</div>`
        : kapali ? h`<p class="not">Yazılmadı.</p>` : h`<div class="ikili"><button class="d-biz" data-e="tasiyan" data-id="${id}" data-kim="biz">Biz taşıyoruz</button><button class="d-pas" data-e="tasiyan" data-id="${id}" data-kim="pas">Nakliyeciye pasla</button></div>`}
      </section>

      ${kapali ? '' : h`<section><h2>Mesaj gönder</h2><div class="dugmeler">
        ${is.durum === 'teklif' ? [msj('teklif', 'Müşteriye teklif'), msj('teklifSor', 'Cevabı sor')] : ''}
        ${pas && is.nakliyeciId && !is.plaka ? msj('isSor', 'Nakliyeciye işi sor') : ''}
        ${pas && is.nakliyeciId && acik ? msj('isVer', 'Nakliyeciye işin bilgileri') : ''}
        ${is.plaka && acik ? msj('aracBilgi', 'Müşteriye plaka ve şoför') : ''}
        ${is.durum !== 'teklif' && !(pas && is.nakliyeciId) && !is.plaka ? h`<p class="not">Taşıyan yazılınca nakliyeciye ve müşteriye hazır mesajlar burada çıkar.</p>` : ''}</div></section>`}

      <section><h2>Para</h2><table class="tablo"><tbody>
        <tr><th>Müşteri fiyatı</th><td>${is.fiyat ? N.lira(is.fiyat) : 'yazılmadı'}</td></tr>
        ${pas ? h`<tr><th>Komisyonumuz${is.komTip === 'yuzde' && is.komDeger ? h` <small>%${String(is.komDeger).replace('.', ',')}</small>` : ''}</th><td>${r.komisyon ? N.lira(r.komisyon) : 'yazılmadı'}</td></tr>${r.net ? h`<tr><th>Nakliyeciye kalan</th><td>${N.lira(r.net)}</td></tr>` : ''}` : ''}
        ${od.map(o => h`<tr class="od"><th><button class="yazi" data-e="odemeDuzenle" data-id="${o.id}">${N.YON[o.yon]}</button><small>${[N.tarihKisa(o.tarih), o.yontem, o.aciklama].filter(Boolean).join(', ')}</small></th><td>${N.lira(o.tutar)}</td></tr>`)}
        ${acik && r.musteriBorc ? h`<tr class="son"><th>${r.musteriBorc > 0 ? 'Müşteriden alınacak' : 'Müşteriden fazla alınan'}</th><td>${N.lira(Math.abs(r.musteriBorc))}</td></tr>` : ''}
        ${acik && pas && r.nakliyeciBorc ? h`<tr class="son"><th>${r.nakliyeciBorc > 0 ? 'Nakliyeciden alınacak komisyon' : 'Nakliyeciye ödenecek'}</th><td>${N.lira(Math.abs(r.nakliyeciBorc))}</td></tr>` : ''}
        ${acik && is.fiyat && !r.musteriBorc && !r.nakliyeciBorc ? h`<tr class="son"><th>Hesap kapandı</th><td>${N.lira(r.kazanc)}<small>bize kalan</small></td></tr>` : ''}
      </tbody></table>
      ${acik && pas && is.tahsil !== 'biz' && r.nakliyeciToplayacak ? h`<p class="not">Müşteri kalan ${N.lira(r.nakliyeciToplayacak)} tutarını nakliyeciye ödeyecek.</p>` : ''}
      ${is.silindi ? '' : h`<button class="genis" data-e="odeme" data-id="${id}">Ödeme veya gider yaz</button>`}</section>

      <section><h2>Müşteri</h2><div class="kisi"><div><b>${is.musteriAd || 'Adı yazılmadı'}</b><span>${N.telYaz(is.musteriTel)}</span></div>${araDugme(is.musteriTel, is.musteriAd || 'Müşteriyi')}${waDugme(is.musteriTel, is.musteriAd || 'Müşteri')}</div></section>
      <section><h2>Adresler</h2><div class="yerler">${yerK(c, 'Yükleme')}${yerK(v, 'İndirme')}</div>
        ${c.il && v.il ? h`<a class="genis" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(haritaYer(c))}&destination=${encodeURIComponent(haritaYer(v))}">${simge('harita')}Yolu haritada gör</a>` : ''}</section>
      ${is.not ? h`<section><h2>Not</h2><p class="uzunYazi">${is.not}</p></section>` : ''}
      ${is.puan ? h`<section><h2>Nakliyecinin puanı</h2><p>${yildiz(is.puan)}</p></section>` : ''}
      <p class="not gecmis">${[['olusturma', 'Yazıldı'], ['zOnay', 'Onaylandı'], ['zYolda', 'Yola çıktı'], ['zBitti', 'Bitti'], ['zIptal', 'İptal edildi']].map(([k, ad]) => { const t = k === 'olusturma' ? is[k] : is[k] && is[k].t; return t ? h`<span>${ad}: ${N.anYaz(t)}</span>` : ''; })}</p>`;
  }
};

ALT.nakliyeci = {
  ciz(id) {
    const n = Depo.al('nakliyeci', id);
    if (!n || n.silindi) return h`${altUst('Nakliyeci')}${bos('Bu nakliyeci silinmiş.')}`;
    const l = isler().filter(is => is.kim === 'pas' && is.nakliyeciId === id).sort(N.isSirala).reverse(), p = N.nakliyeciPuani(id, l);
    let kom = 0, borc = 0; l.forEach(is => { const r = hes(is); if (is.durum === 'bitti') { kom += r.komisyon; borc += r.nakliyeciBorc; } });
    const b = (n.bolgeler || []).includes('*') ? 'Tüm Türkiye' : (n.bolgeler || []).join(', '), ar = bilinenAraclar(id);
    return h`${altUst(n.ad, h`<button class="yuvar" data-e="nakliyeciMenu" data-id="${id}" aria-label="Diğer işlemler">${simge('menu')}</button>`)}
      ${n.engelli ? h`<p class="kutu sari">Bu nakliyeciye iş verme diye işaretledin.${n.not ? ' ' + n.not : ''}</p>` : ''}
      <div class="kisi"><div><b>${n.yetkili || n.ad}</b><span>${N.telYaz(n.tel)}</span></div>${araDugme(n.tel, n.ad)}${waDugme(n.tel, n.ad)}</div>
      <div class="iki"><div><span>${p.oy ? 'Puanı' : 'Puanı yok'}</span><b>${p.oy ? yildiz(p.puan) : '–'}</b></div><div><span>${borc < 0 ? 'Ödenecek' : 'Alınacak'}</span>${iri(Math.abs(borc))}</div></div>
      ${satir('Yeri', [n.ilce, n.il].filter(Boolean).join(' / '))}${satir('Çalıştığı iller', b)}${satir('Araçları', (n.aracTipleri || []).join(', '))}
      ${satir('Plakaları', ar.length ? h`<div class="plakalar">${ar.map(a => h`<span class="arac">${plaka(a.plaka)}<small>${a.sofor ? h`<span>${a.sofor}</span>` : ''}${a.tel ? h`<span class="tut">${N.telYaz(a.tel)}</span>` : ''}</small></span>`)}</div>` : '')}
      ${satir('Yetki belgesi', n.belge)}${n.engelli ? '' : satir('Not', n.not)}
      <section><h2>${l.length ? l.length + ' iş' : 'Henüz iş verilmedi'}</h2>${kom ? h`<p class="not">Biten işlerden toplam ${N.lira(kom)} komisyon.</p>` : ''}${liste(l.slice(0, 30))}</section>`;
  }
};

/* Nakliyecinin kartındaki ve eski işlerindeki araçlar, en son kullanılan üstte */
function bilinenAraclar(id) {
  const n = Depo.al('nakliyeci', id), g = new Map();
  isler().filter(is => is.nakliyeciId === id && is.plaka).sort((a, b) => (b.degisti || 0) - (a.degisti || 0))
    .forEach(is => { if (!g.has(is.plaka)) g.set(is.plaka, { plaka: is.plaka, dorse: is.dorse, tip: is.aracTip, sofor: is.soforAd, tel: is.soforTel }); });
  ((n && n.araclar) || []).forEach(a => { if (a.plaka && !g.has(a.plaka)) g.set(a.plaka, a); });
  return [...g.values()].slice(0, 8);
}

ALT.ayarlar = {
  ciz() {
    const a = Depo.liste('arac'), son = Depo.ayar.sonYedek, n = isler().filter(i => !i.ornek).length;
    return h`${altUst('Ayarlar')}
      <section><h2>Firma</h2><label class="alan"><span>Firma adı, müşteriye giden teklifte yazar</span><input id="a-firma" data-ayar="firma" value="${Depo.ayar.firma || ''}" maxlength="60" autocomplete="off"></label>
      <label class="alan"><span>Alışılmış komisyon yüzdesi</span><input id="a-kom" data-ayar="komYuzde" value="${Depo.ayar.komYuzde != null ? String(Depo.ayar.komYuzde).replace('.', ',') : ''}" inputmode="decimal" maxlength="5" autocomplete="off"></label></section>
      <section><h2>Araçlarımız</h2>${a.length ? h`<ul class="nkler">${a.map(x => h`<li class="nk"><button data-e="arac" data-id="${x.id}"><span class="kim">${plaka(x.plaka)}<span>${[x.tip, x.soforAd].filter(Boolean).join(', ')}</span></span></button></li>`)}</ul>` : h`<p class="not">Kendi araçlarını yazarsan iş girerken plakaya dokunman yeter.</p>`}<button class="genis" data-e="arac">Araç ekle</button></section>
      <section><h2>Yedek</h2><p>Kayıtlar yalnız bu telefonda durur. ${son ? h`Son yedek: <b>${N.anYaz(son)}</b>.` : n ? h`<b>Henüz yedek alınmadı.</b>` : ''}</p>
        <div class="alt-alta"><button class="ana" data-e="yedekGonder">Yedeği gönder</button><button data-e="yedekIndir">Yedeği telefona indir</button><button data-e="yedekYukle">Yedekten yükle</button></div><p class="not">Yedeği kendi WhatsApp'ına, e-postana veya Drive'a gönder. Müşteri bilgileri içindedir, başkasına gönderme.</p></section>
      <section><h2>Excel</h2><button class="genis" data-e="excel">İşleri Excel dosyası yap</button></section>
      ${kurDugme(true)}
      ${Depo.ornekVar() ? h`<section><h2>Örnek kayıtlar</h2><button class="genis" data-e="ornekSil">Örnek kayıtları sil</button></section>` : ''}
      <input type="file" id="yedekDosya" accept=".txt,.json,text/plain,application/json" hidden>`;
  },
  bagla(k) {
    $$('[data-ayar]', k).forEach(i => i.onchange = () => {
      const ad = i.dataset.ayar;
      if (ad === 'komYuzde') { const y = yuzdeOku(i.value); Depo.ayarYaz(ad, y == null ? undefined : y); i.value = y == null ? '' : String(y).replace('.', ','); }
      else Depo.ayarYaz(ad, N.tertemiz(i.value));
      bildir('Kaydedildi');
    });
    $('#yedekDosya', k).onchange = async e => {
      const d = e.target.files[0]; e.target.value = ''; if (!d) return;
      const y = Depo.yedekOku(await d.text());
      if (!y) { bildir('Bu dosya Nakliye Takip yedeği değil'); return; }
      const s = await Depo.yedektenYukle(y);
      bildir(s.eklenen || s.yenilenen ? `${s.is} iş, ${s.nakliyeci} nakliyeci, ${s.odeme} ödeme eklendi${s.yenilenen ? `, ${s.yenilenen} kayıt yenilendi` : ''}` : 'Yedekteki her şey zaten burada');
    };
  }
};
const yuzdeOku = s => { const t = String(s || '').replace(',', '.').replace(/[^\d.]/g, ''); const n = parseFloat(t); return t === '' || isNaN(n) || n > 100 ? null : Math.round(n * 10) / 10; };

/* ================= form parçaları ================= */
const alan = (ad, etiket, deger, oz, sinif) => h`<label class="alan ${sinif || ''}"><span>${etiket}</span><input name="${ad}" id="f-${ad}" value="${deger == null ? '' : deger}" autocomplete="off" ${ham(oz || '')}></label>`;
const paraAlan = (ad, etiket, deger, sinif) => alan(ad, etiket, deger ? N.sayi(deger) : '', 'inputmode="numeric" data-para maxlength="13"', 'lira ' + (sinif || ''));
const cip = (ad, etiket, sec, deger, o = {}) => h`<fieldset class="cip ${o.sinif || ''}"><legend>${etiket}</legend><div>${sec.map(([k, v]) => h`<label><input type="radio" name="${ad}" value="${k}" ${k === String(deger == null ? '' : deger) ? ham('checked') : ''} ${o.bos ? ham('data-bos') : ''}><span>${v}</span></label>`)}</div></fieldset>`;
const coklu = (ad, etiket, sec, deger) => h`<fieldset class="cip"><legend>${etiket}</legend><div>${sec.map(([k, v]) => h`<label><input type="checkbox" name="${ad}" value="${k}" ${(deger || []).includes(k) ? ham('checked') : ''}><span>${v}</span></label>`)}</div></fieldset>`;
function formOku(kok) {
  const f = {};
  $$('[name]', kok).forEach(i => {
    if (i.type === 'radio') { if (!(i.name in f)) f[i.name] = ''; if (i.checked) f[i.name] = i.value; }
    else if (i.type === 'checkbox') { f[i.name] = f[i.name] || []; if (i.checked) f[i.name].push(i.value); }
    else if ('para' in i.dataset) f[i.name] = N.paraOku(i.value);
    else if ('yuzde' in i.dataset) f[i.name] = yuzdeOku(i.value);
    else if (i.tagName === 'TEXTAREA') f[i.name] = i.value.trim();
    else f[i.name] = N.tertemiz(i.value);
  });
  return f;
}
/* Yazarken binlik nokta koyar, imleci yerinde tutar. */
function paraBicim(i, yapistir) {
  const sag = i.value.slice(i.selectionStart || 0).replace(/\D/g, '').length, n = N.paraOku(i.value, yapistir);
  i.value = n == null ? '' : N.sayi(n);
  let k = i.value.length, say = 0; while (k > 0 && say < sag) { k--; if (/\d/.test(i.value[k])) say++; }
  try { i.setSelectionRange(k, k); } catch (x) { }
}
addEventListener('input', e => { if (e.target.dataset && 'para' in e.target.dataset) paraBicim(e.target, e.inputType === 'insertFromPaste'); }, true);
addEventListener('change', e => {
  const i = e.target; if (!i.matches) return;
  if (i.type === 'tel') i.value = N.telYaz(i.value);
  if (i.matches('[data-plaka]')) { const p = N.plakaCoz(i.value); i.value = p.yaz; const u = i.closest('.alan').querySelector('.uyar') || i.closest('.alan').appendChild(Object.assign(document.createElement('small'), { className: 'uyar' })); u.textContent = p.yaz && !p.gecerli ? 'Türk plakasına benzemiyor. Doğruysa böyle kalsın.' : ''; }
}, true);
/* Seçili radyoya bir daha dokununca seçim kalkar (yalnız boş bırakılabilenlerde). */
let basili = null;
addEventListener('pointerdown', e => { const l = e.target.closest && e.target.closest('label'), i = l && l.querySelector('input[data-bos]'); basili = i && i.checked ? i : null; }, true);
addEventListener('click', e => { if (e.target === basili) { basili.checked = false; basili.dispatchEvent(new Event('input', { bubbles: true })); basili = null; } });
/* Öneri çıkaran kutu, klavye açılınca ekranın üstüne kaysın ki öneriler görünsün. */
addEventListener('focusin', e => { if (e.target.matches && e.target.matches('[data-yer],#f-musteriAd,#bolgeA')) { const l = e.target.closest('.alan'); setTimeout(() => { if (document.activeElement === e.target) l.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 280); } });
/* Klavyedeki "ileri" tuşu bir sonraki kutuya geçer. */
addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.target.tagName !== 'INPUT' || /radio|checkbox|search|file/.test(e.target.type) || e.isComposing) return;
  const k = e.target.closest('form'); if (!k) return; e.preventDefault();
  if (e.target.matches('[data-yer]')) { const b = $('.oneri button', e.target.closest('.yerSec')); if (b) { b.click(); return; } }
  const l = $$('input:not([type=radio]):not([type=checkbox]):not([hidden]),textarea', k).filter(x => x.offsetParent), s = l[l.indexOf(e.target) + 1];
  if (s) s.focus(); else e.target.blur();
});

const rehberVar = 'contacts' in navigator && 'ContactsManager' in window;
const rehberDugme = (ad, tel) => rehberVar ? h`<button type="button" class="kucuk" data-e="rehber" data-ad="${ad}" data-tel="${tel}">${simge('kisi')}Rehberden seç</button>` : '';

function yerSec(F, u) {
  const y = N.yer(F, u);
  return h`<div class="yerSec" data-u="${u}">${y.il ? h`<div class="alan"><span>İl, ilçe</span><button type="button" class="secili" data-e="yerSil" data-id="${u}"><b>${N.yerTek(y)}</b><small>Değiştir</small></button></div>${y.ilce ? '' : h`<div class="kay ilceler" role="group" aria-label="${y.il} ilçeleri">${(ILLER.find(i => i.ad === y.il) || { ilceler: [] }).ilceler.map(c => h`<button type="button" class="cp" data-e="yerSec" data-id="${u}" data-il="${y.il}" data-ilce="${c}">${c}</button>`)}</div>`}`
    : h`<label class="alan"><span>İl veya ilçe</span><input data-yer id="f-${u}Yer" autocomplete="off" placeholder="${u === 'c' ? 'Örnek: Nilüfer' : 'Örnek: Erciş'}" enterkeyhint="next"></label><div class="oneri"></div>`}</div>`;
}
const yerBolum = (F, u, ad) => h`<section data-yb="${u}"><h2>${ad}</h2><div data-yk="${u}">${yerSec(F, u)}</div>
  ${alan(u + 'Koy', 'Köy veya mahalle', F[u + 'Koy'], 'maxlength="80" enterkeyhint="next" autocapitalize="words"')}
  <details ${F[u + 'Adres'] || F[u + 'Kat'] || F[u + 'Asansor'] ? ham('open') : ''}><summary>Açık adres, kat, asansör</summary>
  ${alan(u + 'Adres', 'Açık adres', F[u + 'Adres'], 'maxlength="160"')}${alan(u + 'Kat', 'Kaçıncı kat', F[u + 'Kat'], 'inputmode="numeric" maxlength="12"')}
  ${cip(u + 'Asansor', 'Asansör', [['var', 'Var'], ['yok', 'Yok'], ['dis', 'Dıştan gerekir']], F[u + 'Asansor'], { bos: 1 })}</details></section>`;

/* "Kim taşıyacak" bölümü. Hem iş formunda hem de "Pasla" ekranında aynısı kullanılır. */
function tasiyanBolum(F) {
  const arac = h`${alan('plaka', 'Plaka', F.plaka, 'data-plaka maxlength="14" autocapitalize="characters" placeholder="16 ABC 123"', 'plk')}`;
  const sofor = h`${alan('soforAd', 'Şoförün adı', F.soforAd, 'maxlength="60" autocapitalize="words"')}${alan('soforTel', 'Şoförün telefonu', F.soforTel, 'type="tel" maxlength="20"')}`;
  if (F.kim === 'biz') {
    const l = Depo.liste('arac');
    return h`${l.length ? h`<div class="cip"><span class="etk">Hangi aracımız</span><div>${l.map(a => h`<button type="button" class="plkSec" data-e="fArac" data-id="${a.id}">${plaka(a.plaka)}<small>${a.soforAd || a.tip || ''}</small></button>`)}</div></div>` : ''}${arac}${sofor}`;
  }
  if (F.kim !== 'pas') return h`<p class="not">Sonra da yazabilirsin. Yükleme yaklaşınca Bugün ekranında görünür.</p>`;
  const bil = F.nakliyeciId ? bilinenAraclar(F.nakliyeciId) : [], tip = F.komTip || 'yuzde';
  return h`<div class="alan"><span>Nakliyeci</span><button type="button" class="secili ${F.nakliyeciAd ? '' : 'yok'}" data-e="fNakliyeci"><b>${F.nakliyeciAd || 'Nakliyeci seç'}</b><small>${F.nakliyeciAd ? 'Değiştir' : ''}</small></button></div>
    ${cip('komTip', 'Komisyon nasıl', [['yuzde', 'Yüzde'], ['tutar', 'Tutar'], ['net', 'Nakliyeciye kalan']], tip)}
    ${tip === 'yuzde' ? h`${alan('komDeger', 'Komisyon yüzdesi', F.komDeger == null ? '' : String(F.komDeger).replace('.', ','), 'inputmode="decimal" data-yuzde maxlength="5"', 'yuzde')}<div class="hizli">${[5, 10, 15, 20].map(y => h`<button type="button" class="cp" data-e="fYuzde" data-id="${y}">%${y}</button>`)}</div>`
      : paraAlan('komDeger', tip === 'net' ? 'Nakliyeciye kalacak para' : 'Komisyonumuz', F.komDeger)}
    <p class="sonuc" id="komSonuc" role="status"></p>
    ${cip('tahsil', 'Müşterinin parasını kim toplayacak', [['nakliyeci', 'Nakliyeci'], ['biz', 'Biz']], F.tahsil || 'nakliyeci')}
    <h3>Araç ve şoför</h3>
    ${bil.length ? h`<div class="cip"><span class="etk">Bu nakliyecinin bildiğimiz araçları</span><div>${bil.map((a, i) => h`<button type="button" class="plkSec" data-e="fBilinen" data-id="${i}">${plaka(a.plaka)}<small>${a.sofor || a.tip || ''}</small></button>`)}</div></div>` : ''}
    <button type="button" class="genis" data-e="fYapistir">${simge('pano')}Nakliyecinin mesajını yapıştır</button><div id="yapistirK" hidden><label class="alan"><span>Mesajı buraya yapıştır</span><textarea id="yapistirA" rows="3" placeholder="16 ABC 123, Ali Yılmaz, 0532…"></textarea></label><button type="button" class="genis" data-e="fOku">Mesajdan al</button></div>
    ${arac}${alan('dorse', 'Dorse plakası (varsa)', F.dorse, 'data-plaka maxlength="14" autocapitalize="characters"', 'plk')}
    ${cip('aracTip', 'Araç', N.ARAC.map(a => [a, a]), F.aracTip, { bos: 1 })}${sofor}`;
}
function komSonuc(F) {
  const e = $('#komSonuc'); if (!e) return;
  const k = N.komisyon(F), f = F.fiyat || 0;
  e.className = 'sonuc'; 
  if (!f) e.textContent = 'Müşteri fiyatı yazılınca hesaplanır.';
  else if (F.komDeger == null) e.textContent = '';
  else if (k < 0 || k > f) { e.textContent = 'Bu rakam müşteri fiyatından büyük, bir daha bak.'; e.classList.add('kotu'); }
  else e.textContent = `Bize kalan ${N.lira(k)}, nakliyeciye kalan ${N.lira(f - k)}`;
}
function tasiyanDuzelt(F) {
  const y = {}, bosalt = l => l.forEach(k => { y[k] = undefined; });
  if (F.kim !== 'pas') bosalt(['nakliyeciId', 'nakliyeciAd', 'komTip', 'komDeger', 'tahsil', 'dorse', 'puan']);
  if (F.kim === '') bosalt(['plaka', 'aracTip', 'soforAd', 'soforTel']);
  if (F.kim === 'pas') { y.komTip = F.komTip || 'yuzde'; y.tahsil = F.tahsil || 'nakliyeci'; }
  y.plaka = F.kim ? N.plakaCoz(F.plaka).yaz : undefined; if (F.kim === 'pas') y.dorse = N.plakaCoz(F.dorse).yaz;
  return y;
}
const TASIYAN_ALAN = ['kim', 'nakliyeciId', 'nakliyeciAd', 'komTip', 'komDeger', 'tahsil', 'plaka', 'dorse', 'aracTip', 'soforAd', 'soforTel'];
function komHatirla(F) {
  if (F.kim !== 'pas') return;
  if (F.tahsil && F.tahsil !== Depo.ayar.tahsil) Depo.ayarYaz('tahsil', F.tahsil);
  if (F.komTip === 'yuzde' && F.komDeger && Depo.ayar.komYuzde == null) Depo.ayarYaz('komYuzde', F.komDeger);
}
/* Form modelini kurar: her yazışta F güncellenir, yalnız değişen parça yeniden çizilir. */
function formBagla(kok, F, o) {
  const ilk = o.ilk || { ...F }, temel = o.temel || ilk;
  form = { F, kok, sor: o.sor, degisti: () => Object.keys(fark(ilk, F)).length > 0, yazilan: () => fark(temel, F), kaydet: o.kaydet, kaydetTaslak: yarimPlan, tasiyanCiz() { koy($('#tasiyan', kok), tasiyanBolum(F)); komSonuc(F); } };
  kok.addEventListener('input', e => {
    const i = e.target;
    if (i.matches('[data-yer]')) { yerOner(i); return; }
    /* Yapıştırma tek seferde çok harf getirir, hemen okunur. Elle yazılıyorsa kutudan çıkınca okunur. */
    if (i.id === 'yapistirA') { const once = +i.dataset.n || 0; i.dataset.n = i.value.length; if (i.value.length - once > 7) mesajDoldur(i.value); return; }
    const onceKim = F.kim, onceTip = F.komTip;
    Object.assign(F, formOku(kok));
    if (F.kim !== onceKim) { if (F.kim === 'pas' && F.komDeger == null) { F.komTip = 'yuzde'; F.komDeger = Depo.ayar.komYuzde == null ? null : Depo.ayar.komYuzde; F.tahsil = Depo.ayar.tahsil || 'nakliyeci'; } form.tasiyanCiz(); }
    else if (F.kim === 'pas' && F.komTip !== onceTip) {
      const k = N.komisyon({ ...F, komTip: onceTip });
      F.komDeger = !F.fiyat || !k ? null : F.komTip === 'tutar' ? k : F.komTip === 'net' ? F.fiyat - k : Math.round(k / F.fiyat * 1000) / 10;
      form.tasiyanCiz(); const y = $('input[name=komTip]:checked', kok); if (y) y.focus();
    }
    komSonuc(F); if (o.degisince) o.degisince(F, i); yarimPlan();
  });
  kok.addEventListener('change', e => { if (e.target.id === 'yapistirA') mesajDoldur(e.target.value); if (e.target.name) { Object.assign(F, formOku(kok)); if (o.degisince) o.degisince(F, e.target); yarimPlan(); } });
  komSonuc(F);
}
function yerOner(i) {
  const l = N.yerAra(i.value, 6), k = $('.oneri', i.closest('.yerSec')), u = i.closest('.yerSec').dataset.u;
  koy(k, l.length ? l.map(y => h`<button type="button" data-e="yerSec" data-id="${u}" data-il="${y.il}" data-ilce="${y.ilce}"><b>${y.ilce || y.il}</b>${y.ilce ? h`<span>${y.il}</span>` : ''}</button>`)
    : i.value.trim() ? h`<p class="not">Böyle bir il veya ilçe yok. İlçeyi seç, köyün adını alttaki kutuya yaz.</p>` : '');
}
function mesajDoldur(metin) {
  const b = N.mesajdanArac(metin), F = form.F, bulunan = [];
  [['plaka', 'plaka'], ['dorse', 'dorse'], ['soforAd', 'şoför'], ['soforTel', 'telefon']].forEach(([k, ad]) => { if (b[k]) { F[k] = b[k]; bulunan.push(ad); } });
  if (!bulunan.length) { if (metin.trim().length > 6) bildir('Bu mesajda plaka veya telefon bulunamadı'); return false; }
  form.tasiyanCiz(); if (form.kaydetTaslak) form.kaydetTaslak(); bildir('Mesajdan alındı: ' + bulunan.join(', ') + '. Bir kontrol et.'); return true;
}

/* ================= iş formu ================= */
const IS_ALAN = ['cIl', 'cIlce', 'cKoy', 'cAdres', 'cKat', 'cAsansor', 'vIl', 'vIlce', 'vKoy', 'vAdres', 'vKat', 'vAsansor', 'tarih', 'saat', 'tur', 'esya', 'musteriAd', 'musteriTel', 'fiyat', 'not'].concat(TASIYAN_ALAN);
ALT.isForm = {
  form: true,
  ciz(id) {
    const is = id ? Depo.al('is', id) : null, t = !id && Depo.ayar.taslak;
    const F = this.F = {}; IS_ALAN.forEach(k => { F[k] = is && is[k] != null ? is[k] : k === 'fiyat' || k === 'komDeger' ? null : ''; });
    if (!id) { F.durum = 'teklif'; F.kapora = null; if (t) Object.assign(F, t); }
    this.ilk = { ...F }; const y = id ? yarimAl() : null; if (y) Object.assign(F, y);
    return h`${altUst(id ? 'İşi düzenle' : 'Yeni iş')}<form novalidate>
      <div id="canli">${levha(F, 'buyuk')}</div>
      ${t ? h`<p class="kutu">${t.kopya ? 'Bilgiler eski işten geldi, fiyata bir bak.' : 'Yarım kalan kayıt açıldı.'} <button type="button" class="yazi" data-e="taslakSil">Baştan başla</button></p>` : ''}${yarimNot(y)}
      <div class="ikiB">${yerBolum(F, 'c', 'Nereden')}${yerBolum(F, 'v', 'Nereye')}</div>
      <section><h2>Ne zaman</h2><div class="hizli">${[[0, 'Bugün'], [1, 'Yarın']].map(([n, ad]) => h`<button type="button" class="cp" data-e="fGun" data-id="${n}">${ad}</button>`)}</div>
        <div class="yanyana">${alan('tarih', 'Yükleme günü', F.tarih, 'type="date"')}${alan('saat', 'Saat', F.saat, 'type="time"')}</div></section>
      <section><h2>Ne taşınacak</h2>${cip('tur', 'Türü', Object.entries(N.TUR), F.tur, { bos: 1 })}${alan('esya', 'Kısaca eşya', F.esya, 'maxlength="140" placeholder="3+1, beyaz eşya dahil"')}</section>
      <section><h2>Müşteri</h2>${rehberDugme('musteriAd', 'musteriTel')}${alan('musteriAd', 'Adı', F.musteriAd, 'maxlength="60" autocapitalize="words"')}<div class="oneri" id="musteriO"></div>${alan('musteriTel', 'Telefonu', F.musteriTel, 'type="tel" maxlength="20"')}</section>
      <section><h2>Fiyat</h2>${paraAlan('fiyat', 'Müşteriye söylenen fiyat', F.fiyat)}${id ? '' : paraAlan('kapora', 'Alınan kapora (varsa)', F.kapora)}</section>
      <section><h2>Kim taşıyacak</h2>${cip('kim', 'Taşıyan', [['', 'Belli değil'], ['biz', 'Biz'], ['pas', 'Pasla']], F.kim, { sinif: 'kimS' })}<div id="tasiyan">${tasiyanBolum(F)}</div></section>
      <section><h2>Not</h2><label class="alan"><span>Aklında kalsın istediğin</span><textarea name="not" id="f-not" rows="3" maxlength="600">${F.not}</textarea></label></section>
      ${id ? '' : h`<section>${cip('durum', 'Müşteri ne dedi', [['teklif', 'Düşünüyor'], ['onay', 'Onayladı']], F.durum)}</section>`}
      <p class="hata" id="hata" role="alert"></p><div class="altCubuk"><button type="submit" class="ana">Kaydet</button></div></form>`;
  },
  bagla(kok, id) {
    const F = this.F, fr = $('form', kok); let z = 0;
    const taslakYaz = () => { if (!z) return; clearTimeout(z); z = 0; if (!id && form && form.F === F) Depo.ayarYaz('taslak', { ...F }); };
    const taslak = () => { clearTimeout(z); z = setTimeout(taslakYaz, 300); };
    formBagla(fr, F, {
      sor: !!id, ilk: this.ilk, kaydet: () => this.kaydet(id),
      degisince: (f, i) => { koy($('#canli', kok), levha(F, 'buyuk')); if (i && i.name === 'musteriAd') this.musteriOner(i.value); $('#hata', kok).textContent = ''; taslak(); }
    });
    if (!id) form.kaydetTaslak = taslak; form.taslakYaz = taslakYaz; form.levha = () => koy($('#canli', kok), levha(F, 'buyuk'));
    fr.onsubmit = e => { e.preventDefault(); this.kaydet(id); };
  },
  musteriOner(q) {
    const s = N.sade(q).trim(), g = new Map(), k = $('#musteriO'); if (!k) return;
    if (s.length > 1) isler().sort((a, b) => b.olusturma - a.olusturma).forEach(is => { const a = N.sikis(is.musteriTel) || N.sade(is.musteriAd); if (is.musteriAd && N.sade(is.musteriAd).includes(s) && !g.has(a)) g.set(a, is); });
    koy(k, [...g.values()].slice(0, 3).map(is => h`<button type="button" data-e="fMusteri" data-id="${is.id}"><b>${is.musteriAd}</b><span>${N.telYaz(is.musteriTel)}</span></button>`));
  },
  kaydet(id) {
    if (!form) return; const F = form.F, hata = (m, el) => { $('#hata').textContent = m; const x = $(el); if (x) { x.scrollIntoView({ block: 'center' }); if (x.focus) x.focus({ preventScroll: true }); } bildir(m); };
    Object.assign(F, formOku(form.kok));
    if (!F.cIl) return hata('Nereden alınacağını seç', '#f-cYer');
    if (!F.vIl) return hata('Nereye gideceğini seç', '#f-vYer');
    if (!F.musteriAd && !F.musteriTel) return hata('Müşterinin adını veya telefonunu yaz', '#f-musteriAd');
    const k = N.komisyon(F); if (F.fiyat && (k < 0 || k > F.fiyat)) return hata('Komisyon müşteri fiyatından büyük', '#f-komDeger');
    const y = {}; IS_ALAN.forEach(a => { y[a] = F[a] === '' || F[a] == null ? undefined : F[a]; });
    y.kim = F.kim || ''; Object.assign(y, tasiyanDuzelt(F)); y.musteriTel = N.telYaz(F.musteriTel) || undefined; if (F.soforTel && F.kim) y.soforTel = N.telYaz(F.soforTel);
    komHatirla(F);
    if (id) { yarimSil(); form = null; yazGeri([['is', id, y]], 'Kaydedildi'); geri(); return; }
    const yeni = N.kimlik('is'), l = [['is', yeni, { ...y, no: Depo.siradakiNo(), durum: F.durum || 'teklif', ...(F.durum === 'onay' ? { zOnay: { t: Date.now() } } : {}) }]];
    if (F.kapora) l.push(['odeme', N.kimlik('od'), { isId: yeni, yon: 'musteriden', tutar: F.kapora, tarih: N.bugun(), yontem: '', aciklama: 'Kapora' }]);
    form = null; Depo.yazHepsi(l); Depo.ayarYaz('taslak', undefined); kaliciIste();
    yerineGit('is', yeni); bildir('İş kaydedildi');
  }
};

ALT.tasiyan = {
  form: true,
  ciz(id, kim) {
    const is = Depo.al('is', id), F = this.F = { cIl: is.cIl, vIl: is.vIl, fiyat: is.fiyat || null };
    TASIYAN_ALAN.forEach(k => { F[k] = is[k] != null ? is[k] : k === 'komDeger' ? null : ''; });
    this.temel = { ...F };
    if (kim && kim !== is.kim) { F.kim = kim; if (kim === 'pas') { F.komTip = 'yuzde'; F.komDeger = Depo.ayar.komYuzde == null ? null : Depo.ayar.komYuzde; F.tahsil = Depo.ayar.tahsil || 'nakliyeci'; } }
    this.is = is; this.ilk = { ...F }; const y = yarimAl(); if (y) Object.assign(F, y);
    return h`${altUst('Taşıyan')}<form novalidate>${levha(is, 'buyuk')}${yarimNot(y)}
      ${cip('kim', 'Kim taşıyacak', [['', 'Belli değil'], ['biz', 'Biz'], ['pas', 'Pasla']], F.kim, { sinif: 'kimS' })}
      ${paraAlan('fiyat', 'Müşteriye söylenen fiyat', F.fiyat)}<div id="tasiyan">${tasiyanBolum(F)}</div>
      <p class="hata" id="hata" role="alert"></p><div class="altCubuk"><button type="submit" class="ana">Kaydet</button></div></form>`;
  },
  bagla(kok, id) { const fr = $('form', kok); formBagla(fr, this.F, { sor: true, ilk: this.ilk, temel: this.temel, kaydet: () => this.kaydet(id) }); fr.onsubmit = e => { e.preventDefault(); this.kaydet(id); }; },
  kaydet(id) {
    if (!form) return; const F = form.F; Object.assign(F, formOku(form.kok));
    const k = N.komisyon(F); if (F.fiyat && (k < 0 || k > F.fiyat)) { $('#hata').textContent = 'Komisyon müşteri fiyatından büyük'; bildir('Komisyon müşteri fiyatından büyük'); return; }
    const y = { fiyat: F.fiyat == null ? undefined : F.fiyat }; TASIYAN_ALAN.forEach(a => { y[a] = F[a] === '' || F[a] == null ? undefined : F[a]; });
    y.kim = F.kim || ''; Object.assign(y, tasiyanDuzelt(F)); if (F.soforTel && F.kim) y.soforTel = N.telYaz(F.soforTel);
    komHatirla(F); yarimSil(); form = null; yazGeri([['is', id, y]], F.kim === 'pas' && F.nakliyeciAd ? F.nakliyeciAd + ' yazıldı' : 'Kaydedildi'); geri();
  }
};

ALT.nakliyeciForm = {
  form: true,
  ciz(id) {
    const k = id ? Depo.al('nakliyeci', id) : {}, tumu = (k.bolgeler || []).includes('*');
    this.ilk = { cIl: k.il || '', cIlce: k.ilce || '', ad: k.ad, yetkili: k.yetkili, tel: k.tel, tumTr: tumu ? '1' : '', aracTipleri: k.aracTipleri || [], belge: k.belge, not: k.not, bolgeler: (k.bolgeler || []).filter(b => b !== '*'), araclar: (k.araclar || []).map(a => ({ plaka: a.plaka || '', sofor: a.sofor || '', ...a })) };
    const y = yarimAl(), n = { ...this.ilk, ...y }, tum = n.tumTr === '1', F = this.F = { ...n, bolgeler: n.bolgeler.slice(), araclar: n.araclar.map(a => ({ ...a })) };
    return h`${altUst(id ? 'Nakliyeciyi düzenle' : 'Yeni nakliyeci')}<form novalidate>${yarimNot(y)}
      ${rehberDugme('ad', 'tel')}${alan('ad', 'Adı veya firması', n.ad, 'maxlength="60" autocapitalize="words"')}${alan('yetkili', 'Konuştuğun kişi', n.yetkili, 'maxlength="60" autocapitalize="words"')}${alan('tel', 'Telefonu', n.tel, 'type="tel" maxlength="20"')}
      <section><h2>Nerede</h2><div data-yk="c">${yerSec(F, 'c')}</div></section>
      <section><h2>Hangi illere çalışıyor</h2>${cip('tumTr', 'Kapsamı', [['', 'Seçtiğim iller'], ['1', 'Tüm Türkiye']], tum ? '1' : '')}<div id="bolge" ${tum ? ham('hidden') : ''}><label class="alan"><span>İl ekle</span><input id="bolgeA" autocomplete="off" placeholder="Örnek: Van"></label><div class="oneri" id="bolgeO"></div><div class="hizli" id="bolgeL"></div></div></section>
      <section>${coklu('aracTipleri', 'Araçları', N.ARAC.map(a => [a, a]), n.aracTipleri)}</section>
      <section><h2>Bildiğin plakalar</h2><div id="plkL"></div><button type="button" class="genis" data-e="plkEkle">Plaka ekle</button></section>
      <section>${alan('belge', 'Yetki belgesi (varsa)', n.belge, 'maxlength="40" placeholder="K1, K3 veya belge numarası"')}<label class="alan"><span>Not</span><textarea name="not" id="f-not" rows="3" maxlength="400">${n.not || ''}</textarea></label></section>
      <p class="hata" id="hata" role="alert"></p><div class="altCubuk"><button type="submit" class="ana">Kaydet</button></div></form>`;
  },
  bagla(kok, id) {
    const F = this.F, fr = $('form', kok), ilk = this.ilk;
    formBagla(fr, F, { sor: true, ilk, kaydet: () => this.kaydet(id), degisince: () => { $('#bolge', kok).hidden = F.tumTr === '1'; this.plkOku(); } });
    /* Boş bırakılan plaka satırı değişiklik sayılmaz. */
    form.yazilan = () => { this.plkOku(); return fark(ilk, { ...F, araclar: F.araclar.filter(a => a.plaka || a.sofor) }); }; form.degisti = () => Object.keys(form.yazilan()).length > 0;
    form.bolgeCiz = () => koy($('#bolgeL', kok), F.bolgeler.map(b => h`<button type="button" class="cp" data-e="bolgeSil" data-id="${b}" aria-label="${b} ilini çıkar">${b}${simge('kapat')}</button>`));
    form.plkCiz = () => koy($('#plkL', kok), F.araclar.map((a, i) => h`<div class="yanyana plkS">${h`<label class="alan plk"><span>Plaka</span><input data-pa="plaka" data-i="${i}" data-plaka value="${a.plaka || ''}" maxlength="14" autocomplete="off" autocapitalize="characters"></label><label class="alan"><span>Şoför</span><input data-pa="sofor" data-i="${i}" value="${a.sofor || ''}" maxlength="60" autocomplete="off" autocapitalize="words"></label>`}</div>`));
    form.bolgeCiz(); form.plkCiz();
    $('#bolgeA', kok).addEventListener('input', e => { e.stopPropagation(); const s = N.sade(e.target.value).trim(); koy($('#bolgeO', kok), !s ? '' : ILLER.filter(i => N.sade(i.ad).includes(s) && !F.bolgeler.includes(i.ad)).sort((a, b) => N.sade(a.ad).indexOf(s) - N.sade(b.ad).indexOf(s)).slice(0, 5).map(i => h`<button type="button" data-e="bolgeEkle" data-id="${i.ad}"><b>${i.ad}</b></button>`)); });
    fr.onsubmit = e => { e.preventDefault(); this.kaydet(id); };
  },
  plkOku() { $$('[data-pa]').forEach(i => { const a = form.F.araclar[+i.dataset.i]; if (a) a[i.dataset.pa] = i.dataset.pa === 'plaka' ? N.plakaCoz(i.value).yaz : N.tertemiz(i.value); }); },
  kaydet(id) {
    if (!form) return; const F = form.F; Object.assign(F, formOku(form.kok)); this.plkOku();
    if (!F.ad) { $('#hata').textContent = 'Nakliyecinin adını yaz'; $('#f-ad').focus(); return; }
    const y = { ad: F.ad, yetkili: F.yetkili || undefined, tel: N.telYaz(F.tel) || undefined, il: F.cIl || undefined, ilce: F.cIlce || undefined, bolgeler: F.tumTr === '1' ? ['*'] : F.bolgeler, aracTipleri: F.aracTipleri || [], araclar: F.araclar.filter(a => a.plaka), belge: F.belge || undefined, not: F.not || undefined };
    yarimSil(); form = null; const k = id || N.kimlik('nak'), l = [['nakliyeci', k, y]];
    if (id) isler().filter(is => is.nakliyeciId === id && is.nakliyeciAd !== y.ad).forEach(is => l.push(['is', is.id, { nakliyeciAd: y.ad }]));
    if (id) { yazGeri(l, 'Kaydedildi'); geri(); } else { Depo.yazHepsi(l); yerineGit('nakliyeci', k); bildir('Nakliyeci eklendi'); }
  }
};

/* ================= alttan açılan sayfalar ================= */
function nakliyeciSecSayfa(F) {
  const doldur = q => {
    const l = Depo.liste('nakliyeci').map(n => ({ n, a: N.nakliyeciAra(n, q), u: N.uygunluk(n, F.cIl, F.vIl), p: N.nakliyeciPuani(n.id, isler()) })).filter(x => x.a.uyar)
      .sort((x, y) => !!x.n.engelli - !!y.n.engelli || (q ? y.a.p - x.a.p : 0) || y.u.p - x.u.p || y.p.puan - x.p.puan || x.n.ad.localeCompare(y.n.ad, 'tr'));
    const ist = { ...F, ...(form && form.F) };
    koy($('#nsL', dlg), l.length ? h`<ul class="nkler">${l.map(x => nakliyeciSatir(x.n, x.u.neden || x.a.neden, { e: 'nsSec', sag: N.telCoz(x.n.tel) && F.cIl && F.vIl ? h`<a class="yuvar" target="_blank" rel="noopener" aria-label="${x.n.ad} için WhatsApp'tan işi sor" href="${N.waAdres(x.n.tel, N.MESAJ.isSor({ ...ist, kim: 'pas', nakliyeciAd: x.n.yetkili || x.n.ad }, N.hesap({ ...ist, kim: 'pas' }, [])))}">${simge('mesaj')}</a>` : '' }))}</ul>` : h`<p class="not">${q ? 'Bu aramada nakliyeci yok.' : 'Kayıtlı nakliyeci yok, aşağıdan ekle.'}</p>`);
  };
  sayfa(h`<h2>Kime paslanacak?</h2><p class="not">Seçmek için ada dokun. Yanındaki mesaj düğmesi işi WhatsApp'tan sorar, müşterinin adını ve telefonunu yazmaz.${F.fiyat && F.komDeger == null ? ' Önce komisyonu yazarsan mesaja nakliyeciye kalan para da girer.' : ''}</p>
    <label class="ara">${simge('ara')}<input id="nsQ" type="search" placeholder="İl, ad veya plaka" aria-label="Nakliyeci ara" autocomplete="off"></label><div id="nsL"></div>
    <details><summary>Yeni nakliyeci ekle</summary><form id="nsF">${rehberDugme('ad', 'tel')}${alan('ad', 'Adı veya firması', '', 'maxlength="60" autocapitalize="words"')}${alan('tel', 'Telefonu', '', 'type="tel" maxlength="20"')}<p class="hata" role="alert"></p><button type="submit" class="ana genis">Ekle ve seç</button></form></details>`, k => {
    doldur(''); $('#nsQ', k).oninput = e => doldur(e.target.value);
    $('#nsF', k).onsubmit = e => { e.preventDefault(); const f = formOku(e.target); if (!f.ad) { $('.hata', e.target).textContent = 'Adını yaz'; return; } const id = N.kimlik('nak'); Depo.yaz('nakliyeci', id, { ad: f.ad, tel: N.telYaz(f.tel) || undefined, bolgeler: [], aracTipleri: [], araclar: [] }); nsSec(id); };
  });
}
function nsSec(id) {
  const n = Depo.al('nakliyeci', id);
  sayfaKapat(() => { if (!form) return; const F = form.F; if (F.nakliyeciId !== id) { F.plaka = F.dorse = F.soforAd = F.soforTel = F.aracTip = ''; } F.nakliyeciId = id; F.nakliyeciAd = n.ad; form.tasiyanCiz(); if (form.levha) form.levha(); if (form.kaydetTaslak) form.kaydetTaslak(); });
}

function odemeSayfa(isId, yon, tutar, odId) {
  const is = Depo.al('is', isId), o = odId ? Depo.al('odeme', odId) : null, r = hes(is), pas = is.kim === 'pas';
  const sec = [['musteriden', 'Müşteriden aldım']].concat(pas ? [['nakliyeciden', 'Nakliyeciden aldım'], ['nakliyeciye', 'Nakliyeciye ödedim']] : [], [['gider', 'Gider']]);
  const oner = y => y === 'musteriden' ? r.musteriBorc : y === 'nakliyeciden' ? r.nakliyeciBorc : y === 'nakliyeciye' ? -r.nakliyeciBorc : 0;
  yon = o ? o.yon : yon || (pas ? (r.nakliyeciBorc < 0 ? 'nakliyeciye' : is.tahsil === 'biz' ? 'musteriden' : 'nakliyeciden') : 'musteriden');
  if (!sec.some(s => s[0] === yon)) sec.push([yon, N.YON[yon]]);
  tutar = o ? o.tutar : tutar || Math.max(0, oner(yon)) || null;
  sayfa(h`<h2>${o ? 'Ödemeyi düzenle' : 'Ödeme veya gider'}</h2><p class="not">${N.guzergah(is)}, ${musteriYaz(is)}</p><form novalidate>
    ${cip('yon', 'Ne oldu', sec, yon)}${paraAlan('tutar', 'Tutar', tutar)}${alan('tarih', 'Günü', o ? o.tarih : N.bugun(), 'type="date"')}
    ${cip('yontem', 'Nasıl', [['Nakit', 'Nakit'], ['Havale', 'Havale'], ['Kart', 'Kart']], o ? o.yontem : '', { bos: 1 })}${alan('aciklama', 'Açıklama', o ? o.aciklama : '', 'maxlength="80" placeholder="Kapora, yakıt, işçi"')}
    <p class="hata" role="alert"></p><div class="alt-alta"><button type="submit" class="ana">Kaydet</button>${o ? h`<button type="button" class="kotu" data-e="odemeSil" data-id="${odId}">Bu kaydı sil</button>` : ''}</div></form>`, k => {
    const f = $('form', k); let elle = !!o;
    f.addEventListener('input', e => { if (e.target.name === 'tutar') elle = true; if (e.target.name === 'yon' && !elle) { const t = Math.max(0, oner(e.target.value)); $('[name=tutar]', f).value = t ? N.sayi(t) : ''; } });
    f.onsubmit = e => {
      e.preventDefault(); const v = formOku(f);
      if (!v.tutar) { $('.hata', f).textContent = 'Tutarı yaz'; $('[name=tutar]', f).focus(); return; }
      const y = { isId, yon: v.yon, tutar: v.tutar, tarih: v.tarih || N.bugun(), yontem: v.yontem, aciklama: v.aciklama };
      sayfaKapat(() => yazGeri([['odeme', odId || N.kimlik('od'), y]], N.YON[v.yon] + ': ' + N.lira(v.tutar)));
    };
  });
}

function bittiSayfa(id) {
  const is = Depo.al('is', id), r = hes(is), pas = is.kim === 'pas' && is.nakliyeciId;
  const s = (yon, tutar, ad) => tutar > 0 ? h`<button data-e="odeme" data-id="${id}" data-yon="${yon}" data-tutar="${tutar}">${ad} ${N.lira(tutar)}</button>` : '';
  const od = [s('musteriden', r.musteriBorc, 'Müşteriden aldım:'), s('nakliyeciden', r.nakliyeciBorc, 'Komisyonu aldım:'), s('nakliyeciye', -r.nakliyeciBorc, 'Nakliyeciye ödedim:')].filter(Boolean);
  if (!od.length && !pas) return false;
  sayfa(h`<h2>İş bitti</h2>${pas ? h`<p>${is.nakliyeciAd} bu işte nasıldı?</p><div class="yildizlar" role="group" aria-label="Puan">${[1, 2, 3, 4, 5].map(n => h`<button data-e="puan" data-id="${id}" data-n="${n}" aria-label="${n} yıldız" class="${is.puan >= n ? 'dolu' : ''}">${simge('yildiz')}</button>`)}</div>` : ''}
    ${od.length ? h`<p>Para hareketi oldu mu?</p>` : ''}<div class="alt-alta">${od}<button class="${od.length ? '' : 'ana'}" data-e="sayfaKapat">${od.length ? 'Sonra yazarım' : 'Tamam'}</button></div>`);
  return true;
}

function mesajSayfa(id, tur) {
  const is = Depo.al('is', id), nak = is.nakliyeciId ? Depo.al('nakliyeci', is.nakliyeciId) : null, nakiye = ['isSor', 'isVer', 'plakaSor'].includes(tur);
  const m = N.MESAJ[tur](nakiye && nak && nak.yetkili ? { ...is, nakliyeciAd: nak.yetkili } : is, hes(is), Depo.ayar.firma), tel = nakiye ? nak && nak.tel : is.musteriTel;
  sayfa(h`<h2>${nakiye ? is.nakliyeciAd : musteriYaz(is)}</h2>${N.telCoz(tel) ? '' : h`<p class="kutu sari">Telefon yazılı değil. WhatsApp açılınca kişiyi kendin seçersin.</p>`}
    ${tur === 'isSor' ? h`<p class="not">Müşterinin adı, telefonu ve açık adresi bu mesajda yok.</p>` : ''}
    <label class="alan"><span>Mesaj</span><textarea id="msj" rows="3">${m}</textarea></label>
    <div class="alt-alta"><a class="dugme ana" id="waAc" target="_blank" rel="noopener" href="#">${simge('mesaj')}WhatsApp'ta aç</a><button data-e="kopyala">Kopyala</button></div>`, k => {
    const a = $('#waAc', k), t = $('#msj', k), g = () => { a.href = N.waAdres(tel, t.value); t.style.height = 'auto'; t.style.height = t.scrollHeight + 4 + 'px'; }; g(); t.oninput = g;
  });
}

function aracSayfa(id) {
  const a = id ? Depo.al('arac', id) : {};
  sayfa(h`<h2>${id ? 'Aracı düzenle' : 'Araç ekle'}</h2><form novalidate>${alan('plaka', 'Plaka', a.plaka, 'data-plaka maxlength="14" autocapitalize="characters" placeholder="16 ABC 123"', 'plk')}${cip('tip', 'Tipi', N.ARAC.map(x => [x, x]), a.tip, { bos: 1 })}${alan('soforAd', 'Şoförü', a.soforAd, 'maxlength="60" autocapitalize="words"')}${alan('soforTel', 'Şoförün telefonu', a.soforTel, 'type="tel" maxlength="20"')}
    <p class="hata" role="alert"></p><div class="alt-alta"><button type="submit" class="ana">Kaydet</button>${id ? h`<button type="button" class="kotu" data-e="aracSil" data-id="${id}">Aracı sil</button>` : ''}</div></form>`, k => {
    $('form', k).onsubmit = e => { e.preventDefault(); const f = formOku(e.target); if (!f.plaka) { $('.hata', k).textContent = 'Plakayı yaz'; return; } f.plaka = N.plakaCoz(f.plaka).yaz; f.soforTel = N.telYaz(f.soforTel); sayfaKapat(() => yazGeri([['arac', id || N.kimlik('arac'), f]], f.plaka + ' kaydedildi')); };
  });
}

/* ================= yedek, Excel, yükleme ================= */
function yedekGecti() {
  const n = Depo.ayar.yedeksiz || 0, son = Depo.ayar.sonYedek;
  if (!Depo.saklaniyor || n < 5) return '';
  if (!son) return isler().filter(i => !i.ornek).length >= 3 ? 'Henüz yedek alınmadı' : '';
  const g = Math.floor((Date.now() - son) / 864e5); return g >= 7 ? `Son yedek ${g} gün önce` : '';
}
const dosyaAd = (on, uz) => `${on}-${N.bugun()}.${uz}`;
function indir(ad, icerik, tip) {
  const u = URL.createObjectURL(new Blob([icerik], { type: tip })), a = Object.assign(document.createElement('a'), { href: u, download: ad });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
}
async function gonder(ad, icerik, tip) {
  const d = new File([icerik], ad, { type: tip });
  if (navigator.canShare && navigator.canShare({ files: [d] })) {
    try { await navigator.share({ files: [d], title: ad }); return 'gitti'; } catch (x) { if (x.name === 'AbortError') return 'vazgecti'; }
  }
  indir(ad, icerik, tip); return 'indi';
}
function yedekAlindi() { Depo.ayarYaz('sonYedek', Date.now()); Depo.ayarYaz('yedeksiz', 0); ciz(); }
function kaliciIste() { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); } catch (x) { } }
function excelYap() {
  const b = ['No', 'Durum', 'Yükleme günü', 'Saat', 'Müşteri', 'Müşteri telefonu', 'Nereden il', 'Nereden ilçe', 'Nereden köy/mahalle', 'Nereye il', 'Nereye ilçe', 'Nereye köy/mahalle', 'Eşya', 'Taşıyan', 'Plaka', 'Dorse', 'Araç', 'Şoför', 'Şoför telefonu', 'Fiyat', 'Komisyon', 'Nakliyeciye kalan', 'Müşteriden alınan', 'Nakliyeciden alınan', 'Nakliyeciye ödenen', 'Gider', 'Müşteri borcu', 'Nakliyeci borcu', 'Bize kalan', 'Not'];
  return N.csv([b].concat(isler().sort(N.isSirala).map(i => { const r = hes(i), t = r.toplam; return [i.no, N.DURUM[i.durum], i.tarih ? i.tarih.split('-').reverse().join('.') : '', i.saat, i.musteriAd, i.musteriTel, i.cIl, i.cIlce, i.cKoy, i.vIl, i.vIlce, i.vKoy, N.esyaYaz(i), i.kim === 'biz' ? 'Biz' : i.nakliyeciAd || '', i.plaka, i.dorse, i.aracTip, i.soforAd, i.soforTel, r.fiyat, r.komisyon, r.net, t.musteriden, t.nakliyeciden, t.nakliyeciye, t.gider, r.musteriBorc, r.nakliyeciBorc, i.durum === 'teklif' || i.durum === 'iptal' ? '' : r.kazanc, i.not]; })));
}
let kurOlay = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); kurOlay = e; ciz(); });
addEventListener('appinstalled', () => { kurOlay = null; kaliciIste(); ciz(); });
const yuklu = matchMedia('(display-mode: standalone)').matches;
function kurDugme(hep) {
  if (yuklu || (!kurOlay && !hep) || !/^https?:$/.test(location.protocol)) return '';
  return h`<section class="kur"><h2>Telefona yükle</h2><p>Ana ekrandan açılır, internet yokken de çalışır.</p>${kurOlay ? h`<button class="genis" data-e="kur">Yükle</button>` : h`<p class="not">Chrome'da sağ üstteki üç noktaya dokun, “Ana ekrana ekle”yi seç.</p>`}</section>`;
}

/* ================= dokunuşlar ================= */
const durumYaz = (id, d) => ({ durum: d, ['z' + d.charAt(0).toUpperCase() + d.slice(1)]: { t: Date.now() } });
const fGuncelle = () => { form.tasiyanCiz(); if (form.kaydetTaslak) form.kaydetTaslak(); };
const EYLEM = {
  geri, sayfaKapat: () => sayfaKapat(), ayarlar: () => git('ayarlar'),
  sekme: (_, id) => sekmeAc(id), is: (_, id) => git('is', id), nakliyeci: (_, id) => git('nakliyeci', id),
  yeniIs: () => { if (E.alt && E.alt[0] === 'isForm') return; git('isForm'); }, nakliyeciYeni: () => git('nakliyeciForm'),
  suz: (_, id) => { E.durum = id; E.adet = 40; ciz(); }, suzKim: (_, id) => { E.kim = id; E.adet = 40; ciz(); }, dahaFazla: () => { E.adet += 40; ciz(); },
  paraSekme: (_, id) => { E.para = id; ciz(); }, ay: (_, id) => { E.ay = N.ayEkle(E.ay, +id); ciz(); }, aySec: (_, id) => { E.ay = id; ciz(); },
  tasiyan: (el, id) => git('tasiyan', id, el.dataset.kim),
  ilerlet(_, id) { const is = Depo.al('is', id), s = N.SIRADAKI[is.durum]; sonGecis = performance.now(); yazGeri([['is', id, durumYaz(id, s[0])]], N.DURUM[s[0]]); if (s[0] === 'bitti') bittiSayfa(id); },
  isMenu(_, id) {
    const is = Depo.al('is', id);
    sayfa(h`<h2>${N.guzergah(is)}</h2><div class="alt-alta">${is.silindi ? '' : h`<button data-e="isDuzenle" data-id="${id}">Düzenle</button><button data-e="isKopya" data-id="${id}">Aynısından yeni iş aç</button>
      <fieldset class="cip"><legend>Durumu değiştir</legend><div>${ASAMA.concat('iptal').map(d => h`<button class="cp" aria-pressed="${String(is.durum === d)}" data-e="durum" data-id="${id}" data-d="${d}">${N.DURUM[d]}</button>`)}</div></fieldset>
      ${is.kim === 'pas' && is.nakliyeciId && is.durum === 'bitti' ? h`<button data-e="puanla" data-id="${id}">Nakliyeciyi puanla</button>` : ''}<button class="kotu" data-e="isSil" data-id="${id}">İşi sil</button>`}</div>`);
  },
  isDuzenle: (_, id) => sayfaKapat(() => git('isForm', id)),
  isKopya: (_, id) => sayfaKapat(() => { const is = Depo.al('is', id), t = { kopya: 1 }; ['cIl', 'cIlce', 'cKoy', 'cAdres', 'cKat', 'cAsansor', 'vIl', 'vIlce', 'vKoy', 'vAdres', 'vKat', 'vAsansor', 'tur', 'esya', 'musteriAd', 'musteriTel', 'fiyat'].forEach(k => { if (is[k] != null) t[k] = is[k]; }); const once = yarimListe().some(y => y.e === 'yeniIs') ? Depo.ayar.taslak : null; Depo.ayarYaz('taslak', t); git('isForm');
    if (once && !once.kopya) bildir('Yarım kalan yeni iş silindi', () => { form = null; Depo.ayarYaz('taslak', once); cizilenAlt = ''; if (E.alt && E.alt[0] === 'isForm' && !E.alt[1]) ciz(); else git('isForm'); }); }),
  durum: (el, id) => sayfaKapat(() => { const is = Depo.al('is', id), d = el.dataset.d; if (is.durum === d) return; yazGeri([['is', id, { ...durumYaz(id, d), ...(d === 'iptal' ? { oncekiDurum: is.durum } : {}) }]], N.DURUM[d]); if (d === 'bitti') bittiSayfa(id); }),
  iptalGeri(_, id) { const is = Depo.al('is', id); yazGeri([['is', id, { durum: is.oncekiDurum || 'onay', oncekiDurum: undefined, zIptal: undefined }]], 'İptal geri alındı'); },
  isSil: (_, id) => sayfaKapat(() => { const once = Depo.al('is', id); Depo.yaz('is', id, { silindi: { t: Date.now() } }); bildir('İş silindi', () => Depo.geriKoy([['is', id, once]])); geri(); }),
  isGeriGetir: (_, id) => yazGeri([['is', id, { silindi: undefined }]], 'İş geri geldi'),
  puanla: (_, id) => bittiSayfa(id),
  puan(el, id) { const n = +el.dataset.n; Depo.yaz('is', id, { puan: n }); $$('.yildizlar button', dlg).forEach((b, i) => b.classList.toggle('dolu', i < n)); },
  odeme: (el, id) => odemeSayfa(id, el.dataset.yon, +el.dataset.tutar || null), odemeDuzenle: (_, id) => odemeSayfa(Depo.al('odeme', id).isId, null, null, id),
  odemeSil: (_, id) => sayfaKapat(() => yazGeri([['odeme', id, { silindi: { t: Date.now() } }]], 'Ödeme kaydı silindi')),
  mesaj: (el, id) => mesajSayfa(id, el.dataset.tur),
  async kopyala() { const t = $('#msj', dlg); try { await navigator.clipboard.writeText(t.value); } catch (x) { t.select(); document.execCommand('copy'); } sayfaKapat(() => bildir('Mesaj kopyalandı')); },
  nakliyeciMenu(_, id) { const n = Depo.al('nakliyeci', id); sayfa(h`<h2>${n.ad}</h2><div class="alt-alta"><button data-e="nakliyeciDuzenle" data-id="${id}">Düzenle</button><button data-e="nakliyeciEngel" data-id="${id}">${n.engelli ? 'Yeniden iş verilebilir' : 'Bir daha iş verme'}</button><button class="kotu" data-e="nakliyeciSil" data-id="${id}">Nakliyeciyi sil</button></div>`); },
  nakliyeciDuzenle: (_, id) => sayfaKapat(() => git('nakliyeciForm', id)),
  nakliyeciEngel: (_, id) => sayfaKapat(() => { const n = Depo.al('nakliyeci', id); yazGeri([['nakliyeci', id, { engelli: n.engelli ? undefined : true }]], n.engelli ? 'İşaret kaldırıldı' : 'İş verme diye işaretlendi'); }),
  nakliyeciSil: (_, id) => sayfaKapat(() => { const once = Depo.al('nakliyeci', id); Depo.yaz('nakliyeci', id, { silindi: { t: Date.now() } }); bildir('Nakliyeci silindi, eski işleri duruyor', () => Depo.geriKoy([['nakliyeci', id, once]])); geri(); }),
  nsSec: (_, id) => nsSec(id),
  /* form içi */
  formKaydet: () => sayfaKapat(() => form && form.kaydet()), formBirak: () => sayfaKapat(() => { yarimSil(); form = null; geri(); }),
  yarimAc: (_, k) => git(...Depo.ayar.yarim[k].yer), yarimBirak() { yarimSil(); form = null; cizilenAlt = ''; ciz(); },
  yerSil(_, u) { const F = form.F; F[u + 'Il'] = F[u + 'Ilce'] = ''; koy($(`[data-yk="${u}"]`, form.kok), yerSec(F, u)); const i = $(`#f-${u}Yer`); if (i) i.focus(); if (form.levha) form.levha(); form.kaydetTaslak(); },
  yerSec(el, u) { const F = form.F; F[u + 'Il'] = el.dataset.il; F[u + 'Ilce'] = el.dataset.ilce; koy($(`[data-yk="${u}"]`, form.kok), yerSec(F, u)); if (form.levha) form.levha(); if (form.kaydetTaslak) form.kaydetTaslak(); const i = $(`#f-${u}Koy`, form.kok); if (!el.dataset.ilce) $('.secili', $(`[data-yk="${u}"]`, form.kok)).focus({ preventScroll: true }); else if (i) i.focus(); $('#hata').textContent = ''; },
  fGun(_, n) { const i = $('#f-tarih', form.kok); i.value = N.gunEkle(N.bugun(), +n); i.dispatchEvent(new Event('input', { bubbles: true })); },
  fMusteri(_, id) { const is = Depo.al('is', id); $('#f-musteriAd').value = is.musteriAd; $('#f-musteriTel').value = N.telYaz(is.musteriTel); koy($('#musteriO'), ''); Object.assign(form.F, formOku(form.kok)); form.kaydetTaslak(); },
  fArac(_, id) { const a = Depo.al('arac', id); Object.assign(form.F, { plaka: a.plaka, aracTip: a.tip || '', soforAd: a.soforAd || '', soforTel: a.soforTel || '' }); fGuncelle(); },
  fBilinen(_, i) { const a = bilinenAraclar(form.F.nakliyeciId)[+i]; Object.assign(form.F, { plaka: a.plaka, dorse: a.dorse || '', aracTip: N.ARAC.includes(a.tip) ? a.tip : '', soforAd: a.sofor || '', soforTel: a.tel || '' }); fGuncelle(); },
  fNakliyeci: () => nakliyeciSecSayfa(form.F), fYuzde(_, y) { form.F.komDeger = +y; fGuncelle(); },
  async fYapistir() { let m = ''; try { m = await navigator.clipboard.readText(); } catch (x) { } if (m && mesajDoldur(m)) return; const k = $('#yapistirK'); if (k) { k.hidden = false; $('#yapistirA').focus(); } },
  fOku() { const a = $('#yapistirA'); if (a && !mesajDoldur(a.value)) a.focus(); },
  async taslakSil() { form = null; await Depo.ayarYaz('taslak', undefined); cizilenAlt = ''; ciz(); },
  async rehber(el) {
    try {
      const k = (await navigator.contacts.select(['name', 'tel']))[0]; if (!k) return; const f = el.closest('form');
      if (k.name && k.name[0]) $(`[name="${el.dataset.ad}"]`, f).value = k.name[0]; if (k.tel && k.tel[0]) $(`[name="${el.dataset.tel}"]`, f).value = N.telYaz(k.tel[0]);
      $(`[name="${el.dataset.tel}"]`, f).dispatchEvent(new Event('input', { bubbles: true }));
    } catch (x) { bildir('Rehber açılamadı'); }
  },
  bolgeEkle(_, il) { form.F.bolgeler.push(il); $('#bolgeA').value = ''; koy($('#bolgeO'), ''); form.bolgeCiz(); $('#bolgeA').focus(); yarimPlan(); }, bolgeSil(_, il) { form.F.bolgeler = form.F.bolgeler.filter(b => b !== il); form.bolgeCiz(); yarimPlan(); },
  plkEkle() { ALT.nakliyeciForm.plkOku(); form.F.araclar.push({}); form.plkCiz(); $$('[data-pa=plaka]').pop().focus(); },
  /* ayarlar */
  arac: (_, id) => aracSayfa(id), aracSil: (_, id) => sayfaKapat(() => yazGeri([['arac', id, { silindi: { t: Date.now() } }]], 'Araç silindi')),
  async yedekGonder() { const s = await gonder(dosyaAd('nakliye-yedek', 'txt'), JSON.stringify(Depo.yedek()), 'text/plain'); if (s === 'vazgecti') return; yedekAlindi(); bildir(s === 'gitti' ? 'Yedek gönderildi' : 'Yedek indirildi'); },
  yedekIndir() { indir(dosyaAd('nakliye-yedek', 'txt'), JSON.stringify(Depo.yedek()), 'text/plain'); yedekAlindi(); bildir('Yedek indirildi'); },
  yedekYukle: () => $('#yedekDosya').click(),
  async excel() { const s = await gonder(dosyaAd('nakliye-isler', 'csv'), excelYap(), 'text/csv'); if (s !== 'vazgecti') bildir(s === 'gitti' ? 'Dosya gönderildi' : 'Dosya indirildi'); },
  ornekSil() { Depo.ornekleriSil(); bildir('Örnek kayıtlar silindi'); },
  async kur() { if (!kurOlay) return; kurOlay.prompt(); await kurOlay.userChoice; kurOlay = null; ciz(); },
  async basla(_, ornekli) { await Depo.ayarYaz('basladi', 1); if (ornekli) await Depo.yazHepsi(ORNEK()); cizilenSekme = ''; ciz(); }
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-e]'); if (!el || el.disabled) return;
  if (el.type !== 'submit') e.preventDefault();
  EYLEM[el.dataset.e](el, el.dataset.id);
});

/* ================= çizim ================= */
function karsila() {
  koy($('#karsila'), h`<div><h1>Nakliye Takip</h1>${levha({ kim: 'pas', nakliyeciId: 1, cIl: 'Bursa', cIlce: 'Nilüfer', vIl: 'Van', vIlce: 'Erciş', vKoy: 'Çelebibağı' }, 'buyuk')}${plaka('65 AB 123', 'iri')}
    <p>İşleri, pasladığın nakliyecileri, plakaları ve komisyonları tek yerde tutar. Kayıtlar yalnız bu telefonda durur.</p>
    <div class="alt-alta"><button class="ana" data-e="basla">Boş başla</button><button data-e="basla" data-id="1">Örnek kayıtlarla dene</button></div></div>`);
}
const genis = matchMedia('(min-width:1080px)');
const arkaKapat = () => { const k = !!E.alt && !genis.matches; $('main').inert = k; $('#alt').inert = k; };
genis.addEventListener('change', arkaKapat);
function ciz() {
  const ilk = !Depo.ayar.basladi && !isler().length;
  $('#karsila').hidden = !ilk; document.body.classList.toggle('ilk', ilk); if (ilk) { karsila(); return; }
  document.body.classList.toggle('altAcik', !!E.alt); arkaKapat();
  if (cizilenSekme !== E.sekme) { koy(ana, SEKME[E.sekme].iskelet()); cizilenSekme = E.sekme; if (SEKME[E.sekme].bagla) SEKME[E.sekme].bagla(); }
  SEKME[E.sekme].doldur();
  const uyar = Depo.hata ? 'Son değişiklik telefona yazılamadı. Telefonda yer aç, sonra yedek al.' : !Depo.saklaniyor ? 'Burada kayıtlar saklanmıyor, sayfa kapanınca silinir. Yalnız denemek için kullan.' : '';
  $('#uyari').hidden = !uyar; $('#uyari').textContent = uyar;
  $('#ornekS').hidden = !Depo.ornekVar();
  $$('#alt [data-id]').forEach(b => { if (b.dataset.id === E.sekme) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  const an = E.alt ? E.alt.join('|') : '';
  if (!E.alt) { if (cizilenAlt) { koy(yan, ''); cizilenAlt = ''; } return; }
  const A = ALT[E.alt[0]], yeni = an !== cizilenAlt;
  if (!yeni && A.form) return;
  if (!yeni && yan.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
  if (A.form && E.alt[1] && !Depo.al(E.alt[0] === 'nakliyeciForm' ? 'nakliyeci' : 'is', E.alt[1])) { geri(); return; }
  const ic = document.createElement('div'); ic.className = yeni ? 'ic yeni' : 'ic'; koy(ic, A.ciz(...E.alt.slice(1)));
  const y = yan.scrollTop; yan.replaceChildren(ic); cizilenAlt = an; if (A.bagla) A.bagla(ic, ...E.alt.slice(1));
  if (yeni) { sonGecis = performance.now(); yan.scrollTop = 0; const b = $('h1', ic); if (b) b.focus({ preventScroll: true }); } else yan.scrollTop = y;
}
Depo.dinle(() => { if (!form) ciz(); else if (!E.alt) ciz(); });

Depo.ac().then(() => {
  sonAl(); const s = history.state;
  if (s && SEKME[s.sekme]) { E.sekme = s.sekme; E.alt = s.alt && ALT[s.alt[0]] ? s.alt : null; }
  if (s && s.sayfa) history.back(); else history.replaceState({ sekme: E.sekme, alt: E.alt }, '');
  document.body.classList.remove('yukleniyor'); ciz();
  /* Gece yarısı geçince veya telefona dönünce "bugün" yenilenir. */
  let gun = N.bugun(); const bak = () => { if (document.visibilityState === 'visible' && N.bugun() !== gun) { gun = N.bugun(); cizilenSekme = ''; if (!form) ciz(); } };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') sonYaz(); else sonSil(); bak(); }); setInterval(bak, 60000);
});

if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !window.TEK_DOSYA) {
  const vardi = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').catch(() => { });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (vardi) bildir('Uygulama yenilendi, bir sonraki açılışta yeni hali gelir'); });
}
})();
