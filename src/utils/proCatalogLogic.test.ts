import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  PRO_BRANDS,
  PRO_CATALOG_AREAS,
  PRO_DETAILER_CATALOG,
  ProAreaId,
} from '../data/proDetailerCatalog';
import {
  buildGoogleSearchUrl,
  buildYouTubeReviewUrl,
  filterProCatalog,
  getProCatalogStats,
  getProProductsForProcedure,
} from './proCatalogLogic';

const isValidImageHeader = (buf: Buffer): boolean => {
  if (buf.length < 12) return false;
  const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isWebp =
    buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
  return isPng || isJpeg || isWebp;
};

test('all 8 required car areas exist and each has 4 to 6 real Brazilian pro products', () => {
  const requiredAreas: ProAreaId[] = [
    'caixa-de-roda',
    'pneus',
    'lataria',
    'motor',
    'vidros',
    'plasticos-internos',
    'couro',
    'extratora',
  ];

  assert.equal(PRO_CATALOG_AREAS.length, 8);
  for (const areaId of requiredAreas) {
    const areaProducts = PRO_DETAILER_CATALOG.filter((p) => p.areaId === areaId);
    assert.ok(
      areaProducts.length >= 4 && areaProducts.length <= 6,
      `Area ${areaId} should have 4 to 6 products, found ${areaProducts.length}`
    );
  }
});

test('all 8 requested professional brands are represented and 5L gallons are prioritized', () => {
  for (const brand of PRO_BRANDS) {
    const count = PRO_DETAILER_CATALOG.filter((p) => p.brand === brand).length;
    assert.ok(count >= 1, `Brand ${brand} has no products in PRO_DETAILER_CATALOG`);
  }

  const stats = getProCatalogStats();
  assert.ok(stats.gallons5LCount >= 20, `Expected at least 20 5L gallons, found ${stats.gallons5LCount}`);
  assert.ok(stats.socialHitsCount >= 30, `Expected social viral tags on key products`);
});

test('every product in PRO_DETAILER_CATALOG has a verified local photo with valid image header', () => {
  for (const prod of PRO_DETAILER_CATALOG) {
    assert.ok(
      prod.imagePath.startsWith('/imagens/'),
      `Invalid imagePath for ${prod.id}: ${prod.imagePath}`
    );
    const fullPath = path.join(process.cwd(), 'public', prod.imagePath.replace(/^\//, ''));
    assert.ok(fs.existsSync(fullPath), `Missing asset on disk for ${prod.id}: ${prod.imagePath}`);
    const buf = fs.readFileSync(fullPath);
    assert.ok(isValidImageHeader(buf), `Corrupt image header for ${prod.id}: ${prod.imagePath}`);
  }
});

test('buildGoogleSearchUrl and buildYouTubeReviewUrl generate valid encoded search URLs', () => {
  const googleUrl = buildGoogleSearchUrl('Easytech', 'Pluri APC Concentrado 5L');
  assert.ok(googleUrl.startsWith('https://www.google.com/search?tbm=shop&q='));
  assert.ok(googleUrl.includes('Easytech'));
  assert.ok(googleUrl.includes('Pluri'));

  const ytUrl = buildYouTubeReviewUrl('Vonixx', 'V-Floc Shampoo Neutro 5L');
  assert.ok(ytUrl.startsWith('https://www.youtube.com/results?search_query=review'));
  assert.ok(ytUrl.includes('Vonixx'));
  assert.ok(ytUrl.includes('V-Floc'));

  // Does not duplicate brand if productName already contains brand
  const dedupedYt = buildYouTubeReviewUrl('Vonixx', 'Vonixx Prizm');
  assert.equal(dedupedYt.match(/Vonixx/g)?.length, 1);
});

test('filterProCatalog filters accurately by area, brand, 5L gallons, social hits, and query', () => {
  const onlyExtratora = filterProCatalog(PRO_DETAILER_CATALOG, {
    areaId: 'extratora',
    brand: 'Todas',
  });
  assert.equal(onlyExtratora.length, 6);
  assert.ok(onlyExtratora.every((p) => p.areaId === 'extratora'));

  const onlyProtelim5L = filterProCatalog(PRO_DETAILER_CATALOG, {
    areaId: 'todas',
    brand: 'Protelim',
    onlyGallons5L: true,
  });
  assert.ok(onlyProtelim5L.length >= 3);
  assert.ok(onlyProtelim5L.every((p) => p.brand === 'Protelim' && p.isGallon5L));

  const queryChuva = filterProCatalog(PRO_DETAILER_CATALOG, {
    areaId: 'todas',
    brand: 'Todas',
    query: 'chuva ácida',
  });
  assert.ok(queryChuva.length >= 2);
  assert.ok(queryChuva.some((p) => p.name.includes('Prizm')));
  assert.ok(queryChuva.some((p) => p.name.includes('SpotFree')));
});

test('getProProductsForProcedure maps rodagens and vidros cleanly', () => {
  const wheelsAndTires = getProProductsForProcedure('rodas-caixa-chassi');
  assert.equal(wheelsAndTires.length, 11); // 5 caixa de roda + 6 pneus
  const glass = getProProductsForProcedure('vidros-chuva-acida');
  assert.equal(glass.length, 5);
});
