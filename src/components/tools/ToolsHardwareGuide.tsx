import React, { useState } from 'react';
import { Palette, X, Wrench, Disc, Layers, AlertTriangle } from 'lucide-react';
import {
  BRUSH_BRISTLE_GUIDES,
  MICROFIBER_COLOR_RULES,
  NOZZLE_DEGREE_GUIDES,
} from '../../data/workshopData';
import {
  DETAILING_MACHINES_GUIDE,
  POLISHING_PADS_GUIDE,
  WET_SANDING_GRITS,
} from '../../data/newToolsData';
import { resolveAssetPath } from '../../utils/assetPath';

interface ToolsHardwareGuideProps {
  onClose: () => void;
  workshopMode: boolean;
}

type HardwareSubTab =
  | 'maquinas'
  | 'boinas'
  | 'lixas'
  | 'microfibras'
  | 'pinceis'
  | 'bicos';

export const ToolsHardwareGuide: React.FC<ToolsHardwareGuideProps> = ({
  onClose,
  workshopMode,
}) => {
  const [subTab, setSubTab] = useState<HardwareSubTab>('maquinas');

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-5 border-b border-[#27272a]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Palette className="w-5 h-5 text-blue-400 shrink-0" />
            Guia de Equipamentos, Politrizes, Boinas, Lixas &amp; Acessórios
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Snow Foam, Extratora, Roto-Orbital vs. Rotativa, boinas por etapa, lixas d&apos;água (1200–3000), código de cores de microfibras, cerdas e bicos.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar Guia de Equipamentos e Acessórios"
          className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Sub-Tabs */}
      <div
        role="tablist"
        aria-label="Seções do Guia de Equipamentos e Acessórios"
        className="flex flex-wrap items-center gap-1.5 mb-5"
      >
        {[
          { id: 'maquinas' as const, label: 'Máquinas (Snow Foam, Extratora & Politriz)' },
          { id: 'boinas' as const, label: 'Boinas de Polimento' },
          { id: 'lixas' as const, label: "Lixas d'Água (1200–3000)" },
          { id: 'microfibras' as const, label: 'Código de Cores (Microfibras)' },
          { id: 'pinceis' as const, label: 'Cerdas (Pincéis & Escovas)' },
          { id: 'bicos' as const, label: 'Graus de Bicos (Lavadora)' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={subTab === tab.id}
            data-testid={`hardware-tab-${tab.id}`}
            onClick={() => setSubTab(tab.id)}
            className={`${
              workshopMode ? 'px-4 py-2.5 text-sm' : 'px-3.5 py-2 text-xs'
            } rounded-lg font-bold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'bg-[#09090b] border border-[#27272a] text-zinc-300 hover:border-zinc-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 0A. Máquinas: Snow Foam, Extratora, Roto-Orbital vs Rotativa */}
      {subTab === 'maquinas' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {DETAILING_MACHINES_GUIDE.map((machine) => (
              <article
                key={machine.id}
                className="p-4 rounded-xl bg-[#09090b] border border-[#27272a] flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400">
                      {machine.category}
                    </span>
                    <Wrench className="w-4 h-4 text-zinc-500 shrink-0" />
                  </div>
                  <h3 className="text-sm sm:text-base font-extrabold text-zinc-100">
                    {machine.name}
                  </h3>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    {machine.whatItDoes}
                  </p>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    <strong className="text-zinc-200">Melhor uso:</strong> {machine.bestUse}
                  </p>
                </div>
                <div className="pt-2.5 border-t border-zinc-800 text-xs text-amber-300 leading-relaxed">
                  <strong>Dica de Bancada:</strong> {machine.proTip}
                </div>
              </article>
            ))}
          </div>

          {/* Direct Roto-Orbital vs Rotativa Comparison Strip */}
          <div className="p-4 rounded-xl bg-[#09090b] border border-blue-500/30">
            <h3 className="text-sm font-extrabold text-blue-400 mb-2">
              Comparativo Rápido: Politriz Roto-Orbital vs. Rotativa
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#141418] border border-emerald-500/25 space-y-1">
                <div className="font-extrabold text-emerald-400">
                  Roto-Orbital (15mm / 21mm) — Mais Segura
                </div>
                <p className="text-zinc-300">
                  Movimento orbital elíptico não concentra calor em um ponto só. Acabamento espelhado sem hologramas, ideal para quem está começando e para refino/lustro profissional.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#141418] border border-amber-500/25 space-y-1">
                <div className="font-extrabold text-amber-400">
                  Rotativa (Eixo Direto) — Corte Pesado Técnico
                </div>
                <p className="text-zinc-300">
                  Torque contínuo remove marcas de lixa e riscos profundos rápido, mas aquece quinas e para-choques plásticos facilmente. Requer mão treinada e finalização para tirar hologramas.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 0B. Boinas de Polimento */}
      {subTab === 'boinas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <figure className="md:col-span-2 lg:col-span-3 rounded-xl overflow-hidden border border-zinc-700 bg-[#09090b]">
            <img src={resolveAssetPath('/imagens/farol/boinas.webp')} alt="Referência visual de boinas de polimento" className="w-full max-h-72 object-contain" loading="lazy" />
            <figcaption className="px-3 py-2 text-[11px] text-zinc-400">Referência visual das boinas. A cor pode variar conforme a marca; confira sempre o código do fabricante.</figcaption>
          </figure>
          {POLISHING_PADS_GUIDE.map((pad) => (
            <article
              key={pad.id}
              className="p-4 rounded-xl bg-[#09090b] border border-[#27272a] flex flex-col justify-between gap-2.5"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-extrabold text-zinc-100">
                    <span
                      aria-hidden="true"
                      className={`w-3.5 h-3.5 rounded-full shrink-0 ${pad.colorClass}`}
                    />
                    {pad.stage}
                  </span>
                  <Disc className="w-4 h-4 text-zinc-500 shrink-0" />
                </div>
                <h3 className="text-sm font-extrabold text-zinc-100">{pad.material}</h3>
                <div className="text-[11px] text-zinc-400">
                  <strong className="text-zinc-300">Cores comuns:</strong> {pad.colorHint}
                </div>
                <div className="text-xs text-blue-300 font-semibold">
                  Combinar com: {pad.pairWith}
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">{pad.whenToUse}</p>
              </div>
              <div className="pt-2 border-t border-zinc-800 text-[11.5px] text-amber-300 leading-relaxed">
                <strong>Atenção:</strong> {pad.caution}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 0C. Lixas d'Água (Grãos 1200–3000) */}
      {subTab === 'lixas' && (
        <div className="space-y-3.5">
          <figure className="rounded-xl overflow-hidden border border-zinc-700 bg-[#09090b]">
            <img src={resolveAssetPath('/imagens/farol/lixas-dagua.webp')} alt="Referência visual de lixas d'água" className="w-full max-h-72 object-contain" loading="lazy" />
            <figcaption className="px-3 py-2 text-[11px] text-zinc-400">Referência visual de lixas d’água. Confirme o grão e a aplicação na embalagem do fabricante.</figcaption>
          </figure>
          <div className="p-3.5 rounded-xl bg-amber-950/25 border border-amber-500/35 text-xs text-amber-200 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong>Regra de Ouro do Lixamento:</strong> quanto MENOR o número do grão (ex: 1200), mais agressiva a lixa. Em pintura original, só lixe com medidor de espessura ou deixe para restauração de faróis e repinturas.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            {WET_SANDING_GRITS.map((item) => (
              <article
                key={item.grit}
                className="p-4 rounded-xl bg-[#09090b] border border-[#27272a] flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-lg font-extrabold text-zinc-100 tabular-nums">
                      #{item.grit}
                    </span>
                    <Layers className="w-4 h-4 text-zinc-500 shrink-0" />
                  </div>
                  <div
                    className={`text-[11px] font-bold ${
                      item.aggressiveness.startsWith('Alta')
                        ? 'text-red-400'
                        : item.aggressiveness === 'Média'
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    {item.aggressiveness}
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">{item.idealUse}</p>
                </div>
                <div className="pt-2 border-t border-zinc-800 text-[11px] text-zinc-400 leading-relaxed">
                  {item.safetyRule}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* 1. Microfibers Color Code */}
      {subTab === 'microfibras' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {MICROFIBER_COLOR_RULES.map((mf) => (
            <div
              key={mf.id}
              className="p-4 rounded-xl bg-[#09090b] border border-[#27272a] flex items-start gap-3.5"
            >
              <div
                aria-hidden="true"
                className={`w-10 h-10 rounded-lg shrink-0 mt-0.5 shadow-inner ${mf.swatchClass}`}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-zinc-100">{mf.colorName}</h3>
                  <span className="font-mono text-xs text-amber-400 font-bold tabular-nums">
                    {mf.recommendedGsm}
                  </span>
                </div>
                <div className="text-xs font-bold text-blue-400 mt-0.5">{mf.zone}</div>
                <div className="text-[11px] text-zinc-400 mt-1">
                  <strong className="text-zinc-300">Trama:</strong> {mf.weaveType}
                </div>
                <p className="text-xs text-zinc-300 mt-1.5 leading-relaxed">{mf.rule}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. Brush Bristles */}
      {subTab === 'pinceis' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {BRUSH_BRISTLE_GUIDES.map((brush) => (
            <div
              key={brush.id}
              className="p-4 rounded-xl bg-[#09090b] border border-[#27272a] space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-zinc-100">{brush.type}</h3>
                <span className={`text-xs font-bold ${brush.accentClass}`}>
                  {brush.softness}
                </span>
              </div>
              <p className="text-xs text-zinc-200 leading-relaxed">
                <strong className="text-blue-400">Onde usar:</strong> {brush.whereToUse}
              </p>
              <p className="text-xs text-red-300 leading-relaxed">
                <strong>Evitar em:</strong> {brush.avoid}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* 3. Pressure Washer Nozzle Degrees */}
      {subTab === 'bicos' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {NOZZLE_DEGREE_GUIDES.map((nozzle) => (
            <div
              key={nozzle.degree}
              className="p-4 rounded-xl bg-[#09090b] border border-[#27272a] flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-xs font-extrabold ${
                      nozzle.degree === '40°' ? 'text-zinc-950' : 'text-white'
                    } ${nozzle.swatchClass}`}
                  >
                    {nozzle.degree}
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      nozzle.safety === 'Proibido'
                        ? 'text-red-400'
                        : nozzle.safety === 'Cuidado'
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    {nozzle.safety}
                  </span>
                </div>
                <h3 className="text-xs font-extrabold text-zinc-100">{nozzle.colorName}</h3>
                <p className="text-xs text-zinc-300 mt-1.5 leading-relaxed">{nozzle.bestUse}</p>
              </div>
              <div className="pt-2 border-t border-[#27272a] text-[11px] text-zinc-400">
                {nozzle.distanceTip}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
