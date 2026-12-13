import {
  PROCEDURES_DATABASE,
  VONIXX_PRODUCTS_CATALOG,
} from '../data/vonixxDatabase';
import { PRO_DETAILER_CATALOG } from '../data/proDetailerCatalog';
import { STRENGTH_CATALOG_TOPICS } from '../data/strengthCatalogData';
import {
  DANGEROUS_MIX_ALERTS,
  STAIN_DIAGNOSIS_LIST,
} from '../data/workshopData';
import { EMERGENCY_PLAYBOOKS, PRODUCT_TRAPS_LIST } from '../data/newToolsData';
import { normalizeSearchText } from './detailingLogic';
import { CustomDetailingProduct } from './customProductsLogic';

export interface AssistantHistoryItem {
  role: 'user' | 'assistant';
  text: string;
  id?: string;
  isError?: boolean;
}

export interface ApiHistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

/**
 * Builds a clean, strictly alternating (user -> assistant -> user -> assistant)
 * history array suitable for Gemini multi-turn `contents` (before appending
 * the new user message). Never starts with `assistant` and never ends with an
 * orphaned `user` message (which would create consecutive `user` turns when
 * the current prompt is appended).
 */
export function normalizeChatHistoryForApi(
  messages: AssistantHistoryItem[],
  maxTurns = 8
): ApiHistoryTurn[] {
  const cleaned = messages.filter(
    (m) =>
      m &&
      m.id !== 'welcome' &&
      !m.isError &&
      (m.role === 'user' || m.role === 'assistant') &&
      typeof m.text === 'string' &&
      m.text.trim().length > 0
  );

  const normalized: ApiHistoryTurn[] = [];
  for (const item of cleaned) {
    const text = item.text.trim().slice(0, 1500);
    if (normalized.length === 0) {
      if (item.role !== 'user') {
        continue;
      }
      normalized.push({ role: 'user', text });
      continue;
    }

    const prev = normalized[normalized.length - 1];
    if (prev.role === item.role) {
      // Replace consecutive user turn (e.g. after a previous failed reply) or merge assistant
      if (item.role === 'user') {
        normalized[normalized.length - 1] = { role: 'user', text };
      } else {
        normalized[normalized.length - 1] = {
          role: 'assistant',
          text: `${prev.text}\n${text}`.slice(0, 1500),
        };
      }
    } else {
      normalized.push({ role: item.role, text });
    }
  }

  // Drop a trailing orphaned `user` turn so appending the new `user` message never creates user->user
  if (normalized.length > 0 && normalized[normalized.length - 1].role === 'user') {
    normalized.pop();
  }

  // Keep only the most recent `maxTurns`, ensuring we still start on `user`
  let sliced = normalized.slice(-maxTurns);
  while (sliced.length > 0 && sliced[0].role !== 'user') {
    sliced = sliced.slice(1);
  }
  return sliced;
}

/**
 * Detects when the `/api/*` Express backend is absent (e.g. static GitHub Pages
 * hosting returning HTTP 404/405 HTML, or non-JSON proxy/gateway HTML page).
 * Genuine JSON errors from our backend (400/403/429/500) return `false`.
 */
export function isBackendUnavailableResponse(
  status: number,
  contentType: string | null | undefined,
  parsedHasJsonError: boolean
): boolean {
  if (status === 404 || status === 405 || status === 501) {
    return true;
  }
  const ct = (contentType || '').toLowerCase();
  if (!parsedHasJsonError && !ct.includes('application/json') && status >= 400) {
    return true;
  }
  return false;
}

const STOPWORDS = new Set([
  'para',
  'como',
  'qual',
  'quais',
  'posso',
  'pode',
  'fazer',
  'usar',
  'com',
  'sem',
  'mais',
  'menos',
  'uma',
  'uns',
  'umas',
  'isso',
  'esse',
  'essa',
  'este',
  'esta',
  'mesmo',
  'muito',
  'pouco',
  'carro',
  'produto',
  'produtos',
  'quero',
  'preciso',
  'sobre',
  'entre',
  'aqui',
  'onde',
  'quando',
  'tirar',
  'limpar',
]);

function extractMeaningfulTokens(normalized: string): string[] {
  return normalized
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 3 && !STOPWORDS.has(token));
}

/**
 * Deterministic technical knowledge-base fallback used ONLY when the server
 * `/api/assistant/chat` is unavailable (e.g. static GitHub Pages or offline PWA).
 * Draws directly from the app's structured detailing database & user custom products.
 */
export function answerFromLocalKnowledgeBase(
  rawQuestion: string,
  customProducts: CustomDetailingProduct[] = []
): string {
  const q = normalizeSearchText(rawQuestion);
  const tokens = extractMeaningfulTokens(q);

  // 1. Chemical Mixing / Compatibility Safety Rules
  if (
    /\b(mistur|junt|mesmo borrifador|mesmo frasco|reacao|acido.*alcalin|alcalin.*acido)\b/.test(
      q
    )
  ) {
    const mentionsExtractor = /extrator|tanque|v-?floc|shampoo/.test(q);
    if (mentionsExtractor) {
      return (
        '⚠️ **Regra de segurança (Extratora):** Nunca coloque shampoo comum espumante (como V-Floc) no tanque da extratora — o excesso de espuma pode entrar na turbina e queimar o motor.\n\n' +
        '✅ **Como fazer com segurança:** Borrife **Extractus** (baixa espumação, diluição 1:10 a 1:20) direto no tecido, escove suavemente e use **apenas água limpa** no tanque da extratora.'
      );
    }

    const mentionsIzerOrVmol = /izer|v-?mol|removex|prizm|alumax|delet|pluri|impact/.test(q);
    if (mentionsIzerOrVmol) {
      return (
        '🚫 **Não misture produtos químicos no mesmo borrifador!** Mesmo quando um produto é neutro (como o Izer) e outro alcalino (como o V-Mol) ou ácido (como Prizm/Alumax), misturar fórmulas diferentes reduz a eficiência, altera o pH e pode causar manchas ou vapores irritantes.\n\n' +
        '✅ **Ordem segura na bancada:** Aplique um produto por vez, respeite o tempo de ação (na sombra e superfície fria) e **enxágue 100% com água** antes de entrar com o próximo químico.'
      );
    }

    const topAlert = DANGEROUS_MIX_ALERTS[0];
    return (
      `🚫 **Regra de ouro de segurança química:** Nunca misture produtos de pH oposto no mesmo frasco ou sobre a mesma peça (${topAlert.mixTitle}).\n\n` +
      `• **Risco:** ${topAlert.risk}\n` +
      `• **Forma segura:** ${topAlert.safeAlternative}`
    );
  }

  // 2. Acid rain / Side mirrors (retrovisores)
  if (/retrovisor|chuva acida|marca d.?agua|prizm/.test(q)) {
    return (
      '⚠️ **Cuidado crítico com chuva ácida e retrovisores:** O **Prizm** (pH ácido) é **PROIBIDO em espelhos retrovisores** (queima o revestimento reflexivo) e nunca deve secar no vidro (máximo de **40 segundos**, sempre na sombra e com vidro frio).\n\n' +
      '✅ **Alternativa segura para retrovisores:** Use composto polidor de corte/refino (como **V-Cut**, **V-20** ou polidor de vidro) aplicado com aplicador de espuma/microfibra em movimentos suaves e remova com microfibra limpa. Depois finalize os vidros com **Glazy** (técnica dos 2 panos Waffle).'
    );
  }

  // 3. Headliner (forro de teto)
  if (/forro de teto|teto/.test(q) && /sintra|limp|dilu|higien|teto/.test(q)) {
    return (
      '✅ **Limpeza segura do forro de teto:**\n' +
      '• **Produto & Diluição:** **Sintra Pro** diluído em **1:10** (ou **Sintra Fast** pronto uso).\n' +
      '• **Técnica segura:** Borrife sempre na **microfibra limpa** (nunca direto no teto), faça movimentos suaves em uma única direção sem encharcar e seque na sequência com um segundo pano seco.\n' +
      '⚠️ **Nunca use extratora nem encharque o forro de teto** — a umidade excessiva solta a cola e faz o tecido despencar.'
    );
  }

  // 4. Engine bay (motor)
  if (/\bmotor\b|cofre/.test(q)) {
    return (
      '✅ **Limpeza segura de motor:**\n' +
      '• **Regra nº 1:** O motor precisa estar **100% frio** antes de aplicar qualquer produto ou água.\n' +
      '• **Produtos recomendados:** **V-Mol** (1:10 a 1:20), **Impact** (1:5 a 1:10) ou **Moto-V** (1:5 a 1:10), com ação mecânica de pincéis macios.\n' +
      '• **Proteção:** Proteja módulos eletrônicos/alternador, evite jato de alta pressão colado nos chicotes e finalize após secar com **Verniz de Motor**.'
    );
  }

  // 5. Leather seats (couro)
  if (/\bcouro\b|higicouro|hidracouro/.test(q)) {
    return (
      '✅ **Cuidado seguro em bancos de couro:**\n' +
      '• **Limpeza:** Use **Higicouro** (pronto uso) ou limpador específico de couro com escova de cerdas macias em movimentos circulares suaves, removendo a sujeira com microfibra limpa.\n' +
      '• **Hidratação:** Com o couro seco, aplique **Hidracouro** (camada fina) e dê acabamento seco para não ficar escorregadio.\n' +
      '⚠️ Evite APC alcalino forte ou álcool em gel no couro (resseca e desbota).'
    );
  }

  // 6. Search across Custom Products + Vonixx Catalog + Pro Multi-brand Catalog + Strength Catalog
  interface ScoredProduct {
    score: number;
    title: string;
    brand: string;
    phLabel: string;
    dilution: string;
    action: string;
    tip: string;
  }

  const candidates: ScoredProduct[] = [];

  for (const cp of customProducts) {
    const hay = normalizeSearchText(
      `${cp.brand} ${cp.name} ${cp.quickAction} ${cp.whereToUse} ${cp.role}`
    );
    let score = 0;
    if (q.includes(normalizeSearchText(cp.name)) && cp.name.length >= 3) score += 12;
    if (q.includes(normalizeSearchText(cp.brand)) && cp.brand.length >= 3) score += 4;
    for (const t of tokens) {
      if (hay.includes(t)) score += 3;
    }
    if (score >= 4) {
      candidates.push({
        score,
        title: `${cp.brand} ${cp.name} (${cp.volume})`,
        brand: cp.brand,
        phLabel: cp.phLabel,
        dilution: cp.dilution,
        action: cp.quickAction,
        tip: cp.role,
      });
    }
  }

  for (const item of VONIXX_PRODUCTS_CATALOG) {
    const hay = normalizeSearchText(
      `vonixx ${item.name} ${item.quickAction} ${item.whereToUse} ${item.role}`
    );
    let score = 0;
    const normName = normalizeSearchText(item.name);
    if (normName.length >= 3 && q.includes(normName)) score += 12;
    for (const t of tokens) {
      if (hay.includes(t)) score += 2;
    }
    if (score >= 4) {
      candidates.push({
        score,
        title: `Vonixx ${item.name}`,
        brand: 'Vonixx',
        phLabel: item.phLabel,
        dilution: item.dilution,
        action: item.quickAction,
        tip: item.role,
      });
    }
  }

  for (const item of PRO_DETAILER_CATALOG) {
    const hay = normalizeSearchText(
      `${item.brand} ${item.name} ${item.quickAction} ${item.proTip}`
    );
    let score = 0;
    const normName = normalizeSearchText(item.name);
    if (normName.length >= 3 && q.includes(normName)) score += 11;
    for (const t of tokens) {
      if (hay.includes(t)) score += 2;
    }
    if (score >= 4) {
      candidates.push({
        score,
        title: `${item.brand} ${item.name} (${item.volume})`,
        brand: item.brand,
        phLabel: item.phLabel,
        dilution: item.dilution,
        action: item.quickAction,
        tip: item.proTip,
      });
    }
  }

  for (const topic of STRENGTH_CATALOG_TOPICS) {
    for (const prod of topic.products) {
      const hay = normalizeSearchText(
        `${prod.brand} ${prod.officialName} ${prod.summary} ${prod.howToUse} ${topic.title}`
      );
      let score = 0;
      const normName = normalizeSearchText(prod.officialName);
      if (normName.length >= 4 && q.includes(normName)) score += 10;
      for (const t of tokens) {
        if (hay.includes(t)) score += 2;
      }
      if (score >= 5) {
        candidates.push({
          score,
          title: `${prod.brand} ${prod.officialName}`,
          brand: prod.brand,
          phLabel: topic.title,
          dilution: prod.dilutionHint ?? 'Conforme rótulo',
          action: prod.summary,
          tip: prod.howToUse,
        });
      }
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  const uniqueTop: ScoredProduct[] = [];
  const seen = new Set<string>();
  for (const c of candidates) {
    const key = normalizeSearchText(c.title);
    if (!seen.has(key)) {
      seen.add(key);
      uniqueTop.push(c);
    }
    if (uniqueTop.length >= 2) break;
  }

  if (uniqueTop.length > 0) {
    const lines = uniqueTop.map(
      (p) =>
        `• **${p.title}** (${p.phLabel})\n  - **Diluição:** ${p.dilution}\n  - **Função:** ${p.action}\n  - **Dica técnica:** ${p.tip}`
    );
    return (
      `📋 **Consulta na Base Técnica Local (Edu Estética Automotiva):**\n\n${lines.join('\n\n')}\n\n` +
      '⚠️ *Lembrete de bancada:* Trabalhe sempre na sombra, com a peça fria e sem misturar químicos ácidos com alcalinos.'
    );
  }

  // 7. Stain diagnosis / Emergency / Traps / Procedures search
  for (const stain of STAIN_DIAGNOSIS_LIST) {
    const hay = normalizeSearchText(
      `${stain.symptom} ${stain.area} ${stain.keywords.join(' ')} ${stain.primaryProduct}`
    );
    if (tokens.some((t) => hay.includes(t))) {
      return (
        `🔍 **Diagnóstico: ${stain.symptom}** (${stain.area})\n` +
        `• **Produto indicado:** ${stain.primaryProduct}${stain.secondaryProduct ? ` + ${stain.secondaryProduct}` : ''} (${stain.phLabel} · ${stain.dilution})\n` +
        `• **Como resolver:** ${stain.quickSolution}\n` +
        `⚠️ **Evite:** ${stain.avoidNote}`
      );
    }
  }

  for (const emerg of EMERGENCY_PLAYBOOKS) {
    const hay = normalizeSearchText(`${emerg.title} ${emerg.first60Seconds}`);
    if (tokens.some((t) => hay.includes(t))) {
      return (
        `🚨 **${emerg.title}** (${emerg.urgency})\n` +
        `• **Primeiros 60s:** ${emerg.first60Seconds}\n` +
        `• **Produtos:** ${emerg.productsNeeded.join(', ')}\n` +
        `⚠️ **Nunca faça:** ${emerg.neverDo}`
      );
    }
  }

  for (const trap of PRODUCT_TRAPS_LIST) {
    const hay = normalizeSearchText(`${trap.trapName} ${trap.smartAlternative}`);
    if (tokens.some((t) => hay.includes(t))) {
      return (
        `⚠️ **Cuidado — ${trap.trapName}:**\n` +
        `• **Por que evitar:** ${trap.damageCaused}\n` +
        `✅ **Alternativa profissional:** ${trap.smartAlternative}`
      );
    }
  }

  for (const proc of PROCEDURES_DATABASE) {
    const hay = normalizeSearchText(`${proc.title} ${proc.category} ${proc.summary}`);
    if (tokens.some((t) => hay.includes(t))) {
      const lightProds = proc.lightMode.products.map((p) => `${p.name} (${p.dilution})`).join(', ');
      const heavyProds = proc.heavyMode.products.map((p) => `${p.name} (${p.dilution})`).join(', ');
      return (
        `🧰 **Protocolo: ${proc.title}**\n` +
        `• **Sujeira Leve:** ${lightProds}\n` +
        `• **Sujeira Pesada:** ${heavyProds}\n` +
        `⚠️ **Cuidado:** Trabalhe sempre na sombra e com a superfície fria.`
      );
    }
  }

  // 8. General helpful guidance if question didn't match a specific catalog entry
  return (
    '🧰 **Guia Rápido de Bancada (Modo Local):**\n' +
    'Posso te ajudar com diluições, segurança química e protocolos de qualquer área do carro! Tente perguntar citando o produto ou a peça, por exemplo:\n' +
    '• *"Qual diluição do V-Mol ou Sintra Pro?"*\n' +
    '• *"Posso misturar ácido com alcalino?"*\n' +
    '• *"Como tirar chuva ácida do retrovisor?"*\n' +
    '• *"Como limpar motor ou bancos de couro?"*'
  );
}
