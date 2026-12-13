import {
  CategoryId,
  PhType,
  ProcedureCardData,
  SoilLevel,
  VonixxCatalogItem,
  VonixxProduct,
  EquipmentItem,
  EquipmentArea,
} from '../data/vonixxDatabase';

export interface DilutionCalculationResult {
  totalVolumeMl: number;
  ratio: string;
  denominator: number;
  productMl: number;
  waterMl: number;
  productPercentage: number;
  formattedSummary: string;
}

/**
 * Normalizes strings for accent-insensitive and case-insensitive search in Portuguese.
 */
export function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Calculates the exact amount of product (ml) and water (ml) for a given container volume
 * and Vonixx standard dilution ratio (1:N means 1 part product in N total parts of solution).
 * E.g.: 1000ml at 1:10 -> 100ml product + 900ml water.
 */
export function calculateDilution(
  totalVolumeMl: number,
  ratioDenominator: number
): DilutionCalculationResult {
  const safeVolume = Number.isFinite(totalVolumeMl) && totalVolumeMl > 0 ? totalVolumeMl : 0;
  const safeDenominator =
    Number.isFinite(ratioDenominator) && ratioDenominator > 1 ? ratioDenominator : 10;

  const rawProductMl = safeVolume / safeDenominator;
  // Keep up to 1 decimal place if fractional (like 12.5 ml for 5000ml @ 1:400), otherwise integer
  const productMl = Math.round(rawProductMl * 10) / 10;
  const waterMl = Math.max(0, Math.round((safeVolume - productMl) * 10) / 10);
  const productPercentage = Math.round((100 / safeDenominator) * 100) / 100;

  const formatNumber = (n: number) =>
    Number.isInteger(n) ? n.toString() : n.toFixed(1).replace('.', ',');

  return {
    totalVolumeMl: safeVolume,
    ratio: `1:${safeDenominator}`,
    denominator: safeDenominator,
    productMl,
    waterMl,
    productPercentage,
    formattedSummary: `Coloque ${formatNumber(productMl)} ml de produto + ${formatNumber(waterMl)} ml de água`,
  };
}

/**
 * Checks whether every query token matches at least one word-prefix inside a list of strings.
 */
function matchesAllTokens(fields: string[], queryTokens: string[]): boolean {
  return queryTokens.every((token) =>
    fields.some((field) => {
      const normField = normalizeSearchText(field);
      const words = normField.split(/[^a-z0-9-]+/).filter(Boolean);
      return words.some((word) => word.startsWith(token));
    })
  );
}

/**
 * Filters procedures by category, search query, and favorites ("Minha Bancada").
 * Uses tiered relevance matching so searching a specific area or problem (e.g. "motor", "couro",
 * "rodas", "estofado", "chuva ácida") returns ONLY the procedure(s) directly about that topic,
 * never unrelated cards that merely mention the word in a generic equipment tip or warning.
 */
export function filterProcedures(
  procedures: ProcedureCardData[],
  options: {
    category: CategoryId;
    searchQuery: string;
    onlyFavorites: boolean;
    favoriteIds: string[];
  }
): ProcedureCardData[] {
  const { category, searchQuery, onlyFavorites, favoriteIds } = options;
  const normalizedQuery = normalizeSearchText(searchQuery);

  const baseList = procedures.filter((proc) => {
    if (onlyFavorites && !favoriteIds.includes(proc.id)) {
      return false;
    }
    if (category !== 'Todos' && proc.category !== category) {
      return false;
    }
    return true;
  });

  if (!normalizedQuery) {
    return baseList;
  }

  const queryTokens = normalizedQuery.split(/\s+/).filter(Boolean);

  // Tier 1: Direct subject match (title, category, area keywords, symptom keywords, mode subtitles)
  const tier1 = baseList.filter((proc) =>
    matchesAllTokens(
      [
        proc.title,
        proc.category,
        ...proc.areaKeywords,
        ...proc.symptomKeywords,
        proc.lightMode.subtitle,
        proc.heavyMode.subtitle,
      ],
      queryTokens
    )
  );
  if (tier1.length > 0) {
    return tier1;
  }

  // Tier 2: Specific Vonixx product name match (e.g. "v-floc", "prizm", "strike", "delet")
  const tier2 = baseList.filter((proc) =>
    matchesAllTokens(
      [
        ...proc.lightMode.products.map((p) => p.name),
        ...proc.heavyMode.products.map((p) => p.name),
      ],
      queryTokens
    )
  );
  if (tier2.length > 0) {
    return tier2;
  }

  // Tier 3: Specific equipment name match (e.g. "snow foam", "crina de cavalo", "baldes")
  const tier3 = baseList.filter((proc) =>
    matchesAllTokens(
      [
        ...proc.lightMode.equipments.map((e) => e.name),
        ...proc.heavyMode.equipments.map((e) => e.name),
      ],
      queryTokens
    )
  );
  if (tier3.length > 0) {
    return tier3;
  }

  // Tier 4: Fallback descriptive search (summary, product quickAction/role, steps)
  return baseList.filter((proc) =>
    matchesAllTokens(
      [
        proc.summary,
        ...proc.lightMode.products.map((p) => `${p.quickAction} ${p.role}`),
        ...proc.heavyMode.products.map((p) => `${p.quickAction} ${p.role}`),
        ...proc.lightMode.steps,
        ...proc.heavyMode.steps,
      ],
      queryTokens
    )
  );
}

/**
 * Checks if a procedure's heavyMode matches the search query better than lightMode,
 * so the UI can automatically suggest or highlight when searching e.g. "chuva ácida" or "mofo".
 */
export function detectRecommendedSoilLevelForQuery(
  procedure: ProcedureCardData,
  searchQuery: string
): SoilLevel | null {
  const normalizedQuery = normalizeSearchText(searchQuery);
  if (!normalizedQuery || normalizedQuery.length < 2) {
    return null;
  }

  const heavySpecificTerms = [
    ...procedure.heavyMode.products.map((p) => p.name),
    procedure.heavyMode.subtitle,
    'chuva acida',
    'prizm',
    'izer',
    'delet',
    'removex',
    'impact',
    'moto-v',
    'bactran',
    'mofo',
    'vomito',
    'leite',
    'odores',
    'extratora',
    'estofado',
    'estofados',
    'carpete',
    'carpetes',
    'caixa de roda',
    'pneu',
    'pneus',
    'graxa',
    'barro',
    'cigarro',
    'insetos',
  ];

  const lightSpecificTerms = [
    ...procedure.lightMode.products.map((p) => p.name),
    procedure.lightMode.subtitle,
    'piche',
    'cola',
    'strike',
    'vapor',
    'teto',
    'forro de teto',
    'glazy',
    'antiembacante',
    'sintra fast',
    'intense',
  ];

  const matchesHeavy = heavySpecificTerms.some((term) =>
    normalizeSearchText(term).includes(normalizedQuery)
  );
  const matchesLight = lightSpecificTerms.some((term) =>
    normalizeSearchText(term).includes(normalizedQuery)
  );

  if (matchesHeavy && !matchesLight) return 'heavy';
  if (matchesLight && !matchesHeavy) return 'light';
  return null;
}

/**
 * Calculates checklist progress percentage and counts for "Ordem Ideal de Lavagem".
 */
export function calculateWashProgress(completedStepIds: number[], totalSteps: number) {
  const validTotal = Math.max(1, totalSteps);
  const completedCount = completedStepIds.length;
  const percentage = Math.min(100, Math.round((completedCount / validTotal) * 100));
  return {
    completedCount,
    totalSteps: validTotal,
    percentage,
    isAllDone: completedCount >= validTotal,
  };
}

/**
 * Aggregates unique Vonixx products and equipments across the user's "Minha Bancada" (favorited cards)
 * according to the active soil level per card.
 */
export function buildWorkbenchSummary(
  procedures: ProcedureCardData[],
  favoriteIds: string[],
  cardSoilLevels: Record<string, SoilLevel>
): {
  selectedProcedures: ProcedureCardData[];
  uniqueProducts: VonixxProduct[];
  uniqueEquipments: EquipmentItem[];
} {
  const selectedProcedures = procedures.filter((p) => favoriteIds.includes(p.id));
  const productMap = new Map<string, VonixxProduct>();
  const equipmentMap = new Map<string, EquipmentItem>();

  for (const proc of selectedProcedures) {
    const level = cardSoilLevels[proc.id] ?? 'light';
    const modeData = level === 'heavy' ? proc.heavyMode : proc.lightMode;

    for (const prod of modeData.products) {
      const key = prod.name.toLowerCase();
      if (!productMap.has(key)) {
        productMap.set(key, prod);
      }
    }

    for (const eq of modeData.equipments) {
      const key = eq.name.toLowerCase();
      if (!equipmentMap.has(key)) {
        equipmentMap.set(key, eq);
      }
    }
  }

  return {
    selectedProcedures,
    uniqueProducts: Array.from(productMap.values()),
    uniqueEquipments: Array.from(equipmentMap.values()),
  };
}

/**
 * Filters the quick-glance Vonixx product glossary by text query (product name, quickAction,
 * role, target surface, category) and optional pH filter.
 */
export function filterProductsCatalog(
  catalog: VonixxCatalogItem[],
  options: {
    query: string;
    phFilter: PhType | 'all';
  }
): VonixxCatalogItem[] {
  const { query, phFilter } = options;
  const normalizedQuery = normalizeSearchText(query);

  return catalog.filter((item) => {
    if (phFilter !== 'all' && item.phType !== phFilter) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const fields = [
      item.name,
      (item as { brand?: string }).brand ?? '',
      item.quickAction,
      item.role,
      item.whereToUse,
      item.relatedCategory,
      item.phLabel,
      item.dilution,
    ];

    const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
    return tokens.every((token) =>
      fields.some((field) => normalizeSearchText(field).includes(token))
    );
  });
}

/**
 * Filters the visual detailing equipment catalog by text query (name, usage, area)
 * and optional area filter.
 */
export function filterEquipmentCatalog(
  catalog: EquipmentItem[],
  options: {
    query: string;
    areaFilter: EquipmentArea | 'Todos';
  }
): EquipmentItem[] {
  const { query, areaFilter } = options;
  const normalizedQuery = normalizeSearchText(query);

  return catalog.filter((item) => {
    if (areaFilter !== 'Todos' && item.area !== areaFilter) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const fields = [item.name, item.usage, item.area];
    const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
    return tokens.every((token) =>
      fields.some((field) => normalizeSearchText(field).includes(token))
    );
  });
}


