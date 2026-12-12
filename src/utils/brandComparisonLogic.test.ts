import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PROCEDURES_DATABASE } from '../data/vonixxDatabase';
import { AREA_BRAND_COMPARISONS } from '../data/brandComparisonData';
import {
  getBrandComparisonForProcedure,
  getDefaultSubComparisonId,
  getTierSummaryStats,
} from './brandComparisonLogic';

const isValidImageHeader = (buf: Buffer): boolean => {
  if (buf.length < 12) return false;
  const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isWebp =
    buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
  return isPng || isJpeg || isWebp;
};

test('every car area procedure has a 3-tier side-by-side brand comparison', () => {
  assert.equal(AREA_BRAND_COMPARISONS.length, PROCEDURES_DATABASE.length);
  for (const proc of PROCEDURES_DATABASE) {
    const comp = getBrandComparisonForProcedure(proc.id);
    assert.ok(comp, `Missing brand comparison for procedure ${proc.id}`);
    assert.ok(comp.subComparisons.length >= 1, `No subComparisons for ${proc.id}`);
    for (const sub of comp.subComparisons) {
      assert.equal(sub.options.length, 3, `Expected strictly 3 side-by-side options in ${sub.subId}`);
      assert.deepEqual(
        sub.options.map((o) => o.tier),
        ['economico', 'equilibrio', 'premium'],
        `Unexpected tier order in ${sub.subId}`
      );
      for (const opt of sub.options) {
        assert.ok(opt.brand.length > 0);
        assert.ok(opt.productName.length > 0);
        assert.ok(opt.priceRange.length > 0);
        assert.ok(opt.costPerCar.length > 0);
        assert.ok(
          opt.imagePath && opt.imagePath.startsWith('/imagens/'),
          `Missing required imagePath for ${sub.subId} (${opt.tier}): ${opt.productName}`
        );
        const fullPath = path.join(process.cwd(), 'public', opt.imagePath.replace(/^\//, ''));
        assert.ok(fs.existsSync(fullPath), `Missing image asset ${opt.imagePath}`);
        const buf = fs.readFileSync(fullPath);
        assert.ok(isValidImageHeader(buf), `Invalid image header for ${opt.imagePath}`);
      }
    }
  }
});

test('getDefaultSubComparisonId smartly selects matching sub-tab for search queries', () => {
  assert.equal(
    getDefaultSubComparisonId('rodas-caixa-chassi', 'caixa de roda'),
    'caixa-de-roda'
  );
  assert.equal(
    getDefaultSubComparisonId('rodas-caixa-chassi', 'pneu marrom'),
    'rodas-pneus'
  );
  assert.equal(
    getDefaultSubComparisonId('vidros-chuva-acida', 'chuva ácida'),
    'vidros-chuva-acida'
  );
  assert.equal(
    getDefaultSubComparisonId('vidros-chuva-acida', 'limpa vidro glazy'),
    'vidros-limpeza'
  );
  assert.equal(
    getDefaultSubComparisonId('protecao-brilho', 'vitrificador'),
    'protecao-vitrificacao'
  );
  assert.equal(getDefaultSubComparisonId('motor-detalhamento', ''), 'motor-completo');
});

test('getTierSummaryStats aggregates defaults and overrides accurately', () => {
  const defaultStats = getTierSummaryStats({});
  assert.equal(defaultStats.totalAreas, 10);
  assert.equal(defaultStats.equilibrio, 10);
  assert.equal(defaultStats.economico, 0);
  assert.equal(defaultStats.premium, 0);

  const mixedStats = getTierSummaryStats({
    'rodas-caixa-chassi': 'economico',
    'vidros-chuva-acida': 'premium',
  });
  assert.equal(mixedStats.economico, 1);
  assert.equal(mixedStats.premium, 1);
  assert.equal(mixedStats.equilibrio, 8);
});
