import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLocalProductDraft,
  createEmptyCustomProductDraft,
  customProductToProItem,
  customProductToVonixxItem,
  detectAddProductIntent,
  finalizeCustomProduct,
  mergeUniqueCustomProducts,
  normalizeAiProductPayload,
  validateCustomProductDraft,
} from './customProductsLogic';

test('detectAddProductIntent catches Portuguese add-product commands and ignores normal questions', () => {
  const r1 = detectAddProductIntent('Adiciona o produto Vonixx Makker 500ml no estoque');
  assert.equal(r1.isAddIntent, true);
  assert.equal(r1.productQuery, 'Vonixx Makker 500ml');

  const r2 = detectAddProductIntent('cadastra Protelim Multi Ecco 5L nos produtos');
  assert.equal(r2.isAddIntent, true);
  assert.equal(r2.productQuery, 'Protelim Multi Ecco 5L');

  const r3 = detectAddProductIntent('coloca o CarPro IronX com imagem');
  assert.equal(r3.isAddIntent, true);
  assert.equal(r3.productQuery, 'CarPro IronX');

  const q1 = detectAddProductIntent('Posso misturar V-Mol com Izer no mesmo borrifador?');
  assert.equal(q1.isAddIntent, false);

  const q2 = detectAddProductIntent('Como tirar chuva ácida de retrovisor sem risco?');
  assert.equal(q2.isAddIntent, false);
});

test('normalizeAiProductPayload maps fields, enums, area category, and 5L detection cleanly', () => {
  const draft = normalizeAiProductPayload(
    {
      brand: 'Easytech',
      name: 'Melancia Shampoo',
      volume: '5L',
      areaId: 'lataria',
      phType: 'neutro',
      dilution: '1:400 (Snow Foam)',
      quickAction: 'Shampoo neutro super concentrado de alto brilho',
      whereToUse: 'Lataria, vidros e carros vitrificados',
      role: 'Lubrificação elevada para lavagem sem riscos.',
      avgPriceRange: 'R$ 95 – R$ 130',
      imagePath: 'https://example.com/melancia.jpg',
      bottleStyle: {
        bodyColor: '#18181b',
        labelAccent: '#ec4899',
        capColor: '#111111',
        bottleShape: 'gallon',
      },
    },
    'Easytech Melancia 5L'
  );

  assert.equal(draft.brand, 'Easytech');
  assert.equal(draft.isGallon5L, true);
  assert.equal(draft.packageType, 'gallon');
  assert.equal(draft.relatedCategory, 'Lataria');
  assert.equal(draft.relatedProcedureId, 'lavagem-lataria');
  assert.equal(draft.bottleStyle.labelAccent, '#ec4899');
  assert.equal(draft.imagePath, 'https://example.com/melancia.jpg');
});

test('validateCustomProductDraft enforces required fields without silent fallbacks', () => {
  const empty = createEmptyCustomProductDraft();
  const res = validateCustomProductDraft(empty);
  assert.equal(res.valid, false);
  assert.ok(res.errors.length >= 2);

  const validDraft = {
    ...empty,
    brand: 'Vonixx',
    name: 'Makker',
    quickAction: 'Maquiador de pintura que mascara micro-riscos',
    whereToUse: 'Pintura automotiva limpa e seca',
  };
  assert.equal(validateCustomProductDraft(validDraft).valid, true);
});

test('custom product adapts identically to VonixxCatalogItem and ProDetailerProduct and deduplicates', () => {
  const draft = normalizeAiProductPayload(
    {
      brand: 'Vonixx',
      name: 'Makker',
      volume: '500ml',
      areaId: 'lataria',
      phType: 'acabamento',
      dilution: 'Pronto Uso',
      quickAction: 'Maquiador automotivo para pintura',
      whereToUse: 'Lataria com micro-riscos',
      role: 'Preenche imperfeições leves e intensifica brilho.',
    },
    'Vonixx Makker'
  );

  const finalized = finalizeCustomProduct(draft);
  const vonixxView = customProductToVonixxItem(finalized);
  const proView = customProductToProItem(finalized);

  assert.equal(vonixxView.id, finalized.id);
  assert.equal(vonixxView.isCustom, true);
  assert.equal(vonixxView.relatedCategory, 'Lataria');
  assert.equal(proView.areaId, 'lataria');
  assert.equal(proView.brand, 'Vonixx');
  assert.equal(proView.isCustom, true);

  const merged1 = mergeUniqueCustomProducts([], finalized);
  assert.equal(merged1.length, 1);

  const duplicate = finalizeCustomProduct(draft);
  const merged2 = mergeUniqueCustomProducts(merged1, duplicate);
  assert.equal(merged2.length, 1);
  assert.equal(merged2[0].id, duplicate.id);
});

test('supports ANY non-Vonixx brand without coercing to Vonixx and exposes it in dynamic brand filters', async () => {
  const { filterProCatalog, getAvailableProBrands } = await import('./proCatalogLogic');

  const emptyDraft = createEmptyCustomProductDraft();
  assert.equal(emptyDraft.brand, '');

  const draft = normalizeAiProductPayload(
    {
      brand: "Meguiar's",
      name: 'Gold Class Shampoo',
      volume: '473ml',
      areaId: 'lataria',
      phType: 'neutro',
      dilution: '1:128',
      quickAction: 'Shampoo condicionador que limpa e realça o brilho',
      whereToUse: 'Pintura automotiva',
      role: 'Lubrificação premium para lavagem segura.',
    },
    "Meguiar's Gold Class Shampoo"
  );

  const finalized = finalizeCustomProduct(draft);
  const proItem = customProductToProItem(finalized);
  const vonixxItem = customProductToVonixxItem(finalized);

  assert.equal(proItem.brand, "Meguiar's");
  assert.equal(proItem.displayBrand, "Meguiar's");
  assert.equal(vonixxItem.brand, "Meguiar's");
  assert.equal(vonixxItem.name, "Meguiar's Gold Class Shampoo");

  const brands = getAvailableProBrands([proItem]);
  assert.ok(brands.includes("Meguiar's"));

  const onlyMeguiars = filterProCatalog([proItem], {
    areaId: 'todas',
    brand: "Meguiar's",
  });
  assert.equal(onlyMeguiars.length, 1);

  const onlyVonixx = filterProCatalog([proItem], {
    areaId: 'todas',
    brand: 'Vonixx',
  });
  assert.equal(onlyVonixx.length, 0);
});

test('buildLocalProductDraft works offline for any brand, 5L gallons, and built-in catalog products', () => {
  const meg = buildLocalProductDraft("Meguiar's Gold Class Shampoo 473ml");
  assert.equal(meg.draft.brand, "Meguiar's");
  assert.match(meg.draft.name, /Gold Class/i);
  assert.equal(meg.draft.volume, '473ml');
  assert.equal(meg.draft.phType, 'neutro');
  assert.equal(meg.draft.areaId, 'lataria');
  assert.equal(validateCustomProductDraft(meg.draft).valid, true);

  const sandet = buildLocalProductDraft('Sandet Limpa Baú 5L');
  assert.equal(sandet.draft.brand, 'Sandet');
  assert.equal(sandet.draft.volume, '5L');
  assert.equal(sandet.draft.isGallon5L, true);
  assert.equal(sandet.draft.packageType, 'gallon');
  assert.equal(validateCustomProductDraft(sandet.draft).valid, true);

  const vmol = buildLocalProductDraft('Vonixx V-Mol 500ml');
  assert.equal(vmol.matchedCatalog, true);
  assert.equal(vmol.draft.brand, 'Vonixx');
  assert.ok(vmol.draft.imagePath.length > 0, 'Catalog match should preserve real bottle image');
});
