import type { SoilLevel } from '../data/vonixxDatabase';
import type { ProAreaId } from '../data/proDetailerCatalog';
import type { CustomDetailingProduct } from './customProductsLogic';

/** Associa cada zona clicável do carro às áreas selecionáveis nos produtos manuais. */
export const CAR_ZONE_PRODUCT_AREAS: Record<string, readonly ProAreaId[]> = {
  motor: ['motor'],
  'rodas-frente': ['caixa-de-roda', 'pneus'],
  vidros: ['vidros'],
  lataria: ['lataria'],
  'interior-painel': ['plasticos-internos'],
  'bancos-couro': ['couro'],
  'teto-estofado': ['extratora'],
  'protecao-traseira': ['lataria'],
  'chassi-por-baixo': ['chassi'],
};

/** Produtos sem condição atendem aos dois níveis; os demais aparecem só no nível indicado. */
export function getCustomProductsForCarZone(
  products: CustomDetailingProduct[],
  zoneId: string,
  soilLevel: SoilLevel
): CustomDetailingProduct[] {
  const allowedAreas = CAR_ZONE_PRODUCT_AREAS[zoneId] ?? [];
  return products.filter(
    (product) =>
      allowedAreas.includes(product.areaId) &&
      (!product.soilCondition || product.soilCondition === soilLevel)
  );
}
