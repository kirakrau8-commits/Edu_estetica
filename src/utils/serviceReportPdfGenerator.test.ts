import test from 'node:test';
import assert from 'node:assert/strict';
import { createEmptyServiceReport } from './serviceReportLogic';
import { createServiceReportPdfDoc } from './serviceReportPdfGenerator';

function pageCommands(doc: ReturnType<typeof createServiceReportPdfDoc>): string[] {
  const internal = (doc as unknown as { internal: { pages: Array<string[] | null> } }).internal;
  return internal.pages
    .filter((page): page is string[] => Array.isArray(page))
    .map((page) => page.join('\n'));
}

test('gera PDF A4 válido com dados informados, contatos do estúdio e condição selecionada', () => {
  const report = createEmptyServiceReport(new Date(2026, 11, 26));
  report.clientName = 'Ana Ribeiro';
  report.vehicle = 'Honda Civic';
  report.color = 'Preta';
  report.services = ['Lavagem técnica'];
  report.areas = {
    lataria: {
      condition: 'muito-sujo',
      products: [{ key: 'test-product', brand: 'Vonixx', name: 'V-Floc', volume: '500ml' }],
    },
  };
  report.observations = ['Riscos ou marcas preexistentes observados'];

  const doc = createServiceReportPdfDoc(report, {
    logo: null,
    studio: {
      nomeEstetica: 'Edu Estética Automotiva',
      whatsapp: '(62) 99118-0436',
      instagram: '@eduestetica',
      endereco: 'Av. Brasil, 500',
      email: 'contato@eduestetica.com.br',
      chavePix: '62991180436',
    },
  });
  const dataUri = doc.output('datauristring');
  assert.ok(dataUri.startsWith('data:application/pdf'));
  assert.ok(dataUri.length > 1500);
  assert.equal(doc.getNumberOfPages(), 1);

  const commands = pageCommands(doc).join('\n');
  assert.match(commands, /Cliente/);
  assert.match(commands, /Ana Ribeiro/);
  assert.match(commands, /Veículo/);
  assert.match(commands, /Honda Civic/);
  assert.match(commands, /Lavagem técnica/);
  assert.match(commands, /Muito sujo/);
  assert.match(commands, /PARTES ATENDIDAS E CONDIÇÃO/);
  assert.doesNotMatch(commands, /V-Floc/);
  assert.doesNotMatch(commands, /PRODUTOS UTILIZADOS/);
  assert.match(commands, /contato@eduestetica\.com\.br/);
  assert.match(commands, /Pix:/);
  assert.match(commands, /62991180436/);
});

test('oculta campos de identidade vazios e condição não selecionada no PDF', () => {
  const report = createEmptyServiceReport(new Date(2026, 11, 26));
  report.services = ['Higienização'];
  report.areas = {
    motor: { products: [{ key: 'manual', brand: 'Marca Manual', name: 'Produto motor' }] },
  };
  const doc = createServiceReportPdfDoc(report, { logo: null });
  const commands = pageCommands(doc).join('\n');

  assert.ok(doc.output('datauristring').startsWith('data:application/pdf'));
  assert.match(commands, /Higienização/);
  assert.match(commands, /Motor/);
  assert.doesNotMatch(commands, /Produto motor/);
  assert.doesNotMatch(commands, /VALOR FINAL COBRADO/);
  assert.doesNotMatch(commands, /Cliente:/);
  assert.doesNotMatch(commands, /Veículo:/);
  assert.doesNotMatch(commands, /Cor:/);
  assert.doesNotMatch(commands, /Condição encontrada/);
  assert.doesNotMatch(commands, /OBSERVAÇÕES/);
});

test('mostra preços, desconto, pagamentos e total final em destaque no resumo financeiro', () => {
  const report = createEmptyServiceReport(new Date(2026, 11, 26));
  report.services = ['Lavagem técnica', 'Polimento'];
  report.servicePrices = { 'Lavagem técnica': '150,00', Polimento: '100,00' };
  report.discount = '20,00';
  report.paymentMethod = 'Pix';
  report.paymentStatus = 'Pago';
  report.areas = { lataria: { condition: 'pouco-sujo', products: [{ key: 'test', brand: 'Vonixx', name: 'Produto não listado' }] } };

  const doc = createServiceReportPdfDoc(report, { logo: null });
  const commands = pageCommands(doc).join('\n');

  assert.match(commands, /RESUMO FINANCEIRO/);
  assert.match(commands, /R\$\s*150,00/);
  assert.match(commands, /R\$\s*100,00/);
  assert.match(commands, /Desconto/);
  assert.match(commands, /20,00/);
  assert.match(commands, /Forma de pagamento/);
  assert.match(commands, /Pix/);
  assert.match(commands, /Status do pagamento/);
  assert.match(commands, /Pago/);
  assert.match(commands, /VALOR FINAL COBRADO/);
  assert.match(commands, /R\$\s*230,00/);
  assert.match(commands, /Obrigado pela preferência!/);
  assert.match(commands, /Lataria/);
  assert.doesNotMatch(commands, /Produto não listado/);
});

test('omite total se faltar preço de algum serviço, mas conserva somente os valores preenchidos', () => {
  const report = createEmptyServiceReport();
  report.services = ['Lavagem técnica', 'Polimento'];
  report.servicePrices = { 'Lavagem técnica': '150,00' };
  const doc = createServiceReportPdfDoc(report, { logo: null });
  const commands = pageCommands(doc).join('\n');

  assert.match(commands, /Lavagem técnica/);
  assert.match(commands, /R\$\s*150,00/);
  assert.doesNotMatch(commands, /R\$\s*0,00/);
  assert.doesNotMatch(commands, /Subtotal dos serviços/);
  assert.doesNotMatch(commands, /VALOR FINAL COBRADO/);
});

test('mantém contatos em cada página e continua paginando relatórios longos', () => {
  const report = createEmptyServiceReport(new Date(2026, 11, 26));
  report.services = ['Polimento'];
  report.recommendedCare = Array.from({ length: 90 }, (_, index) => `Cuidados de manutenção numerados ${index + 1}: seguir orientação do fabricante e evitar abrasivos.`);

  const studio = {
    nomeEstetica: 'Edu Estética Automotiva',
    whatsapp: '(62) 99118-0436',
    instagram: '@eduestetica',
    endereco: 'Avenida com endereço completo, número 500, sala 2, Centro, Goiânia - GO',
    email: 'contato@eduestetica.com.br',
    chavePix: '62991180436',
  };
  const doc = createServiceReportPdfDoc(report, { logo: null, studio });
  const pages = pageCommands(doc);
  assert.ok(pages.length > 1);
  for (const page of pages) {
    assert.match(page, /contato@eduestetica\.com\.br/);
    assert.match(page, /Pix: 62991180436/);
  }
  assert.ok(doc.output('datauristring').length > 5000);
});
