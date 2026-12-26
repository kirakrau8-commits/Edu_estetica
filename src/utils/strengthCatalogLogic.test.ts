import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { VS_CODE_NAV_TREE } from '../data/navigationTree';
import { STRENGTH_CATALOG_TOPICS } from '../data/strengthCatalogData';
import {
  getBreadcrumbPath,
  getStrengthTopicById,
  groupProductsByStrength,
  getTopicProductsForSubtopic,
  searchStrengthCatalog,
  findNavFolderForView,
} from './strengthCatalogLogic';

test('navigation tree has the current folders and resolves valid breadcrumbs', () => {
  const folderLabels = VS_CODE_NAV_TREE.map((f) => f.label);
  assert.deepEqual(folderLabels, [
    'Visão Geral',
    'Áreas do Veículo',
    'Técnicas & Segurança',
    'Ferramentas & Controle',
  ]);

  // Vidros fica dentro da pasta unificada de áreas do veículo.
  const vidrosBreadcrumb = getBreadcrumbPath('topic:vidros', {
    subtopicId: 'chuva-acida',
  });
  assert.deepEqual(
    vidrosBreadcrumb.map((s) => s.label),
    ['Áreas do Veículo', 'Vidros', 'Remoção de Chuva Ácida']
  );

  // Verify every single nav item maps back to its parent folder
  for (const folder of VS_CODE_NAV_TREE) {
    for (const item of folder.items) {
      const found = findNavFolderForView(item.id);
      assert.ok(found, `Missing parent folder for ${item.id}`);
      assert.equal(found.id, folder.id);
    }
  }
});

test('Strength catalog contains Vonixx products and groups each product under its actual strength level', () => {
  assert.ok(STRENGTH_CATALOG_TOPICS.length >= 10, 'Expected at least 10 topics');

  for (const topic of STRENGTH_CATALOG_TOPICS) {
    const groupedAll = groupProductsByStrength(topic.products);
    assert.ok(topic.products.length >= 1, `Topic "${topic.title}" should have local products`);
    assert.ok(topic.products.every((product) => product.brand === 'Vonixx'));
    assert.equal(groupedAll.fraco.length + groupedAll.medio.length + groupedAll.forte.length, topic.products.length);

    // Default subtopic must also have products across all 3 strength levels
    const defaultSubProducts = getTopicProductsForSubtopic(
      topic,
      topic.defaultSubtopicId
    );
    const groupedDefault = groupProductsByStrength(defaultSubProducts);
    assert.equal(groupedDefault.fraco.length + groupedDefault.medio.length + groupedDefault.forte.length, defaultSubProducts.length);
  }
});

test('Chuva Ácida includes V-Cut in Fraco/Seguro and Prizm in Forte/Pesado', () => {
  const vidros = getStrengthTopicById('vidros');
  assert.ok(vidros);
  const chuvaAcida = getTopicProductsForSubtopic(vidros, 'chuva-acida');
  const grouped = groupProductsByStrength(chuvaAcida);

  assert.ok(
    grouped.fraco.some((p) => p.officialName.includes('V-Cut')),
    'V-Cut should be listed under Fraco/Seguro for Chuva Ácida'
  );
  assert.ok(
    grouped.forte.some((p) => p.officialName.includes('Prizm')),
    'Prizm should be listed under Forte/Pesado for Chuva Ácida'
  );
});

test('All strength catalog local product images exist on disk and are valid image binaries', () => {
  const publicDir = path.resolve(process.cwd(), 'public');
  const allProducts = STRENGTH_CATALOG_TOPICS.flatMap((t) => t.products);
  assert.ok(allProducts.length > 0, 'Expected local product photos');
  assert.ok(allProducts.every((product) => product.brand === 'Vonixx'));

  for (const prod of allProducts) {
    assert.ok(
      prod.imageUrl.startsWith('/imagens/'),
      `Expected local verified image for ${prod.officialName}`
    );
    const fullPath = path.join(publicDir, prod.imageUrl.replace(/^\//, ''));
    assert.ok(
      fs.existsSync(fullPath),
      `Image missing on disk for ${prod.brand} ${prod.officialName}: ${fullPath}`
    );
    const stat = fs.statSync(fullPath);
    assert.ok(stat.size > 1000, `Image file suspiciously small: ${fullPath}`);
  }
});

test('Cross-topic search finds products by symptom, brand, or official product name', () => {
  const chuvaResults = searchStrengthCatalog('chuva acida');
  assert.ok(chuvaResults.length >= 1);
  assert.ok(chuvaResults.every((result) => result.product.brand === 'Vonixx'));

  const vonixxResults = searchStrengthCatalog('Vonixx');
  assert.ok(vonixxResults.length >= 1);

  const emptyResults = searchStrengthCatalog('   ');
  assert.equal(emptyResults.length, 0);
});

test('Lavagem por Baixo / Chassi resolves breadcrumb and has products across all 3 strength levels', () => {
  const bc = getBreadcrumbPath('topic:chassi-por-baixo', {
    subtopicId: 'chassi-desengraxe',
  });
  assert.deepEqual(
    bc.map((s) => s.label),
    ['Áreas do Veículo', 'Por Baixo / Chassi', 'Chassi, Suspensão & Cárter']
  );

  const topic = getStrengthTopicById('chassi-por-baixo');
  assert.ok(topic);
  const groupedDesengraxe = groupProductsByStrength(
    getTopicProductsForSubtopic(topic, 'chassi-desengraxe')
  );
  assert.ok(groupedDesengraxe.fraco.length >= 1);
  assert.ok(groupedDesengraxe.medio.length >= 1);
  assert.ok(groupedDesengraxe.forte.length >= 1);

  const groupedEscape = groupProductsByStrength(
    getTopicProductsForSubtopic(topic, 'escapamento-protecao')
  );
  assert.ok(groupedEscape.fraco.length >= 1);
  assert.ok(groupedEscape.medio.length >= 1);
  assert.ok(groupedEscape.forte.length >= 1);
});
