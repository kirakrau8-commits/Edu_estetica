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
 * Resolves `/api/*` endpoints cleanly against the current origin so installed
 * Chrome PWAs launched with relative `start_url: "./"` never build broken paths.
 */
export function resolveApiUrl(
  apiPath: string,
  origin?: string
): string {
  const cleanPath = apiPath.startsWith('/') ? apiPath : `/${apiPath}`;
  const configuredApiOrigin =
    (import.meta as ImportMeta & {
      env?: Record<string, string | undefined>;
    }).env?.VITE_API_BASE_URL?.trim() ?? '';
  const resolvedOrigin =
    origin !== undefined
      ? origin
      : configuredApiOrigin
      ? configuredApiOrigin
      : typeof window !== 'undefined' &&
        window.location?.origin &&
        window.location.origin !== 'null'
      ? window.location.origin
      : '';

  if (!resolvedOrigin || /^file:/i.test(resolvedOrigin)) {
    return cleanPath;
  }
  return `${resolvedOrigin.replace(/\/+$/, '')}${cleanPath}`;
}

/**
 * Detects when the `/api/*` Express backend is absent or intercepted (e.g.
 * static GitHub Pages 404/405, Chrome PWA auth redirect returning 200 HTML,
 * Service Worker fallback HTML, opaque status 0, or 502/503/504 cold start).
 * Genuine JSON API errors (400/403/429/500 with `application/json`) return `false`.
 */
export function isBackendUnavailableResponse(
  status: number,
  contentType: string | null | undefined,
  parsedHasJsonError: boolean
): boolean {
  if (
    status === 0 ||
    status === 404 ||
    status === 405 ||
    status === 501 ||
    status === 502 ||
    status === 503 ||
    status === 504
  ) {
    return true;
  }
  const ct = (contentType || '').toLowerCase();
  if (!parsedHasJsonError && !ct.includes('application/json')) {
    return true;
  }
  return false;
}

/**
 * Returns false for empty values or unconfigured template/container sentinel
 * placeholders (e.g. `__AI_STUDIO_...`, `MY_GEMINI_API_KEY`, `YOUR_API_KEY`)
 * so the server never sends a placeholder token to Google APIs (preventing 401).
 */
export function isConfiguredGeminiApiKey(
  rawKey: string | undefined | null
): boolean {
  if (typeof rawKey !== 'string') return false;
  const trimmed = rawKey.trim();
  if (trimmed.length < 10) return false;
  if (trimmed.startsWith('__') || trimmed.endsWith('__')) return false;
  if (
    /^(MY_GEMINI_API_KEY|YOUR_GEMINI_API_KEY|YOUR_API_KEY|PLACEHOLDER|REPLACE_ME|CHANGE_ME|NONE|NULL|UNDEFINED)$/i.test(
      trimmed
    )
  ) {
    return false;
  }
  return true;
}

export interface JsonPostResult<T> {
  ok: boolean;
  status: number;
  contentType: string | null;
  data: T;
  backendUnavailable: boolean;
  networkError: boolean;
}

function isRetryableStatus(status: number): boolean {
  return status === 0 || status === 502 || status === 503 || status === 504;
}

/**
 * GitHub Pages has no local Express API. This remains a safe fallback for
 * builds without VITE_API_BASE_URL; production builds point to Render.
 */
export function isStaticGithubPagesHost(hostname?: string): boolean {
  const host =
    hostname ??
    (typeof window !== 'undefined' ? window.location?.hostname : undefined) ??
    '';
  return host.toLowerCase().endsWith('.github.io');
}

function hasConfiguredApiOrigin(): boolean {
  return Boolean(
    (import.meta as ImportMeta & {
      env?: Record<string, string | undefined>;
    }).env?.VITE_API_BASE_URL?.trim()
  );
}

function delayMs(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = globalThis.setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      globalThis.clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Sends a JSON POST request hardened for installed Chrome PWAs:
 * - bypasses browser/SW HTTP caches (`cache: 'no-store'`)
 * - includes same-origin session cookies (`credentials: 'same-origin'`)
 * - fast-fails when `navigator.onLine === false`
 * - automatically retries once on transient cold-start / 5xx / network glitches
 */
export async function postJsonWithPwaRetry<T extends { error?: string }>(
  apiPath: string,
  payload: unknown,
  options?: {
    signal?: AbortSignal;
    perAttemptTimeoutMs?: number;
    maxRetries?: number;
  }
): Promise<JsonPostResult<T>> {
  if (
    (typeof navigator !== 'undefined' && navigator.onLine === false) ||
    (isStaticGithubPagesHost() && !hasConfiguredApiOrigin())
  ) {
    return {
      ok: false,
      status: 0,
      contentType: null,
      data: {} as T,
      backendUnavailable: true,
      networkError: true,
    };
  }

  const url = resolveApiUrl(apiPath);
  const perAttemptTimeoutMs = options?.perAttemptTimeoutMs ?? 12000;
  const maxRetries = options?.maxRetries ?? 1;
  const externalSignal = options?.signal;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const attemptController = new AbortController();
    const onExternalAbort = () => attemptController.abort();
    if (externalSignal) {
      if (externalSignal.aborted) {
        return {
          ok: false,
          status: 0,
          contentType: null,
          data: {} as T,
          backendUnavailable: true,
          networkError: true,
        };
      }
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
    const timer = globalThis.setTimeout(
      () => attemptController.abort(),
      perAttemptTimeoutMs
    );

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        credentials: 'same-origin',
        cache: 'no-store',
        body: JSON.stringify(payload),
        signal: attemptController.signal,
      });

      const contentType = res.headers.get('content-type');
      const data = (await res.json().catch(() => ({}))) as T;
      const backendUnavailable = isBackendUnavailableResponse(
        res.status,
        contentType,
        Boolean(data?.error)
      );

      if (attempt < maxRetries && isRetryableStatus(res.status)) {
        await delayMs(650, externalSignal);
        continue;
      }

      return {
        ok: res.ok && !backendUnavailable,
        status: res.status,
        contentType,
        data,
        backendUnavailable,
        networkError: false,
      };
    } catch {
      if (externalSignal?.aborted) {
        return {
          ok: false,
          status: 0,
          contentType: null,
          data: {} as T,
          backendUnavailable: true,
          networkError: true,
        };
      }
      if (attempt < maxRetries) {
        try {
          await delayMs(650, externalSignal);
          continue;
        } catch {
          // aborted while waiting
        }
      }
      return {
        ok: false,
        status: 0,
        contentType: null,
        data: {} as T,
        backendUnavailable: true,
        networkError: true,
      };
    } finally {
      globalThis.clearTimeout(timer);
      externalSignal?.removeEventListener('abort', onExternalAbort);
    }
  }

  return {
    ok: false,
    status: 0,
    contentType: null,
    data: {} as T,
    backendUnavailable: true,
    networkError: true,
  };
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

/** Interprets common Brazilian chat shortcuts without changing the original message. */
export function expandBrazilianChatShortcuts(input: string): string {
  const replacements: Record<string, string> = {
    pq: 'porque', porq: 'porque', vc: 'você', vcs: 'vocês', tb: 'também', tbm: 'também',
    n: 'não', nao: 'não', q: 'que', ql: 'qual', pra: 'para', pro: 'para o', num: 'em um', numa: 'em uma',
    ta: 'está', blz: 'beleza', obg: 'obrigado', vlw: 'valeu',
  };
  return input.replace(/(^|\s)(pq|porq|vc|vcs|tb|tbm|n|nao|não|q|ql|pra|pro|num|numa|ta|tá|blz|obg|vlw)(?=\s|$)/gi, (full, prefix: string, word: string) => `${prefix}${replacements[word.toLowerCase()] || word}`);
}

export interface TextSegment {
  text: string;
  bold: boolean;
  url?: string;
}

/**
 * Splits markdown bold and safe HTTP(S) links into structured segments for chat bubbles.
 */
export function parseBoldTextParts(input: string): TextSegment[] {
  if (!input) return [];
  const parts = input.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g);
  return parts
    .filter((p) => p.length > 0)
    .map((part) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return { text: part.slice(2, -2), bold: true };
      }
      const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/i);
      if (link) {
        return { text: link[1], bold: false, url: link[2] };
      }
      return { text: part.replace(/\*/g, ''), bold: false };
    });
}

/**
 * Deterministic technical knowledge-base fallback used when a reliable local
 * answer exists or the server `/api/assistant/chat` is unavailable.
 */
export function answerFromLocalKnowledgeBase(
  rawQuestion: string,
  customProducts: CustomDetailingProduct[] = []
): string {
  const q = normalizeSearchText(expandBrazilianChatShortcuts(rawQuestion));
  const tokens = extractMeaningfulTokens(q);

  if (/^(oi|ola|olá|bom dia|boa tarde|boa noite|tudo bem|teste)\b/i.test(q.trim())) {
    return 'Olá! Estou pronto para ajudar com produtos, diluições, segurança, orçamento ou dúvidas do seu atendimento.';
  }

  if (/(super\s*bonder|cianoacrilato|cola instantanea|cola super)/.test(q) && /(painel|plastico|plástico|acabamento|console)/.test(q)) {
    return (
      '⚠️ **Super Bonder no painel/plástico:** não puxe a cola seca e não use acetona, thinner ou removedor forte.\n' +
      '• **Faça:** teste primeiro um removedor de cianoacrilato próprio em área escondida e use espátula plástica, sem raspar com metal.\n' +
      '• **Cuidado:** se o painel for texturizado, soft-touch ou emborrachado, pare e procure um detailer; solvente pode remover a pintura/acabamento.'
    );
  }

  // 1. Chemical Mixing / Compatibility Safety Rules
  if (
    /\b(mistur|junt|mesmo borrifador|mesmo frasco|reacao|acido.*alcalin|alcalin.*acido)\b/.test(
      q
    )
  ) {
    if (/extrator|tanque|v-?floc|shampoo/.test(q)) {
      return (
        '🚫 **Não coloque shampoo comum na extratora.** A espuma pode queimar a turbina.\n' +
        '• **Use:** Extractus (1:10 a 1:20) borrifado no tecido.\n' +
        '• **Tanque:** Apenas água limpa.'
      );
    }

    if (/izer|v-?mol|removex|prizm|alumax|delet|pluri|impact/.test(q)) {
      return (
        '🚫 **Não misture no mesmo borrifador!** Misturar químicos altera o pH e pode manchar.\n' +
        '• **Jeito certo:** Aplique um produto por vez na sombra.\n' +
        '• **Segurança:** Enxágue 100% com água antes de passar o próximo.'
      );
    }

    const topAlert = DANGEROUS_MIX_ALERTS[0];
    return (
      `🚫 **Nunca misture ácido com alcalino.**\n` +
      `• **Risco:** Libera vapores e pode queimar a peça.\n` +
      `• **Jeito certo:** ${topAlert.safeAlternative}`
    );
  }

  // 2. Acid rain / Side mirrors (retrovisores)
  if (/retrovisor|chuva acida|marca d.?agua|prizm/.test(q)) {
    return (
      '⚠️ **Nunca use Prizm em retrovisor** (queima o espelho).\n' +
      '• **Alternativa segura:** Composto polidor **V-Cut** ou **V-20** com aplicador de espuma.\n' +
      '• **Nos vidros lisos:** Se usar Prizm, trabalhe na sombra e enxágue em até 40s.'
    );
  }

  // 3. Headliner (forro de teto): answer risk questions before product advice.
  if (
    /forro de teto|teto/.test(q) &&
    /extrator|extratora|cair|descolar|soltar|enchar|molhar|borrifar|borrif/.test(q)
  ) {
    return (
      '⚠️ **Sim, pode descolar, mas não é automático:** o risco aumenta se o forro ficar encharcado ou já estiver velho, com a cola enfraquecida. Não dá para afirmar que acontecerá em todo Cruze; o ano e o estado atual do forro importam.\n\n' +
      'O tecido é laminado a uma espuma e colado ao teto. Quando entra líquido demais, a espuma pode reter umidade e o conjunto fica mais vulnerável a ceder. Borrifar uma pequena quantidade no pano é diferente de borrifar direto até molhar a espuma. A extratora também pode deixar umidade excessiva ou forçar um revestimento já fragilizado; por isso, o mais prudente é não usá-la nessa peça.\n\n' +
      '• **Como limpar com menos risco:** primeiro tire o pó a seco; umedeça levemente uma microfibra limpa (não deixe pingando); teste num canto discreto e espere alguns minutos para conferir cor e textura; passe com toques leves numa área pequena, sem esfregar nem pressionar; em seguida, use outra microfibra seca para absorver a umidade e deixe o carro ventilado. Não encharque, não direcione borrifador para o teto e não use calor forte para acelerar a secagem.\n' +
      '• **Produto:** se optar por Sintra Pro, a referência local é 1:10, mas confira o rótulo do seu produto e faça o teste antes. Se notar tecido cedendo, bolhas, borda solta ou espuma exposta, pare; não molhe mais nem tente colar por cima. Nesse caso, procure um profissional de tapeçaria automotiva.'
    );
  }

  if (/forro de teto|teto/.test(q) && /sintra|limp|dilu|higien|teto/.test(q)) {
    return (
      'Para limpar o forro, o principal cuidado é controlar a umidade: o tecido é colado a uma espuma, e molhar demais pode comprometer a cola e fazê-lo ceder.\n' +
      '• **Produto e diluição:** para Sintra Pro, a referência local é **1:10**; confirme o rótulo da embalagem, pois a instrução do fabricante deve prevalecer. Não aumente a concentração para tentar remover a mancha sem antes testar.\n' +
      '• **Passo a passo:** remova o pó a seco; aplique pouca solução numa microfibra (não direto no teto); teste numa área escondida e confira se não altera cor ou textura; trabalhe em pequenas áreas com toques leves, sem esfregar forte; absorva em seguida com pano seco e deixe o veículo ventilado.\n' +
      '⚠️ Evite extratora, vapor, excesso de produto e calor forte; não encharque o forro. Se estiver cedendo, com bolhas ou bordas soltas, não o molhe nem tente puxar ou colar: interrompa a limpeza e procure um profissional.'
    );
  }

  // 4. Engine bay (motor)
  if (/\bmotor\b|cofre/.test(q)) {
    return (
      '✅ **Limpeza segura de motor:**\n' +
      '• **Produtos:** V-Mol (1:10), Impact (1:5 a 1:10) ou Moto-V + pincel macio.\n' +
      '• **Regra obrigatória:** Motor **100% frio** e proteja módulos e alternador.\n' +
      '• **Acabamento:** Seque bem e aplique Verniz de Motor.'
    );
  }

  // 5. Leather seats (couro)
  if (/\bcouro\b|higicouro|hidracouro/.test(q)) {
    return (
      '✅ **Bancos de couro:**\n' +
      '• **Limpeza:** Higicouro (pronto uso) + escova macia + microfibra limpa.\n' +
      '• **Hidratação:** Hidracouro em camada fina com o couro seco.\n' +
      '⚠️ Nunca use APC alcalino forte ou álcool no couro.'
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
  if (candidates.length > 0) {
    const top = candidates[0];
    return (
      `✅ **${top.title}** (${top.phLabel})\n` +
      `• **Diluição:** ${top.dilution}\n` +
      `• **Para que serve:** ${top.action}\n` +
      `⚠️ Use sempre na sombra e com a peça fria.`
    );
  }

  // 7. Stain diagnosis / Emergency / Traps / Procedures search
  for (const stain of STAIN_DIAGNOSIS_LIST) {
    const hay = normalizeSearchText(
      `${stain.symptom} ${stain.area} ${stain.keywords.join(' ')} ${stain.primaryProduct}`
    );
    if (tokens.some((t) => hay.includes(t))) {
      return (
        `🔍 **${stain.symptom}**\n` +
        `• **Produto:** ${stain.primaryProduct} (${stain.dilution})\n` +
        `• **Como fazer:** ${stain.quickSolution}\n` +
        `⚠️ **Evite:** ${stain.avoidNote}`
      );
    }
  }

  for (const emerg of EMERGENCY_PLAYBOOKS) {
    const hay = normalizeSearchText(`${emerg.title} ${emerg.first60Seconds}`);
    if (tokens.some((t) => hay.includes(t))) {
      return (
        `🚨 **${emerg.title}**\n` +
        `• **Ação rápida:** ${emerg.first60Seconds}\n` +
        `⚠️ **Nunca faça:** ${emerg.neverDo}`
      );
    }
  }

  for (const trap of PRODUCT_TRAPS_LIST) {
    const hay = normalizeSearchText(`${trap.trapName} ${trap.smartAlternative}`);
    if (tokens.some((t) => hay.includes(t))) {
      return (
        `⚠️ **Evite: ${trap.trapName}**\n` +
        `• **Problema:** ${trap.damageCaused}\n` +
        `✅ **Use no lugar:** ${trap.smartAlternative}`
      );
    }
  }

  for (const proc of PROCEDURES_DATABASE) {
    const hay = normalizeSearchText(`${proc.title} ${proc.category} ${proc.summary}`);
    if (tokens.some((t) => hay.includes(t))) {
      const lightProds = proc.lightMode.products.map((p) => `${p.name} (${p.dilution})`).join(', ');
      const heavyProds = proc.heavyMode.products.map((p) => `${p.name} (${p.dilution})`).join(', ');
      return (
        `🧰 **${proc.title}**\n` +
        `• **Leve:** ${lightProds}\n` +
        `• **Pesada:** ${heavyProds}\n` +
        `⚠️ Sempre na sombra e superfície fria.`
      );
    }
  }

  // 8. Short fallback
  return (
    '🧰 Pergunte direto pelo **produto** ou **peça do carro**:\n' +
    '• "Qual diluição do V-Mol?"\n' +
    '• "Como limpar motor ou couro?"\n' +
    '• "Como tirar chuva ácida do retrovisor?"'
  );
}

/** True when the local technical catalog has a real answer instead of its generic prompt. */
export function hasLocalKnowledgeBaseAnswer(
  rawQuestion: string,
  customProducts: CustomDetailingProduct[] = []
): boolean {
  const q = normalizeSearchText(expandBrazilianChatShortcuts(rawQuestion));
  const knownProduct =
    /\b(v[- ]?floc|v[- ]?mol|v[- ]?cut|v[- ]?20|sintra(?: pro| fast)?|prizm|impact|extractus|higicouro|hidracouro|izer|removex|alumax|pluri|delet|moto[- ]?v|verniz de motor)\b/.test(q);
  const knownSafetyTopic =
    /mistur|mesmo borrifador|extrator|tanque|retrovisor|chuva acida|forro de teto|banco de couro|cofre do motor|limpeza de motor|super\s*bonder|cianoacrilato|cola instantanea/.test(q);

  // Only use the instant fallback for topics with an explicit, high-confidence
  // match. Unknown combinations (e.g. glue on a dashboard) must go to Gemini
  // instead of receiving an unrelated catalog result.
  return (knownProduct || knownSafetyTopic) && Boolean(answerFromLocalKnowledgeBase(rawQuestion, customProducts));
}
