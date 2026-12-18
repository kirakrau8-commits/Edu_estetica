import { VonixxCatalogItem } from '../data/vonixxDatabase';
import {
  DamagePin,
  DAMAGE_TYPES,
  GlossaryCategory,
  GlossaryTerm,
  InspectionMeta,
  ProTechniqueCategory,
  ProTechniqueItem,
  QuizQuestion,
  StainDiagnosisItem,
  StockStatus,
  WashComboTier,
} from '../data/workshopData';
import { normalizeSearchText } from './detailingLogic';

/**
 * Formats countdown seconds into MM:SS with zero-padding for tabular monospace timers.
 */
export function formatTimerSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Filters stain diagnosis entries by symptom, area, product name, or keywords.
 */
export function filterStainDiagnoses(
  items: StainDiagnosisItem[],
  query: string
): StainDiagnosisItem[] {
  const norm = normalizeSearchText(query);
  if (!norm) return items;
  const tokens = norm.split(/\s+/).filter(Boolean);

  return items.filter((item) => {
    const haystack = [
      item.symptom,
      item.area,
      item.primaryProduct,
      item.secondaryProduct ?? '',
      item.quickSolution,
      ...item.keywords,
    ];
    return tokens.every((token) =>
      haystack.some((field) => normalizeSearchText(field).includes(token))
    );
  });
}

/**
 * Filters glossary terms by search query and category.
 */
export function filterGlossaryTerms(
  terms: GlossaryTerm[],
  options: { query: string; category: GlossaryCategory }
): GlossaryTerm[] {
  const norm = normalizeSearchText(options.query);
  const tokens = norm ? norm.split(/\s+/).filter(Boolean) : [];

  return terms.filter((item) => {
    if (options.category !== 'Todos' && item.category !== options.category) {
      return false;
    }
    if (tokens.length === 0) return true;
    const fields = [item.term, item.category, item.shortDef, item.practicalTip];
    return tokens.every((token) =>
      fields.some((f) => normalizeSearchText(f).includes(token))
    );
  });
}

/**
 * Evaluates a completed or partially answered quiz and returns score, percentage, and detailing rank.
 */
export function evaluateQuiz(
  questions: QuizQuestion[],
  answers: Record<string, number>
): {
  total: number;
  answeredCount: number;
  correctCount: number;
  percentage: number;
  rankTitle: string;
} {
  const total = questions.length;
  let answeredCount = 0;
  let correctCount = 0;

  for (const q of questions) {
    if (typeof answers[q.id] === 'number') {
      answeredCount += 1;
      if (answers[q.id] === q.correctIndex) {
        correctCount += 1;
      }
    }
  }

  const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  let rankTitle = 'Aprendiz de Box';
  if (percentage >= 90) {
    rankTitle = 'Mestre Detailer Vonixx';
  } else if (percentage >= 70) {
    rankTitle = 'Detailer Técnico Profissional';
  } else if (percentage >= 50) {
    rankTitle = 'Aplicador em Evolução';
  }

  return {
    total,
    answeredCount,
    correctCount,
    percentage,
    rankTitle,
  };
}

/**
 * Estimates total duration (formatted) for a wash combo based on vehicle size.
 */
export function calculateComboEstimate(
  combo: WashComboTier,
  vehicleSize: 'hatch-sedan' | 'suv-picape'
): {
  estimatedMinutes: number;
  formattedDuration: string;
} {
  const estimatedMinutes = Math.round(
    vehicleSize === 'suv-picape' ? combo.baseMinutes * combo.suvMultiplier : combo.baseMinutes
  );
  const hours = Math.floor(estimatedMinutes / 60);
  const mins = estimatedMinutes % 60;
  const formattedDuration =
    hours === 0
      ? `${mins} min`
      : mins === 0
      ? `${hours}h`
      : `${hours}h ${String(mins).padStart(2, '0')}min`;

  return { estimatedMinutes, formattedDuration };
}

/**
 * Builds a clean WhatsApp/clipboard-ready shopping list from Vonixx inventory stock statuses.
 */
export function buildShoppingListText(
  catalog: VonixxCatalogItem[],
  stockMap: Record<string, StockStatus>,
  includeHalf: boolean
): {
  itemsToBuy: { item: VonixxCatalogItem; status: StockStatus }[];
  formattedText: string;
} {
  const itemsToBuy: { item: VonixxCatalogItem; status: StockStatus }[] = [];

  for (const item of catalog) {
    const status = stockMap[item.id] ?? 'cheio';
    if (status === 'acabando' || (includeHalf && status === 'metade')) {
      itemsToBuy.push({ item, status });
    }
  }

  if (itemsToBuy.length === 0) {
    return {
      itemsToBuy,
      formattedText: 'TOP Detail — Estoque em dia! Nenhum produto marcado para reposição.',
    };
  }

  const brandOf = (item: VonixxCatalogItem) =>
    (item as VonixxCatalogItem & { brand?: string }).brand || 'Vonixx';
  const priceOf = (item: VonixxCatalogItem) => {
    const p = (item as VonixxCatalogItem & { price?: string }).price;
    return p ? ` — ${p}` : '';
  };

  const lines: string[] = ['📋 LISTA DE COMPRAS — TOP DETAIL'];
  const groups = [
    { brand: 'Vonixx', title: '🔵 LINHA VONIXX' },
    { brand: 'Dettagli', title: '🟡 LINHA DETTAGLI' },
  ];
  for (const g of groups) {
    const urgent = itemsToBuy.filter(
      (x) => x.status === 'acabando' && (brandOf(x.item) === g.brand || (g.brand === 'Vonixx' && brandOf(x.item) === ''))
    );
    const half = itemsToBuy.filter(
      (x) => x.status === 'metade' && (brandOf(x.item) === g.brand || (g.brand === 'Vonixx' && brandOf(x.item) === ''))
    );
    if (urgent.length === 0 && half.length === 0) continue;
    lines.push('');
    lines.push(g.title);
    if (urgent.length > 0) {
      lines.push('  🔴 URGENTE (Acabando):');
      for (const { item } of urgent) lines.push(`  - ${item.name} (${item.whereToUse})${priceOf(item)}`);
    }
    if (half.length > 0) {
      lines.push('  🟡 ATENÇÃO (Na Metade):');
      for (const { item } of half) lines.push(`  - ${item.name} (${item.whereToUse})${priceOf(item)}`);
    }
  }
  const others = itemsToBuy.filter((x) => !['Vonixx', 'Dettagli'].includes(brandOf(x.item)));
  if (others.length > 0) {
    lines.push('');
    lines.push('⚪ OUTRAS MARCAS / EQUIPAMENTOS:');
    for (const { item, status } of others) {
      lines.push(`  - ${status === 'acabando' ? '🔴' : '🟡'} ${item.name} (${item.whereToUse})`);
    }
  }
  lines.push('');
  lines.push(`Total de itens para repor: ${itemsToBuy.length}`);

  return {
    itemsToBuy,
    formattedText: lines.join('\n'),
  };
}

/**
 * Resolves a human-readable vehicle zone name from percentage coordinates (x, y) on the top-down car blueprint.
 */
export function resolveCarZoneFromCoords(x: number, y: number): string {
  if (y < 24) {
    if (x < 35) return 'Frente Esquerda / Farol Esq.';
    if (x > 65) return 'Frente Direita / Farol Dir.';
    return 'Capô / Para-choque Dianteiro';
  }
  if (y < 42) {
    if (x < 32) return 'Para-lama / Roda Dianteira Esq.';
    if (x > 68) return 'Para-lama / Roda Dianteira Dir.';
    return 'Para-brisa Dianteiro';
  }
  if (y < 72) {
    if (x < 32) return 'Lateral / Portas Esquerdas';
    if (x > 68) return 'Lateral / Portas Direitas';
    return 'Teto';
  }
  if (y < 86) {
    if (x < 32) return 'Para-lama / Roda Traseira Esq.';
    if (x > 68) return 'Para-lama / Roda Traseira Dir.';
    return 'Vidro Traseiro';
  }
  if (x < 35) return 'Traseira Esquerda / Lanterna Esq.';
  if (x > 65) return 'Traseira Direita / Lanterna Dir.';
  return 'Porta-malas / Para-choque Traseiro';
}

/**
 * Formats an entry damage inspection report ready to paste into WhatsApp or service order.
 */
export function buildInspectionReportText(
  meta: InspectionMeta,
  pins: DamagePin[]
): string {
  const lines: string[] = ['🚗 INSPEÇÃO DE ENTRADA (AVARIAS PRÉ-EXISTENTES) — TOP DETAIL'];
  if (meta.vehicleModel.trim()) lines.push(`Veículo: ${meta.vehicleModel.trim()}`);
  if (meta.plate.trim()) lines.push(`Placa: ${meta.plate.trim().toUpperCase()}`);
  if (meta.clientName.trim()) lines.push(`Cliente: ${meta.clientName.trim()}`);
  lines.push('');

  if (pins.length === 0) {
    lines.push('✅ Nenhuma avaria pré-existente registrada na entrada.');
  } else {
    lines.push(`Avarias marcadas (${pins.length}):`);
    for (const pin of pins) {
      const typeLabel = DAMAGE_TYPES.find((t) => t.id === pin.type)?.label ?? pin.type;
      const noteSuffix = pin.note.trim() ? ` — Obs: ${pin.note.trim()}` : '';
      lines.push(`#${pin.number} [${typeLabel}] ${pin.zoneLabel}${noteSuffix}`);
    }
  }

  return lines.join('\n');
}

/**
 * Filters pro detailing techniques by category and accent-insensitive search query.
 */
export function filterProTechniques(
  techniques: ProTechniqueItem[],
  options: { query: string; category: ProTechniqueCategory }
): ProTechniqueItem[] {
  const norm = normalizeSearchText(options.query);
  const tokens = norm ? norm.split(/\s+/).filter(Boolean) : [];

  return techniques.filter((item) => {
    if (options.category !== 'Todos' && item.category !== options.category) {
      return false;
    }
    if (tokens.length === 0) return true;
    const fields = [
      item.title,
      item.category,
      item.heroProduct,
      item.secondaryProduct ?? '',
      item.secretHook,
      item.whyItWorks,
      ...item.keywords,
    ];
    return tokens.every((token) =>
      fields.some((f) => normalizeSearchText(f).includes(token))
    );
  });
}

