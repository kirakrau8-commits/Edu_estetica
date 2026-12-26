import { VS_CODE_NAV_TREE } from '../data/navigationTree';
import { PROCEDURES_DATABASE, VONIXX_PRODUCTS_CATALOG } from '../data/vonixxDatabase';
import { PRO_DETAILER_CATALOG } from '../data/proDetailerCatalog';
import { STRENGTH_CATALOG_TOPICS } from '../data/strengthCatalogData';
import { EMERGENCY_PLAYBOOKS, PRODUCT_TRAPS_LIST } from '../data/newToolsData';
import { DANGEROUS_MIX_ALERTS, STAIN_DIAGNOSIS_LIST } from '../data/workshopData';
import { normalizeSearchText } from './detailingLogic';

interface KnowledgeDoc {
  title: string;
  text: string;
  keywords: string;
}

const navigationLines = VS_CODE_NAV_TREE.map((folder) =>
  `${folder.label}: ${folder.items.map((item) => `${item.label} [${item.id}]${item.shortHint ? ` — ${item.shortHint}` : ''}`).join('; ')}`
);

const docs: KnowledgeDoc[] = [];

for (const procedure of PROCEDURES_DATABASE) {
  docs.push({
    title: `Protocolo: ${procedure.title}`,
    text: `${procedure.category}. ${procedure.summary}\nLeve: ${procedure.lightMode.steps.join(' ')}\nPesada: ${procedure.heavyMode.steps.join(' ')}\nAlertas: ${procedure.lightMode.criticalAlert} ${procedure.heavyMode.criticalAlert}`,
    keywords: `${procedure.title} ${procedure.category} ${procedure.areaKeywords.join(' ')} ${procedure.symptomKeywords.join(' ')}`,
  });
}

for (const product of VONIXX_PRODUCTS_CATALOG) {
  docs.push({
    title: `Produto Vonixx: ${product.name}`,
    text: `Área: ${product.relatedCategory}. Ação: ${product.quickAction}. Uso: ${product.whereToUse}. Diluição: ${product.dilution}. Orientação: ${product.role}`,
    keywords: `${product.name} ${product.relatedCategory} ${product.quickAction} ${product.whereToUse}`,
  });
}

for (const product of PRO_DETAILER_CATALOG.filter((item) => item.brand === 'Vonixx')) {
  docs.push({
    title: `Catálogo profissional Vonixx: ${product.name}`,
    text: `Área: ${product.areaId}. Ação: ${product.quickAction}. Diluição: ${product.dilution}. Dica: ${product.proTip}`,
    keywords: `${product.name} ${product.areaId} ${product.quickAction}`,
  });
}

for (const topic of STRENGTH_CATALOG_TOPICS) {
  docs.push({
    title: `Página ${topic.title}`,
    text: `${topic.subtitle}\n${topic.subtopics.map((subtopic) => subtopic.label).join(', ')}`,
    keywords: `${topic.title} ${topic.subtitle} ${topic.subtopics.map((subtopic) => `${subtopic.label} ${subtopic.id}`).join(' ')}`,
  });
  for (const product of topic.products.filter((item) => item.brand === 'Vonixx')) {
    docs.push({
      title: `Comparação de força — Vonixx ${product.officialName}`,
      text: `${product.summary} Modo de uso: ${product.howToUse}. Intensidade: ${product.strength}. Diluição: ${product.dilutionHint ?? 'não especificada no catálogo local'}.`,
      keywords: `${product.officialName} ${topic.title} ${product.subtopicId} ${product.summary}`,
    });
  }
}

for (const item of EMERGENCY_PLAYBOOKS) {
  docs.push({ title: `Emergência: ${item.title}`, text: `Primeiros 60 segundos: ${item.first60Seconds}. Nunca faça: ${item.neverDo}`, keywords: `${item.title} ${item.first60Seconds} ${item.neverDo}` });
}
for (const item of PRODUCT_TRAPS_LIST) {
  docs.push({ title: `Alerta de segurança: ${item.trapName}`, text: `${item.damageCaused}. Alternativa: ${item.smartAlternative}`, keywords: `${item.trapName} ${item.whyItIsATrap} ${item.damageCaused}` });
}
for (const item of DANGEROUS_MIX_ALERTS) {
  docs.push({ title: `Compatibilidade química: ${item.mixTitle}`, text: `${item.risk} Alternativa segura: ${item.safeAlternative}`, keywords: `${item.mixTitle} ${item.risk} ${item.safeAlternative}` });
}
for (const item of STAIN_DIAGNOSIS_LIST) {
  docs.push({ title: `Diagnóstico: ${item.symptom}`, text: `Área: ${item.area}. Produto e diluição: ${item.primaryProduct} (${item.dilution}). Solução: ${item.quickSolution}. Evite: ${item.avoidNote}`, keywords: `${item.symptom} ${item.area} ${item.keywords.join(' ')}` });
}

function clean(value: unknown, max = 400): string {
  return typeof value === 'string' ? value.replace(/[<>]/g, '').trim().slice(0, max) : '';
}

/** Retrieves matching static page/catalog content plus user-saved product facts. */
export function buildRelevantSiteContext(
  question: string,
  customProducts: unknown[] = [],
  maxChars = 7000,
): string {
  const q = normalizeSearchText(question);
  const tokens = q.split(/[^a-z0-9]+/).filter((token) => token.length > 2);
  const isSiteQuestion = /\b(app|site|aba|pagina|pasta|menu|onde|naveg|botao|ferramenta|catalogo|estoque|historico|agenda|carro 3d)\b/.test(q);
  const relevant = docs
    .map((doc) => {
      const hay = normalizeSearchText(`${doc.title} ${doc.keywords} ${doc.text}`);
      const score = tokens.reduce((sum, token) => sum + (hay.includes(token) ? (normalizeSearchText(doc.title).includes(token) ? 4 : 1) : 0), 0);
      return { doc, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, isSiteQuestion ? 8 : 5)
    .map(({ doc }) => `${doc.title}\n${doc.text}`);

  const custom = customProducts.slice(0, 80).flatMap((raw) => {
    if (!raw || typeof raw !== 'object') return [];
    const item = raw as Record<string, unknown>;
    const fields = [clean(item.brand, 60), clean(item.name, 100), clean(item.areaId, 40), clean(item.dilution, 100), clean(item.quickAction, 200), clean(item.whereToUse, 200), clean(item.role, 300)];
    const text = fields.filter(Boolean).join(' | ');
    const hay = normalizeSearchText(text);
    return tokens.some((token) => hay.includes(token)) ? [`Produto salvo pelo usuário: ${text}`] : [];
  });

  const sections = [
    'MAPA COMPLETO DE NAVEGAÇÃO DO SITE (conteúdo estático do app):',
    ...navigationLines,
    'CONTEÚDO LOCAL MAIS RELACIONADO À PERGUNTA:',
    ...(relevant.length ? relevant : ['Nenhuma entrada técnica específica foi localizada no índice local.']),
    ...(custom.length ? ['PRODUTOS CADASTRADOS PELO USUÁRIO:', ...custom] : []),
  ];
  let context = sections.join('\n');
  if (context.length > maxChars) context = `${context.slice(0, maxChars - 24)}\n[contexto reduzido por limite]`;
  return context;
}

export const SITE_KNOWLEDGE_DOCUMENT_COUNT = docs.length;
