import test from 'node:test';
import assert from 'node:assert/strict';
import type { SoilLevel } from '../data/vonixxDatabase';
import type { ProAreaId } from '../data/proDetailerCatalog';
import { createEmptyCustomProductDraft, finalizeCustomProduct } from './customProductsLogic';
import { getCustomProductsForCarZone } from './carMapProductLogic';

function product(name: string, areaId: ProAreaId, soilCondition?: SoilLevel) {
  const draft = {
    ...createEmptyCustomProductDraft(),
    brand: 'Marca teste',
    name,
    areaId,
    quickAction: 'Produto de teste',
    whereToUse: 'Área indicada no teste',
    soilCondition,
  };
  return finalizeCustomProduct(draft);
}

test('mapa retorna somente produtos das áreas associadas à zona selecionada', () => {
  const products = [
    product('Limpador de roda', 'caixa-de-roda'),
    product('Limpador de pneu', 'pneus'),
    product('Shampoo de pintura', 'lataria'),
    product('Produto de chassi', 'chassi'),
  ];

  assert.deepEqual(
    getCustomProductsForCarZone(products, 'rodas-frente', 'light').map((item) => item.name),
    ['Limpador de roda', 'Limpador de pneu']
  );
  assert.deepEqual(
    getCustomProductsForCarZone(products, 'lataria', 'light').map((item) => item.name),
    ['Shampoo de pintura']
  );
  assert.deepEqual(
    getCustomProductsForCarZone(products, 'chassi-por-baixo', 'heavy').map((item) => item.name),
    ['Produto de chassi']
  );
  assert.deepEqual(getCustomProductsForCarZone(products, 'zona-inexistente', 'light'), []);
});

test('condição opcional aparece em ambos níveis; condição definida restringe a exibição', () => {
  const products = [
    product('Sem condição', 'lataria'),
    product('Só manutenção', 'lataria', 'light'),
    product('Só pesada', 'lataria', 'heavy'),
  ];

  assert.deepEqual(
    getCustomProductsForCarZone(products, 'lataria', 'light').map((item) => item.name),
    ['Sem condição', 'Só manutenção']
  );
  assert.deepEqual(
    getCustomProductsForCarZone(products, 'lataria', 'heavy').map((item) => item.name),
    ['Sem condição', 'Só pesada']
  );
  assert.equal(products[0].soilCondition, undefined);
});
