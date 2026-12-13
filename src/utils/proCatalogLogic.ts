import {
  PRO_BRANDS,
  PRO_CATALOG_AREAS,
  PRO_DETAILER_CATALOG,
  ProAreaId,
  ProDetailerProduct,
} from '../data/proDetailerCatalog';

const normalizeText = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export type ProDetailerProductLike = Omit<ProDetailerProduct, 'brand'> & {
  brand: string;
  displayBrand?: string;
};

export interface ProCatalogFilterOptions {
  areaId: ProAreaId | 'todas';
  brand: string;
  onlyGallons5L?: boolean;
  onlySocialHits?: boolean;
  query?: string;
}

export function buildGoogleSearchUrl(brand: string, productName: string): string {
  const cleanBrand = brand.trim();
  const cleanName = productName.trim();
  const combined = cleanName.toLowerCase().includes(cleanBrand.toLowerCase())
    ? cleanName
    : `${cleanBrand} ${cleanName}`;
  return `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(
    `${combined} estetica automotiva`
  )}`;
}

export function buildYouTubeReviewUrl(brand: string, productName: string): string {
  const cleanBrand = brand.trim();
  const cleanName = productName.trim();
  const combined = cleanName.toLowerCase().includes(cleanBrand.toLowerCase())
    ? cleanName
    : `${cleanBrand} ${cleanName}`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `review ${combined}`
  )}`;
}

export function getAvailableProBrands(
  products: ProDetailerProductLike[]
): string[] {
  const seen = new Set<string>();
  const brands: string[] = [];

  for (const base of PRO_BRANDS) {
    const key = normalizeText(base);
    if (!seen.has(key)) {
      seen.add(key);
      brands.push(base);
    }
  }

  for (const item of products) {
    const raw = (item.displayBrand || item.brand || '').trim();
    if (!raw) continue;
    const key = normalizeText(raw);
    if (!seen.has(key)) {
      seen.add(key);
      brands.push(raw);
    }
  }

  return brands;
}

export function filterProCatalog<T extends ProDetailerProductLike>(
  products: T[],
  options: ProCatalogFilterOptions
): T[] {
  const q = normalizeText(options.query ?? '');
  const selectedBrandNorm =
    options.brand !== 'Todas' ? normalizeText(options.brand) : '';

  return products.filter((item) => {
    const itemBrand = item.displayBrand || item.brand;
    if (options.areaId !== 'todas' && item.areaId !== options.areaId) {
      return false;
    }
    if (selectedBrandNorm && normalizeText(itemBrand) !== selectedBrandNorm) {
      return false;
    }
    if (options.onlyGallons5L && !item.isGallon5L) {
      return false;
    }
    if (options.onlySocialHits && !item.socialViral) {
      return false;
    }
    if (q.length > 0) {
      const areaMeta = PRO_CATALOG_AREAS.find((a) => a.id === item.areaId);
      const haystack = normalizeText(
        `${itemBrand} ${item.name} ${item.volume} ${item.quickAction} ${item.proTip} ${
          item.socialReason ?? ''
        } ${areaMeta?.label ?? ''}`
      );
      const tokens = q.split(/\s+/).filter(Boolean);
      return tokens.every((tok) => haystack.includes(tok));
    }
    return true;
  });
}

export function getProAreasForProcedure(procedureId: string): ProAreaId[] {
  if (procedureId === 'chassi-por-baixo') {
    return ['caixa-de-roda', 'motor'];
  }
  return PRO_CATALOG_AREAS.filter((area) => area.procedureId === procedureId).map(
    (area) => area.id
  );
}

export function getProProductsForProcedure(procedureId: string): ProDetailerProduct[] {
  const areaIds = getProAreasForProcedure(procedureId);
  if (areaIds.length === 0) return [];
  return PRO_DETAILER_CATALOG.filter((item) => areaIds.includes(item.areaId));
}

export interface ProCatalogStats {
  totalProducts: number;
  totalAreas: number;
  totalBrands: number;
  gallons5LCount: number;
  socialHitsCount: number;
}

export function getProCatalogStats(
  products: ProDetailerProductLike[] = PRO_DETAILER_CATALOG
): ProCatalogStats {
  const areas = new Set(products.map((p) => p.areaId));
  const brands = new Set(
    products.map((p) => normalizeText(p.displayBrand || p.brand))
  );
  return {
    totalProducts: products.length,
    totalAreas: areas.size,
    totalBrands: brands.size,
    gallons5LCount: products.filter((p) => p.isGallon5L).length,
    socialHitsCount: products.filter((p) => p.socialViral).length,
  };
}
