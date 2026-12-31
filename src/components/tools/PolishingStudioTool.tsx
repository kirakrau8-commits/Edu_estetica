import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Disc,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import {
  POLISHING_MODES,
  POLISHING_VIDEO_NOTES,
  PolishingModeId,
  getPolishingSteps,
} from '../../data/polishingStudioData';
import {
  calculatePolishingProgress,
  canCompletePolishingStep,
  togglePolishingStep,
} from '../../utils/polishingStudioLogic';

const STORAGE_KEY = 'edu_estetica_polishing_studio_v1';

interface StoredPolishingState {
  mode: PolishingModeId;
  completedByMode: Partial<Record<PolishingModeId, string[]>>;
}

const isPolishingModeId = (value: unknown): value is PolishingModeId =>
  typeof value === 'string' && POLISHING_MODES.some((mode) => mode.id === value);

const loadPolishingState = (): StoredPolishingState => {
  const fallback: StoredPolishingState = { mode: 'p3000-p5000', completedByMode: {} };
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StoredPolishingState>;
    const completedByMode: Partial<Record<PolishingModeId, string[]>> = {};
    if (parsed.completedByMode && typeof parsed.completedByMode === 'object') {
      for (const mode of POLISHING_MODES) {
        const ids = parsed.completedByMode[mode.id];
        if (Array.isArray(ids)) {
          completedByMode[mode.id] = ids.filter((id): id is string => typeof id === 'string');
        }
      }
    }
    return {
      mode: isPolishingModeId(parsed.mode) ? parsed.mode : fallback.mode,
      completedByMode,
    };
  } catch {
    return fallback;
  }
};

interface PolishingStudioToolProps {
  workshopMode: boolean;
  onClose: () => void;
  onOpenProducts: () => void;
}

export const PolishingStudioTool: React.FC<PolishingStudioToolProps> = ({
  workshopMode,
  onClose,
  onOpenProducts,
}) => {
  const [storedState, setStoredState] = useState<StoredPolishingState>(loadPolishingState);
  const mode = storedState.mode;
  const selectedMode = POLISHING_MODES.find((item) => item.id === mode) ?? POLISHING_MODES[2];
  const steps = useMemo(() => getPolishingSteps(mode), [mode]);
  const completedStepIds = storedState.completedByMode[mode] ?? [];
  const progress = useMemo(
    () => calculatePolishingProgress(steps, completedStepIds),
    [steps, completedStepIds]
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(storedState));
    } catch {
      // O roteiro continua utilizável mesmo se o navegador bloquear o armazenamento local.
    }
  }, [storedState]);

  const handleToggleStep = (stepId: string) => {
    const step = steps.find((item) => item.id === stepId);
    if (!step || !canCompletePolishingStep(step, mode, completedStepIds)) return;
    const dependentStepIds = stepId === 'diagnostic-test-spot'
      ? steps.filter((item) => item.requiresDiagnosis).map((item) => item.id)
      : [];
    setStoredState((current) => ({
      ...current,
      completedByMode: {
        ...current.completedByMode,
        [mode]: togglePolishingStep(
          current.completedByMode[mode] ?? [],
          stepId,
          dependentStepIds
        ),
      },
    }));
  };

  const handleReset = () => {
    setStoredState((current) => ({
      ...current,
      completedByMode: { ...current.completedByMode, [mode]: [] },
    }));
  };

  const handleSelectMode = (nextMode: PolishingModeId) => {
    setStoredState((current) => ({ ...current, mode: nextMode }));
  };

  return (
    <section data-testid="polishing-studio" aria-label="Estúdio de Polimento" className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#27272a]">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
            <Disc className="w-4 h-4" />
            Rotina prática para o box
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-zinc-100 mt-1">Estúdio de Polimento</h2>
          <p className="text-sm text-zinc-400 mt-1 max-w-3xl">
            Escolha o caminho conforme o diagnóstico, acompanhe as etapas do carro atual e abra o catálogo dos materiais do vídeo quando precisar.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar Estúdio de Polimento"
          className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <span className="text-sm font-semibold">Fechar</span>
        </button>
      </div>

      <div className="rounded-xl border border-amber-500/40 bg-amber-950/25 p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm leading-relaxed text-amber-100/90">
          <strong className="text-amber-200">Lixamento é uma etapa de remoção de material, não uma rotina automática.</strong>{' '}
          Só escolha uma sequência com lixa depois de avaliar a pintura/verniz, fazer um teste localizado e confirmar que a peça permite o procedimento. Se não tiver certeza sobre a condição ou espessura, não lixe; siga o método de diagnóstico e os limites do fabricante.
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-zinc-100">1. Escolha a sequência deste atendimento</h3>
            <p className="text-xs text-zinc-400 mt-0.5">A seleção fica salva neste dispositivo, separada por tipo de sequência.</p>
          </div>
          <span className="text-[11px] font-semibold text-zinc-500">Base: vídeo enviado por você</span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {POLISHING_MODES.map((item, index) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                data-testid={`polishing-mode-${item.id}`}
                onClick={() => handleSelectMode(item.id)}
                className={`text-left rounded-xl border p-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  active
                    ? 'border-cyan-400 bg-cyan-950/30 shadow-sm shadow-cyan-950/30'
                    : 'border-[#27272a] bg-[#09090b] hover:border-zinc-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[10px] font-extrabold uppercase tracking-wider ${active ? 'text-cyan-300' : 'text-zinc-500'}`}>
                    Caminho {index + 1}
                  </span>
                  {active && <Check className="w-4 h-4 text-cyan-300" />}
                </div>
                <h4 className="text-sm sm:text-base font-extrabold text-zinc-100 mt-2">{item.title}</h4>
                <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">{item.summary}</p>
                <p className="text-[11px] text-cyan-200/90 mt-3 leading-relaxed">{item.sequenceLabel}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl bg-[#09090b] border border-[#27272a] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="text-[11px] uppercase tracking-wider font-bold text-zinc-500">2. Checklist do carro atual</div>
            <h3 className="text-base font-extrabold text-zinc-100 mt-1">{selectedMode.title}</h3>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#18181b] border border-[#27272a] text-xs font-bold text-zinc-300 hover:text-zinc-100 hover:border-zinc-600 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Próximo carro: limpar checklist
          </button>
        </div>
        <div className="flex items-center justify-between gap-3 text-xs mb-2">
          <span className="text-zinc-400">Progresso da sequência</span>
          <span className="font-mono tabular-nums font-bold text-cyan-300">{progress.completedCount}/{progress.totalCount} · {progress.percentage}%</span>
        </div>
        <div className="h-2.5 rounded-full bg-zinc-800 overflow-hidden" role="progressbar" aria-label="Progresso do checklist de polimento" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percentage}>
          <div className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-[width] duration-200" style={{ width: `${progress.percentage}%` }} />
        </div>
      </div>

      <div className="space-y-2.5">
        {steps.map((step, index) => {
          const isCompleted = completedStepIds.includes(step.id);
          const canMark = canCompletePolishingStep(step, mode, completedStepIds);
          return (
            <button
              key={step.id}
              type="button"
              role="checkbox"
              aria-checked={isCompleted}
              aria-disabled={!canMark}
              disabled={!canMark}
              data-testid={`polishing-step-${step.id}`}
              onClick={() => handleToggleStep(step.id)}
              className={`w-full flex items-start gap-3.5 text-left rounded-xl border p-4 transition-colors ${
                !canMark
                  ? 'border-zinc-800 bg-[#0c0c0f] opacity-60 cursor-not-allowed'
                  : isCompleted
                  ? 'border-cyan-500/40 bg-cyan-950/20 cursor-pointer'
                  : 'border-[#27272a] bg-[#09090b] hover:border-zinc-600 cursor-pointer'
              } ${workshopMode ? 'min-h-[88px]' : ''}`}
            >
              <span className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold ${isCompleted ? 'bg-cyan-600 text-white' : 'bg-[#18181b] border border-zinc-700 text-zinc-400'}`}>
                {isCompleted ? <Check className="w-4 h-4" /> : index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className={`text-sm font-extrabold ${isCompleted ? 'text-cyan-100' : 'text-zinc-100'}`}>{step.title}</span>
                  <span className="text-[10px] font-bold uppercase tracking-wide text-zinc-500">{step.stage}</span>
                </span>
                <span className="block text-xs text-zinc-400 leading-relaxed mt-1.5">{step.detail}</span>
                {!canMark && (
                  <span className="block text-[11px] text-amber-300 mt-2">Marque primeiro o diagnóstico e o teste localizado para liberar as etapas de lixa.</span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-3">
        <div className="rounded-xl border border-[#27272a] bg-[#09090b] p-4">
          <h3 className="text-sm font-extrabold text-zinc-100">Pontos do vídeo para lembrar</h3>
          <ul className="mt-2 space-y-2">
            {POLISHING_VIDEO_NOTES.map((note) => (
              <li key={note} className="flex items-start gap-2 text-xs text-zinc-400 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/15 p-4 flex flex-col justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-cyan-100">Materiais organizados</h3>
            <p className="text-xs text-zinc-300 mt-1.5 leading-relaxed">Veja as lixas 3M P3000/P5000, compostos Sonax mostrados, boinas e acessórios. Itens incertos estão identificados; sem preço inventado.</p>
          </div>
          <button
            type="button"
            onClick={onOpenProducts}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-extrabold text-white transition-colors cursor-pointer"
          >
            Abrir catálogo de polimento
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
