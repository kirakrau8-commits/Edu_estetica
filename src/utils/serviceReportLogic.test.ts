import test from 'node:test';
import assert from 'node:assert/strict';
import { createEmptyCustomProductDraft, finalizeCustomProduct } from './customProductsLogic';
import { PRO_DETAILER_CATALOG } from '../data/proDetailerCatalog';
import {
  applyServiceReportTemplate,
  buildServiceReportPdfFilename,
  createEmptyServiceReport,
  createServiceReportTemplate,
  getServiceReportProductsForArea,
  setServiceReportAreaCondition,
  toggleServiceReportProduct,
} from './serviceReportLogic';

function makeCustomProduct(brand: string, name: string, areaId: 'lataria' | 'motor') {
  return finalizeCustomProduct({
    ...createEmptyCustomProductDraft(),
    brand,
    name,
    volume: '',
    areaId,
    quickAction: 'Produto cadastrado manualmente',
    whereToUse: areaId,
  });
}

test('filtra apenas Vonixx do catálogo fixo e inclui marcas manuais somente na área cadastrada', () => {
  const manualLataria = makeCustomProduct('Marca Manual', 'Selante de teste', 'lataria');
  const manualMotor = makeCustomProduct('Outra Marca', 'Limpador de motor', 'motor');

  const lataria = getServiceReportProductsForArea('lataria', [manualLataria, manualMotor]);
  assert.ok(lataria.some((product) => product.brand === 'Vonixx'));
  assert.ok(lataria.some((product) => product.brand === 'Marca Manual' && product.name === 'Selante de teste'));
  assert.ok(lataria.every((product) => product.areaId === 'lataria'));
  assert.ok(lataria.filter((product) => product.key.startsWith('catalog:')).every((product) => product.brand === 'Vonixx'));
  assert.ok(!lataria.some((product) => product.name === 'Limpador de motor'));

  const motor = getServiceReportProductsForArea('motor', [manualLataria, manualMotor]);
  assert.ok(motor.some((product) => product.name === 'Limpador de motor'));
  assert.ok(motor.every((product) => product.areaId === 'motor'));
});

test('condição não selecionada fica ausente e produtos não podem ser associados à área errada', () => {
  const empty = createEmptyServiceReport(new Date(2026, 11, 26));
  const latariaProduct = getServiceReportProductsForArea('lataria')[0];
  assert.ok(latariaProduct);

  const withCondition = setServiceReportAreaCondition(empty, 'lataria', 'muito-sujo');
  assert.equal(withCondition.areas.lataria?.condition, 'muito-sujo');
  assert.equal(withCondition.areas.motor, undefined);

  const withProduct = toggleServiceReportProduct(withCondition, 'lataria', latariaProduct);
  assert.equal(withProduct.areas.lataria?.products[0]?.name, latariaProduct.name);
  const rejectedWrongArea = toggleServiceReportProduct(withProduct, 'motor', latariaProduct);
  assert.equal(rejectedWrongArea, withProduct);

  const clearedCondition = setServiceReportAreaCondition(withProduct, 'lataria', undefined);
  assert.equal(clearedCondition.areas.lataria?.condition, undefined);
  assert.equal(clearedCondition.areas.lataria?.products.length, 1);
  assert.equal(empty.areas.lataria, undefined);
});

test('modelo reutilizável omite identidade e observação livre, preservando dados do novo cliente', () => {
  const original = createEmptyServiceReport(new Date(2026, 11, 26));
  original.clientName = 'Cliente anterior';
  original.vehicle = 'Veículo anterior';
  original.color = 'Azul';
  original.serviceDate = '2026-12-20';
  original.services = ['Lavagem técnica'];
  original.customObservation = 'Texto com possível dado pessoal';
  original.areas = { lataria: { condition: 'pouco-sujo', products: [] } };

  const template = createServiceReportTemplate('Lavagem padrão', original, 1234);
  assert.equal('clientName' in template, false);
  assert.equal('vehicle' in template, false);
  assert.equal('color' in template, false);
  assert.equal('serviceDate' in template, false);
  assert.equal(template.customObservation, '');

  const nextClient = createEmptyServiceReport(new Date(2026, 11, 26));
  nextClient.clientName = 'Cliente novo';
  nextClient.vehicle = 'Carro novo';
  nextClient.customObservation = 'Nota digitada agora';
  const applied = applyServiceReportTemplate(nextClient, template);
  assert.equal(applied.clientName, 'Cliente novo');
  assert.equal(applied.vehicle, 'Carro novo');
  assert.equal(applied.serviceDate, nextClient.serviceDate);
  assert.equal(applied.customObservation, 'Nota digitada agora');
  assert.deepEqual(applied.services, ['Lavagem técnica']);
  assert.equal(applied.areas.lataria?.condition, 'pouco-sujo');
});

test('nome de arquivo funciona sem identidade e remove acentos e caracteres inseguros', () => {
  const empty = createEmptyServiceReport();
  assert.equal(buildServiceReportPdfFilename(empty), 'relatorio-servico.pdf');
  assert.equal(
    buildServiceReportPdfFilename({ ...empty, clientName: 'João André', vehicle: 'Onix / LT' }),
    'relatorio-servico-joao-andre-onix-lt.pdf'
  );
});
