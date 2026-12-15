import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLocalProntuarioFromPrompt,
  buildProntuarioPdfFilename,
  detectProntuarioPdfIntent,
  formatProntuarioWhatsAppSummary,
  normalizeNivelCuidado,
  normalizeProntuarioData,
} from './prontuarioLogic';
import { createProntuarioPdfDoc } from './prontuarioPdfGenerator';
import {
  formatStudioContactLines,
  normalizeStudioProfile,
} from './studioProfileLogic';

test('normalizeNivelCuidado strictly maps to Essencial, Atenção, or Proteção', () => {
  assert.equal(normalizeNivelCuidado('Proteção'), 'Proteção');
  assert.equal(normalizeNivelCuidado('protecao'), 'Proteção');
  assert.equal(normalizeNivelCuidado('Atenção'), 'Atenção');
  assert.equal(normalizeNivelCuidado('atencao'), 'Atenção');
  assert.equal(normalizeNivelCuidado('Essencial'), 'Essencial');
  assert.equal(normalizeNivelCuidado('outro'), 'Essencial');
});

test('normalizeProntuarioData never invents missing fields and uses "Não informado"', () => {
  const normalized = normalizeProntuarioData({
    cliente: '',
    veiculo: undefined,
    valorTotal: '   ',
    itensAplicados: [
      {
        zona: 'Pintura',
        produto: 'V-Floc',
        diagnosticoETratamento: 'Lavagem neutra preservando o verniz.',
        nivelCuidado: 'Essencial',
      },
    ],
    linhaDoTempo: [],
    evitar: [],
  });

  assert.equal(normalized.cliente, 'Não informado');
  assert.equal(normalized.telefoneCliente, 'Não informado');
  assert.equal(normalized.veiculo, 'Não informado');
  assert.equal(normalized.placa, 'Não informado');
  assert.equal(normalized.valorTotal, 'Não informado');
  assert.equal(normalized.formaPagamento, 'Não informado');
  assert.equal(normalized.dataServico, 'Não informado');
  assert.equal(normalized.situacao, 'Entregue');
  assert.equal(normalized.itensAplicados.length, 1);
  assert.equal(normalized.linhaDoTempo.length, 3);
  assert.deepEqual(
    normalized.linhaDoTempo.map((m) => m.periodo),
    ['Primeiras 24h', 'Primeiros 7 dias', 'Próximas lavagens']
  );
  assert.ok(normalized.evitar.length >= 2 && normalized.evitar.length <= 3);
});

test('detectProntuarioPdfIntent detects PDF/relatório/ficha/prontuário requests accurately', () => {
  assert.equal(
    detectProntuarioPdfIntent(
      'Gera um PDF pro cliente João, Civic preto, lavagem com V-Floc e V-Total, R$ 350'
    ),
    true
  );
  assert.equal(
    detectProntuarioPdfIntent('Faz o prontuário do serviço de hoje para mandar ao cliente'),
    true
  );
  assert.equal(
    detectProntuarioPdfIntent('Monta um relatório de entrega do Corolla com Impact no motor'),
    true
  );
  assert.equal(detectProntuarioPdfIntent('Posso misturar V-Mol com Izer?'), false);
  assert.equal(detectProntuarioPdfIntent('Qual diluição do Sintra Pro no teto?'), false);
  assert.equal(detectProntuarioPdfIntent("Adiciona Meguiar's Gold Class 473ml"), false);
});

test('buildLocalProntuarioFromPrompt extracts OS fields (placa, tel, Pix, OS#) and leaves omitted fields as "Não informado"', () => {
  const full = buildLocalProntuarioFromPrompt(
    'Gera um prontuário em PDF OS #215 pro cliente Ricardo Almeida, tel (62) 98541-7326, Honda Civic 2022 placa RTA-2B41. Fizemos pintura com V-Floc, plásticos externos com V-Total e motor com Impact. Valor R$ 380,00 no Pix.'
  );

  assert.equal(full.numeroOS, '#215');
  assert.equal(full.cliente, 'Ricardo Almeida');
  assert.equal(full.telefoneCliente, '(62) 98541-7326');
  assert.match(full.veiculo, /Honda Civic 2022/i);
  assert.equal(full.placa, 'RTA-2B41');
  assert.equal(full.valorTotal, 'R$ 380,00');
  assert.equal(full.formaPagamento, 'Pix');
  assert.equal(full.situacao, 'Entregue');

  const productNames = full.itensAplicados.map((i) => i.produto);
  assert.ok(productNames.includes('V-Floc'));
  assert.ok(productNames.includes('V-Total'));
  assert.ok(productNames.includes('Impact'));

  const suvTest = buildLocalProntuarioFromPrompt(
    'Gera um PDF OS #215 pro cliente Ricardo Almeida, tel (62) 98541-7326, SUV placa RTA-2B41. Lavagem com V-Floc, R$ 110 no Pix.'
  );
  assert.equal(suvTest.veiculo, 'SUV');
  assert.equal(suvTest.placa, 'RTA-2B41');

  const sparse = buildLocalProntuarioFromPrompt(
    'Faz um PDF do serviço de lavagem com V-Floc no Onix'
  );
  assert.equal(sparse.cliente, 'Não informado');
  assert.equal(sparse.placa, 'Não informado');
  assert.equal(sparse.telefoneCliente, 'Não informado');
  assert.equal(sparse.formaPagamento, 'Não informado');
  assert.match(sparse.veiculo, /Onix/i);
  assert.equal(sparse.valorTotal, 'Não informado');
  assert.ok(sparse.itensAplicados.some((i) => i.produto === 'V-Floc'));
});

test('buildProntuarioPdfFilename supports a4, 80mm, and 58mm formats', () => {
  const sample = normalizeProntuarioData({
    cliente: 'João André',
    veiculo: 'Civic Preto 2022',
    valorTotal: 'R$ 400',
    itensAplicados: [],
  });
  assert.equal(
    buildProntuarioPdfFilename(sample, 'a4'),
    'prontuario-joao-andre-civic-preto-2022.pdf'
  );
  assert.equal(
    buildProntuarioPdfFilename(sample, '80mm'),
    'prontuario-joao-andre-civic-preto-2022-80mm.pdf'
  );
  assert.equal(
    buildProntuarioPdfFilename(sample, '58mm'),
    'prontuario-joao-andre-civic-preto-2022-58mm.pdf'
  );
});

test('studioProfileLogic normalizes contact details and formats display lines cleanly', () => {
  const profile = normalizeStudioProfile({
    nomeEstetica: 'Edu Estética Automotiva',
    whatsapp: '(62) 99118-0436',
    instagram: 'eduestetica',
    endereco: 'Av. Brasil, 500 - Centro',
    chavePix: '62991180436',
    proximoNumeroOS: 215,
  });

  assert.equal(profile.proximoNumeroOS, 215);
  const lines = formatStudioContactLines(profile);
  assert.deepEqual(lines, [
    'WhatsApp: (62) 99118-0436',
    'Instagram: @eduestetica',
    'Av. Brasil, 500 - Centro',
  ]);
});

test('createProntuarioPdfDoc builds valid PDF output for A4, 80mm, and 58mm formats with studio contacts', () => {
  const prontuario = buildLocalProntuarioFromPrompt(
    'Gera um PDF OS #215 para o cliente Marcos, Corolla prata 2021 placa RTA-2B41. Aplicamos V-Floc, V-Total e Blend Spray. Valor R$ 420 no Pix.'
  );
  const studio = normalizeStudioProfile({
    whatsapp: '(62) 99118-0436',
    instagram: '@eduestetica',
    endereco: 'Av. Brasil, 500',
    chavePix: 'edu@pix.com',
  });

  for (const format of ['a4', '80mm', '58mm'] as const) {
    const doc = createProntuarioPdfDoc(prontuario, { format, studio });
    const rawPdf = doc.output('datauristring');
    assert.ok(rawPdf.startsWith('data:application/pdf'), `${format} should produce PDF`);
    assert.ok(rawPdf.length > 1500, `${format} PDF should contain rendered content`);
  }

  const waText = formatProntuarioWhatsAppSummary(prontuario, studio);
  assert.match(waText, /EDU ESTÉTICA AUTOMOTIVA/);
  assert.match(waText, /#215/);
  assert.match(waText, /RTA-2B41/);
  assert.match(waText, /Pix/);
  assert.match(waText, /\(62\) 99118-0436/);
});
