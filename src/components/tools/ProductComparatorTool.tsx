import React, { useMemo, useState } from 'react';
import { Scale, Plus, X, Ban, CheckCircle2, Droplets, ShieldAlert } from 'lucide-react';
import { STRENGTH_LEVELS } from '../../data/strengthCatalogData';
import {
  ComparableProductItem,
  getAllComparableProducts,
} from '../../utils/newToolsLogic';
import { ProductPackageImage } from '../ProductPackageImage';
import { ProductActionLinks } from '../ProductActionLinks';

interface ProductComparatorToolProps {
  selectedKeys: string[];
  onChangeSelectedKeys: (keys: string[]) => void;
  workshopMode: boolean;
}

interface QuickMatchup {
  label: string;
  searchNames: string[];
}

const QUICK_MATCHUPS: QuickMatchup[] = [
  { label: 'Prizm vs V-Cut (Chuva Ácida)', searchNames: ['Prizm', 'V-Cut'] },
  { label: 'V-Mol vs Removex vs Impact', searchNames: ['V-Mol', 'Removex', 'Impact'] },
  { label: 'Delet vs Vexus vs Izer', searchNames: ['Delet', 'Vexus', 'Izer'] },
  { label: 'Sintra Pro vs Extractus vs Higicouro', searchNames: ['Sintra Pro', 'Extractus', 'Higicouro'] },
];

export const ProductComparatorTool: React.FC<ProductComparatorToolProps> = ({
  selectedKeys,
  onChangeSelectedKeys,
  workshopMode,
}) => {
  const allProducts = useMemo(() => getAllComparableProducts(), []);
  const [slotSearch, setSlotSearch] = useState<string>('');

  const selectedItems: ComparableProductItem[] = useMemo(() => {
    const resolved = selectedKeys
      .map((k) => allProducts.find((p) => p.key === k))
      .filter((item): item is ComparableProductItem => Boolean(item));
    if (resolved.length >= 2) return resolved.slice(0, 3);
    // Provide smart default comparison (Prizm vs V-Cut) on first load
    const prizm = allProducts.find((p) => p.product.officialName.includes('Prizm'));
    const vcut = allProducts.find((p) => p.product.officialName.includes('V-Cut'));
    const fallback = [prizm, vcut].filter((x): x is ComparableProductItem => Boolean(x));
    return resolved.length === 1
      ? [...resolved, ...(fallback.filter((f) => f.key !== resolved[0].key).slice(0, 1))]
      : fallback.length >= 2
      ? fallback
      : allProducts.slice(0, 2);
  }, [selectedKeys, allProducts]);

  const handleSelectSlot = (slotIndex: number, newKey: string) => {
    const current = selectedItems.map((i) => i.key);
    current[slotIndex] = newKey;
    onChangeSelectedKeys(current.slice(0, 3));
  };

  const handleAddThirdSlot = () => {
    const current = selectedItems.map((i) => i.key);
    if (current.length >= 3) return;
    const candidate = allProducts.find((p) => !current.includes(p.key));
    if (candidate) {
      onChangeSelectedKeys([...current, candidate.key]);
    }
  };

  const handleRemoveSlot = (slotIndex: number) => {
    if (selectedItems.length <= 2) return;
    const next = selectedItems.filter((_, idx) => idx !== slotIndex).map((i) => i.key);
    onChangeSelectedKeys(next);
  };

  const handleApplyMatchup = (matchup: QuickMatchup) => {
    const keys: string[] = [];
    for (const name of matchup.searchNames) {
      const found = allProducts.find(
        (p) =>
          p.product.officialName.toLowerCase().includes(name.toLowerCase()) &&
          !keys.includes(p.key)
      );
      if (found) keys.push(found.key);
    }
    if (keys.length >= 2) {
      onChangeSelectedKeys(keys);
    }
  };

  const filteredOptions = useMemo(() => {
    const q = slotSearch.trim().toLowerCase();
    if (!q) return allProducts;
    return allProducts.filter(
      (item) =>
        item.product.officialName.toLowerCase().includes(q) ||
        item.product.brand.toLowerCase().includes(q) ||
        item.topicTitle.toLowerCase().includes(q)
    );
  }, [allProducts, slotSearch]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#27272a]">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-100 flex items-center gap-2">
            <Scale className="w-5 h-5 text-blue-400 shrink-0" />
            <span>Comparador Lado a Lado (X vs Y)</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Compare 2 ou 3 produtos lado a lado para decidir nível de força química, diluição, onde pode usar e onde é proibido.
          </p>
        </div>

        {selectedItems.length < 3 && (
          <button
            type="button"
            onClick={handleAddThirdSlot}
            data-testid="add-third-compare-btn"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Adicionar 3º Produto</span>
          </button>
        )}
      </div>

      {/* Quick Presets + Quick Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-zinc-500 mr-1">Duelos prontos:</span>
          {QUICK_MATCHUPS.map((m) => (
            <button
              key={m.label}
              type="button"
              onClick={() => handleApplyMatchup(m)}
              className="px-3 py-1.5 rounded-lg bg-[#09090b] border border-[#27272a] hover:border-blue-500/60 text-xs font-semibold text-zinc-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              {m.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={slotSearch}
          onChange={(e) => setSlotSearch(e.target.value)}
          aria-label="Filtrar lista de produtos nos seletores"
          placeholder="Filtrar marca ou produto..."
          className="w-full lg:w-64 shrink-0 px-3 py-1.5 rounded-lg bg-[#09090b] border border-[#27272a] focus:border-blue-500 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
        />
      </div>

      {/* Side-by-Side Comparison Columns */}
      <div
        data-testid="comparator-columns"
        className={`grid grid-cols-1 ${
          selectedItems.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
        } gap-4 items-stretch`}
      >
        {selectedItems.map((item, idx) => {
          const lvl =
            STRENGTH_LEVELS.find((l) => l.id === item.product.strength) ??
            STRENGTH_LEVELS[0];

          const strengthAccent =
            item.product.strength === 'fraco'
              ? 'border-emerald-500/40 text-emerald-300 bg-emerald-950/25'
              : item.product.strength === 'medio'
              ? 'border-amber-500/40 text-amber-300 bg-amber-950/25'
              : 'border-red-500/40 text-red-300 bg-red-950/25';

          return (
            <article
              key={`${idx}-${item.key}`}
              data-testid={`compare-col-${idx}`}
              className="rounded-xl bg-[#09090b] border border-[#27272a] p-4 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3.5">
                {/* Product Picker Dropdown */}
                <div className="flex items-center gap-2">
                  <label htmlFor={`compare-select-${idx}`} className="sr-only">
                    Escolher Produto {idx + 1}
                  </label>
                  <select
                    id={`compare-select-${idx}`}
                    value={item.key}
                    onChange={(e) => handleSelectSlot(idx, e.target.value)}
                    className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-[#141418] border border-[#27272a] focus:border-blue-500 text-xs font-bold text-zinc-100 focus:outline-none cursor-pointer"
                  >
                    {!filteredOptions.some((o) => o.key === item.key) && (
                      <option value={item.key}>
                        {item.product.brand} — {item.product.officialName} ({item.topicTitle})
                      </option>
                    )}
                    {filteredOptions.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.product.brand} — {opt.product.officialName} ({opt.topicTitle})
                      </option>
                    ))}
                  </select>

                  {selectedItems.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSlot(idx)}
                      aria-label={`Remover produto ${idx + 1} da comparação`}
                      className="p-2 rounded-lg bg-[#18181b] border border-[#27272a] text-zinc-400 hover:text-red-300 cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Photo & Official Title */}
                <ProductPackageImage
                  src={item.product.imageUrl}
                  brand={item.product.brand}
                  productName={item.product.officialName}
                  volume={item.product.dilutionHint}
                  packageType={item.product.packageType}
                  accentColor={item.product.accentColor}
                  variant="stage"
                  className="h-36"
                />

                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-blue-400">
                    {item.product.brand}
                  </div>
                  <h2 className="text-base font-extrabold text-zinc-100 mt-0.5">
                    {item.product.officialName}
                  </h2>
                </div>

                {/* Strength Rating Row */}
                <div className={`p-3 rounded-lg border ${strengthAccent}`}>
                  <div className="text-[11px] font-semibold uppercase tracking-wide opacity-80">
                    Nível de Força Química
                  </div>
                  <div className="text-sm font-extrabold mt-0.5">
                    {lvl.emoji} {lvl.label}
                  </div>
                  {item.product.dilutionHint && (
                    <div className="text-[11px] font-mono mt-1 text-zinc-200">
                      Diluição / Ref.: {item.product.dilutionHint}
                    </div>
                  )}
                </div>

                {/* Where to Use */}
                <div className="p-3 rounded-lg bg-[#141418] border border-[#27272a] space-y-1">
                  <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Onde Pode Usar</span>
                  </div>
                  <p className="text-xs font-semibold text-zinc-100">{item.whereToUse}</p>
                  <p className="text-xs text-zinc-300 leading-relaxed">{item.product.summary}</p>
                </div>

                {/* How to Apply */}
                <div className="p-3 rounded-lg bg-[#141418] border border-[#27272a] space-y-1">
                  <div className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                    <Droplets className="w-3.5 h-3.5 shrink-0" />
                    <span>Modo de Aplicação</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">{item.product.howToUse}</p>
                </div>

                {/* Where Forbidden */}
                <div className="p-3 rounded-lg bg-red-950/25 border border-red-500/35 space-y-1">
                  <div className="text-xs font-bold text-red-400 flex items-center gap-1.5">
                    <Ban className="w-3.5 h-3.5 shrink-0" />
                    <span>Onde é Proibido / Cuidados</span>
                  </div>
                  <p className="text-xs text-red-200 leading-relaxed">{item.whereForbidden}</p>
                </div>
              </div>

              <div className="pt-2.5 border-t border-zinc-800/80">
                <ProductActionLinks
                  brand={item.product.brand}
                  productName={item.product.officialName}
                  compact
                  workshopMode={workshopMode}
                />
              </div>
            </article>
          );
        })}
      </div>

      {/* Mixing Safety Reminder */}
      <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-200">
        <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <span>
          <strong>Regra de Ouro ao Comparar:</strong> produtos de níveis diferentes (ex: ácido vs alcalino) <strong>nunca</strong> devem ser misturados no mesmo borrifador. Enxágue 100% entre etapas.
        </span>
      </div>
    </div>
  );
};
