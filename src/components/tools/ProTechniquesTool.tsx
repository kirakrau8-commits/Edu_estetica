import React, { useMemo, useState } from 'react';
import { resolveAssetPath } from '../../utils/assetPath';
import {
  Lightbulb,
  Search,
  X,
  AlertTriangle,
  Wrench,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import {
  PRO_TECHNIQUES_LIST,
  PRO_TECHNIQUE_CATEGORIES,
  ProTechniqueCategory,
  ProTechniqueItem,
} from '../../data/workshopData';
import { filterProTechniques } from '../../utils/workshopLogic';

interface ProTechniquesToolProps {
  onClose: () => void;
  onJumpToProcedure: (procedureId: string, productName: string) => void;
  workshopMode: boolean;
}

const LEVEL_STYLES: Record<ProTechniqueItem['level'], string> = {
  Essencial: 'text-emerald-400',
  Intermediário: 'text-blue-400',
  Avançado: 'text-amber-400',
};

export const ProTechniquesTool: React.FC<ProTechniquesToolProps> = ({
  onClose,
  onJumpToProcedure,
  workshopMode,
}) => {
  const [query, setQuery] = useState<string>('');
  const [category, setCategory] = useState<ProTechniqueCategory>('Todos');
  const [selectedId, setSelectedId] = useState<string>(PRO_TECHNIQUES_LIST[0].id);

  const filtered = useMemo(
    () => filterProTechniques(PRO_TECHNIQUES_LIST, { query, category }),
    [query, category]
  );

  const activeTech =
    filtered.find((item) => item.id === selectedId) ?? filtered[0] ?? null;

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-5 border-b border-[#27272a]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-zinc-100 flex items-center gap-2 flex-wrap">
            <Lightbulb className="w-5 h-5 text-amber-400 shrink-0" />
            <span>Técnicas &amp; Macetes de Bancada</span>
            <span className="text-xs font-mono font-bold text-amber-300 bg-amber-500/12 border border-amber-500/30 px-2 py-0.5 rounded-md tabular-nums">
              {PRO_TECHNIQUES_LIST.length} macetes
            </span>
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Truques reais de profissionais para os perrengues que mais acontecem no dia a dia da estética automotiva.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar Técnicas e Macetes"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-zinc-300 bg-[#09090b] border border-[#27272a] hover:text-zinc-100 hover:border-zinc-600 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <X className="w-4 h-4" />
          <span className="hidden sm:inline">Fechar</span>
        </button>
      </div>

      {/* Search + Category Filter Bar */}
      <div className="flex flex-col gap-3 mb-5">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Buscar macete (ex: "passarinho", "cinto", "pelo", "black piano", "auréola", "leite", "v-cut")...'
            aria-label="Buscar técnicas e macetes de estética automotiva"
            className={`w-full pl-10 pr-10 ${
              workshopMode ? 'py-3.5 text-sm' : 'py-2.5 text-xs sm:text-sm'
            } rounded-xl bg-[#09090b] border border-[#27272a] text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500 transition-colors`}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpar busca de técnicas"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div
          role="tablist"
          aria-label="Filtrar técnicas por categoria"
          className="flex items-center gap-1.5 overflow-x-auto lg:flex-wrap no-scrollbar pb-0.5"
        >
          {PRO_TECHNIQUE_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={`${
                  workshopMode ? 'px-3.5 py-2.5 text-xs' : 'px-3 py-1.5 text-xs'
                } rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-amber-500 text-zinc-950'
                    : 'bg-[#09090b] border border-[#27272a] text-zinc-300 hover:border-zinc-600'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Master-Detail Layout */}
      {filtered.length === 0 ? (
        <div className="p-8 rounded-xl bg-[#09090b] border border-[#27272a] text-center space-y-2">
          <p className="text-sm font-bold text-zinc-200">
            Nenhuma técnica encontrada para &ldquo;{query.trim()}&rdquo;
          </p>
          <p className="text-xs text-zinc-400">
            Tente buscar por &ldquo;v-cut&rdquo;, &ldquo;izer&rdquo;, &ldquo;clay bar&rdquo;, &ldquo;strike&rdquo;, &ldquo;teto&rdquo; ou selecione outra categoria.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('Todos');
            }}
            className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 text-zinc-950 text-xs font-bold cursor-pointer"
          >
            Mostrar todas as {PRO_TECHNIQUES_LIST.length} técnicas
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Selectable List of Techniques */}
          <div className="lg:col-span-5 space-y-2 max-h-[620px] overflow-y-auto pr-1">
            {filtered.map((item) => {
              const isSelected = activeTech?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  aria-pressed={isSelected}
                  className={`w-full text-left flex items-center gap-3 ${
                    workshopMode ? 'p-3.5' : 'p-3'
                  } rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-500/12 border-amber-500 text-zinc-100'
                      : 'bg-[#09090b] border-[#27272a] hover:border-zinc-600 text-zinc-200'
                  }`}
                >
                  <div className="w-12 h-14 rounded-lg bg-[#141417] border border-[#27272a] flex items-center justify-center p-1 shrink-0 overflow-hidden">
                    <img
                      src={resolveAssetPath(item.imagePath)}
                      alt={`Frasco oficial ${item.heroProduct}`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                      <span className="font-semibold text-blue-400">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-semibold ${LEVEL_STYLES[item.level]}`}>
                        {item.level}
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm font-extrabold text-zinc-100 leading-snug mt-0.5 line-clamp-2">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate mt-0.5">
                      Produto-chave: <span className="text-zinc-200 font-semibold">{item.heroProduct}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Detailed Playbook for Selected Technique */}
          {activeTech && (
            <div className="lg:col-span-7 rounded-xl bg-[#09090b] border border-[#27272a] p-5 space-y-5">
              {/* Product Hero + Title */}
              <div className="flex flex-col sm:flex-row items-start gap-4 pb-4 border-b border-[#27272a]">
                <div className="w-24 h-28 sm:w-28 sm:h-32 rounded-xl bg-[#141417] border border-[#27272a] flex items-center justify-center p-2 shrink-0 overflow-hidden">
                  <img
                    src={resolveAssetPath(activeTech.imagePath)}
                    alt={`Foto real ${activeTech.heroProduct} Vonixx`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.6)]"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-zinc-400">
                    <span className="text-blue-400 font-semibold">{activeTech.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className={`font-semibold ${LEVEL_STYLES[activeTech.level]}`}>
                      Nível {activeTech.level}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-amber-400 tabular-nums">
                      {activeTech.dilutionOrDose}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-extrabold text-zinc-100 mt-1 leading-snug">
                    {activeTech.title}
                  </h3>

                  <div className="text-xs text-zinc-400 mt-1.5">
                    Produto principal:{' '}
                    <strong className="text-zinc-100">{activeTech.heroProduct}</strong>
                    {activeTech.secondaryProduct && (
                      <>
                        <span className="mx-1.5 text-zinc-600" aria-hidden="true">
                          ·
                        </span>
                        <span>
                          Apoio: <strong className="text-zinc-200">{activeTech.secondaryProduct}</strong>
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Pro Secret Box */}
              <div className="p-4 rounded-xl bg-amber-500/8 border border-amber-500/30 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>O Segredo do Detailer</span>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-zinc-100 leading-relaxed">
                  {activeTech.secretHook}
                </p>
                <p className="text-xs text-zinc-300 leading-relaxed pt-1">
                  {activeTech.whyItWorks}
                </p>
              </div>

              {/* Execution Steps */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Como Executar Passo a Passo</span>
                </h4>
                <ol className="space-y-2">
                  {activeTech.steps.map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#141417] border border-[#27272a] text-xs sm:text-sm text-zinc-200 leading-relaxed"
                    >
                      <span className="font-mono text-xs font-bold text-blue-400 tabular-nums shrink-0 mt-0.5">
                        0{idx + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Equipments */}
              <div>
                <h4 className="text-xs font-bold text-zinc-300 flex items-center gap-1.5 mb-2">
                  <Wrench className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Equipamentos para essa Técnica</span>
                </h4>
                <div className="text-xs text-zinc-300 leading-relaxed">
                  {activeTech.equipments.join(' · ')}
                </div>
              </div>

              {/* Caution Note */}
              <div className="p-3.5 rounded-xl bg-red-950/25 border border-red-500/30 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div className="text-xs text-red-200 leading-relaxed">
                  <strong className="text-red-300">Cuidado / Limite da Técnica:</strong>{' '}
                  {activeTech.caution}
                </div>
              </div>

              {/* Action Footer */}
              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-[#27272a]">
                <button
                  type="button"
                  onClick={() =>
                    onJumpToProcedure(activeTech.relatedProcedureId, activeTech.heroProduct)
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition-colors cursor-pointer"
                >
                  <span>Ver protocolo completo dessa área</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
