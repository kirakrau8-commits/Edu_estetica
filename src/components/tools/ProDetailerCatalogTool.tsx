import React, { useState, useMemo } from 'react';
import {
  Flame,
  Search,
  X,
  Droplets,
  Sparkles,
  Filter,
  RotateCcw,
  Plus,
  Trash2,
  Pencil,
} from 'lucide-react';
import {
  PRO_CATALOG_AREAS,
  PRO_DETAILER_CATALOG,
  ProAreaId,
} from '../../data/proDetailerCatalog';
import { PhType } from '../../data/vonixxDatabase';
import {
  filterProCatalog,
  getAvailableProBrands,
  getProCatalogStats,
} from '../../utils/proCatalogLogic';
import {
  CustomDetailingProduct,
  customProductToProItem,
  ExtendedProDetailerProduct,
} from '../../utils/customProductsLogic';
import { ProductPackageImage } from '../ProductPackageImage';
import { ProductActionLinks } from '../ProductActionLinks';

interface ProDetailerCatalogToolProps {
  onClose?: () => void;
  initialArea?: ProAreaId | 'todas';
  workshopMode?: boolean;
  /** When embedded inside QuickToolsPanel Catálogo Visual, omits duplicate outer close button */
  embedded?: boolean;
  customProducts?: CustomDetailingProduct[];
  onOpenAddProductModal?: () => void;
  onEditCustomProduct?: (id: string) => void;
  onDeleteCustomProduct?: (id: string) => void;
}

const getPhTextClass = (phType: PhType): string => {
  switch (phType) {
    case 'neutro':
      return 'text-emerald-400';
    case 'alcalino':
      return 'text-blue-400';
    case 'acido':
      return 'text-red-400';
    case 'acabamento':
      return 'text-zinc-200';
  }
};

export const ProDetailerCatalogTool: React.FC<ProDetailerCatalogToolProps> = ({
  onClose,
  initialArea = 'todas',
  workshopMode = false,
  embedded = false,
  customProducts = [],
  onOpenAddProductModal,
  onEditCustomProduct,
  onDeleteCustomProduct,
}) => {
  const [selectedArea, setSelectedArea] = useState<ProAreaId | 'todas'>(initialArea);
  const [selectedBrand, setSelectedBrand] = useState<string>('Todas');
  const [onlyGallons5L, setOnlyGallons5L] = useState<boolean>(false);
  const [onlySocialHits, setOnlySocialHits] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const allProducts = useMemo<ExtendedProDetailerProduct[]>(() => {
    const customItems = customProducts.map(customProductToProItem);
    return [...customItems, ...PRO_DETAILER_CATALOG];
  }, [customProducts]);

  const availableBrands = useMemo(
    () => getAvailableProBrands(allProducts),
    [allProducts]
  );

  const stats = useMemo(() => getProCatalogStats(allProducts), [allProducts]);

  const filteredProducts = useMemo(
    () =>
      filterProCatalog(allProducts, {
        areaId: selectedArea,
        brand: selectedBrand,
        onlyGallons5L,
        onlySocialHits,
        query: searchQuery,
      }) as ExtendedProDetailerProduct[],
    [allProducts, selectedArea, selectedBrand, onlyGallons5L, onlySocialHits, searchQuery]
  );

  const activeAreaMeta = useMemo(
    () => PRO_CATALOG_AREAS.find((a) => a.id === selectedArea),
    [selectedArea]
  );

  const areaCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const area of PRO_CATALOG_AREAS) {
      map[area.id] = allProducts.filter((p) => p.areaId === area.id).length;
    }
    return map;
  }, [allProducts]);

  const handleResetFilters = () => {
    setSelectedArea('todas');
    setSelectedBrand('Todas');
    setOnlyGallons5L(false);
    setOnlySocialHits(false);
    setSearchQuery('');
  };

  return (
    <div data-testid="pro-detailer-catalog">
      {/* Header (only shown in standalone tool mode) */}
      {!embedded && (
        <div className="flex items-start justify-between gap-3 pb-4 mb-5 border-b border-[#27272a]">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 mb-1">
              <span className="text-amber-400 font-bold">
                Catálogo de produtos por área
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-mono text-zinc-300">
                {stats.totalProducts} Produtos · {stats.gallons5LCount} Galões 5L · {stats.totalBrands} Marcas
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-zinc-100 flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-400 shrink-0" />
              <span>Catálogo Pro — Vonixx e produtos cadastrados</span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-3xl">
              O catálogo fixo contém produtos Vonixx. Você também pode cadastrar produtos de outras marcas manualmente; confira os dados e as imagens antes de usar.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenAddProductModal && (
              <button
                type="button"
                onClick={onOpenAddProductModal}
                data-testid="pro-catalog-add-product-btn"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-extrabold text-white transition-colors cursor-pointer whitespace-nowrap shadow-sm"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Adicionar Produto (IA)</span>
              </button>
            )}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar Catálogo Pro BR"
                className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* 8 Car Area Tabs + Todas */}
      <div className="mb-4">
        <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-2">
          1. Escolha a Área do Carro
        </div>
        <div
          role="tablist"
          aria-label="Áreas do Carro no Catálogo Profissional BR"
          className="flex items-center gap-1.5 overflow-x-auto lg:flex-wrap no-scrollbar pb-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedArea === 'todas'}
            onClick={() => setSelectedArea('todas')}
            className={`${
              workshopMode ? 'px-4 py-2.5 text-xs' : 'px-3 py-1.5 text-xs'
            } rounded-lg font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
              selectedArea === 'todas'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-[#09090b] border border-[#27272a] text-zinc-300 hover:border-zinc-600 hover:text-zinc-100'
            }`}
          >
            Todas ({stats.totalProducts})
          </button>

          {PRO_CATALOG_AREAS.map((area) => {
            const isSelected = selectedArea === area.id;
            return (
              <button
                key={area.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedArea(area.id)}
                className={`${
                  workshopMode ? 'px-4 py-2.5 text-xs' : 'px-3 py-1.5 text-xs'
                } rounded-lg font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-[#09090b] border border-[#27272a] text-zinc-300 hover:border-zinc-600 hover:text-zinc-100'
                }`}
              >
                {area.label} ({areaCounts[area.id]})
              </button>
            );
          })}
        </div>

        {activeAreaMeta && (
          <p className="text-xs text-zinc-400 mt-2">
            <strong className="text-zinc-200">{activeAreaMeta.label}:</strong>{' '}
            {activeAreaMeta.description}
          </p>
        )}
      </div>

      {/* Search + Quick Toggles (5L Gallons & Social Hits) + Brand Filter Row */}
      <div className="space-y-3 mb-5 p-3.5 rounded-xl bg-[#09090b] border border-[#27272a]">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Buscar produto profissional por nome, marca ou função"
              placeholder='Buscar por produto ou marca (ex: "Pluri", "Protelim", "5L", "chuva ácida", "Easytech")...'
              className="w-full pl-10 pr-9 py-2.5 rounded-lg bg-[#18181b] border border-[#27272a] text-xs sm:text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-blue-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Limpar busca no Catálogo Pro BR"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyGallons5L((prev) => !prev)}
              aria-pressed={onlyGallons5L}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                onlyGallons5L
                  ? 'bg-emerald-600 border-emerald-500 text-white'
                  : 'bg-[#18181b] border-[#27272a] text-zinc-300 hover:border-emerald-500/50'
              }`}
            >
              <Droplets className="w-3.5 h-3.5" />
              <span>Só Galões 5L ({stats.gallons5LCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setOnlySocialHits((prev) => !prev)}
              aria-pressed={onlySocialHits}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                onlySocialHits
                  ? 'bg-amber-500 border-amber-400 text-zinc-950'
                  : 'bg-[#18181b] border-[#27272a] text-zinc-300 hover:border-amber-500/50'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Sucesso nas Redes</span>
            </button>

            {embedded && onOpenAddProductModal && (
              <button
                type="button"
                onClick={onOpenAddProductModal}
                data-testid="pro-catalog-add-product-btn"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-extrabold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar Produto (IA)</span>
              </button>
            )}
          </div>
        </div>

        {/* Brand Filter Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 border-t border-[#27272a]/80">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-500 mr-1 whitespace-nowrap shrink-0">
            <Filter className="w-3 h-3" />
            Marca:
          </span>
          <button
            type="button"
            onClick={() => setSelectedBrand('Todas')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              selectedBrand === 'Todas'
                ? 'bg-zinc-100 text-zinc-950'
                : 'bg-[#18181b] border border-[#27272a] text-zinc-400 hover:text-zinc-100'
            }`}
          >
            Todas ({availableBrands.length})
          </button>
          {availableBrands.map((brand) => {
            const active = selectedBrand === brand;
            return (
              <button
                key={brand}
                type="button"
                onClick={() => setSelectedBrand(brand)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#18181b] border border-[#27272a] text-zinc-400 hover:text-zinc-100 hover:border-zinc-600'
                }`}
              >
                {brand}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs text-zinc-400">
        <span className="tabular-nums">
          Mostrando <strong className="text-zinc-100">{filteredProducts.length}</strong>{' '}
          {filteredProducts.length === 1 ? 'produto profissional' : 'produtos profissionais'}
          {activeAreaMeta ? ` em ${activeAreaMeta.label}` : ''}
          {selectedBrand !== 'Todas' ? ` · Marca ${selectedBrand}` : ''}
        </span>

        {(selectedBrand !== 'Todas' || onlyGallons5L || onlySocialHits || searchQuery.trim()) && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Limpar filtros</span>
          </button>
        )}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="p-8 rounded-xl bg-[#09090b] border border-[#27272a] text-center">
          <p className="text-sm font-bold text-zinc-200">
            Nenhum produto encontrado com esses filtros.
          </p>
          <p className="text-xs text-zinc-400 mt-1">
            Tente mudar a marca ou desativar o filtro de Galões 5L para ver todas as opções desta área.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-3 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white cursor-pointer"
          >
            Mostrar todos os {stats.totalProducts} produtos
          </button>
        </div>
      ) : (
        <div
          data-testid="pro-catalog-grid"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
        >
          {filteredProducts.map((product) => {
            const areaMeta = PRO_CATALOG_AREAS.find((a) => a.id === product.areaId);
            const shownBrand = product.displayBrand || product.brand;
            return (
              <article
                key={product.id}
                data-testid={`pro-card-${product.id}`}
                className={`rounded-2xl bg-[#09090b] border p-4 flex flex-col justify-between transition-colors ${
                  product.isCustom
                    ? 'border-blue-500/50 hover:border-blue-400'
                    : 'border-[#27272a] hover:border-zinc-700'
                }`}
              >
                <div>
                  {/* TOP: Real Product Bottle/Gallon Photo Stage with Corner Metadata */}
                  <div className="relative mb-3.5">
                    <ProductPackageImage
                      src={product.imagePath}
                      brand={shownBrand}
                      productName={product.name}
                      volume={product.volume}
                      packageType={product.packageType}
                      accentColor={product.accentColor}
                      variant="stage"
                    />

                    {/* Top-left Volume / 5L Badge */}
                    <span
                      className={`absolute top-2.5 left-2.5 z-20 px-2 py-0.5 rounded-md text-[10px] font-extrabold tracking-wide shadow-sm ${
                        product.isGallon5L
                          ? 'bg-emerald-600 text-white'
                          : 'bg-zinc-900/90 border border-zinc-700 text-zinc-200'
                      }`}
                    >
                      {product.volume}
                    </span>

                    {/* Top-right Brand Tag */}
                    <span className="absolute top-2.5 right-2.5 z-20 px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-zinc-950/90 border border-zinc-700 text-zinc-100 shadow-sm">
                      {shownBrand}
                    </span>
                  </div>

                  {/* Title + Area Kicker */}
                  <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400 mb-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="font-semibold text-blue-400 truncate">
                        {areaMeta?.label ?? product.areaId}
                      </span>
                      {product.isCustom && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-blue-500/15 border border-blue-500/35 text-[10px] font-bold text-blue-300 shrink-0">
                          {product.addedByAi ? 'IA' : 'Novo'}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono text-zinc-300 tabular-nums">
                        {product.avgPriceRange}
                      </span>
                      {product.isCustom && onEditCustomProduct && (
                        <button type="button" onClick={() => onEditCustomProduct(product.id)} aria-label={`Editar ${shownBrand} ${product.name}`} title="Editar produto" className="p-1 rounded-md text-blue-300 hover:bg-blue-950/40 transition-colors cursor-pointer">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {product.isCustom && onDeleteCustomProduct && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomProduct(product.id)}
                          aria-label={`Remover ${shownBrand} ${product.name}`}
                          title="Remover produto adicionado"
                          className="p-1 rounded-md text-zinc-500 hover:text-red-400 hover:bg-red-950/40 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <h3 className="text-base font-extrabold text-zinc-100 leading-snug">
                    {shownBrand} {product.name}
                  </h3>

                  {/* pH + Dilution Strip */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs mt-1.5">
                    <span className={`font-bold ${getPhTextClass(product.phType)}`}>
                      {product.phLabel}
                    </span>
                    <span className="text-zinc-600" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono text-amber-400 tabular-nums">
                      {product.dilution}
                    </span>
                  </div>

                  {/* Tag "Sucesso nas Redes / Testado por Detailers" */}
                  {product.socialViral && product.socialReason && (
                    <div className="mt-3 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/35">
                      <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-400">
                        <Flame className="w-3.5 h-3.5 shrink-0" />
                        <span>Sucesso nas Redes · Testado por Detailers</span>
                      </div>
                      <p className="text-[11px] text-amber-100/90 mt-1 leading-relaxed">
                        {product.socialReason}
                      </p>
                    </div>
                  )}

                  {/* Quick Action & Pro Tip */}
                  <p className="text-xs text-zinc-300 mt-3 leading-relaxed">
                    <strong className="text-zinc-100">O que faz:</strong> {product.quickAction}
                  </p>

                  <p className="text-[11px] text-zinc-400 mt-2 leading-relaxed flex items-start gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-zinc-300">Dica de Box:</strong> {product.proTip}
                    </span>
                  </p>
                </div>

                {/* Bottom Action Row: Ver no Google / Reviews YouTube */}
                <div className="mt-4 pt-3 border-t border-[#27272a]">
                  <ProductActionLinks
                    brand={shownBrand}
                    productName={product.name}
                    workshopMode={workshopMode}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
