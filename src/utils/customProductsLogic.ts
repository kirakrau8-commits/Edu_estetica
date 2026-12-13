import {
  CategoryId,
  PhType,
  VonixxCatalogItem,
} from '../data/vonixxDatabase';
import {
  PackageType,
  PRO_BRANDS,
  ProAreaId,
  ProBrandName,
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
    brand: 'Vonixx',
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
      : 'Vonixx';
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

export interface ExtendedProDetailerProduct extends ProDetailerProduct {
  isCustom?: boolean;
  addedByAi?: boolean;
  displayBrand?: string;
}

function coerceProBrand(brand: string): ProBrandName {
  const norm = normalizeSearchText(brand);
  const matched = PRO_BRANDS.find((b) => normalizeSearchText(b) === norm);
  return matched ?? 'Vonixx';
}

export function customProductToProItem(
  cp: CustomDetailingProduct
): ExtendedProDetailerProduct {
  return {
    id: cp.id,
    areaId: cp.areaId,
    brand: coerceProBrand(cp.brand),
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
