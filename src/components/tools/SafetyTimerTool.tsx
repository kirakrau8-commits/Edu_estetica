import React from 'react';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  AlertTriangle,
  Skull,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CHEMICAL_TIMER_PRESETS,
  ChemicalTimerPreset,
  DANGEROUS_MIX_ALERTS,
} from '../../data/workshopData';
import { GOLDEN_RULES } from '../../data/vonixxDatabase';
import { formatTimerSeconds } from '../../utils/workshopLogic';

interface SafetyTimerToolProps {
  onClose: () => void;
  activePreset: ChemicalTimerPreset;
  remainingSeconds: number;
  isRunning: boolean;
  soundEnabled: boolean;
  onSelectPreset: (preset: ChemicalTimerPreset) => void;
  onQuickStartSeconds?: (seconds: number, label: string) => void;
  onToggleRun: () => void;
  onResetTimer: () => void;
  onToggleSound: () => void;
  workshopMode: boolean;
}

const QUICK_TIMERS: { seconds: number; shortLabel: string; presetLabel: string }[] = [
  { seconds: 30, shortLabel: '30s', presetLabel: 'Timer Rápido (30s · Ácido/Vidro)' },
  { seconds: 60, shortLabel: '1 min', presetLabel: 'Timer Rápido (1 min · Pneu/Piche)' },
  { seconds: 120, shortLabel: '2 min', presetLabel: 'Timer Rápido (2 min · Ferroso/Pré-lavagem)' },
];

export const SafetyTimerTool: React.FC<SafetyTimerToolProps> = ({
  onClose,
  activePreset,
  remainingSeconds,
  isRunning,
  soundEnabled,
  onSelectPreset,
  onQuickStartSeconds,
  onToggleRun,
  onResetTimer,
  onToggleSound,
  workshopMode,
}) => {
  const isDangerZone = remainingSeconds <= 10 && remainingSeconds > 0;
  const isExpired = remainingSeconds === 0;
  const progressPercent = Math.max(
    0,
    Math.min(100, Math.round((remainingSeconds / activePreset.seconds) * 100))
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#27272a]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-amber-400 flex items-center gap-2">
            <Timer className="w-5 h-5 shrink-0" />
            Alertas de Segurança, Misturas Proibidas e Cronômetro Químico
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Controle o tempo exato de ação de produtos que NÃO podem secar na peça e consulte misturas perigosas e regras de ouro.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar Alertas e Cronômetro"
          className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Interactive Chemical Countdown Timer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 space-y-3">
          {/* Quick 1-Tap Timers (30s / 1 min / 2 min) */}
          {onQuickStartSeconds && (
            <div className="p-3 rounded-xl bg-[#09090b] border border-amber-500/30">
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400 mb-2">
                Disparo Rápido com Alerta Sonoro (1 Toque)
              </div>
              <div className="grid grid-cols-3 gap-2">
                {QUICK_TIMERS.map((qt) => (
                  <button
                    key={qt.seconds}
                    type="button"
                    data-testid={`quick-timer-${qt.seconds}s`}
                    onClick={() => onQuickStartSeconds(qt.seconds, qt.presetLabel)}
                    className={`${
                      workshopMode ? 'py-3 text-sm' : 'py-2 text-xs'
                    } rounded-lg bg-amber-500/15 hover:bg-amber-500 hover:text-zinc-950 border border-amber-500/40 font-mono font-extrabold text-amber-300 transition-colors cursor-pointer`}
                  >
                    ▶ {qt.shortLabel}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="text-xs font-semibold text-zinc-300">
            1. Selecione o Produto Químico (Tempo Máximo Seguro na Peça)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {CHEMICAL_TIMER_PRESETS.map((preset) => {
              const selected = activePreset.id === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset)}
                  className={`${
                    workshopMode ? 'p-4' : 'p-3'
                  } rounded-xl border text-left transition-all cursor-pointer ${
                    selected
                      ? 'bg-blue-600/15 border-blue-500 text-zinc-100'
                      : 'bg-[#09090b] border-[#27272a] hover:border-zinc-700 text-zinc-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-zinc-100">
                      {preset.productName}
                    </span>
                    <span className="font-mono text-xs font-extrabold text-amber-400 tabular-nums">
                      {formatTimerSeconds(preset.seconds)}
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-1">
                    {preset.phLabel}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Segmented Digital Timer Console */}
        <div
          className={`lg:col-span-5 rounded-xl border p-5 flex flex-col justify-between transition-colors ${
            isExpired
              ? 'bg-red-950/40 border-red-500'
              : isDangerZone
              ? 'bg-amber-950/35 border-amber-500'
              : 'bg-[#09090b] border-[#27272a]'
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-zinc-200 truncate">
                {activePreset.productName}
              </span>
              <button
                type="button"
                onClick={onToggleSound}
                aria-label={soundEnabled ? 'Silenciar alerta sonoro' : 'Ativar alerta sonoro'}
                className="inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-100 cursor-pointer"
              >
                {soundEnabled ? <Volume2 className="w-4 h-4 text-blue-400" /> : <VolumeX className="w-4 h-4" />}
                <span>{soundEnabled ? 'Som ON' : 'Mudo'}</span>
              </button>
            </div>

            <div
              data-testid="chemical-timer-display"
              className={`my-4 text-center font-mono text-5xl sm:text-6xl font-extrabold tracking-tight tabular-nums ${
                isExpired
                  ? 'text-red-400'
                  : isDangerZone
                  ? 'text-amber-400'
                  : 'text-zinc-100'
              }`}
            >
              {formatTimerSeconds(remainingSeconds)}
            </div>

            {isExpired && (
              <div className="mb-3 p-2.5 rounded-lg bg-red-600 text-white text-center text-xs font-extrabold">
                TEMPO ESGOTADO! ENXÁGUE A PEÇA IMEDIATAMENTE!
              </div>
            )}

            <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden mb-3">
              <div
                className={`h-full transition-all duration-200 ${
                  isExpired || isDangerZone ? 'bg-red-500' : 'bg-blue-500'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              {activePreset.instruction}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 mt-4">
            <button
              type="button"
              onClick={onToggleRun}
              className={`${
                workshopMode ? 'py-3.5 text-sm' : 'py-2.5 text-xs'
              } inline-flex items-center justify-center gap-2 rounded-lg font-bold transition-colors cursor-pointer ${
                isRunning
                  ? 'bg-amber-500 hover:bg-amber-400 text-zinc-950'
                  : 'bg-blue-600 hover:bg-blue-500 text-white'
              }`}
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isRunning ? 'Pausar' : isExpired ? 'Reiniciar' : 'Iniciar'}</span>
            </button>
            <button
              type="button"
              onClick={onResetTimer}
              className={`${
                workshopMode ? 'py-3.5 text-sm' : 'py-2.5 text-xs'
              } inline-flex items-center justify-center gap-2 rounded-lg bg-[#18181b] border border-[#27272a] hover:border-zinc-600 font-bold text-zinc-200 transition-colors cursor-pointer`}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Zerar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Dangerous Chemical Mixes */}
      <div>
        <h3 className="text-sm font-bold text-red-400 flex items-center gap-2 mb-3">
          <Skull className="w-4 h-4 shrink-0" />
          Misturas Químicas Perigosas (NUNCA Misturar no Mesmo Frasco ou Peça)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {DANGEROUS_MIX_ALERTS.map((mix) => (
            <div
              key={mix.id}
              className="p-4 rounded-xl bg-[#09090b] border border-red-500/30 space-y-2"
            >
              <div className="text-sm font-bold text-zinc-100">{mix.mixTitle}</div>
              <p className="text-xs text-red-300 leading-relaxed">
                <strong>Perigo:</strong> {mix.risk}
              </p>
              <p className="text-xs text-emerald-300 leading-relaxed">
                <strong>Faça assim:</strong> {mix.safeAlternative}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Golden Rules */}
      <div>
        <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2 mb-3">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          Regras de Ouro e Locais Proibidos (Evite Prejuízo)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {GOLDEN_RULES.map((rule, idx) => (
            <div
              key={rule.id}
              className="p-4 rounded-xl bg-[#09090b] border border-amber-500/30 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-amber-400 font-semibold mb-1">
                  <span>Regra Crítica 0{idx + 1}</span>
                  <span>
                    {rule.severity === 'critical' ? 'Risco Alto de Prejuízo' : 'Atenção Técnica'}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-zinc-100 mb-2">{rule.title}</h4>
                <p className="text-xs text-red-300 bg-red-950/30 border border-red-500/25 rounded-lg p-2.5 leading-relaxed">
                  <strong>Proibido:</strong> {rule.prohibition}
                </p>
                <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                  <strong className="text-zinc-200">Consequência:</strong> {rule.consequence}
                </p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#27272a] text-xs text-emerald-300">
                <strong>Procedimento Seguro:</strong> {rule.correctAction}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
