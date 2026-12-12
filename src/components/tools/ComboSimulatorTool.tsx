import React, { useState } from 'react';
import { Layers, Clock, CheckCircle2, Star, Check, X } from 'lucide-react';
import { WASH_COMBOS, WashComboTier } from '../../data/workshopData';
import { SoilLevel } from '../../data/vonixxDatabase';
import { calculateComboEstimate } from '../../utils/workshopLogic';

interface ComboSimulatorToolProps {
  onClose: () => void;
  onApplyComboToWorkbench: (procedureIds: string[], soilPreset: SoilLevel) => void;
  workshopMode: boolean;
}

export const ComboSimulatorTool: React.FC<ComboSimulatorToolProps> = ({
  onClose,
  onApplyComboToWorkbench,
  workshopMode,
}) => {
  const [selectedComboId, setSelectedComboId] = useState<WashComboTier['id']>('simples');
  const [vehicleSize, setVehicleSize] = useState<'hatch-sedan' | 'suv-picape'>('hatch-sedan');
  const [appliedToast, setAppliedToast] = useState<boolean>(false);

  const activeCombo =
    WASH_COMBOS.find((c) => c.id === selectedComboId) ?? WASH_COMBOS[0];
  const estimate = calculateComboEstimate(activeCombo, vehicleSize);

  const handleLoadToWorkbench = () => {
    onApplyComboToWorkbench(activeCombo.procedureIds, activeCombo.soilPreset);
    setAppliedToast(true);
    setTimeout(() => setAppliedToast(false), 2600);
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-5 border-b border-[#27272a]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-400 shrink-0" />
            Simulador de Combos de Lavagem
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Separe o processo ideal por nível de serviço (Simples, Detalhada com Motor ou Higienização Interna) e marque os protocolos nos Favoritos.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar Simulador de Combos"
          className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Tier Selector + Vehicle Size */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
        {WASH_COMBOS.map((combo) => {
          const isSelected = combo.id === activeCombo.id;
          const comboEst = calculateComboEstimate(combo, vehicleSize);
          return (
            <button
              key={combo.id}
              type="button"
              onClick={() => setSelectedComboId(combo.id)}
              aria-pressed={isSelected}
              className={`${
                workshopMode ? 'p-5' : 'p-4'
              } rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-blue-600/15 border-blue-500 text-zinc-100'
                  : 'bg-[#09090b] border-[#27272a] hover:border-zinc-700 text-zinc-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-blue-400 font-semibold">
                  <span>{combo.procedureIds.length} protocolos</span>
                  <span className="font-mono text-amber-400 tabular-nums">
                    ~{comboEst.formattedDuration}
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-extrabold text-zinc-100 mt-1">
                  {combo.name}
                </h3>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  {combo.tagline}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Combo Breakdown */}
      <div className="rounded-xl bg-[#09090b] border border-[#27272a] p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#27272a]">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-zinc-100">
              {activeCombo.name}
            </h3>
            <div className="flex items-center gap-2 text-xs text-zinc-400 mt-1">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>
                Tempo estimado ({vehicleSize === 'suv-picape' ? 'SUV / Picape' : 'Hatch / Sedan'}):{' '}
                <strong className="font-mono text-zinc-100 tabular-nums">
                  {estimate.formattedDuration}
                </strong>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Vehicle Size Switch */}
            <div className="inline-flex items-center p-1 rounded-lg bg-[#18181b] border border-[#27272a]">
              <button
                type="button"
                onClick={() => setVehicleSize('hatch-sedan')}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                  vehicleSize === 'hatch-sedan'
                    ? 'bg-blue-600 text-white'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                Hatch / Sedan
              </button>
              <button
                type="button"
                onClick={() => setVehicleSize('suv-picape')}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                  vehicleSize === 'suv-picape'
                    ? 'bg-blue-600 text-white'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                SUV / Picape
              </button>
            </div>

            <button
              type="button"
              onClick={handleLoadToWorkbench}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap"
            >
              {appliedToast ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Protocolos do Combo Marcados!</span>
                </>
              ) : (
                <>
                  <Star className="w-4 h-4 fill-zinc-950" />
                  <span>Marcar Protocolos nos Favoritos</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Sequência de Execução */}
          <div className="lg:col-span-6 space-y-2.5">
            <h4 className="text-xs font-bold text-blue-400">
              Sequência Técnica do Pacote
            </h4>
            <ol className="space-y-2">
              {activeCombo.includedSteps.map((step, index) => (
                <li
                  key={step}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-200 p-2.5 rounded-lg bg-[#18181b] border border-[#27272a]"
                >
                  <span className="font-mono text-xs font-bold text-blue-400 mt-0.5 tabular-nums">
                    0{index + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Produtos & Equipamentos */}
          <div className="lg:col-span-6 space-y-4">
            <div className="p-4 rounded-xl bg-[#18181b] border border-[#27272a]">
              <h4 className="text-xs font-bold text-zinc-200 mb-2">
                Produtos Vonixx do Combo ({activeCombo.vonixxProducts.length})
              </h4>
              <div className="text-xs text-zinc-300 leading-relaxed">
                {activeCombo.vonixxProducts.join(' · ')}
              </div>
              <p className="text-[11px] text-amber-300 mt-2.5 pt-2 border-t border-[#27272a]">
                <strong>Diluição prática:</strong> {activeCombo.dilutionNote}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#18181b] border border-[#27272a]">
              <h4 className="text-xs font-bold text-zinc-200 mb-2">
                Equipamentos Principais
              </h4>
              <ul className="space-y-1.5">
                {activeCombo.keyEquipments.map((eq) => (
                  <li key={eq} className="flex items-center gap-2 text-xs text-zinc-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{eq}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
