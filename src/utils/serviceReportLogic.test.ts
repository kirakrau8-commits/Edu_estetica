import test from 'node:test';
import assert from 'node:assert/strict';
import { createEmptyCustomProductDraft, finalizeCustomProduct } from './customProductsLogic';
import { PRO_DETAILER_CATALOG } from '../data/proDetailerCatalog';
import {
  applyServiceReportTemplate,
  buildServiceReportPdfFilename,
  createEmptyServiceReport,
  createServiceReportTemplate,
  formatServiceReportCurrency,
  getServiceReportFinancialErrors,
  getServiceReportFinancialSummary,
  getServiceReportProductsForArea,
  parseServiceReportMoney,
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
  original.servicePrices = { 'Lavagem técnica': '150,00' };
  original.discount = '20,00';
  original.paymentMethod = 'Pix';
  original.paymentStatus = 'Pago';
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
  assert.deepEqual(applied.servicePrices, {});
  assert.equal(applied.discount, '');
  assert.equal(applied.paymentMethod, '');
  assert.equal(applied.paymentStatus, '');
  assert.deepEqual(applied.services, ['Lavagem técnica']);
  assert.equal(applied.areas.lataria?.condition, 'pouco-sujo');
});

test('interpreta valores BRL com vírgula decimal e formata em pt-BR', () => {
  assert.equal(parseServiceReportMoney('1.234,56'), 1234.56);
  assert.equal(parseServiceReportMoney('87,5'), 87.5);
  assert.equal(parseServiceReportMoney('100.25'), 100.25);
  assert.equal(parseServiceReportMoney(''), undefined);
  assert.equal(parseServiceReportMoney('-10,00'), undefined);
  assert.equal(parseServiceReportMoney('texto'), undefined);
  assert.equal(formatServiceReportCurrency(1234.5), 'R$ 1.234,50');
});

test('calcula subtotal, desconto e total somente quando todos os serviços têm preços válidos', () => {
  const report = createEmptyServiceReport();
  report.services = ['Lavagem técnica', 'Polimento'];
  report.servicePrices = { 'Lavagem técnica': '150,00', Polimento: '1.200,50' };
  report.discount = '50,50';
  const summary = getServiceReportFinancialSummary(report);

  assert.equal(summary.subtotal, 1350.5);
  assert.equal(summary.discount, 50.5);
  assert.equal(summary.total, 1300);
  assert.deepEqual(getServiceReportFinancialErrors(summary), []);

  report.servicePrices = { 'Lavagem técnica': '150,00' };
  const incomplete = getServiceReportFinancialSummary(report);
  assert.equal(incomplete.subtotal, undefined);
  assert.equal(incomplete.total, undefined);
  assert.deepEqual(incomplete.unpricedServices, ['Polimento']);
  assert.equal(incomplete.serviceLines[0].amount, 150);
  assert.equal(incomplete.serviceLines[1].amount, undefined);
});

test('não calcula total com preço inválido nem aceita desconto acima do subtotal', () => {
  const report = createEmptyServiceReport();
  report.services = ['Lavagem técnica'];
  report.servicePrices = { 'Lavagem técnica': '-20,00' };
  const invalidPrice = getServiceReportFinancialSummary(report);
  assert.equal(invalidPrice.total, undefined);
  assert.deepEqual(getServiceReportFinancialErrors(invalidPrice), ['Revise o preço informado para: Lavagem técnica.']);

  report.servicePrices = { 'Lavagem técnica': '100,00' };
  report.discount = '150,00';
  const excessiveDiscount = getServiceReportFinancialSummary(report);
  assert.equal(excessiveDiscount.total, undefined);
  assert.deepEqual(getServiceReportFinancialErrors(excessiveDiscount), ['O desconto não pode ser maior que o subtotal dos serviços.']);

  report.discount = 'abc';
  assert.equal(getServiceReportFinancialSummary(report).invalidDiscount, true);
});

test('nome de arquivo funciona sem identidade e remove acentos e caracteres inseguros', () => {
  const empty = createEmptyServiceReport();
  assert.equal(buildServiceReportPdfFilename(empty), 'relatorio-servico.pdf');
  assert.equal(
    buildServiceReportPdfFilename({ ...empty, clientName: 'João André', vehicle: 'Onix / LT' }),
    'relatorio-servico-joao-andre-onix-lt.pdf'
  );
});
