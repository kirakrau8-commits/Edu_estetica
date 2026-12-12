import React, { useState } from 'react';
import { Grid3X3, CheckCircle2, AlertTriangle, Ban, X, ShieldOff } from 'lucide-react';
import {
  COMPATIBILITY_MATRIX,
  COMPATIBILITY_SURFACES,
  CompatibilityStatus,
} from '../../data/workshopData';
import { PRODUCT_TRAPS_LIST } from '../../data/newToolsData';

interface SurfaceCompatibilityToolProps {
  onClose: () => void;
}

const getStatusStyle = (status: CompatibilityStatus) => {
  switch (status) {
    case 'pode':
      return {
        cell: 'bg-emerald-950/35 hover:bg-emerald-900/50 border-emerald-500/30 text-emerald-300',
        label: 'Pode',
        Icon: CheckCircle2,
      };
    case 'cuidado':
      return {
        cell: 'bg-amber-950/35 hover:bg-amber-900/50 border-amber-500/30 text-amber-300',
        label: 'Cuidado',
        Icon: AlertTriangle,
      };
    case 'proibido':
      return {
        cell: 'bg-red-950/35 hover:bg-red-900/50 border-red-500/30 text-red-300',
        label: 'Não Pode',
        Icon: Ban,
      };
  }
};

export const SurfaceCompatibilityTool: React.FC<SurfaceCompatibilityToolProps> = ({
  onClose,
}) => {
  const [selectedDetail, setSelectedDetail] = useState<{
    productName: string;
    surfaceLabel: string;
    status: CompatibilityStatus;
    note: string;
  }>({
    productName: 'Prizm',
    surfaceLabel: 'Retrovisores',
    status: 'proibido',
    note: COMPATIBILITY_MATRIX[1].cells['retrovisores'].note,
  });

  return (
    <div>
      <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-[#27272a]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Grid3X3 className="w-5 h-5 text-blue-400 shrink-0" />
            Tabela de Compatibilidade de Superfícies (&ldquo;Pode / Não Pode&rdquo;)
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Toque em qualquer célula da matriz para ver o motivo técnico exato em materiais sensíveis (Black Piano, telas multimídia, cromados, Alcântara, rodas diamantadas e retrovisores).
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar Tabela de Compatibilidade"
          className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Explicit Legend (Color + Icon + Text) */}
      <div className="flex flex-wrap items-center gap-4 text-xs mb-4">
        <span className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          Verde = Pode (Seguro)
        </span>
        <span className="inline-flex items-center gap-1.5 text-amber-300 font-semibold">
          <AlertTriangle className="w-4 h-4" />
          Amarelo = Atenção (Diluído / Sombra / Teste antes)
        </span>
        <span className="inline-flex items-center gap-1.5 text-red-300 font-semibold">
          <Ban className="w-4 h-4" />
          Vermelho = Proibido (Risco de dano)
        </span>
      </div>

      {/* Selected Cell Inspector Banner */}
      <div
        data-testid="compatibility-detail-banner"
        className={`mb-4 p-3.5 rounded-xl border text-xs sm:text-sm ${
          selectedDetail.status === 'pode'
            ? 'bg-emerald-950/25 border-emerald-500/40 text-emerald-200'
            : selectedDetail.status === 'cuidado'
            ? 'bg-amber-950/25 border-amber-500/40 text-amber-200'
            : 'bg-red-950/25 border-red-500/40 text-red-200'
        }`}
      >
        <strong>
          {selectedDetail.productName} em {selectedDetail.surfaceLabel} —{' '}
          {getStatusStyle(selectedDetail.status).label.toUpperCase()}:
        </strong>{' '}
        {selectedDetail.note}
      </div>

      {/* Responsive Matrix Table */}
      <div className="rounded-xl bg-[#09090b] border border-[#27272a] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr className="border-b border-[#27272a] text-xs text-zinc-300">
              <th className="py-3 px-3.5 font-bold bg-[#121216] sticky left-0 z-10">
                Produto Vonixx
              </th>
              {COMPATIBILITY_SURFACES.map((surface) => (
                <th key={surface.id} className="py-3 px-2.5 text-center font-semibold">
                  {surface.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#27272a] text-xs">
            {COMPATIBILITY_MATRIX.map((row) => (
              <tr key={row.productId} className="hover:bg-zinc-900/40">
                <td className="py-2.5 px-3.5 bg-[#121216] sticky left-0 z-10 border-r border-[#27272a]">
                  <div className="font-bold text-zinc-100 whitespace-nowrap">
                    {row.productName}
                  </div>
                  <div className="text-[11px] text-zinc-400 whitespace-nowrap">
                    {row.phLabel}
                  </div>
                </td>
                {COMPATIBILITY_SURFACES.map((surface) => {
                  const cell = row.cells[surface.id];
                  const style = getStatusStyle(cell.status);
                  const Icon = style.Icon;
                  const isFocused =
                    selectedDetail.productName === row.productName &&
                    selectedDetail.surfaceLabel === surface.label;

                  return (
                    <td key={surface.id} className="p-1.5 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedDetail({
                            productName: row.productName,
                            surfaceLabel: surface.label,
                            status: cell.status,
                            note: cell.note,
                          })
                        }
                        aria-label={`${row.productName} em ${surface.label}: ${style.label}`}
                        className={`w-full py-2 px-1.5 rounded-lg border text-[11px] font-bold inline-flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                          style.cell
                        } ${isFocused ? 'ring-2 ring-white' : ''}`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{style.label}</span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Item 14: Ciladas para Evitar Comprar */}
      <section
        aria-label="Ciladas para Evitar Comprar"
        data-testid="product-traps-section"
        className="mt-7 pt-6 border-t border-[#27272a] space-y-4"
      >
        <div>
          <h3 className="text-base sm:text-lg font-extrabold text-red-400 flex items-center gap-2">
            <ShieldOff className="w-5 h-5 shrink-0" />
            <span>Ciladas para Evitar Comprar (Armadilhas que Estragam o Carro)</span>
          </h3>
          <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
            Produtos baratos de mercado ou receitas caseiras que parecem economizar na hora, mas causam prejuízo em pintura, painel, rodas e pneus.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {PRODUCT_TRAPS_LIST.map((trap) => (
            <article
              key={trap.id}
              className="p-4 rounded-xl bg-[#09090b] border border-red-500/25 flex flex-col justify-between gap-2.5"
            >
              <div className="space-y-1.5">
                <div className="flex items-start gap-2">
                  <Ban className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <h4 className="text-sm font-extrabold text-zinc-100 leading-snug">
                    {trap.trapName}
                  </h4>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  <strong className="text-zinc-200">Por que é cilada:</strong> {trap.whyItIsATrap}
                </p>
                <p className="text-xs text-red-300 bg-red-950/30 border border-red-500/20 rounded-lg p-2.5 leading-relaxed">
                  <strong>Dano causado:</strong> {trap.damageCaused}
                </p>
              </div>
              <div className="pt-2 border-t border-zinc-800 text-xs text-emerald-300 leading-relaxed">
                <strong>Substituição inteligente:</strong> {trap.smartAlternative}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
