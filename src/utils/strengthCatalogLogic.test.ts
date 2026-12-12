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

test('VS Code navigation tree has all 5 required folders and resolves valid breadcrumbs', () => {
  const folderLabels = VS_CODE_NAV_TREE.map((f) => f.label);
  assert.deepEqual(folderLabels, [
    'Visão Geral',
    'Exterior & Rodas',
    'Interior & Estofados',
    'Técnicas & Segurança',
    'Ferramentas & Controle',
  ]);

  // Verify specific user example: Exterior & Rodas > Vidros > Remoção de Chuva Ácida
  const vidrosBreadcrumb = getBreadcrumbPath('topic:vidros', {
    subtopicId: 'chuva-acida',
  });
  assert.deepEqual(
    vidrosBreadcrumb.map((s) => s.label),
    ['Exterior & Rodas', 'Vidros', 'Remoção de Chuva Ácida']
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

test('Every strength catalog topic has products across all 3 strength levels (fraco, medio, forte)', () => {
  assert.ok(STRENGTH_CATALOG_TOPICS.length >= 10, 'Expected at least 10 topics');

  for (const topic of STRENGTH_CATALOG_TOPICS) {
    const groupedAll = groupProductsByStrength(topic.products);
    assert.ok(
      groupedAll.fraco.length >= 1,
      `Topic "${topic.title}" must have at least 1 Fraco/Seguro product`
    );
    assert.ok(
      groupedAll.medio.length >= 1,
      `Topic "${topic.title}" must have at least 1 Médio product`
    );
    assert.ok(
      groupedAll.forte.length >= 1,
      `Topic "${topic.title}" must have at least 1 Forte/Pesado product`
    );

    // Default subtopic must also have products across all 3 strength levels
    const defaultSubProducts = getTopicProductsForSubtopic(
      topic,
      topic.defaultSubtopicId
    );
    const groupedDefault = groupProductsByStrength(defaultSubProducts);
    assert.ok(
      groupedDefault.fraco.length >= 1 &&
        groupedDefault.medio.length >= 1 &&
        groupedDefault.forte.length >= 1,
      `Topic "${topic.title}" default subtopic "${topic.defaultSubtopicId}" should cover all 3 strength levels`
    );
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
  assert.ok(allProducts.length >= 70, 'Expected rich multi-brand product coverage');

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
  assert.ok(chuvaResults.length >= 4);

  const easytechResults = searchStrengthCatalog('Easytech');
  assert.ok(easytechResults.length >= 6);

  const emptyResults = searchStrengthCatalog('   ');
  assert.equal(emptyResults.length, 0);
});

test('Lavagem por Baixo / Chassi resolves breadcrumb and has products across all 3 strength levels', () => {
  const bc = getBreadcrumbPath('topic:chassi-por-baixo', {
    subtopicId: 'chassi-desengraxe',
  });
  assert.deepEqual(
    bc.map((s) => s.label),
    ['Exterior & Rodas', 'Por Baixo / Chassi', 'Chassi, Suspensão & Cárter']
  );

  const topic = getStrengthTopicById('chassi-por-baixo');
  assert.ok(topic);
  const groupedDesengraxe = groupProductsByStrength(
    getTopicProductsForSubtopic(topic, 'chassi-desengraxe')
  );
  assert.ok(groupedDesengraxe.fraco.length >= 2);
  assert.ok(groupedDesengraxe.medio.length >= 2);
  assert.ok(groupedDesengraxe.forte.length >= 3);

  const groupedEscape = groupProductsByStrength(
    getTopicProductsForSubtopic(topic, 'escapamento-protecao')
  );
  assert.ok(groupedEscape.fraco.length >= 1);
  assert.ok(groupedEscape.medio.length >= 1);
  assert.ok(groupedEscape.forte.length >= 1);
});

