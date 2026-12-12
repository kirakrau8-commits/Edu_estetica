import {
  STRENGTH_CATALOG_TOPICS,
  StrengthCatalogProduct,
  StrengthLevel,
} from '../data/strengthCatalogData';
import { POST_SERVICE_OPTIONS } from '../data/newToolsData';

export interface ComparableProductItem {
  key: string; // unique id across catalog: `${topicId}:${product.id}`
  product: StrengthCatalogProduct;
  topicId: string;
  topicTitle: string;
  folderLabel: string;
  whereToUse: string;
  whereForbidden: string;
}

/**
 * Derives clear, technically accurate prohibition/safety warnings for every product in the multi-brand strength catalog.
 */
export function deriveProductProhibition(
  product: StrengthCatalogProduct,
  topicId: string
): string {
  const name = product.officialName.toLowerCase();
  const text = `${product.officialName} ${product.summary} ${product.howToUse}`.toLowerCase();

  if (name.includes('prizm') || name.includes('focus') || name.includes('alumax') || text.includes('ácido') || text.includes('acido')) {
    return 'PROIBIDO em retrovisores, sob o sol, em peças quentes ou deixar secar (máx. 40s). Evite contato com cromados, alumínio polido e pintura sem enxágue imediato.';
  }
  if (name.includes('verniz de motor')) {
    return 'PROIBIDO borrifar em escapamento/catalisador, discos de freio, correias ou com motor quente.';
  }
  if (name.includes('izer') || text.includes('ferroso')) {
    return 'Não deixar secar no sol ou sobre rodas diamantadas sem verniz. Nunca misturar com produtos ácidos ou alcalinos.';
  }
  if (name.includes('delet') || name.includes('removex') || name.includes('impact') || name.includes('solupan') || name.includes('moto-v') || name.includes('pluri') || product.strength === 'forte') {
    return 'PROIBIDO em couro, telas multimídia, Black Piano, alumínio sem verniz ou peças quentes. Nunca aplicar no sol ou deixar secar (risco de manchar verniz e plásticos).';
  }
  if (name.includes('strike') || text.includes('piche') || text.includes('solvente')) {
    return 'Evitar uso contínuo em plásticos sem pintura, borrachas ressecadas e lentes de farol em policarbonato. Sempre lavar após uso.';
  }
  if (topicId === 'extratora' || name.includes('extractus') || name.includes('bactran')) {
    return 'Não encharcar forro de teto (risco de descolar a cola) e não aplicar puro em telas multimídia ou couro natural.';
  }
  if (topicId === 'couro' || name.includes('hidracouro') || name.includes('higicouro')) {
    return 'Não aplicar em Alcântara/camurça, pedais ou volante (risco de escorregar). Evite escovas duras.';
  }
  if (topicId === 'plasticos-internos' || name.includes('intense')) {
    return 'Não borrifar diretamente em botões elétricos, pedais, volante ou telas multimídia (borrife sempre no aplicador/pano).';
  }
  if (topicId === 'pneus' || name.includes('shiny') || name.includes('dark') || name.includes('revox')) {
    return 'Não aplicar em banda de rodagem (piso do pneu) nem em discos de freio ou pneus de moto.';
  }
  if (topicId === 'protecao') {
    return 'Não aplicar sob sol direto ou sobre lataria quente/suja (gera manchas de ancoragem e riscos).';
  }
  return 'Evitar aplicação sob sol forte ou em superfícies quentes. Sempre faça enxágue completo quando indicado e teste em área discreta.';
}

let cachedComparableList: ComparableProductItem[] | null = null;

/**
 * Returns a deduplicated list of all multi-brand catalog products enriched with whereToUse and whereForbidden for X vs Y comparisons & Minha Bancada.
 */
export function getAllComparableProducts(): ComparableProductItem[] {
  if (cachedComparableList) return cachedComparableList;

  const map = new Map<string, ComparableProductItem>();
  for (const topic of STRENGTH_CATALOG_TOPICS) {
    for (const product of topic.products) {
      const subLabel =
        topic.subtopics.find((s) => s.id === product.subtopicId)?.label ?? topic.title;
      const key = `${topic.id}:${product.id}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          product,
          topicId: topic.id,
          topicTitle: topic.title,
          folderLabel: topic.folderLabel,
          whereToUse: `${topic.title} — ${subLabel}`,
          whereForbidden: deriveProductProhibition(product, topic.id),
        });
      }
    }
  }
  cachedComparableList = Array.from(map.values());
  return cachedComparableList;
}

export function getStrengthRankScore(level: StrengthLevel): number {
  switch (level) {
    case 'fraco':
      return 1;
    case 'medio':
      return 2;
    case 'forte':
      return 3;
  }
}

export function buildPostServiceWhatsAppText(params: {
  clientName: string;
  vehicleModel: string;
  selectedServiceIds: string[];
  customNote?: string;
}): string {
  const client = params.clientName.trim();
  const vehicle = params.vehicleModel.trim();
  const greeting = client ? `Olá, ${client}! 👋` : 'Olá! 👋';
  const vehicleLine = vehicle
    ? `Seu *${vehicle}* ficou pronto e protegido com cuidado profissional!`
    : 'Seu veículo ficou pronto e protegido com cuidado profissional!';

  const selected = POST_SERVICE_OPTIONS.filter((opt) =>
    params.selectedServiceIds.includes(opt.id)
  );
  const effectiveServices = selected.length > 0 ? selected : [POST_SERVICE_OPTIONS[0]];

  const lines: string[] = [
    greeting,
    '',
    `✨ ${vehicleLine}`,
    '',
    `📋 *Serviços realizados:* ${effectiveServices.map((s) => s.label).join(', ')}`,
    '',
    '🛡️ *Cuidados importantes pós-serviço para manter o resultado por muito mais tempo:*',
  ];

  for (const svc of effectiveServices) {
    lines.push('');
    lines.push(`*${svc.label}:*`);
    for (const care of svc.careLines) {
      lines.push(care);
    }
  }

  if (params.customNote && params.customNote.trim()) {
    lines.push('');
    lines.push(`📌 *Observação:* ${params.customNote.trim()}`);
  }

  lines.push('');
  lines.push('Qualquer dúvida, é só chamar por aqui! 🚗✨');
  return lines.join('\n');
}

export function buildWhatsAppShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function buildNearbyStoresMapsUrl(productName?: string): string {
  const query = productName && productName.trim()
    ? `loja de estetica automotiva ${productName.trim()} perto de mim`
    : 'loja de estetica automotiva produtos vonixx perto de mim';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
