import React, { useState, useMemo, useEffect } from 'react';
import {
  Layers,
  ClipboardList,
  Filter,
  ArrowUpRight,
  Star,
  Scale,
  NotebookPen,
} from 'lucide-react';
import {
  STRENGTH_LEVELS,
  StrengthCatalogProduct,
  StrengthCatalogTopic,
  StrengthLevel,
} from '../data/strengthCatalogData';
import {
  getAvailableBrandsForTopic,
  getTopicProductsForSubtopic,
  groupProductsByStrength,
} from '../utils/strengthCatalogLogic';
import { PROCEDURES_DATABASE, SoilLevel } from '../data/vonixxDatabase';
import { BrandTierId } from '../data/brandComparisonData';
import { ProductPackageImage } from './ProductPackageImage';
import { ProductActionLinks } from './ProductActionLinks';
import { ProcedureCard } from './ProcedureCard';

interface StrengthTopicCatalogViewProps {
  topic: StrengthCatalogTopic;
  activeSubtopicId: string;
  onChangeSubtopic: (subtopicId: string) => void;
  workshopMode: boolean;
  // Props for companion Protocol & Equipment tab
  soilLevel: SoilLevel;
  onChangeSoilLevel: (procId: string, level: SoilLevel) => void;
  isFavorite: boolean;
  onToggleFavorite: (procId: string) => void;
  selectedBrandTier: BrandTierId;
  onSelectBrandTier: (procId: string, tier: BrandTierId) => void;
  // Workbench favorites, notes, presentation mode & comparator
  favoriteProductKeys?: string[];
  onToggleFavoriteProduct?: (productKey: string) => void;
  personalNotes?: Record<string, string>;
  onChangePersonalNote?: (key: string, note: string) => void;
  presentationMode?: boolean;
  compareKeys?: string[];
  onAddToCompare?: (productKey: string) => void;
}

type StrengthFilterMode = 'all-columns' | StrengthLevel;

const getStrengthHeaderStyle = (level: StrengthLevel) => {
  switch (level) {
    case 'fraco':
      return {
        border: 'border-emerald-500/35',
        topBar: 'bg-emerald-500',
        titleText: 'text-emerald-400',
        countBg: 'text-emerald-300',
        cardHover: 'hover:border-emerald-500/50',
      };
    case 'medio':
      return {
        border: 'border-amber-500/35',
        topBar: 'bg-amber-500',
        titleText: 'text-amber-400',
        countBg: 'text-amber-300',
        cardHover: 'hover:border-amber-500/50',
      };
    case 'forte':
      return {
        border: 'border-red-500/35',
        topBar: 'bg-red-500',
        titleText: 'text-red-400',
        countBg: 'text-red-300',
        cardHover: 'hover:border-red-500/50',
      };
  }
};

export const StrengthTopicCatalogView: React.FC<StrengthTopicCatalogViewProps> = ({
  topic,
  activeSubtopicId,
  onChangeSubtopic,
  workshopMode,
  soilLevel,
  onChangeSoilLevel,
  isFavorite,
  onToggleFavorite,
  selectedBrandTier,
  onSelectBrandTier,
  favoriteProductKeys = [],
  onToggleFavoriteProduct,
  personalNotes = {},
  onChangePersonalNote,
  presentationMode = false,
  compareKeys = [],
  onAddToCompare,
}) => {
  const [sectionTab, setSectionTab] = useState<'catalog' | 'protocol'>('catalog');
  const [strengthFilter, setStrengthFilter] = useState<StrengthFilterMode>('all-columns');
  const [brandFilter, setBrandFilter] = useState<string>('Todas');
  const [openNoteKeys, setOpenNoteKeys] = useState<Record<string, boolean>>({});

  // Reset filters smoothly when switching topic
  useEffect(() => {
    setSectionTab('catalog');
    setStrengthFilter('all-columns');
    setBrandFilter('Todas');
  }, [topic.id]);

  // Reset brand filter if selected brand doesn't exist in new subtopic
  const availableBrands = useMemo(
    () => getAvailableBrandsForTopic(topic, activeSubtopicId),
    [topic, activeSubtopicId]
  );

  useEffect(() => {
    if (brandFilter !== 'Todas' && !availableBrands.includes(brandFilter)) {
      setBrandFilter('Todas');
    }
  }, [availableBrands, brandFilter]);

  const filteredProducts = useMemo(
    () => getTopicProductsForSubtopic(topic, activeSubtopicId, brandFilter),
    [topic, activeSubtopicId, brandFilter]
  );

  const groupedByStrength = useMemo(
    () => groupProductsByStrength(filteredProducts),
    [filteredProducts]
  );

  const activeSubtopicMeta =
    topic.subtopics.find((s) => s.id === activeSubtopicId) ?? topic.subtopics[0];

  const relatedProcedure = useMemo(
    () => PROCEDURES_DATABASE.find((p) => p.id === topic.relatedProcedureId) ?? null,
    [topic.relatedProcedureId]
  );

  const renderProductCard = (product: StrengthCatalogProduct) => {
    const style = getStrengthHeaderStyle(product.strength);
    const productKey = `${topic.id}:${product.id}`;
    const isFavProd = favoriteProductKeys.includes(productKey);
    const isCompared = compareKeys.includes(productKey);
    const noteText = personalNotes[productKey] ?? '';
    const isNoteOpen = !!openNoteKeys[productKey] || noteText.trim().length > 0;

    return (
      <article
        key={product.id}
        data-testid={`strength-product-card-${product.id}`}
        className={`flex flex-col justify-between rounded-xl border p-3.5 transition-all duration-200 hover:-translate-y-0.5 ${
          workshopMode
            ? 'bg-[#0b0b0e] border-zinc-800'
            : 'bg-[#18181b] border-[#27272a]'
        } ${style.cardHover}`}
      >
        <div>
          {/* Top Real Product Photo with automatic onError SVG packaging fallback */}
          <ProductPackageImage
            src={product.imageUrl}
            brand={product.brand}
            productName={product.officialName}
            volume={product.dilutionHint}
            packageType={product.packageType}
            accentColor={product.accentColor}
            variant="stage"
            className="h-40 mb-3"
          />

          {/* Brand, Dilution Hint & Quick Workbench Actions */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-semibold pt-0.5">
              <span className="uppercase tracking-wider text-blue-400">
                {product.brand}
              </span>
              {product.dilutionHint && (
                <>
                  <span className="text-zinc-600" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-zinc-400 tabular-nums">
                    {product.dilutionHint}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {onToggleFavoriteProduct && (
                <button
                  type="button"
                  onClick={() => onToggleFavoriteProduct(productKey)}
                  aria-pressed={isFavProd}
                  data-testid={`fav-product-${product.id}`}
                  title={
                    isFavProd
                      ? 'Remover da Minha Bancada'
                      : 'Salvar na Minha Bancada (Favoritos)'
                  }
                  className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                    isFavProd
                      ? 'bg-amber-500/20 border-amber-500/60 text-amber-400'
                      : 'bg-[#09090b] border-[#27272a] text-zinc-400 hover:text-amber-300 hover:border-zinc-600'
                  }`}
                >
                  <Star
                    className={`w-3.5 h-3.5 ${isFavProd ? 'fill-amber-400' : ''}`}
                  />
                </button>
              )}

              {onAddToCompare && (
                <button
                  type="button"
                  onClick={() => onAddToCompare(productKey)}
                  data-testid={`compare-product-${product.id}`}
                  title="Comparar lado a lado (X vs Y)"
                  className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                    isCompared
                      ? 'bg-blue-600/25 border-blue-500 text-blue-300'
                      : 'bg-[#09090b] border-[#27272a] text-zinc-400 hover:text-blue-300 hover:border-zinc-600'
                  }`}
                >
                  <Scale className="w-3.5 h-3.5" />
                </button>
              )}

              {!presentationMode && onChangePersonalNote && (
                <button
                  type="button"
                  onClick={() =>
                    setOpenNoteKeys((prev) => ({
                      ...prev,
                      [productKey]: !prev[productKey],
                    }))
                  }
                  data-testid={`note-toggle-${product.id}`}
                  title="Adicionar anotação pessoal neste produto"
                  className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                    noteText.trim().length > 0
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-400'
                      : 'bg-[#09090b] border-[#27272a] text-zinc-400 hover:text-zinc-100 hover:border-zinc-600'
                  }`}
                >
                  <NotebookPen className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Official Product Name */}
          <h3 className="text-base font-extrabold text-zinc-100 leading-snug mt-0.5">
            {product.officialName}
          </h3>

          {/* Direct Where & How to Use */}
          <p className="text-xs text-zinc-300 leading-relaxed mt-2">
            {product.summary}
          </p>

          <p className="text-[11.5px] text-zinc-400 leading-relaxed mt-2 pt-2 border-t border-zinc-800/80">
            <strong className="text-zinc-200">Como usar:</strong> {product.howToUse}
          </p>

          {/* Personal Note Inline Box (Automatically hidden in Presentation Mode!) */}
          {!presentationMode && onChangePersonalNote && isNoteOpen && (
            <div
              data-testid={`personal-note-box-${product.id}`}
              className="mt-2.5 p-2 rounded-lg bg-[#09090b] border border-emerald-500/30"
            >
              <label
                htmlFor={`note-input-${product.id}`}
                className="block text-[10px] font-bold uppercase tracking-wider text-emerald-400 mb-1"
              >
                Minha Anotação Pessoal
              </label>
              <input
                id={`note-input-${product.id}`}
                type="text"
                value={noteText}
                onChange={(e) => onChangePersonalNote(productKey, e.target.value)}
                placeholder='Ex: "Usei 1:20 no Civic e ficou perfeito"'
                className="w-full px-2 py-1 rounded bg-[#141418] border border-zinc-800 focus:border-emerald-500 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Google Shopping / YouTube Reviews Direct Action Links */}
        <div className="mt-3.5 pt-2.5 border-t border-zinc-800/80">
          <ProductActionLinks
            brand={product.brand}
            productName={product.officialName}
            compact
            workshopMode={workshopMode}
          />
        </div>
      </article>
    );
  };

  const visibleStrengthLevels =
    strengthFilter === 'all-columns'
      ? STRENGTH_LEVELS
      : STRENGTH_LEVELS.filter((lvl) => lvl.id === strengthFilter);

  return (
    <div key={topic.id} className="view-fade-in space-y-5">
      {/* Clean Topic Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#27272a]">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-blue-400 flex items-center gap-1.5">
            <span>{topic.folderLabel}</span>
            <span className="text-zinc-600" aria-hidden="true">
              ·
            </span>
            <span className="text-zinc-400 tabular-nums">
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'produto equivalente' : 'produtos equivalentes'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-100 mt-1">
            {topic.title} — {activeSubtopicMeta.label}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1.5 max-w-3xl leading-relaxed">
            {topic.subtitle}
          </p>
        </div>

        {/* Switch between 3-Level Product Catalog and Full Protocol + Equipment */}
        <div
          role="tablist"
          aria-label="Alternar entre Catálogo por Força e Passo a Passo"
          className="grid grid-cols-2 sm:inline-flex items-center p-1 rounded-xl bg-[#18181b] border border-[#27272a] w-full sm:w-auto shrink-0 gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={sectionTab === 'catalog'}
            onClick={() => setSectionTab('catalog')}
            className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              sectionTab === 'catalog'
                ? 'bg-blue-600 text-white'
                : 'text-zinc-400 hover:text-zinc-100'
            }`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span>Produtos por Força</span>
          </button>
          {relatedProcedure && (
            <button
              type="button"
              role="tab"
              aria-selected={sectionTab === 'protocol'}
              onClick={() => setSectionTab('protocol')}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                sectionTab === 'protocol'
                  ? 'bg-blue-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">Passo a Passo</span>
              <span className="hidden sm:inline">Passo a Passo &amp; Equipamentos</span>
            </button>
          )}
        </div>
      </div>

      {sectionTab === 'protocol' && relatedProcedure ? (
        <div className="view-fade-in">
          <ProcedureCard
            procedure={relatedProcedure}
            soilLevel={soilLevel}
            onChangeSoilLevel={onChangeSoilLevel}
            isFavorite={isFavorite}
            onToggleFavorite={onToggleFavorite}
            selectedBrandTier={selectedBrandTier}
            onSelectBrandTier={onSelectBrandTier}
            workshopMode={workshopMode}
          />
        </div>
      ) : (
        <>
          {/* Subtopic Switcher + Strength Level Tabs + Brand Filter */}
          <div className="flex flex-col gap-3">
            {/* Sub-problems (updates Breadcrumb level 3!) */}
            {topic.subtopics.length > 1 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-zinc-500 mr-1">
                  Assunto:
                </span>
                {topic.subtopics.map((sub) => {
                  const active = activeSubtopicId === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => onChangeSubtopic(sub.id)}
                      data-testid={`subtopic-btn-${sub.id}`}
                      className={`${
                        workshopMode ? 'px-4 py-2.5 text-sm' : 'px-3.5 py-1.5 text-xs'
                      } rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'bg-[#18181b] border border-[#27272a] text-zinc-300 hover:border-zinc-600 hover:text-zinc-100'
                      }`}
                    >
                      {sub.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Strength Level Filter Tabs & Brand Filter */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Filtrar por nível de força química"
                className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 md:pb-0"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={strengthFilter === 'all-columns'}
                  onClick={() => setStrengthFilter('all-columns')}
                  className={`${
                    workshopMode ? 'px-3.5 py-2.5 text-xs' : 'px-3 py-1.5 text-xs'
                  } rounded-lg font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    strengthFilter === 'all-columns'
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'bg-[#18181b] border border-[#27272a] text-zinc-300 hover:border-zinc-600'
                  }`}
                >
                  Todos os 3 Níveis ({filteredProducts.length})
                </button>

                {STRENGTH_LEVELS.map((lvl) => {
                  const count = groupedByStrength[lvl.id].length;
                  const active = strengthFilter === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setStrengthFilter(lvl.id)}
                      data-testid={`strength-tab-${lvl.id}`}
                      className={`${
                        workshopMode ? 'px-3.5 py-2.5 text-xs' : 'px-3 py-1.5 text-xs'
                      } rounded-lg font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                        active
                          ? lvl.id === 'fraco'
                            ? 'bg-emerald-600 text-white'
                            : lvl.id === 'medio'
                            ? 'bg-amber-500 text-zinc-950'
                            : 'bg-red-600 text-white'
                          : 'bg-[#18181b] border border-[#27272a] text-zinc-300 hover:border-zinc-600'
                      }`}
                    >
                      {lvl.emoji} {lvl.shortLabel} ({count})
                    </button>
                  );
                })}
              </div>

              {/* Clean Brand Filter */}
              <div className="flex items-center gap-2 shrink-0">
                <Filter className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                <label htmlFor="topic-brand-filter" className="sr-only">
                  Filtrar por marca
                </label>
                <select
                  id="topic-brand-filter"
                  value={brandFilter}
                  onChange={(e) => setBrandFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-[#18181b] border border-[#27272a] text-xs font-semibold text-zinc-200 focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="Todas">Todas as Marcas ({availableBrands.length})</option>
                  {availableBrands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* 3-Column Strength Comparison Grid (or focused single-level grid) */}
          {strengthFilter === 'all-columns' ? (
            <div
              data-testid="strength-columns-grid"
              className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start"
            >
              {visibleStrengthLevels.map((lvl) => {
                const items = groupedByStrength[lvl.id];
                const style = getStrengthHeaderStyle(lvl.id);

                return (
                  <section
                    key={lvl.id}
                    aria-label={lvl.label}
                    data-testid={`strength-column-${lvl.id}`}
                    className={`rounded-2xl border overflow-hidden ${
                      workshopMode ? 'bg-[#060608]' : 'bg-[#111115]'
                    } ${style.border}`}
                  >
                    {/* Crisp Top Color Accent Line */}
                    <div className={`h-1 w-full ${style.topBar}`} />

                    {/* Column Header */}
                    <div className="px-4 py-3.5 border-b border-[#27272a]/90">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className={`text-sm font-extrabold ${style.titleText}`}>
                          {lvl.emoji} {lvl.label}
                        </h2>
                        <span
                          className={`text-xs font-mono font-bold tabular-nums ${style.countBg}`}
                        >
                          {items.length} {items.length === 1 ? 'opção' : 'opções'}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-zinc-400 mt-1 leading-snug">
                        {lvl.description}
                      </p>
                    </div>

                    {/* Product Cards inside Column */}
                    <div className="p-3.5 space-y-3.5">
                      {items.length === 0 ? (
                        <div className="p-5 rounded-xl bg-[#18181b]/50 border border-dashed border-zinc-800 text-center text-xs text-zinc-500">
                          Nenhum produto da marca &ldquo;{brandFilter}&rdquo; neste nível.
                        </div>
                      ) : (
                        items.map((product) => renderProductCard(product))
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              {visibleStrengthLevels.map((lvl) => {
                const items = groupedByStrength[lvl.id];
                const style = getStrengthHeaderStyle(lvl.id);
                return (
                  <div key={lvl.id} className="space-y-3">
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#27272a]">
                      <div>
                        <h2 className={`text-base font-extrabold ${style.titleText}`}>
                          {lvl.emoji} {lvl.label}
                        </h2>
                        <p className="text-xs text-zinc-400 mt-0.5">{lvl.description}</p>
                      </div>
                      <span className="text-xs font-mono text-zinc-400 tabular-nums">
                        {items.length} {items.length === 1 ? 'produto' : 'produtos'}
                      </span>
                    </div>

                    {items.length === 0 ? (
                      <div className="p-8 rounded-xl bg-[#18181b] border border-[#27272a] text-center text-xs text-zinc-400">
                        Nenhum produto da marca &ldquo;{brandFilter}&rdquo; neste nível.{' '}
                        <button
                          type="button"
                          onClick={() => setBrandFilter('Todas')}
                          className="text-blue-400 underline font-semibold cursor-pointer ml-1"
                        >
                          Ver todas as marcas
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {items.map((product) => renderProductCard(product))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Subtle Companion CTA to Open Full Step-by-Step Protocol & Equipment Photos */}
          {relatedProcedure && (
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSectionTab('protocol')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
              >
                <span>Ver passo a passo completo, alertas e equipamentos de {topic.title}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
