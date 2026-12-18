import React from 'react';
import { AlertTriangle, CheckCircle2, Lightbulb, ShoppingCart, Wrench, X } from 'lucide-react';
import {
  HEADLIGHT_POLISH_PURCHASE_ITEMS,
  HEADLIGHT_POLISH_STEPS,
  HEADLIGHT_POLISH_WARNINGS,
} from '../../data/headlightPolishData';
import { VonixxBottleMockup } from '../VonixxBottleMockup';

interface HeadlightPolishToolProps {
  onClose: () => void;
  workshopMode: boolean;
}

export const HeadlightPolishTool: React.FC<HeadlightPolishToolProps> = ({
  onClose,
  workshopMode,
}) => {
  const products = HEADLIGHT_POLISH_PURCHASE_ITEMS.filter((item) => item.kind === 'product');
  const equipments = HEADLIGHT_POLISH_PURCHASE_ITEMS.filter((item) => item.kind === 'equipment');

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-5 border-b border-[#27272a]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-400 shrink-0" />
            Polimento Profissional de Faróis
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Guia completo para recuperar transparência, remover oxidação e proteger o policarbonato.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar guia de polimento de faróis"
          className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-5">
        <div className="xl:col-span-2 p-4 rounded-xl bg-[#09090b] border border-amber-500/35">
          <div className="flex items-center gap-2 text-sm font-extrabold text-amber-300 mb-2">
            <CheckCircle2 className="w-4 h-4" />
            Fluxo recomendado
          </div>
          <ol className="space-y-2.5">
            {HEADLIGHT_POLISH_STEPS.map((step, index) => (
              <li key={step} className="flex items-start gap-2.5 text-xs text-zinc-300 leading-relaxed">
                <span className="w-5 h-5 rounded-full bg-amber-500 text-zinc-950 flex items-center justify-center font-black text-[11px] shrink-0">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="p-4 rounded-xl bg-red-950/20 border border-red-500/35">
          <div className="flex items-center gap-2 text-sm font-extrabold text-red-300 mb-2">
            <AlertTriangle className="w-4 h-4" />
            Cuidados obrigatórios
          </div>
          <ul className="space-y-2">
            {HEADLIGHT_POLISH_WARNINGS.map((warning) => (
              <li key={warning} className="text-xs text-red-100/90 leading-relaxed">• {warning}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex items-center gap-2 text-sm font-extrabold text-zinc-100 mb-3">
        <ShoppingCart className="w-4 h-4 text-emerald-400" />
        Produtos para adicionar ao estoque de compras
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 mb-5">
        {products.map((item) => (
          <div key={item.id} className="p-3 rounded-xl bg-[#09090b] border border-[#27272a]">
            <div className="flex items-center gap-3">
              <VonixxBottleMockup product={item} size="sm" />
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-zinc-100">{item.name}</div>
                <div className="text-[11px] text-amber-300 mt-1">{item.phase}</div>
                <div className="text-[11px] text-zinc-400 mt-1">{item.whereToUse}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 text-sm font-extrabold text-zinc-100 mb-3">
        <Wrench className="w-4 h-4 text-blue-400" />
        Equipamentos necessários
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        {equipments.map((item) => (
          <div key={item.id} className={`p-3 rounded-xl border ${workshopMode ? 'bg-black border-blue-500/35' : 'bg-[#09090b] border-[#27272a]'}`}>
            <div className="flex items-start gap-2.5">
              <div className="w-10 h-10 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center shrink-0">
                <Wrench className="w-5 h-5 text-blue-300" />
              </div>
              <div>
                <div className="text-sm font-extrabold text-zinc-100">{item.name}</div>
                <div className="text-[11px] text-blue-300 mt-1">{item.phase}</div>
                <div className="text-[11px] text-zinc-400 mt-1">{item.proTip}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
