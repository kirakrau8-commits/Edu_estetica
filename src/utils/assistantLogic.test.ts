import test from 'node:test';
import assert from 'node:assert/strict';
import {
  answerFromLocalKnowledgeBase,
  isBackendUnavailableResponse,
  isConfiguredGeminiApiKey,
  isStaticGithubPagesHost,
  normalizeChatHistoryForApi,
  parseBoldTextParts,
  resolveApiUrl,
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

test('isBackendUnavailableResponse catches Chrome PWA HTML 200 redirects, 502/503/504 cold starts, and static 404/405', () => {
  assert.equal(isBackendUnavailableResponse(0, null, false), true);
  assert.equal(isBackendUnavailableResponse(200, 'text/html; charset=utf-8', false), true);
  assert.equal(isBackendUnavailableResponse(401, 'text/html', false), true);
  assert.equal(isBackendUnavailableResponse(404, 'text/html', false), true);
  assert.equal(isBackendUnavailableResponse(405, 'text/html; charset=utf-8', false), true);
  assert.equal(isBackendUnavailableResponse(502, 'text/html', false), true);
  assert.equal(isBackendUnavailableResponse(503, 'application/json', true), true);
  assert.equal(isBackendUnavailableResponse(504, 'text/plain', false), true);
  assert.equal(isBackendUnavailableResponse(429, 'application/json', true), false);
  assert.equal(isBackendUnavailableResponse(403, 'application/json', true), false);
  assert.equal(isBackendUnavailableResponse(500, 'application/json', true), false);
  assert.equal(isBackendUnavailableResponse(200, 'application/json', false), false);
});

test('isConfiguredGeminiApiKey rejects empty strings and container sentinel placeholders', () => {
  assert.equal(isConfiguredGeminiApiKey(undefined), false);
  assert.equal(isConfiguredGeminiApiKey(''), false);
  assert.equal(isConfiguredGeminiApiKey('   '), false);
  assert.equal(isConfiguredGeminiApiKey('__AI_STUDIO_UNSET_SECRET_PLACEHOLDER__'), false);
  assert.equal(isConfiguredGeminiApiKey('MY_GEMINI_API_KEY'), false);
  assert.equal(isConfiguredGeminiApiKey('YOUR_API_KEY'), false);
  assert.equal(isConfiguredGeminiApiKey('AIzaSyFakeExampleKeyForUnitTest123456'), true);
});

test('resolveApiUrl builds clean absolute origin URLs for standalone PWAs', () => {
  assert.equal(
    resolveApiUrl('/api/assistant/chat', 'https://edu-estetica.run.app'),
    'https://edu-estetica.run.app/api/assistant/chat'
  );
  assert.equal(
    resolveApiUrl('api/products/ai-draft', 'https://edu-estetica.run.app/'),
    'https://edu-estetica.run.app/api/products/ai-draft'
  );
  assert.equal(resolveApiUrl('/api/assistant/chat', ''), '/api/assistant/chat');
});

test('resolveApiUrl accepts the external backend origin used by the static build', () => {
  assert.equal(
    resolveApiUrl('/api/assistant/chat', 'https://edu-estetica.onrender.com'),
    'https://edu-estetica.onrender.com/api/assistant/chat'
  );
});

test('isStaticGithubPagesHost detects the static host that has no Express API', () => {
  assert.equal(isStaticGithubPagesHost('kirakrau8-commits.github.io'), true);
  assert.equal(isStaticGithubPagesHost('www.github.io'), true);
  assert.equal(isStaticGithubPagesHost('edu-estetica.example.com'), false);
});

test('parseBoldTextParts converts markdown bold cleanly without leaving stray asterisks', () => {
  const segments = parseBoldTextParts('Use **V-Mol 1:50** na *sombra*.');
  assert.deepEqual(segments, [
    { text: 'Use ', bold: false },
    { text: 'V-Mol 1:50', bold: true },
    { text: ' na sombra.', bold: false },
  ]);

  assert.deepEqual(
    parseBoldTextParts('Fonte: [Fabricante](https://example.com/guia)'),
    [
      { text: 'Fonte: ', bold: false },
      { text: 'Fabricante', bold: false, url: 'https://example.com/guia' },
    ]
  );
  assert.deepEqual(
    parseBoldTextParts('[link](javascript:alert(1))'),
    [{ text: '[link](javascript:alert(1))', bold: false }]
  );
});

test('answerFromLocalKnowledgeBase responds to the asked question with relevant technical detail', () => {
  const mixReply = answerFromLocalKnowledgeBase('Posso misturar V-Mol com Izer no mesmo borrifador?');
  assert.match(mixReply, /Não misture/i);

  const mirrorReply = answerFromLocalKnowledgeBase('Como tirar chuva ácida de retrovisor sem risco?');
  assert.match(mirrorReply, /Prizm/i);
  assert.match(mirrorReply, /V-Cut/i);
  assert.match(mirrorReply, /retrovisor/i);

  const roofReply = answerFromLocalKnowledgeBase('Qual diluição do Sintra Pro para limpar forro de teto?');
  assert.match(roofReply, /1:10/i);
  assert.match(roofReply, /teto/i);
  assert.match(roofReply, /teste/i);
  assert.match(roofReply, /encharque/i);
  assert.match(roofReply, /passo a passo/i);
  assert.ok(roofReply.split(/\s+/).length > 100, 'Roof cleaning reply should provide practical detail');

  const roofRiskReply = answerFromLocalKnowledgeBase(
    'O forro do teto do Cruze pode cair se eu usar extratora e borrifar produto?'
  );
  assert.match(roofRiskReply, /Sim, pode descolar/i);
  assert.match(roofRiskReply, /Cruze/i);
  assert.match(roofRiskReply, /extratora/i);
  assert.match(roofRiskReply, /Borrifar uma pequena quantidade no pano é diferente/i);
  assert.match(roofRiskReply, /cola/i);
  assert.match(roofRiskReply, /teste/i);
  assert.match(roofRiskReply, /bolhas/i);
  assert.match(roofRiskReply, /procure um profissional/i);
  assert.ok(roofRiskReply.split(/\s+/).length > 150, 'Risk reply should be complete, not telegraphic');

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
