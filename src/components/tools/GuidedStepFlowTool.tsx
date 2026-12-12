import React, { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Wrench,
  Droplets,
  ListChecks,
} from 'lucide-react';
import {
  GUIDED_SERVICE_TRACKS,
  GuidedServiceTrack,
} from '../../data/newToolsData';
import { formatTimerSeconds } from '../../utils/workshopLogic';

interface GuidedStepFlowToolProps {
  workshopMode: boolean;
}

export const GuidedStepFlowTool: React.FC<GuidedStepFlowToolProps> = ({
  workshopMode,
}) => {
  const [trackId, setTrackId] = useState<GuidedServiceTrack['id']>('lavagem-detalhada');
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [completedSteps, setCompletedSteps] = useState<Record<string, number[]>>({});

  const activeTrack =
    GUIDED_SERVICE_TRACKS.find((t) => t.id === trackId) ?? GUIDED_SERVICE_TRACKS[0];
  const currentStep = activeTrack.steps[stepIndex] ?? activeTrack.steps[0];
  const trackCompleted = completedSteps[activeTrack.id] ?? [];

  // Built-in per-step countdown timer
  const [stepRemaining, setStepRemaining] = useState<number>(currentStep.timerSeconds);
  const [timerActive, setTimerActive] = useState<boolean>(false);

  useEffect(() => {
    setTimerActive(false);
    setStepRemaining(currentStep.timerSeconds);
  }, [trackId, stepIndex, currentStep.timerSeconds]);

  useEffect(() => {
    if (!timerActive) return;
    const id = window.setInterval(() => {
      setStepRemaining((prev) => {
        if (prev <= 1) {
          setTimerActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerActive]);

  const handleSwitchTrack = (nextId: GuidedServiceTrack['id']) => {
    setTrackId(nextId);
    setStepIndex(0);
  };

  const handleCompleteAndNext = () => {
    setCompletedSteps((prev) => {
      const existing = prev[activeTrack.id] ?? [];
      const nextList = existing.includes(currentStep.stepNumber)
        ? existing
        : [...existing, currentStep.stepNumber];
      return { ...prev, [activeTrack.id]: nextList };
    });
    if (stepIndex < activeTrack.steps.length - 1) {
      setStepIndex((i) => i + 1);
    }
  };

  const handleResetTrack = () => {
    setCompletedSteps((prev) => ({ ...prev, [activeTrack.id]: [] }));
    setStepIndex(0);
    setTimerActive(false);
    setStepRemaining(activeTrack.steps[0].timerSeconds);
  };

  const pct = Math.round((trackCompleted.length / activeTrack.steps.length) * 100);
  const isStepDone = trackCompleted.includes(currentStep.stepNumber);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#27272a]">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-100 flex items-center gap-2">
            <ListChecks className="w-5 h-5 text-blue-400 shrink-0" />
            <span>Modo Passo a Passo Guiado</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Acompanhe o serviço etapa por etapa com tempo estimado, produtos e alertas na tela — sem precisar ficar trocando de pasta.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetTrack}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#09090b] border border-[#27272a] hover:border-zinc-500 text-xs font-bold text-zinc-200 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-zinc-400" />
          <span>Reiniciar Serviço</span>
        </button>
      </div>

      {/* Track Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {GUIDED_SERVICE_TRACKS.map((track) => {
          const active = track.id === trackId;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => handleSwitchTrack(track.id)}
              aria-pressed={active}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                active
                  ? 'bg-blue-600/15 border-blue-500 text-zinc-100'
                  : 'bg-[#09090b] border-[#27272a] hover:border-zinc-600 text-zinc-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-extrabold">{track.title}</span>
                <span className="font-mono text-amber-400 font-bold tabular-nums shrink-0">
                  ~{track.totalMinutes} min
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-1 leading-snug">
                {track.steps.length} etapas · {track.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Stepper Progress Bar */}
      <div className="p-4 rounded-xl bg-[#09090b] border border-[#27272a] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-zinc-200">
            Etapa {currentStep.stepNumber} de {activeTrack.steps.length} — {currentStep.area}
          </span>
          <span className="font-mono font-bold text-blue-400 tabular-nums">
            {trackCompleted.length}/{activeTrack.steps.length} concluídas ({pct}%)
          </span>
        </div>

        <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
          <div
            className="h-full bg-blue-500 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {activeTrack.steps.map((s, idx) => {
            const done = trackCompleted.includes(s.stepNumber);
            const current = idx === stepIndex;
            return (
              <button
                key={s.stepNumber}
                type="button"
                onClick={() => setStepIndex(idx)}
                data-testid={`guided-step-dot-${s.stepNumber}`}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer tabular-nums ${
                  current
                    ? 'bg-blue-600 text-white'
                    : done
                    ? 'bg-emerald-600/20 border border-emerald-500/40 text-emerald-300'
                    : 'bg-[#18181b] border border-[#27272a] text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {done ? '✓ ' : ''}Etapa {s.stepNumber}
              </button>
            );
          })}
        </div>
      </div>

      {/* Current Focused Step Card */}
      <div
        data-testid="guided-current-step"
        className="rounded-2xl bg-[#09090b] border border-[#27272a] p-5 space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#27272a]">
          <div>
            <div className="text-xs font-bold text-blue-400 uppercase tracking-wider">
              Etapa {currentStep.stepNumber} · {currentStep.area}
              {isStepDone && ' · ✓ Concluída'}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-zinc-100 mt-1">
              {currentStep.title}
            </h2>
            <div className="text-xs text-zinc-400 mt-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>Tempo médio da etapa: ~{currentStep.estimatedMinutes} min</span>
            </div>
          </div>

          {/* Step Countdown Timer */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-[#141418] border border-[#27272a] shrink-0">
            <div>
              <div className="text-[10px] font-bold uppercase text-zinc-400">
                Timer da Etapa
              </div>
              <div className="font-mono text-2xl font-extrabold text-zinc-100 tabular-nums">
                {formatTimerSeconds(stepRemaining)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (stepRemaining === 0) setStepRemaining(currentStep.timerSeconds);
                setTimerActive((prev) => !prev);
              }}
              aria-label={timerActive ? 'Pausar timer da etapa' : 'Iniciar timer da etapa'}
              className={`px-3 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                timerActive
                  ? 'bg-amber-500 text-zinc-950'
                  : 'bg-blue-600 hover:bg-blue-500 text-white'
              }`}
            >
              {timerActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{timerActive ? 'Pausar' : 'Iniciar'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTimerActive(false);
                setStepRemaining(currentStep.timerSeconds);
              }}
              aria-label="Zerar timer da etapa"
              className="p-2 rounded-lg bg-[#18181b] border border-[#27272a] text-zinc-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Products & Equipment Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#141418] border border-[#27272a] space-y-2">
            <div className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
              <Droplets className="w-4 h-4 shrink-0" />
              <span>Produtos &amp; Diluição</span>
            </div>
            <ul className="space-y-1 text-xs sm:text-sm text-zinc-200">
              {currentStep.products.map((prod) => (
                <li key={prod} className="font-semibold">
                  • {prod}
                </li>
              ))}
            </ul>
            <div className="text-xs font-mono text-amber-400 pt-1">
              Diluição: {currentStep.dilution}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#141418] border border-[#27272a] space-y-2">
            <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
              <Wrench className="w-4 h-4 shrink-0" />
              <span>Equipamentos na Mão</span>
            </div>
            <ul className="space-y-1 text-xs sm:text-sm text-zinc-200">
              {currentStep.equipment.map((eq) => (
                <li key={eq}>• {eq}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Execution Steps */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>O que fazer agora</span>
          </div>
          <ol className="space-y-2">
            {currentStep.actions.map((act, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 p-3 rounded-lg bg-[#141418] border border-[#27272a] text-xs sm:text-sm text-zinc-200 leading-relaxed"
              >
                <span className="font-mono font-bold text-blue-400 shrink-0">
                  0{idx + 1}.
                </span>
                <span>{act}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Critical Safety Alert */}
        <div className="p-3.5 rounded-xl bg-red-950/25 border border-red-500/35 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-red-200 leading-relaxed">
            <strong className="text-red-300">Alerta da Etapa:</strong>{' '}
            {currentStep.criticalAlert}
          </div>
        </div>

        {/* Glove-friendly Navigation Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#27272a]">
          <button
            type="button"
            disabled={stepIndex === 0}
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            className={`inline-flex items-center gap-1.5 ${
              workshopMode ? 'px-5 py-3.5 text-sm' : 'px-4 py-2.5 text-xs'
            } rounded-xl bg-[#18181b] border border-[#27272a] font-bold text-zinc-200 disabled:opacity-40 hover:border-zinc-500 cursor-pointer disabled:cursor-not-allowed`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Etapa Anterior</span>
          </button>

          <button
            type="button"
            onClick={handleCompleteAndNext}
            data-testid="guided-next-step-btn"
            className={`inline-flex items-center gap-2 ${
              workshopMode ? 'px-6 py-3.5 text-sm' : 'px-5 py-2.5 text-xs sm:text-sm'
            } rounded-xl bg-emerald-600 hover:bg-emerald-500 font-extrabold text-white transition-colors cursor-pointer`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {stepIndex === activeTrack.steps.length - 1
                ? 'Concluir Serviço Completo'
                : `Concluir e Ir para Etapa ${currentStep.stepNumber + 1}`}
            </span>
            {stepIndex < activeTrack.steps.length - 1 && (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
