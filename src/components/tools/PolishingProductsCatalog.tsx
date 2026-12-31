import React, { useMemo, useState } from 'react';
import { Disc, Package, Search, ShieldAlert, X } from 'lucide-react';
import {
  POLISHING_CATALOG_ITEMS,
  PolishingCatalogCategory,
  PolishingVideoEvidence,
} from '../../data/polishingStudioData';
import { filterPolishingCatalog } from '../../utils/polishingStudioLogic';

const CATEGORIES: Array<PolishingCatalogCategory | 'Todos'> = [
  'Todos',
  'Lixas',
  'Compostos',
  'Boinas',
  'Equipamentos',
  'Acessórios',
];

const EVIDENCE_LABELS: Record<PolishingVideoEvidence, string> = {
  demonstrado: 'Demonstrado no vídeo',
  'exibido-nao-usado': 'Exibido, mas não usado neste exemplo',
  mencionado: 'Mencionado no vídeo',
  visivel: 'Visível; modelo não confirmado',
};

const CATEGORY_STYLES: Record<PolishingCatalogCategory, string> = {
  Lixas: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-200',
  Compostos: 'border-violet-500/30 bg-violet-500/10 text-violet-200',
  Boinas: 'border-amber-500/30 bg-amber-500/10 text-amber-200',
  Equipamentos: 'border-blue-500/30 bg-blue-500/10 text-blue-200',
  Acessórios: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200',
};

interface PolishingProductsCatalogProps {
  workshopMode: boolean;
  onOpenStudio?: () => void;
}

export const PolishingProductsCatalog: React.FC<PolishingProductsCatalogProps> = ({
  workshopMode,
  onOpenStudio,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<PolishingCatalogCategory | 'Todos'>('Todos');
  const items = useMemo(
    () => filterPolishingCatalog(POLISHING_CATALOG_ITEMS, query, category),
    [query, category]
  );

  return (
    <section aria-label="Produtos e materiais de polimento" data-testid="polishing-products-catalog" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h3 className="text-base sm:text-lg font-extrabold text-zinc-100 flex items-center gap-2">
            <Disc className="w-5 h-5 text-cyan-300" />
            Produtos e materiais do vídeo
          </h3>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-3xl">
            Itens identificados na demonstração. Marcas/modelos não confirmados estão sinalizados; preços e fotos não foram inventados.
          </p>
        </div>
        {onOpenStudio && (
          <button
            type="button"
            onClick={onOpenStudio}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-white transition-colors cursor-pointer"
          >
            Abrir rotina de polimento
          </button>
        )}
      </div>

      <div className="rounded-xl border border-amber-500/35 bg-amber-950/20 p-3.5 flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
        <p className="text-xs leading-relaxed text-amber-100/90">
          <strong>Importante:</strong> o apresentador diz que usou outro composto na peça filmada e depois mostra Sonax Profiline EX 04-06 e NP 03-06 como referências. Por isso, esses dois estão identificados como exibidos, não como produtos usados naquele teste.
        </p>
      </div>

      <div className="space-y-3 rounded-xl bg-[#09090b] border border-[#27272a] p-3.5">
        <label className="relative block max-w-xl">
          <Search aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-300 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Buscar produto, marca ou etapa de polimento"
            placeholder="Buscar 3M, Sonax, P3000, boina, interface..."
            className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-[#18181b] border border-[#27272a] text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-cyan-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpar busca de polimento"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </label>

        <div role="tablist" aria-label="Filtrar materiais por categoria" className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={category === item}
              onClick={() => setCategory(item)}
              className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer border ${
                category === item
                  ? 'bg-cyan-600 border-cyan-500 text-white'
                  : 'bg-[#18181b] border-[#27272a] text-zinc-300 hover:border-zinc-600'
              }`}
            >
              {item === 'Todos' ? `Todos (${POLISHING_CATALOG_ITEMS.length})` : item}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
        <span>Mostrando <strong className="text-zinc-100 tabular-nums">{items.length}</strong> materiais</span>
        {workshopMode && <span className="text-amber-300 font-semibold">Modo Oficina</span>}
      </div>

      {items.length === 0 ? (
        <div className="p-8 rounded-xl bg-[#09090b] border border-[#27272a] text-center">
          <Package className="w-6 h-6 text-zinc-500 mx-auto mb-2" />
          <p className="text-sm font-bold text-zinc-200">Nenhum material encontrado</p>
          <p className="text-xs text-zinc-400 mt-1">Tente outra busca ou escolha “Todos”.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {items.map((item) => (
            <article key={item.id} data-testid={`polishing-item-${item.id}`} className="flex flex-col rounded-xl bg-[#09090b] border border-[#27272a] hover:border-zinc-600 transition-colors p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-flex px-2 py-1 rounded-md border text-[10px] font-extrabold uppercase tracking-wide text-zinc-200 border-zinc-700 bg-zinc-800/70">
                    {item.brand}
                  </span>
                  <h4 className="text-base font-extrabold text-zinc-100 leading-snug mt-2">{item.name}</h4>
                </div>
                <Disc aria-hidden="true" className="w-5 h-5 text-cyan-300 shrink-0 mt-1" />
              </div>

              <div className="flex flex-wrap gap-1.5 mt-3">
                <span className={`px-2 py-1 rounded-md border text-[10px] font-bold ${CATEGORY_STYLES[item.category]}`}>{item.category}</span>
                <span className="px-2 py-1 rounded-md bg-[#18181b] border border-[#27272a] text-[10px] font-semibold text-zinc-300">{item.stage}</span>
              </div>

              <p className="text-xs text-zinc-300 leading-relaxed mt-3">{item.useNote}</p>
              <div className={`mt-3 rounded-lg border p-2.5 text-[11px] leading-relaxed ${item.evidence === 'exibido-nao-usado' ? 'border-amber-500/30 bg-amber-950/20 text-amber-100' : 'border-[#27272a] bg-[#141418] text-zinc-400'}`}>
                <strong className="block text-zinc-200 mb-0.5">{EVIDENCE_LABELS[item.evidence]}</strong>
                {item.sourceNote}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
