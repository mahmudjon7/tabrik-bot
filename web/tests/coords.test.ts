import assert from 'node:assert/strict';
import { test } from 'node:test';
import { coordLink, isExactPlace, parseCoords, parseView, placeOf } from '../src/legacy/lib/coords.ts';

const P = { lat: 41.311081, lon: 69.240562 };

test('aniq nuqta havoladan topiladi', () => {
  for (const s of [
    coordLink(P),
    'https://yandex.uz/maps/?ll=60.000000,40.000000&pt=69.240562,41.311081&z=17',
    'https://yandex.uz/maps/?ll=60.1,40.1&whatshere%5Bpoint%5D=69.240562%2C41.311081',
    'https://www.google.com/maps/place/X/@40.1,60.1,17z/data=!3m1!4b1!4m5!3d41.311081!4d69.240562',
    'https://www.google.com/maps/search/41.311081,+69.240562',
    '41.311081, 69.240562',
  ]) assert.deepEqual(parseCoords(s), P, s);
});

test('xarita oynasining markazi belgilangan nuqta emas', () => {
  for (const s of ['https://yandex.uz/maps/?ll=69.240562,41.311081&z=12', 'https://www.google.com/maps/@41.311081,69.240562,12z']) {
    assert.equal(parseCoords(s), null, s);
    assert.equal(isExactPlace(s), false, s);
    assert.deepEqual(parseView(s), P, s);
  }
});

test('taxminiy havolalar qabul qilinmaydi', () => {
  for (const s of ['', 'salom', 'https://maps.google.com/?q=Tashkent', 'https://www.google.com/maps/search/?api=1&query=Oqsaroy', 'https://yandex.uz/maps/?text=Oqsaroy', 'https://yandex.uz/maps/'])
    assert.equal(isExactPlace(s), false, s);
  for (const s of ['https://maps.app.goo.gl/AbC123', 'https://yandex.uz/maps/-/CDabc', 'https://yandex.uz/maps/org/oqsaroy/123/?ll=69.1,41.1', 'https://maps.google.com/?q=Oqsaroy&ftid=0x1:0x2', 'https://2gis.uz/tashkent/firm/1'])
    assert.equal(isExactPlace(s), true, s);
});

test('oluvchiga: belgilanmagan joy chiqmaydi, eski havolalar ishlaydi', () => {
  assert.equal(placeOf(''), null);
  assert.equal(placeOf('https://maps.google.com/?q=Tashkent'), null);
  assert.deepEqual(placeOf(coordLink(P)), { point: P, link: coordLink(P) });
  const old = 'https://maps.google.com/?q=Oqsaroy+restorani';
  assert.deepEqual(placeOf(old), { point: null, link: old });
});
