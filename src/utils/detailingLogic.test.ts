import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDilution,
  filterProcedures,
  calculateWashProgress,
  buildWorkbenchSummary,
  detectRecommendedSoilLevelForQuery,
  filterProductsCatalog,
  filterEquipmentCatalog,
} from './detailingLogic';
import {
  PROCEDURES_DATABASE,
  WASH_ORDER_STEPS,
  VONIXX_PRODUCTS_CATALOG,
  EQUIPMENT_CATALOG,
} from '../data/vonixxDatabase';

test('calculateDilution computes exact product and water ml for standard Vonixx ratios', () => {
  const res500_1_5 = calculateDilution(500, 5);
  assert.equal(res500_1_5.productMl, 100);
  assert.equal(res500_1_5.waterMl, 400);
  assert.equal(res500_1_5.formattedSummary, 'Coloque 100 ml de produto + 400 ml de água');

  const res1000_1_10 = calculateDilution(1000, 10);
  assert.equal(res1000_1_10.productMl, 100);
  assert.equal(res1000_1_10.waterMl, 900);
  assert.equal(res1000_1_10.formattedSummary, 'Coloque 100 ml de produto + 900 ml de água');

  const res1000_1_20 = calculateDilution(1000, 20);
  assert.equal(res1000_1_20.productMl, 50);
  assert.equal(res1000_1_20.waterMl, 950);

  const res5000_1_400 = calculateDilution(5000, 400);
  assert.equal(res5000_1_400.productMl, 12.5);
  assert.equal(res5000_1_400.waterMl, 4987.5);
  assert.equal(res5000_1_400.formattedSummary, 'Coloque 12,5 ml de produto + 4987,5 ml de água');
});

test('filterProcedures filters by area and symptom keywords with accent insensitivity', () => {
  const all = filterProcedures(PROCEDURES_DATABASE, {
    category: 'Todos',
    searchQuery: '',
    onlyFavorites: false,
    favoriteIds: [],
  });
  assert.equal(all.length, 10);

  // Search by symptom "chuva ácida" or "chuva acida"
  const acidRain = filterProcedures(PROCEDURES_DATABASE, {
    category: 'Todos',
    searchQuery: 'chuva ácida',
    onlyFavorites: false,
    favoriteIds: [],
  });
  assert.equal(acidRain.length, 1);
  assert.equal(acidRain[0].id, 'vidros-chuva-acida');

  // Search by symptom "piche"
  const tar = filterProcedures(PROCEDURES_DATABASE, {
    category: 'Todos',
    searchQuery: 'piche',
    onlyFavorites: false,
    favoriteIds: [],
  });
  assert.equal(tar.length, 1);
  assert.equal(tar[0].id, 'sos-manchas-problemas');

  // Search by area "teto"
  const headliner = filterProcedures(PROCEDURES_DATABASE, {
    category: 'Todos',
    searchQuery: 'teto',
    onlyFavorites: false,
    favoriteIds: [],
  });
  assert.equal(headliner.length, 1);
  assert.equal(headliner[0].id, 'vapor-e-extratora');

  // Search by favorites ("Minha Bancada")
  const favs = filterProcedures(PROCEDURES_DATABASE, {
    category: 'Todos',
    searchQuery: '',
    onlyFavorites: true,
    favoriteIds: ['motor-detalhamento', 'bancos-de-couro'],
  });
  assert.equal(favs.length, 2);
});

test('detectRecommendedSoilLevelForQuery identifies heavy or light mode based on symptom', () => {
  const glassProc = PROCEDURES_DATABASE.find((p) => p.id === 'vidros-chuva-acida')!;
  assert.equal(detectRecommendedSoilLevelForQuery(glassProc, 'chuva ácida'), 'heavy');
  assert.equal(detectRecommendedSoilLevelForQuery(glassProc, 'prizm'), 'heavy');
  assert.equal(detectRecommendedSoilLevelForQuery(glassProc, 'glazy'), 'light');

  const sosProc = PROCEDURES_DATABASE.find((p) => p.id === 'sos-manchas-problemas')!;
  assert.equal(detectRecommendedSoilLevelForQuery(sosProc, 'piche'), 'light');
  assert.equal(detectRecommendedSoilLevelForQuery(sosProc, 'vômito'), 'heavy');
});

test('calculateWashProgress computes percentage and completion state', () => {
  assert.equal(WASH_ORDER_STEPS.length, 8);
  const progressHalf = calculateWashProgress([1, 2, 3, 4], 8);
  assert.equal(progressHalf.percentage, 50);
  assert.equal(progressHalf.isAllDone, false);

  const progressFull = calculateWashProgress([1, 2, 3, 4, 5, 6, 7, 8], 8);
  assert.equal(progressFull.percentage, 100);
  assert.equal(progressFull.isAllDone, true);
});

test('buildWorkbenchSummary consolidates unique products and equipments across favorited cards', () => {
  const summary = buildWorkbenchSummary(
    PROCEDURES_DATABASE,
    ['lataria-lavagem', 'vidros-chuva-acida'],
    {
      'lataria-lavagem': 'light',
      'vidros-chuva-acida': 'heavy',
    }
  );
  assert.equal(summary.selectedProcedures.length, 2);
  const productNames = summary.uniqueProducts.map((p) => p.name);
  assert.ok(productNames.includes('V-Floc'));
  assert.ok(productNames.includes('Prizm'));
});

test('filterProductsCatalog returns all 32 products and filters by function, surface, or pH', () => {
  assert.equal(VONIXX_PRODUCTS_CATALOG.length, 32);
  assert.ok(VONIXX_PRODUCTS_CATALOG.every((p) => p.quickAction.length > 10 && p.whereToUse.length > 3));

  const plastics = filterProductsCatalog(VONIXX_PRODUCTS_CATALOG, {
    query: 'renova plásticos',
    phFilter: 'all',
  });
  assert.ok(plastics.some((p) => p.id === 'intense'));

  const acidOnly = filterProductsCatalog(VONIXX_PRODUCTS_CATALOG, {
    query: '',
    phFilter: 'acido',
  });
  assert.equal(acidOnly.length, 1);
  assert.equal(acidOnly[0].id, 'prizm');

  const piche = filterProductsCatalog(VONIXX_PRODUCTS_CATALOG, {
    query: 'piche',
    phFilter: 'all',
  });
  assert.equal(piche.length, 1);
  assert.equal(piche[0].id, 'strike');
});

test('EQUIPMENT_CATALOG and all procedures provide valid equipment images and filter by area or tool', () => {
  assert.equal(EQUIPMENT_CATALOG.length, 24);
  assert.ok(
    EQUIPMENT_CATALOG.every(
      (eq) => eq.imagePath.startsWith('/') && eq.usage.length > 15 && eq.area.length > 0
    )
  );

  // Every equipment across all 9 procedures (light and heavy) must carry imagePath and usage
  for (const proc of PROCEDURES_DATABASE) {
    for (const eq of [...proc.lightMode.equipments, ...proc.heavyMode.equipments]) {
      assert.ok(eq.imagePath.startsWith('/'), `Missing imagePath on ${proc.id} -> ${eq.name}`);
      assert.ok(eq.usage.length > 10, `Missing usage on ${proc.id} -> ${eq.name}`);
    }
  }

  const wheelWell = filterEquipmentCatalog(EQUIPMENT_CATALOG, {
    query: 'caixa de roda',
    areaFilter: 'Todos',
  });
  assert.ok(wheelWell.some((eq) => eq.id === 'escova-caixa-roda'));

  const upholstery = filterEquipmentCatalog(EQUIPMENT_CATALOG, {
    query: 'estofado',
    areaFilter: 'Estofados & Vapor',
  });
  assert.ok(upholstery.some((eq) => eq.id === 'escova-rotativa-estofado'));
  assert.ok(upholstery.some((eq) => eq.id === 'extratora'));

  const engineTools = filterEquipmentCatalog(EQUIPMENT_CATALOG, {
    query: 'motor',
    areaFilter: 'Motor',
  });
  assert.ok(engineTools.some((eq) => eq.id === 'pincel-motor-quimicos'));
});

test('filterProcedures returns only the exact subject procedure without cross-card noise', () => {
  const cases: [string, string][] = [
    ['motor', 'motor-detalhamento'],
    ['couro', 'bancos-de-couro'],
    ['rodas', 'rodas-caixa-chassi'],
    ['caixa de roda', 'rodas-caixa-chassi'],
    ['estofado', 'vapor-e-extratora'],
    ['lataria', 'lataria-lavagem'],
    ['mofo', 'sos-manchas-problemas'],
    ['cigarro', 'vapor-e-extratora'],
    ['escapamento', 'chassi-por-baixo'],
    ['por baixo', 'chassi-por-baixo'],
  ];

  for (const [query, expectedId] of cases) {
    const res = filterProcedures(PROCEDURES_DATABASE, {
      category: 'Todos',
      searchQuery: query,
      onlyFavorites: false,
      favoriteIds: [],
    });
    assert.equal(res.length, 1, `Expected exactly 1 result for "${query}", got ${res.map((r) => r.id).join(', ')}`);
    assert.equal(res[0].id, expectedId);
  }

  // Verify auto soil-level recommendation for estofado, caixa de roda, and teto
  const vaporProc = PROCEDURES_DATABASE.find((p) => p.id === 'vapor-e-extratora')!;
  assert.equal(detectRecommendedSoilLevelForQuery(vaporProc, 'estofado'), 'heavy');
  assert.equal(detectRecommendedSoilLevelForQuery(vaporProc, 'teto'), 'light');

  const rodasProc = PROCEDURES_DATABASE.find((p) => p.id === 'rodas-caixa-chassi')!;
  assert.equal(detectRecommendedSoilLevelForQuery(rodasProc, 'caixa de roda'), 'heavy');
});



