import {
  AREA_BRAND_COMPARISONS,
  AreaBrandComparison,
  BrandTierId,
} from '../data/brandComparisonData';

const normalizeText = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export function getBrandComparisonForProcedure(
  procedureId: string
): AreaBrandComparison | undefined {
  return AREA_BRAND_COMPARISONS.find((item) => item.procedureId === procedureId);
}

/**
 * Picks the most relevant sub-comparison tab (e.g. "Caixa de Roda & Chassi" vs "Rodas & Pneus",
 * or "Chuva Ácida & Manchas" vs "Limpeza & Cristalização") based on an active search query.
 */
export function getDefaultSubComparisonId(
  procedureId: string,
  searchQuery?: string
): string | undefined {
  const comparison = getBrandComparisonForProcedure(procedureId);
  if (!comparison || comparison.subComparisons.length === 0) return undefined;

  const q = normalizeText(searchQuery ?? '');
  if (!q) {
    return comparison.subComparisons[0].subId;
  }

  let bestSubId = comparison.subComparisons[0].subId;
  let bestScore = 0;

  for (const sub of comparison.subComparisons) {
    let score = 0;
    const labelNorm = normalizeText(sub.label);
    if (labelNorm.includes(q) || q.includes(labelNorm)) {
      score += 4;
    }
    for (const kw of sub.keywords) {
      const kwNorm = normalizeText(kw);
      if (q.includes(kwNorm) || kwNorm.includes(q)) {
        score += 3;
      }
    }
    for (const opt of sub.options) {
      const haystack = normalizeText(`${opt.brand} ${opt.productName}`);
      if (haystack.includes(q)) {
        score += 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestSubId = sub.subId;
    }
  }

  return bestSubId;
}

export interface BrandTierSummary {
  economico: number;
  equilibrio: number;
  premium: number;
  totalAreas: number;
}

export function getTierSummaryStats(
  selectedTiers: Record<string, BrandTierId>
): BrandTierSummary {
  const counts: BrandTierSummary = {
    economico: 0,
    equilibrio: 0,
    premium: 0,
    totalAreas: AREA_BRAND_COMPARISONS.length,
  };

  for (const area of AREA_BRAND_COMPARISONS) {
    const chosen: BrandTierId = selectedTiers[area.procedureId] ?? 'equilibrio';
    counts[chosen] += 1;
  }

  return counts;
}
