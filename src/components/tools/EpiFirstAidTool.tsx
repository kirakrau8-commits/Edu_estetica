import React from 'react';
import { ShieldPlus, HeartPulse, PhoneCall, X } from 'lucide-react';
import { EPI_RULES, FIRST_AID_PROTOCOLS } from '../../data/workshopData';

interface EpiFirstAidToolProps {
  onClose: () => void;
}

const getReqStyle = (req: string) => {
  if (req === 'Obrigatório') return 'text-red-400 font-extrabold';
  if (req === 'Recomendado') return 'text-amber-300 font-bold';
  return 'text-zinc-400 font-medium';
};

export const EpiFirstAidTool: React.FC<EpiFirstAidToolProps> = ({ onClose }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#27272a]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-zinc-100 flex items-center gap-2">
            <ShieldPlus className="w-5 h-5 text-emerald-400 shrink-0" />
            Guia de EPIs e Primeiros Socorros
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Proteção individual recomendada por família química (luva nitrílica, óculos e máscara) e ações imediatas em caso de respingo na pele ou olhos.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar Guia de EPIs e Primeiros Socorros"
          className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* EPI Table */}
      <div>
        <h3 className="text-sm font-bold text-zinc-100 mb-3">
          1. Matriz de EPIs por Linha de Produtos Vonixx
        </h3>
        <div className="rounded-xl bg-[#09090b] border border-[#27272a] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#27272a] text-xs text-zinc-400">
                <th className="py-3 px-4 font-semibold">Grupo Químico & Produtos</th>
                <th className="py-3 px-3 font-semibold text-center">Luva Nitrílica</th>
                <th className="py-3 px-3 font-semibold text-center">Óculos</th>
                <th className="py-3 px-3 font-semibold text-center">Máscara</th>
                <th className="py-3 px-4 font-semibold">Motivo Técnico</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#27272a] text-xs">
              {EPI_RULES.map((rule) => (
                <tr key={rule.id} className="hover:bg-zinc-900/40">
                  <td className="py-3 px-4">
                    <div className="font-bold text-zinc-100">{rule.category}</div>
                    <div className="text-[11px] text-blue-400 mt-0.5">{rule.products}</div>
                  </td>
                  <td className={`py-3 px-3 text-center whitespace-nowrap ${getReqStyle(rule.gloves)}`}>
                    {rule.gloves}
                  </td>
                  <td className={`py-3 px-3 text-center whitespace-nowrap ${getReqStyle(rule.goggles)}`}>
                    {rule.goggles}
                  </td>
                  <td className={`py-3 px-3 text-center whitespace-nowrap ${getReqStyle(rule.mask)}`}>
                    {rule.mask}
                  </td>
                  <td className="py-3 px-4 text-zinc-300 leading-relaxed max-w-xs">
                    {rule.reason}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* First Aid Action Cards */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-bold text-red-400 flex items-center gap-2">
            <HeartPulse className="w-4 h-4 shrink-0" />
            2. Ações Rápidas de Primeiros Socorros
          </h3>
          <div className="inline-flex items-center gap-2 text-xs font-mono text-zinc-300 tabular-nums">
            <PhoneCall className="w-3.5 h-3.5 text-red-400" />
            <span>SAMU: 192 · Bombeiros: 193 · Disque-Intoxicação: 0800 722 6001</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {FIRST_AID_PROTOCOLS.map((protocol) => (
            <div
              key={protocol.id}
              className="p-4 rounded-xl bg-[#09090b] border border-red-500/30 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h4 className="text-sm font-extrabold text-zinc-100">
                    {protocol.emergency}
                  </h4>
                  <span className="text-xs font-bold text-red-400">{protocol.urgency}</span>
                </div>
                <ol className="space-y-1.5 text-xs text-zinc-200 list-decimal list-inside leading-relaxed">
                  {protocol.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
              <div className="p-2.5 rounded-lg bg-red-950/35 border border-red-500/25 text-xs text-red-200">
                <strong>Atenção:</strong> {protocol.neverDo}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
