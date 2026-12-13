import test from 'node:test';
import assert from 'node:assert/strict';
import {
  answerFromLocalKnowledgeBase,
  isBackendUnavailableResponse,
  normalizeChatHistoryForApi,
} from './assistantLogic';
import { CustomDetailingProduct } from './customProductsLogic';

test('normalizeChatHistoryForApi removes welcome, errors, leading assistant, and consecutive user turns', () => {
  const history = normalizeChatHistoryForApi([
    { id: 'welcome', role: 'assistant', text: 'Fala detailer!' },
    { id: 'a0', role: 'assistant', text: 'Orphan model message' },
    { id: 'u1', role: 'user', text: 'Qual diluição do V-Mol?' },
    { id: 'e1', role: 'assistant', text: 'Erro temporário', isError: true },
    { id: 'u2', role: 'user', text: 'Qual diluição do V-Mol na snow foam?' },
    { id: 'a2', role: 'assistant', text: 'Use 1:50 a 1:100 na Snow Foam.' },
    { id: 'u3', role: 'user', text: 'Mensagem pendente sem resposta' },
  ]);

  assert.equal(history.length, 2);
  assert.equal(history[0].role, 'user');
  assert.equal(history[0].text, 'Qual diluição do V-Mol na snow foam?');
  assert.equal(history[1].role, 'assistant');
  assert.equal(history[1].text, 'Use 1:50 a 1:100 na Snow Foam.');
});

test('normalizeChatHistoryForApi caps turns and always starts with user', () => {
  const many = Array.from({ length: 12 }, (_, idx) => ({
    id: `m-${idx}`,
    role: idx % 2 === 0 ? ('user' as const) : ('assistant' as const),
    text: `Msg ${idx}`,
  }));

  const history = normalizeChatHistoryForApi(many, 5);
  assert.equal(history[0].role, 'user');
  assert.equal(history[history.length - 1].role, 'assistant');
  assert.ok(history.length <= 5);
});

test('isBackendUnavailableResponse distinguishes static 404/405 HTML from real JSON API errors', () => {
  assert.equal(isBackendUnavailableResponse(404, 'text/html', false), true);
  assert.equal(isBackendUnavailableResponse(405, 'text/html; charset=utf-8', false), true);
  assert.equal(isBackendUnavailableResponse(502, 'text/html', false), true);
  assert.equal(isBackendUnavailableResponse(429, 'application/json', true), false);
  assert.equal(isBackendUnavailableResponse(403, 'application/json', true), false);
  assert.equal(isBackendUnavailableResponse(500, 'application/json', true), false);
  assert.equal(isBackendUnavailableResponse(200, 'application/json', false), false);
});

test('answerFromLocalKnowledgeBase answers mixing, acid rain, headliner, and custom brand queries', () => {
  const mixReply = answerFromLocalKnowledgeBase('Posso misturar V-Mol com Izer no mesmo borrifador?');
  assert.match(mixReply, /Não misture/i);

  const mirrorReply = answerFromLocalKnowledgeBase('Como tirar chuva ácida de retrovisor sem risco?');
  assert.match(mirrorReply, /Prizm/i);
  assert.match(mirrorReply, /V-Cut/i);

  const roofReply = answerFromLocalKnowledgeBase('Qual diluição do Sintra Pro para limpar forro de teto?');
  assert.match(roofReply, /1:10/i);
  assert.match(roofReply, /teto/i);

  const customProducts: CustomDetailingProduct[] = [
    {
      id: 'custom-meguiars-gold',
      brand: "Meguiar's",
      name: 'Gold Class Car Wash',
      volume: '473ml',
      isGallon5L: false,
      packageType: 'bottle',
      areaId: 'lataria',
      relatedCategory: 'Lataria',
      relatedProcedureId: 'lavagem-lataria',
      phType: 'neutro',
      phLabel: '🟢 pH Neutro',
      dilution: '1:128',
      quickAction: 'Shampoo condicionador premium que limpa e realça o brilho',
      whereToUse: 'Pintura automotiva',
      role: 'Use no método 2 baldes na sombra com luva de microfibra.',
      avgPriceRange: 'R$ 75 – R$ 110',
      imagePath: '',
      bottleStyle: {
        bodyColor: '#18181b',
        labelAccent: '#f59e0b',
        capColor: '#27272a',
        bottleShape: 'cylindrical',
      },
      initialStock: 'cheio',
      createdAt: 1,
      addedByAi: true,
    },
  ];

  const customReply = answerFromLocalKnowledgeBase('Qual diluição do Gold Class?', customProducts);
  assert.match(customReply, /Meguiar's Gold Class/i);
  assert.match(customReply, /1:128/);
});
