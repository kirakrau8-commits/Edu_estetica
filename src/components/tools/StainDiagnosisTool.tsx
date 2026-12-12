import React, { useState, useMemo } from 'react';
import { Search, Sparkles, AlertTriangle, ArrowRight, X } from 'lucide-react';
import { STAIN_DIAGNOSIS_LIST, StainDiagnosisItem } from '../../data/workshopData';
import { filterStainDiagnoses } from '../../utils/workshopLogic';
import { resolveAssetPath } from '../../utils/assetPath';

interface StainDiagnosisToolProps {
  onClose: () => void;
  onJumpToProcedure: (procedureId: string, productName: string) => void;
  workshopMode: boolean;
}

const QUICK_PROBLEMS = [
  'Chuva ácida',
  'Piche',
  'Pneu marrom',
  'Couro engordurado',
  'Fuligem de freio',
  'Mofo',
  'Cigarro',
  'Teto',
];

export const StainDiagnosisTool: React.FC<StainDiagnosisToolProps> = ({
  onClose,
  onJumpToProcedure,
  workshopMode,
}) => {
  const [query, setQuery] = useState<string>('');
  const [selected, setSelected] = useState<StainDiagnosisItem | null>(STAIN_DIAGNOSIS_LIST[0]);

  const filtered = useMemo(
    () => filterStainDiagnoses(STAIN_DIAGNOSIS_LIST, query),
    [query]
  );

  const activeItem =
    selected && filtered.some((f) => f.id === selected.id)
      ? selected
      : filtered[0] ?? null;

  return (
    <div>
      <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-[#27272a]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-400 shrink-0" />
            Guia de Diagnóstico de Manchas (&ldquo;Qual produto usar?&rdquo;)
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Digite ou escolha o problema real encontrado no veículo para ver a solução exata da linha Vonixx.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar Guia de Diagnóstico de Manchas"
          className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Search & Quick Problem Shortcuts */}
      <div className="space-y-3 mb-5">
        <div className="relative max-w-xl">
          <Search
            aria-hidden="true"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400 pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Buscar problema ou mancha"
            placeholder='Ex: "chuva ácida", "pneu marrom", "couro engordurado", "piche", "mofo"...'
            className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-[#09090b] border border-[#27272a] text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-blue-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpar busca de manchas"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_PROBLEMS.map((label) => {
            const isCurrent = query.toLowerCase() === label.toLowerCase();
            return (
              <button
                key={label}
                type="button"
                onClick={() => setQuery(isCurrent ? '' : label)}
                className={`${
                  workshopMode ? 'px-3.5 py-2 text-xs' : 'px-2.5 py-1 text-xs'
                } rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isCurrent
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#09090b] border border-[#27272a] text-zinc-300 hover:border-zinc-600'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 rounded-xl bg-[#09090b] border border-[#27272a] text-center">
          <p className="text-sm font-bold text-zinc-200">
            Nenhum diagnóstico encontrado para &ldquo;{query}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-3 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white cursor-pointer"
          >
            Ver todos os {STAIN_DIAGNOSIS_LIST.length} diagnósticos
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Symptom List */}
          <div className="lg:col-span-6 space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {filtered.map((item) => {
              const isSelected = activeItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(item)}
                  className={`w-full flex items-center justify-between gap-3 ${
                    workshopMode ? 'p-4' : 'p-3'
                  } rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600/15 border-blue-500 text-zinc-100'
                      : 'bg-[#09090b] border-[#27272a] hover:border-zinc-700 text-zinc-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-12 rounded-lg bg-[#141418] border border-[#27272a] flex items-center justify-center p-1 shrink-0 overflow-hidden">
                      <img
                        src={resolveAssetPath(item.imagePath)}
                        alt={item.primaryProduct}
                        loading="lazy"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-zinc-400">
                        {item.area} · {item.phLabel}
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-zinc-100 mt-0.5">
                        {item.symptom}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-extrabold text-blue-400 whitespace-nowrap shrink-0">
                    {item.primaryProduct}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Exact Solution Panel */}
          {activeItem && (
            <div className="lg:col-span-6 rounded-xl bg-[#09090b] border border-[#27272a] p-5 flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-24 h-28 rounded-xl bg-gradient-to-b from-zinc-900 to-[#0d0d11] border border-[#27272a] flex items-center justify-center p-2 shrink-0 overflow-hidden">
                    <img
                      src={resolveAssetPath(activeItem.imagePath)}
                      alt={`Foto oficial ${activeItem.primaryProduct} Vonixx`}
                      className="w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.75)]"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-blue-400 font-semibold">
                      Solução Recomendada · {activeItem.area}
                    </div>
                    <h3 className="text-xl font-extrabold text-zinc-100 mt-0.5">
                      {activeItem.primaryProduct}
                    </h3>
                    {activeItem.secondaryProduct && (
                      <div className="text-xs text-zinc-400 mt-0.5">
                        Complemento: <strong className="text-zinc-200">{activeItem.secondaryProduct}</strong>
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-2 text-xs mt-2">
                      <span className="font-semibold text-zinc-200">{activeItem.phLabel}</span>
                      <span className="text-zinc-600">·</span>
                      <span className="font-mono text-amber-400 font-bold tabular-nums">
                        Diluição: {activeItem.dilution}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-[#18181b] border border-[#27272a]">
                  <div className="text-xs font-bold text-blue-300 mb-1">
                    Como Resolver na Prática
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                    {activeItem.quickSolution}
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-red-950/25 border border-red-500/35 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div className="text-xs text-red-200 leading-relaxed">
                    <strong className="text-red-300">O que evitar:</strong> {activeItem.avoidNote}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#27272a] flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    onJumpToProcedure(activeItem.relatedProcedureId, activeItem.primaryProduct)
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition-colors cursor-pointer"
                >
                  <span>Abrir protocolo completo de {activeItem.area}</span>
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
