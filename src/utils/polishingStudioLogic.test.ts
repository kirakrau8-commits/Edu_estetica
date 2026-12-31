import assert from 'node:assert/strict';
import test from 'node:test';
import {
  POLISHING_CATALOG_ITEMS,
  getPolishingSteps,
} from '../data/polishingStudioData';
import { VS_CODE_NAV_TREE } from '../data/navigationTree';
import {
  calculatePolishingProgress,
  canCompletePolishingStep,
  filterPolishingCatalog,
  togglePolishingStep,
} from './polishingStudioLogic';

test('a sequência iniciada em P3000 sempre inclui o refino P5000 antes do corte', () => {
  const ids = getPolishingSteps('p3000-p5000').map((step) => step.id);
  assert.ok(ids.indexOf('wet-sand-3000') >= 0);
  assert.ok(ids.indexOf('wet-sand-5000') > ids.indexOf('wet-sand-3000'));
  assert.ok(ids.indexOf('cut-wool') > ids.indexOf('wet-sand-5000'));
});

test('a opção P5000 direto não acrescenta P3000', () => {
  const ids = getPolishingSteps('p5000').map((step) => step.id);
  assert.ok(ids.includes('wet-sand-5000'));
  assert.ok(!ids.includes('wet-sand-3000'));
});

test('o fluxo sem lixamento omite as duas etapas de lixa', () => {
  const ids = getPolishingSteps('no-sanding').map((step) => step.id);
  assert.ok(!ids.includes('wet-sand-3000'));
  assert.ok(!ids.includes('wet-sand-5000'));
  assert.ok(ids.includes('cut-wool'));
  assert.ok(ids.includes('finish-foam'));
});

test('a etapa de lixamento só pode ser marcada depois do diagnóstico e teste localizado', () => {
  const sandingStep = getPolishingSteps('p5000').find((step) => step.id === 'wet-sand-5000');
  assert.ok(sandingStep);
  assert.equal(canCompletePolishingStep(sandingStep, 'p5000', []), false);
  assert.equal(
    canCompletePolishingStep(sandingStep, 'p5000', ['diagnostic-test-spot']),
    true
  );
});

test('progresso ignora IDs antigos ou que não pertençam ao fluxo atual', () => {
  const steps = getPolishingSteps('no-sanding');
  const progress = calculatePolishingProgress(steps, [steps[0].id, 'etapa-antiga']);
  assert.equal(progress.completedCount, 1);
  assert.equal(progress.totalCount, steps.length);
  assert.equal(progress.percentage, Math.round((1 / steps.length) * 100));
});

test('marcar e desmarcar uma etapa não cria duplicatas', () => {
  const once = togglePolishingStep([], 'cut-wool');
  assert.deepEqual(once, ['cut-wool']);
  assert.deepEqual(togglePolishingStep(once, 'cut-wool'), []);
});

test('desmarcar o diagnóstico também limpa as etapas de lixamento dependentes', () => {
  const completed = ['diagnostic-test-spot', 'wet-sand-3000', 'wet-sand-5000', 'cut-wool'];
  assert.deepEqual(
    togglePolishingStep(completed, 'diagnostic-test-spot', ['wet-sand-3000', 'wet-sand-5000']),
    ['cut-wool']
  );
});

test('Estúdio de Polimento está disponível como item de navegação independente', () => {
  const item = VS_CODE_NAV_TREE.flatMap((folder) => folder.items)
    .find((entry) => entry.id === 'polishing-studio');
  assert.ok(item);
  assert.equal(item.label, 'Estúdio de Polimento');
});

test('o catálogo pesquisa por marca e respeita a categoria', () => {
  const sonax = filterPolishingCatalog(POLISHING_CATALOG_ITEMS, 'sonax', 'Compostos');
  assert.equal(sonax.length, 2);
  assert.ok(sonax.every((item) => item.brand === 'Sonax'));
  assert.equal(filterPolishingCatalog(POLISHING_CATALOG_ITEMS, 'sonax', 'Lixas').length, 0);
});

test('os compostos Sonax são marcados como exibidos, não como usados na demonstração', () => {
  const sonaxItems = POLISHING_CATALOG_ITEMS.filter((item) => item.brand === 'Sonax');
  assert.equal(sonaxItems.length, 2);
  assert.ok(sonaxItems.every((item) => item.evidence === 'exibido-nao-usado'));
});
