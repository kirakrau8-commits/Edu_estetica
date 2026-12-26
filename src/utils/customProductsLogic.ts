import {
  CategoryId,
  PhType,
  SoilLevel,
  VONIXX_PRODUCTS_CATALOG,
  VonixxCatalogItem,
} from '../data/vonixxDatabase';
import {
  PackageType,
  PRO_DETAILER_CATALOG,
  ProAreaId,
  ProDetailerProduct,
} from '../data/proDetailerCatalog';
import { StockStatus } from '../data/workshopData';
import { normalizeSearchText } from './detailingLogic';

export interface CustomDetailingProduct {
  id: string;
  brand: string;
  name: string;
  volume: string;
  isGallon5L: boolean;
  packageType: PackageType;
  areaId: ProAreaId;
  soilCondition?: SoilLevel;
  relatedCategory: Exclude<CategoryId, 'Todos'>;
  relatedProcedureId: string;
  phType: PhType;
  phLabel: string;
  dilution: string;
  quickAction: string;
  whereToUse: string;
  role: string;
  avgPriceRange: string;
  socialReason?: string;
  imagePath: string;
  imageSourceUrl?: string;
  bottleStyle: {
    bodyColor: string;
    labelAccent: string;
    capColor: string;
    bottleShape: 'trigger' | 'cylindrical' | 'gallon' | 'paste';
  };
  initialStock: StockStatus;
  createdAt: number;
  addedByAi: boolean;
}

export type CustomProductDraft = Omit<CustomDetailingProduct, 'id' | 'createdAt'>;

export const AREA_TO_CATEGORY_MAP: Record<
  ProAreaId,
  { category: Exclude<CategoryId, 'Todos'>; procedureId: string; label: string }
> = {
  chassi: {
    category: 'Rodas & Chassi',
    procedureId: 'chassi-por-baixo',
    label: 'Chassi / Por Baixo',
  },
  'caixa-de-roda': {
    category: 'Rodas & Chassi',
    procedureId: 'rodas-caixa-chassi',
    label: 'Caixa de Roda / Rodas',
  },
  pneus: {
    category: 'Rodas & Chassi',
    procedureId: 'rodas-caixa-chassi',
    label: 'Pneus',
  },
  lataria: {
    category: 'Lataria',
    procedureId: 'lavagem-lataria',
    label: 'Lataria & Pintura',
  },
  motor: {
    category: 'Motor',
    procedureId: 'limpeza-motor',
    label: 'Motor',
  },
  vidros: {
    category: 'Vidros',
    procedureId: 'vidros-chuva-acida',
    label: 'Vidros',
  },
  'plasticos-internos': {
    category: 'Interior & Ar',
    procedureId: 'interior-plasticos-ar',
    label: 'Plásticos Internos',
  },
  couro: {
    category: 'Bancos de Couro',
    procedureId: 'bancos-couro',
    label: 'Couro',
  },
  extratora: {
    category: 'Vapor & Extratora',
    procedureId: 'estofados-extratora',
    label: 'Bancos / Extratora',
  },
};

export const PH_META_MAP: Record<
  PhType,
  { label: string; defaultAccent: string }
> = {
  neutro: { label: '🟢 pH Neutro', defaultAccent: '#10b981' },
  alcalino: { label: '🔵 pH Alcalino', defaultAccent: '#3b82f6' },
  acido: { label: '🔴 pH Ácido', defaultAccent: '#ef4444' },
  acabamento: { label: '⚪ Acabamento/Proteção', defaultAccent: '#a855f7' },
};

const VALID_AREAS: ReadonlySet<ProAreaId> = new Set([
  'chassi',
  'caixa-de-roda',
  'pneus',
  'lataria',
  'motor',
  'vidros',
  'plasticos-internos',
  'couro',
  'extratora',
]);

const VALID_PH: ReadonlySet<PhType> = new Set([
  'neutro',
  'alcalino',
  'acido',
  'acabamento',
]);

const VALID_PACKAGE_TYPES: ReadonlySet<PackageType> = new Set([
  'gallon',
  'bottle',
  'spray',
  'tin',
]);

const VALID_SHAPES: ReadonlySet<'trigger' | 'cylindrical' | 'gallon' | 'paste'> =
  new Set(['trigger', 'cylindrical', 'gallon', 'paste']);

function sanitizeHexColor(value: unknown, fallback: string): string {
  if (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim())) {
    return value.trim();
  }
  return fallback;
}

export function packageTypeToBottleShape(
  packageType: PackageType
): 'trigger' | 'cylindrical' | 'gallon' | 'paste' {
  switch (packageType) {
    case 'gallon':
      return 'gallon';
    case 'spray':
      return 'trigger';
    case 'tin':
      return 'paste';
    default:
      return 'cylindrical';
  }
}

export function createEmptyCustomProductDraft(): CustomProductDraft {
  return {
    brand: '',
    name: '',
    volume: '500ml',
    isGallon5L: false,
    packageType: 'bottle',
    areaId: 'lataria',
    relatedCategory: 'Lataria',
    relatedProcedureId: 'lavagem-lataria',
    phType: 'neutro',
    phLabel: PH_META_MAP.neutro.label,
    dilution: 'Pronto Uso',
    quickAction: '',
    whereToUse: '',
    role: '',
    avgPriceRange: 'R$ 35 – R$ 65',
    socialReason: '',
    imagePath: '',
    bottleStyle: {
      bodyColor: '#18181b',
      labelAccent: '#3b82f6',
      capColor: '#27272a',
      bottleShape: 'cylindrical',
    },
    initialStock: 'cheio',
    addedByAi: false,
  };
}

export function normalizeAiProductPayload(
  raw: unknown,
  fallbackQuery: string
): CustomProductDraft {
  const obj =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};

  const areaCandidate =
    typeof obj.areaId === 'string' ? (obj.areaId.trim() as ProAreaId) : 'lataria';
  const areaId: ProAreaId = VALID_AREAS.has(areaCandidate)
    ? areaCandidate
    : 'lataria';
  const areaMeta = AREA_TO_CATEGORY_MAP[areaId];

  const phCandidate =
    typeof obj.phType === 'string' ? (obj.phType.trim() as PhType) : 'neutro';
  const phType: PhType = VALID_PH.has(phCandidate) ? phCandidate : 'neutro';
  const phMeta = PH_META_MAP[phType];

  const rawBrand =
    typeof obj.brand === 'string' && obj.brand.trim()
      ? obj.brand.trim().slice(0, 40)
      : 'Marca Própria';
  const rawName =
    typeof obj.name === 'string' && obj.name.trim()
      ? obj.name.trim().slice(0, 80)
      : fallbackQuery.trim().slice(0, 80);

  const volume =
    typeof obj.volume === 'string' && obj.volume.trim()
      ? obj.volume.trim().slice(0, 24)
      : '500ml';
  const isGallon5L =
    typeof obj.isGallon5L === 'boolean'
      ? obj.isGallon5L
      : /\b5\s*l\b|5\s*litros/i.test(`${volume} ${rawName} ${fallbackQuery}`);

  const pkgCandidate =
    typeof obj.packageType === 'string'
      ? (obj.packageType.trim() as PackageType)
      : isGallon5L
      ? 'gallon'
      : 'bottle';
  const packageType: PackageType = VALID_PACKAGE_TYPES.has(pkgCandidate)
    ? pkgCandidate
    : isGallon5L
    ? 'gallon'
    : 'bottle';

  const rawStyle =
    obj.bottleStyle && typeof obj.bottleStyle === 'object'
      ? (obj.bottleStyle as Record<string, unknown>)
      : {};
  const shapeCandidate =
    typeof rawStyle.bottleShape === 'string'
      ? (rawStyle.bottleShape.trim() as 'trigger' | 'cylindrical' | 'gallon' | 'paste')
      : packageTypeToBottleShape(packageType);
  const bottleShape = VALID_SHAPES.has(shapeCandidate)
    ? shapeCandidate
    : packageTypeToBottleShape(packageType);

  const labelAccent = sanitizeHexColor(
    rawStyle.labelAccent ?? obj.accentColor,
    phMeta.defaultAccent
  );
  const bodyColor = sanitizeHexColor(rawStyle.bodyColor, '#18181b');
  const capColor = sanitizeHexColor(rawStyle.capColor, '#27272a');

  const stockCandidate =
    typeof obj.initialStock === 'string' ? obj.initialStock.trim() : 'cheio';
  const initialStock: StockStatus =
    stockCandidate === 'metade' || stockCandidate === 'acabando'
      ? stockCandidate
      : 'cheio';

  const imagePath =
    typeof obj.imagePath === 'string' &&
    (/^(https?:\/\/|\/imagens\/|data:image\/)/i.test(obj.imagePath.trim()))
      ? obj.imagePath.trim()
      : '';

  const imageSourceUrl =
    typeof obj.imageSourceUrl === 'string' &&
    /^https?:\/\//i.test(obj.imageSourceUrl.trim())
      ? obj.imageSourceUrl.trim()
      : undefined;

  return {
    brand: rawBrand,
    name: rawName,
    volume,
    isGallon5L,
    packageType,
    areaId,
    ...(obj.soilCondition === 'light' || obj.soilCondition === 'heavy'
      ? { soilCondition: obj.soilCondition }
      : {}),
    relatedCategory: areaMeta.category,
    relatedProcedureId: areaMeta.procedureId,
    phType,
    phLabel:
      typeof obj.phLabel === 'string' && obj.phLabel.trim()
        ? obj.phLabel.trim().slice(0, 40)
        : phMeta.label,
    dilution:
      typeof obj.dilution === 'string' && obj.dilution.trim()
        ? obj.dilution.trim().slice(0, 80)
        : 'Pronto Uso',
    quickAction:
      typeof obj.quickAction === 'string' && obj.quickAction.trim()
        ? obj.quickAction.trim().slice(0, 140)
        : `Produto de estética automotiva para ${areaMeta.label.toLowerCase()}`,
    whereToUse:
      typeof obj.whereToUse === 'string' && obj.whereToUse.trim()
        ? obj.whereToUse.trim().slice(0, 140)
        : areaMeta.label,
    role:
      typeof obj.role === 'string' && obj.role.trim()
        ? obj.role.trim().slice(0, 320)
        : `Indicado para cuidados profissionais em ${areaMeta.label.toLowerCase()}.`,
    avgPriceRange:
      typeof obj.avgPriceRange === 'string' && obj.avgPriceRange.trim()
        ? obj.avgPriceRange.trim().slice(0, 40)
        : isGallon5L
        ? 'R$ 85 – R$ 150'
        : 'R$ 35 – R$ 70',
    socialReason:
      typeof obj.socialReason === 'string' && obj.socialReason.trim()
        ? obj.socialReason.trim().slice(0, 160)
        : undefined,
    imagePath,
    imageSourceUrl,
    bottleStyle: {
      bodyColor,
      labelAccent,
      capColor,
      bottleShape,
    },
    initialStock,
    addedByAi: true,
  };
}

export function validateCustomProductDraft(draft: CustomProductDraft): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  if (!draft.name.trim()) {
    errors.push('Informe o nome do produto.');
  }
  if (!draft.brand.trim()) {
    errors.push('Informe a marca do produto.');
  }
  if (!draft.quickAction.trim()) {
    errors.push('Informe o que o produto faz.');
  }
  if (!draft.whereToUse.trim()) {
    errors.push('Informe onde o produto deve ser usado.');
  }
  return { valid: errors.length === 0, errors };
}

export function buildCustomProductId(brand: string, name: string): string {
  const slug = normalizeSearchText(`${brand}-${name}`)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `custom-${slug || 'produto'}-${Date.now().toString(36)}`;
}

export function finalizeCustomProduct(
  draft: CustomProductDraft
): CustomDetailingProduct {
  const areaMeta = AREA_TO_CATEGORY_MAP[draft.areaId] ?? AREA_TO_CATEGORY_MAP.lataria;
  return {
    ...draft,
    id: buildCustomProductId(draft.brand, draft.name),
    brand: draft.brand.trim(),
    name: draft.name.trim(),
    volume: draft.volume.trim() || '500ml',
    dilution: draft.dilution.trim() || 'Pronto Uso',
    quickAction: draft.quickAction.trim(),
    whereToUse: draft.whereToUse.trim(),
    role: draft.role.trim() || draft.quickAction.trim(),
    relatedCategory: areaMeta.category,
    relatedProcedureId: areaMeta.procedureId,
    phLabel: draft.phLabel.trim() || PH_META_MAP[draft.phType].label,
    createdAt: Date.now(),
  };
}

export interface ExtendedVonixxCatalogItem extends VonixxCatalogItem {
  brand?: string;
  volume?: string;
  isCustom?: boolean;
  addedByAi?: boolean;
  /** Faixa de preço média (produtos de catálogo como Dettagli) */
  price?: string;
}

export function customProductToVonixxItem(
  cp: CustomDetailingProduct
): ExtendedVonixxCatalogItem {
  const displayName =
    normalizeSearchText(cp.name).includes(normalizeSearchText(cp.brand)) ||
    normalizeSearchText(cp.brand) === 'vonixx'
      ? cp.name
      : `${cp.brand} ${cp.name}`;

  return {
    id: cp.id,
    name: displayName,
    brand: cp.brand,
    volume: cp.volume,
    imagePath: cp.imagePath,
    phType: cp.phType,
    phLabel: cp.phLabel,
    dilution: cp.dilution,
    quickAction: cp.quickAction,
    role: cp.role,
    whereToUse: cp.whereToUse,
    bottleStyle: cp.bottleStyle,
    relatedProcedureId: cp.relatedProcedureId,
    relatedCategory: cp.relatedCategory,
    isCustom: true,
    addedByAi: cp.addedByAi,
  };
}

export interface ExtendedProDetailerProduct
  extends Omit<ProDetailerProduct, 'brand'> {
  brand: string;
  isCustom?: boolean;
  addedByAi?: boolean;
  displayBrand?: string;
}

export function customProductToProItem(
  cp: CustomDetailingProduct
): ExtendedProDetailerProduct {
  return {
    id: cp.id,
    areaId: cp.areaId,
    brand: cp.brand,
    displayBrand: cp.brand,
    name: cp.name,
    volume: cp.volume,
    isGallon5L: cp.isGallon5L,
    packageType: cp.packageType,
    phType: cp.phType,
    phLabel: cp.phLabel,
    dilution: cp.dilution,
    quickAction: cp.quickAction,
    proTip: cp.role,
    avgPriceRange: cp.avgPriceRange,
    imagePath: cp.imagePath,
    accentColor: cp.bottleStyle.labelAccent,
    socialViral: Boolean(cp.socialReason),
    socialReason: cp.socialReason,
    isCustom: true,
    addedByAi: cp.addedByAi,
  };
}

export function mergeUniqueCustomProducts(
  existing: CustomDetailingProduct[],
  incoming: CustomDetailingProduct
): CustomDetailingProduct[] {
  const incomingKey = normalizeSearchText(`${incoming.brand} ${incoming.name}`);
  const filtered = existing.filter(
    (item) =>
      item.id !== incoming.id &&
      normalizeSearchText(`${item.brand} ${item.name}`) !== incomingKey
  );
  return [incoming, ...filtered];
}

/**
 * Detects when the user asks the AI chat to add/register a new product
 * into Produtos / Estoque (e.g. "adiciona o produto Vonixx Makker 500ml",
 * "cadastra o Protelim Multi Ecco no estoque", "coloca o CarPro Perl nos produtos").
 */
export function detectAddProductIntent(rawMessage: string): {
  isAddIntent: boolean;
  productQuery: string;
} {
  const trimmed = rawMessage.trim();
  if (!trimmed) {
    return { isAddIntent: false, productQuery: '' };
  }

  const normalized = normalizeSearchText(trimmed);

  // Exclude normal technical questions that happen to contain "adicionar" (e.g. "posso adicionar agua")
  if (
    /^(posso|pode|como|qual|quanto|o que|pq|por que|serve|misturar)\b/.test(
      normalized
    ) &&
    !/\b(estoque|catalogo|lista de produtos|nos produtos|em produtos|no app)\b/.test(
      normalized
    )
  ) {
    return { isAddIntent: false, productQuery: '' };
  }

  const commandRegex =
    /^(?:por favor\s+|pfvr\s+|ei\s+ia\s+|ia\s+)?(?:adiciona|adicionar|adicione|cadastra|cadastrar|cadastre|inclui|incluir|coloca|colocar|coloque|salva|salvar|salve|cria|criar|insere|inserir)\s+(?:o\s+|a\s+|um\s+|uma\s+|novo\s+|nova\s+)?(?:produto\s+)?(.+)$/i;

  const match = trimmed.match(commandRegex);
  if (!match) {
    return { isAddIntent: false, productQuery: '' };
  }

  let extracted = match[1]
    .replace(
      /\b(?:no|na|nos|nas|em|ao|para o|pro|pra)\s+(?:meu\s+|minha\s+)?(?:estoque|catalogo|catálogo|lista|produtos|produtos e estoque|estoque e produtos|app|site)\b/gi,
      ''
    )
    .replace(/\b(?:com foto|com imagem|com a imagem|e a imagem|por favor|pfvr)\b/gi, '')
    .replace(/^[:"'\-\s]+|[:"'\-\s.!?]+$/g, '')
    .trim();

  if (extracted.length < 2) {
    return { isAddIntent: false, productQuery: '' };
  }

  return { isAddIntent: true, productQuery: extracted };
}

const KNOWN_DETAILING_BRANDS: string[] = [
  "Meguiar's",
  'Koch-Chemie',
  'Chemical Guys',
  'Turtle Wax',
  'Bilt Hamber',
  'Autoamerica',
  'Soft99',
  'CarPro',
  'Easytech',
  'Protelim',
  'Cadillac',
  'Finisher',
  'Menzerna',
  'Gtechniq',
  'Nobrecar',
  'Rodabrill',
  'Mothers',
  'Lincoln',
  'Alcance',
  'Proauto',
  'Vonixx',
  'Vintex',
  'Sandet',
  'Luxcar',
  'Pérola',
  'Perola',
  'Brazzo',
  'Sonax',
  'Gyeon',
  'Rupes',
  'Wurth',
  'Kers',
  'Zacs',
  '3M',
];

function extractVolumeFromQuery(query: string): {
  volume: string;
  cleanedQuery: string;
  isGallon5L: boolean;
} {
  const volMatch = query.match(/\b(\d+(?:[.,]\d+)?)\s*(ml|l|litros?|g|kg)\b/i);
  if (!volMatch) {
    return { volume: '500ml', cleanedQuery: query.trim(), isGallon5L: false };
  }
  const numRaw = volMatch[1].replace(',', '.');
  const unitRaw = volMatch[2].toLowerCase();
  const normalizedUnit =
    unitRaw.startsWith('l') ? 'L' : unitRaw === 'ml' ? 'ml' : unitRaw;
  const volume = `${numRaw}${normalizedUnit}`;
  const isGallon5L = normalizedUnit === 'L' && Number(numRaw) >= 4.5;
  const cleanedQuery = query
    .replace(volMatch[0], ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return { volume, cleanedQuery, isGallon5L };
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extractBrandAndName(cleanedQuery: string): {
  brand: string;
  name: string;
} {
  const normQuery = normalizeSearchText(cleanedQuery);

  for (const candidateBrand of KNOWN_DETAILING_BRANDS) {
    const normBrand = normalizeSearchText(candidateBrand);
    const brandBoundary = new RegExp(`(^|\\s)${escapeRegExp(normBrand)}(\\s|$)`, 'i');
    if (brandBoundary.test(normQuery)) {
      const stripRegex = new RegExp(
        `(^|\\s)${escapeRegExp(candidateBrand).replace(/'/g, "['’]?")}(\\s|$)`,
        'i'
      );
      let remaining = cleanedQuery.replace(stripRegex, ' ').replace(/\s+/g, ' ').trim();
      if (!remaining) {
        // Retry accent-insensitive removal
        const tokens = cleanedQuery.split(/\s+/);
        const brandWords = normBrand.split(/\s+/);
        remaining = tokens
          .filter((tok) => !brandWords.includes(normalizeSearchText(tok)))
          .join(' ')
          .trim();
      }
      const canonicalBrand = candidateBrand === 'Perola' ? 'Pérola' : candidateBrand;
      return {
        brand: canonicalBrand,
        name: remaining || cleanedQuery,
      };
    }
  }

  const words = cleanedQuery.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return {
      brand: words[0],
      name: words.slice(1).join(' '),
    };
  }

  return {
    brand: 'Marca Própria',
    name: cleanedQuery || 'Novo Produto',
  };
}

/**
 * Deterministic local product sheet generator used when `/api/products/ai-draft`
 * is unreachable (installed Chrome PWA offline, static GitHub Pages, or server
 * cold-start/auth redirect). Supports ANY brand and matches built-in catalogs
 * first to preserve real bottle images when available.
 */
export function buildLocalProductDraft(rawQuery: string): {
  draft: CustomProductDraft;
  matchedCatalog: boolean;
} {
  const query = rawQuery.trim();
  const normQuery = normalizeSearchText(query);
  const { volume, cleanedQuery, isGallon5L } = extractVolumeFromQuery(query);

  // 1. Check Pro Multi-Brand Catalog first
  for (const item of PRO_DETAILER_CATALOG) {
    const normName = normalizeSearchText(item.name);
    const normBrand = normalizeSearchText(item.brand);
    if (
      normName.length >= 3 &&
      normQuery.includes(normName) &&
      (!normBrand || normQuery.includes(normBrand) || normName.length >= 5)
    ) {
      const draft = normalizeAiProductPayload(
        {
          brand: item.brand,
          name: item.name,
          volume: /\d/.test(query) ? volume : item.volume,
          isGallon5L: /\d/.test(query) ? isGallon5L : item.isGallon5L,
          packageType: isGallon5L ? 'gallon' : item.packageType,
          areaId: item.areaId,
          phType: item.phType,
          phLabel: item.phLabel,
          dilution: item.dilution,
          quickAction: item.quickAction,
          whereToUse: AREA_TO_CATEGORY_MAP[item.areaId].label,
          role: item.proTip,
          avgPriceRange: item.avgPriceRange,
          socialReason: item.socialReason,
          imagePath: item.imagePath,
          bottleStyle: {
            bodyColor: '#18181b',
            labelAccent: item.accentColor,
            capColor: '#27272a',
            bottleShape: packageTypeToBottleShape(
              isGallon5L ? 'gallon' : item.packageType
            ),
          },
        },
        query
      );
      return { draft, matchedCatalog: true };
    }
  }

  // 2. Check Vonixx Catalog when brand is Vonixx or unspecified
  const { brand, name } = extractBrandAndName(cleanedQuery || query);
  const isVonixxOrGeneric =
    normalizeSearchText(brand) === 'vonixx' ||
    normalizeSearchText(brand) === 'marca propria';

  if (isVonixxOrGeneric) {
    for (const item of VONIXX_PRODUCTS_CATALOG) {
      const normName = normalizeSearchText(item.name);
      if (normName.length >= 3 && normQuery.includes(normName)) {
        const areaEntry = (
          Object.entries(AREA_TO_CATEGORY_MAP) as Array<
            [ProAreaId, { category: string; procedureId: string; label: string }]
          >
        ).find(([, meta]) => meta.category === item.relatedCategory);
        const areaId: ProAreaId = areaEntry ? areaEntry[0] : 'lataria';
        const draft = normalizeAiProductPayload(
          {
            brand: 'Vonixx',
            name: item.name,
            volume,
            isGallon5L,
            packageType: isGallon5L ? 'gallon' : 'bottle',
            areaId,
            phType: item.phType,
            phLabel: item.phLabel,
            dilution: item.dilution,
            quickAction: item.quickAction,
            whereToUse: item.whereToUse,
            role: item.role,
            imagePath: item.imagePath,
            bottleStyle: item.bottleStyle,
          },
          query
        );
        return { draft, matchedCatalog: true };
      }
    }
  }

  // 3. Smart multi-brand keyword classification for ANY product of ANY brand
  let areaId: ProAreaId = 'lataria';
  let phType: PhType = 'neutro';
  let dilution = 'Pronto Uso';
  let quickAction = `Produto automotivo ${brand} para limpeza e cuidados na lataria`;
  let whereToUse = 'Pintura automotiva limpa e na sombra';
  let role = 'Aplique sempre na sombra, com a superfície fria, seguindo o rótulo do fabricante.';
  let packageType: PackageType = isGallon5L ? 'gallon' : 'bottle';

  if (/\b(couro|leather|hidracouro|higicouro)\b/.test(normQuery)) {
    areaId = 'couro';
    phType = /\b(hidra|condicion|creme|balm)\b/.test(normQuery) ? 'acabamento' : 'neutro';
    quickAction =
      phType === 'acabamento'
        ? 'Hidrata, protege e devolve toque macio aos bancos de couro'
        : 'Limpa bancos e peças de couro com segurança sem ressecar';
    whereToUse = 'Bancos, volante e painéis revestidos em couro';
    role = 'Use escova macia ou aplicador de espuma e remova excesso com microfibra limpa.';
  } else if (/\b(extrator|estofad|tecido|carpete|extractus|teto)\b/.test(normQuery)) {
    areaId = 'extratora';
    phType = 'alcalino';
    dilution = '1:10 a 1:20';
    quickAction = 'Limpador de baixa espuma para higienização de bancos e estofados';
    whereToUse = 'Bancos de tecido, carpetes e estofados automotivos';
    role = 'Borrife no tecido, faça escovação leve e extraia usando apenas água limpa no tanque.';
  } else if (/\b(vidro|glass|chuva acida|prizm|focus|glazy|cristaliza)\b/.test(normQuery)) {
    areaId = 'vidros';
    phType = /\b(chuva acida|prizm|acido|mancha)\b/.test(normQuery)
      ? 'acido'
      : /\b(cristaliza|repelente|selante)\b/.test(normQuery)
      ? 'acabamento'
      : 'neutro';
    quickAction =
      phType === 'acido'
        ? 'Removedor de manchas de chuva ácida e marcas d’água em vidros'
        : 'Limpeza e transparência sem manchas em vidros automotivos';
    whereToUse = 'Para-brisa e vidros externos (nunca aplicar ácido em retrovisor)';
    role =
      phType === 'acido'
        ? 'Trabalhe na sombra por no máximo 40s, sem deixar secar e nunca em retrovisores.'
        : 'Aplique com microfibra própria para vidros em movimentos cruzados.';
  } else if (/\b(pneu|tire|pretinho|shiny|pneu pretinho)\b/.test(normQuery)) {
    areaId = 'pneus';
    phType = 'acabamento';
    quickAction = 'Renovador e condicionador de pneus com proteção contra ressecamento';
    whereToUse = 'Pneus limpos e secos';
    role = 'Aplique com aplicador de espuma após lavar bem o pneu para maior durabilidade.';
  } else if (/\b(iron|ferroso|descontaminante|roda|wheel|alumax|bau|limpa bau)\b/.test(normQuery)) {
    areaId = 'caixa-de-roda';
    phType = /\b(alumax|acido|desincrust)\b/.test(normQuery)
      ? 'acido'
      : /\b(iron|ferroso)\b/.test(normQuery)
      ? 'neutro'
      : 'alcalino';
    dilution = phType === 'neutro' ? 'Pronto Uso' : '1:5 a 1:10';
    quickAction =
      /\b(iron|ferroso)\b/.test(normQuery)
        ? 'Descontaminante ferroso que dissolve fuligem de freio e oxidação'
        : 'Limpador potente para rodas, caixas de roda e sujeira pesada';
    whereToUse = 'Rodas, caixas de roda e partes inferiores (sempre frias)';
    role = 'Aplique somente com rodas e freios 100% frios, na sombra, sem deixar secar.';
  } else if (/\b(motor|engine|desengrax|solupan|impact|v-?mol|removex|pluri|green star)\b/.test(normQuery)) {
    areaId = /\b(motor|engine|desengrax)\b/.test(normQuery) ? 'motor' : 'lataria';
    phType = 'alcalino';
    dilution = '1:10 a 1:50';
    quickAction = 'Desengraxante / limpador alcalino concentrado para sujeira pesada';
    whereToUse =
      areaId === 'motor'
        ? 'Cofre do motor frio, borrachas e peças engorduradas'
        : 'Pré-lavagem pesada, caixas de roda, pneus e motor frio';
    role = 'Use na sombra com motor frio, proteja componentes elétricos e nunca misture com ácido.';
  } else if (/\b(painel|plastico|interior|apc|sintra|multi|intenso|restaurax|trim|cockpit)\b/.test(normQuery)) {
    areaId = 'plasticos-internos';
    phType = /\b(restaura|condicion|intenso|trim|silicone|revitaliz)\b/.test(normQuery)
      ? 'acabamento'
      : 'alcalino';
    dilution = phType === 'acabamento' ? 'Pronto Uso' : '1:5 a 1:20';
    quickAction =
      phType === 'acabamento'
        ? 'Revitalizador e protetor UV para plásticos com acabamento seco'
        : 'Limpador multiuso (APC) para painel, portas e plásticos internos';
    whereToUse = 'Painel, consoles, forros de porta e plásticos internos';
    role = 'Borrife no pincel ou microfibra (evite telas e black piano) e dê acabamento seco.';
  } else if (/\b(cera|wax|brilho|selante|vitrific|ceramic|coating|blend|makker|polidor|composto|lustrador|quick detail)\b/.test(normQuery)) {
    areaId = 'lataria';
    phType = 'acabamento';
    if (/\b(pasta|paste|lata|g)\b/.test(normQuery) && !isGallon5L) {
      packageType = 'tin';
    } else if (/\b(spray|quick|fast)\b/.test(normQuery) && !isGallon5L) {
      packageType = 'spray';
    }
    quickAction = 'Proteção e realce de brilho profundo com hidrorepelência para pintura';
    whereToUse = 'Pintura automotiva limpa, seca e fria';
    role = 'Aplique camada fina à sombra com aplicador de espuma e lustre com microfibra macia.';
  } else if (/\b(shampoo|wash|lava|espuma|snow|floc|gold class)\b/.test(normQuery)) {
    areaId = 'lataria';
    phType = 'neutro';
    dilution = '1:100 a 1:400';
    quickAction = 'Shampoo automotivo de alta lubrificação que limpa sem agredir a proteção';
    whereToUse = 'Pintura automotiva, vidros e carros com cera ou vitrificador';
    role = 'Lave sempre na sombra no método 2 baldes ou Snow Foam com luva de microfibra.';
  }

  if (/\b(spray|borrifador|fast|ready)\b/.test(normQuery) && packageType === 'bottle') {
    packageType = 'spray';
  }

  const draft = normalizeAiProductPayload(
    {
      brand,
      name,
      volume,
      isGallon5L,
      packageType,
      areaId,
      phType,
      phLabel: PH_META_MAP[phType].label,
      dilution,
      quickAction,
      whereToUse,
      role,
      avgPriceRange: isGallon5L ? 'R$ 85 – R$ 150' : 'R$ 35 – R$ 75',
      imagePath: '',
      bottleStyle: {
        bodyColor: '#18181b',
        labelAccent: PH_META_MAP[phType].defaultAccent,
        capColor: '#27272a',
        bottleShape: packageTypeToBottleShape(packageType),
      },
    },
    query
  );

  return { draft, matchedCatalog: false };
}
