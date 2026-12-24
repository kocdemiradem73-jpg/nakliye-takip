/* İlk açılışta denemek isteyenler için örnek kayıtlar. Hepsi uydurmadır ve tek dokunuşla silinir. */
var ORNEK = function () {
  'use strict';
  var g = function (n) { return N.gunEkle(N.bugun(), n); }, gun = 864e5, simdi = Date.now(), l = [], no = 1;
  function nak(id, a) { l.push(['nakliyeci', 'nak_ornek' + id, Object.assign({ ornek: true }, a)]); }
  function is(id, a) {
    var y = simdi - (a.once || 1) * gun; delete a.once;
    l.push(['is', 'is_ornek' + id, Object.assign({ ornek: true, no: no++, olusturma: y }, a, a.durum === 'bitti' ? { zBitti: { t: new Date(a.tarih + 'T18:00').getTime() } } : {})]);
  }
  function od(id, isId, yon, tutar, tarih, yontem, aciklama) { l.push(['odeme', 'od_ornek' + id, { ornek: true, isId: 'is_ornek' + isId, yon: yon, tutar: tutar, tarih: tarih, yontem: yontem || '', aciklama: aciklama || '' }]); }
  nak(1, { ad: 'Doğu Yolu Nakliyat', yetkili: 'Hasan', tel: '0500 000 00 01', il: 'Van', ilce: 'İpekyolu', bolgeler: ['Bursa', 'İstanbul', 'Ankara'], aracTipleri: ['Kamyon', '10 teker'], araclar: [{ plaka: '65 AB 123', tip: '10 teker', sofor: 'Cemal Kaya', tel: '0500 000 00 02' }] });
  nak(2, { ad: 'Ege Taşıma', yetkili: 'Murat', tel: '0500 000 00 03', il: 'İzmir', bolgeler: ['*'], aracTipleri: ['Kamyonet', 'Kamyon'], araclar: [{ plaka: '35 CDE 45', tip: 'Kamyon', sofor: 'Murat Şen', tel: '0500 000 00 03' }] });
  nak(3, { ad: 'Yıldız Lojistik', tel: '0500 000 00 04', il: 'Bursa', ilce: 'İnegöl', bolgeler: ['Erzurum', 'Trabzon', 'Van'], aracTipleri: ['TIR', 'Kırkayak'], araclar: [] });
  nak(4, { ad: 'Karadeniz Kardeşler', tel: '0500 000 00 05', il: 'Trabzon', bolgeler: ['Bursa', 'İstanbul'], aracTipleri: ['Kamyon'], araclar: [], not: 'Yayla köylerine çıkıyor.' });
  l.push(['arac', 'arac_ornek1', { ornek: true, plaka: '16 KLM 78', tip: 'Kamyon', soforAd: 'Selim Aydın', soforTel: '0500 000 00 06' }]);
  is(1, { once: 40, durum: 'bitti', kim: 'biz', musteriAd: 'Nurcan Aksoy', musteriTel: '0500 000 00 11', cIl: 'Bursa', cIlce: 'Osmangazi', vIl: 'Eskişehir', vIlce: 'Tepebaşı', tarih: g(-36), tur: 'ev', esya: '2+1', fiyat: 24000, plaka: '16 KLM 78', soforAd: 'Selim Aydın' });
  od(1, 1, 'musteriden', 24000, g(-36), 'Nakit'); od(2, 1, 'gider', 6200, g(-36), '', 'Yakıt');
  is(2, { once: 38, durum: 'bitti', kim: 'pas', musteriAd: 'Serkan Uçar', musteriTel: '0500 000 00 12', cIl: 'İzmir', cIlce: 'Bornova', vIl: 'Bursa', vIlce: 'Nilüfer', tarih: g(-33), tur: 'ev', esya: '3+1', fiyat: 38000, komTip: 'yuzde', komDeger: 10, tahsil: 'nakliyeci', nakliyeciId: 'nak_ornek2', nakliyeciAd: 'Ege Taşıma', plaka: '35 CDE 45', aracTip: 'Kamyon', soforAd: 'Murat Şen', soforTel: '0500 000 00 03', puan: 5 });
  od(3, 2, 'nakliyeciden', 3800, g(-31), 'Havale');
  is(3, { once: 14, durum: 'bitti', kim: 'pas', musteriAd: 'Emine Polat', musteriTel: '0500 000 00 13', cIl: 'Bursa', cIlce: 'İnegöl', vIl: 'Erzurum', vIlce: 'Oltu', vKoy: 'Merkez mahallesi', tarih: g(-9), tur: 'ev', esya: '3+1, beyaz eşya dahil', fiyat: 62000, komTip: 'tutar', komDeger: 7000, tahsil: 'nakliyeci', nakliyeciId: 'nak_ornek3', nakliyeciAd: 'Yıldız Lojistik', plaka: '16 PRS 90', aracTip: 'Kırkayak', soforAd: 'Yusuf Er', soforTel: '0500 000 00 07', puan: 4 });
  od(4, 3, 'musteriden', 2000, g(-12), 'Havale', 'Kapora');
  is(4, { once: 12, durum: 'bitti', kim: 'biz', musteriAd: 'Orhan Mobilya', musteriTel: '0500 000 00 14', cIl: 'Bursa', cIlce: 'İnegöl', vIl: 'Ankara', vIlce: 'Çankaya', tarih: g(-6), tur: 'yuk', esya: '14 parça koltuk takımı', fiyat: 28500, plaka: '16 KLM 78', soforAd: 'Selim Aydın' });
  od(5, 4, 'musteriden', 15000, g(-6), 'Havale'); od(6, 4, 'gider', 7400, g(-6), '', 'Yakıt ve otoyol');
  is(5, { once: 6, durum: 'yolda', kim: 'pas', musteriAd: 'Hüseyin Tan', musteriTel: '0500 000 00 15', cIl: 'Bursa', cIlce: 'Nilüfer', cKat: '3', cAsansor: 'yok', vIl: 'Van', vIlce: 'Erciş', vKoy: 'Çelebibağı', tarih: g(-1), saat: '09:00', tur: 'ev', esya: '3+1', fiyat: 68000, komTip: 'yuzde', komDeger: 10, tahsil: 'nakliyeci', nakliyeciId: 'nak_ornek1', nakliyeciAd: 'Doğu Yolu Nakliyat', plaka: '65 AB 123', aracTip: '10 teker', soforAd: 'Cemal Kaya', soforTel: '0500 000 00 02' });
  od(7, 5, 'musteriden', 3000, g(-3), 'Havale', 'Kapora');
  is(6, { once: 4, durum: 'onay', kim: 'biz', musteriAd: 'Ayten Güler', musteriTel: '0500 000 00 16', cIl: 'Bursa', cIlce: 'Mudanya', vIl: 'Balıkesir', vIlce: 'Bandırma', tarih: g(0), saat: '13:30', tur: 'parca', esya: 'Buzdolabı, çamaşır makinesi, 10 koli', fiyat: 9500, plaka: '16 KLM 78', soforAd: 'Selim Aydın', soforTel: '0500 000 00 06' });
  is(7, { once: 3, durum: 'onay', kim: 'pas', musteriAd: 'Kemal Ateş', musteriTel: '0500 000 00 17', cIl: 'Bursa', cIlce: 'Yıldırım', vIl: 'Trabzon', vIlce: 'Maçka', vKoy: 'Yazlık köyü', tarih: g(1), saat: '08:00', tur: 'ev', esya: '2+1', fiyat: 54000, komTip: 'net', komDeger: 47000, tahsil: 'biz', nakliyeciId: 'nak_ornek4', nakliyeciAd: 'Karadeniz Kardeşler' });
  od(8, 7, 'musteriden', 10000, g(-2), 'Havale', 'Kapora');
  is(8, { once: 1, durum: 'onay', kim: '', musteriAd: 'Gülay Demir', musteriTel: '0500 000 00 18', cIl: 'İstanbul', cIlce: 'Pendik', vIl: 'Bursa', vIlce: 'Gürsu', tarih: g(4), tur: 'ev', esya: '1+1', fiyat: 21000 });
  is(9, { once: 3, durum: 'teklif', kim: '', musteriAd: 'Tolga Sezer', musteriTel: '0500 000 00 19', cIl: 'Bursa', cIlce: 'Karacabey', vIl: 'Antalya', vIlce: 'Serik', vKoy: 'Belek', tarih: g(9), tur: 'ofis', esya: '6 masa, dolaplar, evrak kolileri', fiyat: 47000 });
  return l;
};
