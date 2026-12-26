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

test('all catalog areas exist, including a manual chassi area, with Vonixx on the fixed product areas', () => {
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

  assert.equal(PRO_CATALOG_AREAS.length, 9);
  assert.ok(PRO_CATALOG_AREAS.some((area) => area.id === 'chassi'));
  for (const areaId of requiredAreas) {
    const areaProducts = PRO_DETAILER_CATALOG.filter((p) => p.areaId === areaId);
    assert.ok(
      areaProducts.length >= 1,
      `Area ${areaId} should have at least one Vonixx product, found ${areaProducts.length}`
    );
  }
});

test('fixed professional catalog exposes only Vonixx; other brands can come from custom products', () => {
  assert.deepEqual(PRO_BRANDS, ['Vonixx']);
  assert.ok(PRO_DETAILER_CATALOG.every((product) => product.brand === 'Vonixx'));

  const stats = getProCatalogStats();
  assert.equal(stats.totalProducts, PRO_DETAILER_CATALOG.length);
  assert.equal(stats.totalBrands, 1);
  assert.ok(stats.gallons5LCount <= stats.totalProducts);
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
  assert.equal(onlyExtratora.length, 1);
  assert.ok(onlyExtratora.every((p) => p.areaId === 'extratora'));

  const onlyVonixx5L = filterProCatalog(PRO_DETAILER_CATALOG, {
    areaId: 'todas',
    brand: 'Vonixx',
    onlyGallons5L: true,
  });
  assert.ok(onlyVonixx5L.length >= 1);
  assert.ok(onlyVonixx5L.every((p) => p.brand === 'Vonixx' && p.isGallon5L));

  const queryChuva = filterProCatalog(PRO_DETAILER_CATALOG, {
    areaId: 'todas',
    brand: 'Todas',
    query: 'chuva ácida',
  });
  assert.ok(queryChuva.length >= 1);
  assert.ok(queryChuva.some((p) => p.name.includes('Prizm')));
});

test('getProProductsForProcedure maps rodagens and vidros cleanly', () => {
  const wheelsAndTires = getProProductsForProcedure('rodas-caixa-chassi');
  assert.equal(wheelsAndTires.length, 4); // produtos Vonixx fixos de caixa de roda e pneus
  const glass = getProProductsForProcedure('vidros-chuva-acida');
  assert.equal(glass.length, 2);
});
