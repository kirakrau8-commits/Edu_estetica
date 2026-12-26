import React, { useState, useMemo } from 'react';
import { PackageCheck, Copy, Check, Search, X, Sparkles, Plus, Trash2, ShoppingCart, Wrench, Pencil } from 'lucide-react';
import { VONIXX_PRODUCTS_CATALOG } from '../../data/vonixxDatabase';
import { StockStatus } from '../../data/workshopData';
import { HEADLIGHT_POLISH_PURCHASE_ITEMS } from '../../data/headlightPolishData';
import { buildShoppingListText } from '../../utils/workshopLogic';
import { normalizeSearchText } from '../../utils/detailingLogic';
import {
  CustomDetailingProduct,
  customProductToVonixxItem,
  ExtendedVonixxCatalogItem,
} from '../../utils/customProductsLogic';
import { VonixxBottleMockup } from '../VonixxBottleMockup';

interface InventoryShoppingToolProps {
  onClose: () => void;
  stockMap: Record<string, StockStatus>;
  onChangeStock: (productId: string, status: StockStatus) => void;
  purchaseMap: Record<string, boolean>;
  onTogglePurchase: (productId: string) => void;
  workshopMode: boolean;
  customProducts?: CustomDetailingProduct[];
  onOpenAddProductModal?: () => void;
  onEditCustomProduct?: (id: string) => void;
  onDeleteCustomProduct?: (id: string) => void;
}

type InventoryItem = ExtendedVonixxCatalogItem & { kind?: 'product' | 'equipment' };

export const InventoryShoppingTool: React.FC<InventoryShoppingToolProps> = ({
  onClose,
  stockMap,
  onChangeStock,
  purchaseMap,
  onTogglePurchase,
  workshopMode,
  customProducts = [],
  onOpenAddProductModal,
  onEditCustomProduct,
  onDeleteCustomProduct,
}) => {
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | StockStatus>('all');
  const [brandFilter, setBrandFilter] = useState<'todas' | 'vonixx' | 'outras'>('todas');
  const [includeHalfInList, setIncludeHalfInList] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const allProducts = useMemo<InventoryItem[]>(() => {
    const customItems = customProducts.map(customProductToVonixxItem);
    return [
      ...customItems,
      ...VONIXX_PRODUCTS_CATALOG,
      ...HEADLIGHT_POLISH_PURCHASE_ITEMS,
    ];
  }, [customProducts]);

  const purchaseCounts = useMemo(() => {
    const purchased = allProducts.filter((item) => purchaseMap[item.id]).length;
    return { purchased, pending: allProducts.length - purchased };
  }, [allProducts, purchaseMap]);

  const counts = useMemo(() => {
    let cheio = 0;
    let metade = 0;
    let acabando = 0;
    for (const p of allProducts) {
      const s = stockMap[p.id] ?? 'cheio';
      if (s === 'cheio') cheio += 1;
      else if (s === 'metade') metade += 1;
      else acabando += 1;
    }
    return { cheio, metade, acabando };
  }, [allProducts, stockMap]);

  const filteredProducts = useMemo(() => {
    const q = normalizeSearchText(search);
    return allProducts.filter((item) => {
      const status = stockMap[item.id] ?? 'cheio';
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      const isVonixx = (item.brand ?? '').trim().toLocaleLowerCase('pt-BR') === 'vonixx';
      if (brandFilter === 'vonixx' && !isVonixx) return false;
      if (brandFilter === 'outras' && (!item.isCustom || isVonixx)) return false;
      if (!q) return true;
      return (
        normalizeSearchText(item.name).includes(q) ||
        normalizeSearchText(item.brand ?? '').includes(q) ||
        normalizeSearchText(item.whereToUse).includes(q) ||
        normalizeSearchText(item.quickAction).includes(q)
      );
    });
  }, [allProducts, search, statusFilter, stockMap, brandFilter]);

  const shopping = useMemo(
    () => buildShoppingListText(allProducts, stockMap, includeHalfInList),
    [allProducts, stockMap, includeHalfInList]
  );

  const handleCopyList = async () => {
    try {
      await navigator.clipboard.writeText(shopping.formattedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-5 border-b border-[#27272a]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-zinc-100 flex items-center gap-2">
            <PackageCheck className="w-5 h-5 text-blue-400 shrink-0" />
            Lista de Compras e Controle de Estoque
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Marque o nível de cada produto (Cheio, Na Metade ou Acabando), adicione novos produtos com IA e copie a lista pronta para comprar.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {onOpenAddProductModal && (
            <button
              type="button"
              onClick={onOpenAddProductModal}
              data-testid="inventory-add-product-btn"
              className={`${
                workshopMode ? 'px-4 py-3 text-sm' : 'px-3.5 py-2 text-xs'
              } inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-extrabold text-white transition-colors cursor-pointer whitespace-nowrap shadow-sm`}
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>Adicionar Produto (IA)</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar Controle de Estoque"
            className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Automatic Shopping List Box */}
      <div className="p-4 rounded-xl bg-[#09090b] border border-blue-500/35 mb-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold tabular-nums">
            <span className="text-emerald-400">Cheio: {counts.cheio}</span>
            <span className="text-zinc-600">·</span>
            <span className="text-amber-400">Na Metade: {counts.metade}</span>
            <span className="text-zinc-600">·</span>
            <span className="text-red-400">Acabando: {counts.acabando}</span>
            <span className="text-zinc-600">·</span>
            <span className="text-emerald-400">Comprados: {purchaseCounts.purchased}</span>
            <span className="text-zinc-600">·</span>
            <span className="text-red-400">Não comprados: {purchaseCounts.pending}</span>
            {customProducts.length > 0 && (
              <>
                <span className="text-zinc-600">·</span>
                <span className="text-blue-400">
                  Personalizados: {customProducts.length}
                </span>
              </>
            )}
          </div>
          <p className="text-xs text-zinc-300" data-testid="shopping-list-summary">
            {shopping.itemsToBuy.length === 0
              ? 'Nenhum produto marcado como Acabando. Marque abaixo para gerar sua lista de reposição.'
              : `Lista pronta com ${shopping.itemsToBuy.length} ${
                  shopping.itemsToBuy.length === 1 ? 'produto' : 'produtos'
                }: ${shopping.itemsToBuy.map((x) => x.item.name).join(', ')}.`}
          </p>
          <label className="inline-flex items-center gap-2 text-xs text-zinc-400 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={includeHalfInList}
              onChange={(e) => setIncludeHalfInList(e.target.checked)}
              className="rounded border-zinc-700 bg-zinc-900 text-blue-600 focus:ring-blue-500"
            />
            <span>Incluir também itens marcados como &ldquo;Na Metade&rdquo; na lista</span>
          </label>
        </div>

        <button
          type="button"
          onClick={handleCopyList}
          className={`${
            workshopMode ? 'px-5 py-3.5 text-sm' : 'px-4 py-2.5 text-xs'
          } inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 font-bold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0`}
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Lista Copiada!' : 'Copiar Lista de Compras'}</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mb-4">
        <div className="relative flex-1 max-w-md">
          <Search
            aria-hidden="true"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400 pointer-events-none"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Filtrar produto no estoque"
            placeholder={`Buscar produto ou marca no estoque (ex: "Meguiar's", "3M", "Protelim", "V-Floc")...`}
            className="w-full pl-10 pr-9 py-2.5 rounded-lg bg-[#09090b] border border-[#27272a] text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-blue-500"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Limpar busca de estoque"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'todas' as const, label: 'Todas as marcas' },
              { id: 'vonixx' as const, label: `Vonixx (${VONIXX_PRODUCTS_CATALOG.length})` },
              { id: 'outras' as const, label: 'Outras marcas manuais' },
            ]
          ).map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setBrandFilter(b.id)}
              aria-pressed={brandFilter === b.id}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap border ${
                brandFilter === b.id
                  ? 'bg-blue-600 text-white border-blue-500'
                  : 'bg-[#09090b] border-[#27272a] text-zinc-300 hover:border-zinc-600'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all' as const, label: `Todos (${allProducts.length})` },
            { id: 'acabando' as const, label: `Acabando (${counts.acabando})` },
            { id: 'metade' as const, label: `Na Metade (${counts.metade})` },
            { id: 'cheio' as const, label: `Cheio (${counts.cheio})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                statusFilter === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#09090b] border border-[#27272a] text-zinc-300 hover:border-zinc-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Product Stock Grid */}
      <div
        data-testid="inventory-products-grid"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 max-h-[500px] overflow-y-auto pr-1"
      >
        {filteredProducts.map((item) => {
          const status = stockMap[item.id] ?? 'cheio';
          return (
            <div
              key={item.id}
              data-testid={`inventory-card-${item.id}`}
              className={`p-3 rounded-xl bg-[#09090b] border flex flex-col justify-between gap-3 ${
                item.isCustom ? 'border-blue-500/45' : 'border-[#27272a]'
              }`}
            >
              <div className="flex items-start gap-3">
                    {item.kind === 'equipment' ? (
                      <div className="w-20 h-24 shrink-0 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
                        <Wrench className="w-8 h-8 text-blue-300" />
                      </div>
                    ) : (
                      <VonixxBottleMockup product={item} size="sm" />
                    )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-1.5">
                    <div className="text-sm font-extrabold text-zinc-100 truncate">
                      {item.name}
                    </div>
                    {item.isCustom && onDeleteCustomProduct && (
                      <button
                        type="button"
                        onClick={() => onDeleteCustomProduct(item.id)}
                        aria-label={`Remover ${item.name}`}
                        title="Remover produto adicionado"
                        className="p-1 rounded-md text-zinc-500 hover:text-red-400 hover:bg-red-950/40 transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {item.isCustom && onEditCustomProduct && (
                      <button type="button" onClick={() => onEditCustomProduct(item.id)} aria-label={`Editar ${item.name}`} title="Editar produto" className="p-1 rounded-md text-blue-300 hover:bg-blue-950/40 transition-colors cursor-pointer shrink-0">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  {!item.isCustom && (
                    <div className="flex flex-wrap items-center gap-1.5 mt-0.5 mb-0.5">
                      <span
                        className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-extrabold uppercase tracking-wide ${
                          'bg-blue-500/15 border-blue-500/40 text-blue-200'
                        }`}
                      >
                        {item.brand || 'Vonixx'}
                      </span>
                      {item.price && (
                        <span className="text-[10px] font-mono text-emerald-300">{item.price}</span>
                      )}
                    </div>
                  )}
                  {item.isCustom && (
                    <div className="flex flex-wrap items-center gap-1.5 mt-0.5 mb-0.5">
                      {item.brand && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-[10px] font-extrabold uppercase tracking-wide text-zinc-200">
                          {item.brand}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-500/15 border border-blue-500/35 text-[10px] font-bold text-blue-300">
                        {item.addedByAi ? (
                          <>
                            <Sparkles className="w-2.5 h-2.5" />
                            <span>IA</span>
                          </>
                        ) : (
                          <span>Personalizado</span>
                        )}
                      </span>
                      {item.volume && (
                        <span className="text-[10px] font-mono text-zinc-400">
                          {item.volume}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="text-[11px] text-zinc-400 truncate">
                    {item.whereToUse}
                  </div>
                  <div className="text-[11px] font-mono text-amber-400/90 truncate mt-0.5">
                    {item.phLabel} · {item.dilution}
                  </div>
                  {item.kind === 'equipment' && (
                    <div className="text-[10px] text-blue-300 mt-1">Equipamento · {item.role}</div>
                  )}
                </div>
              </div>

              <button
                type="button"
                aria-pressed={purchaseMap[item.id] ?? false}
                onClick={() => onTogglePurchase(item.id)}
                className={`w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer border ${
                  purchaseMap[item.id]
                    ? 'bg-emerald-600 text-white border-emerald-500'
                    : 'bg-red-950/30 text-red-300 border-red-500/45 hover:bg-red-900/40'
                }`}
              >
                {purchaseMap[item.id] ? <Check className="w-3.5 h-3.5" /> : <ShoppingCart className="w-3.5 h-3.5" />}
                {purchaseMap[item.id] ? 'Comprado' : 'Não comprado'}
              </button>

              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'cheio', label: 'Cheio', activeClass: 'bg-emerald-600 text-white' },
                    { id: 'metade', label: 'Na Metade', activeClass: 'bg-amber-500 text-zinc-950' },
                    { id: 'acabando', label: 'Acabando', activeClass: 'bg-red-600 text-white' },
                  ] as const
                ).map((opt) => {
                  const isActive = status === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={isActive}
                      aria-label={`Marcar ${item.name} como ${opt.label}`}
                      onClick={() => onChangeStock(item.id, opt.id)}
                      className={`${
                        workshopMode ? 'py-2.5 text-xs' : 'py-1.5 text-[11px]'
                      } rounded-lg font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? opt.activeClass
                          : 'bg-[#18181b] border border-[#27272a] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
