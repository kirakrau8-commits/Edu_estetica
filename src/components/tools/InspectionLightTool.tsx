import React, { useEffect, useState } from 'react';
import { Sun, Maximize2, Minimize2, Sparkles, Sliders } from 'lucide-react';
import {
  INSPECTION_LIGHT_PRESETS,
  InspectionLightPreset,
} from '../../data/newToolsData';

interface InspectionLightToolProps {
  workshopMode: boolean;
}

export const InspectionLightTool: React.FC<InspectionLightToolProps> = ({
  workshopMode,
}) => {
  const [presetId, setPresetId] = useState<InspectionLightPreset['id']>('6500k');
  const [brightness, setBrightness] = useState<number>(100);
  const [fullscreenLamp, setFullscreenLamp] = useState<boolean>(false);
  const [showOverlayControls, setShowOverlayControls] = useState<boolean>(true);

  const activePreset =
    INSPECTION_LIGHT_PRESETS.find((p) => p.id === presetId) ??
    INSPECTION_LIGHT_PRESETS[2];

  useEffect(() => {
    if (!fullscreenLamp) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFullscreenLamp(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fullscreenLamp]);

  const handleOpenFullscreenLamp = () => {
    setFullscreenLamp(true);
    setShowOverlayControls(true);
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => undefined);
      }
    } catch {
      // gracefully stay in CSS fullscreen overlay inside iframe
    }
  };

  const handleCloseFullscreenLamp = () => {
    setFullscreenLamp(false);
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => undefined);
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#27272a]">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-100 flex items-center gap-2">
            <Sun className="w-5 h-5 text-amber-400 shrink-0" />
            <span>Luz de Inspeção de Pintura (Lanterna Detailer)</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Transforme a tela do celular ou tablet em uma lanterna de inspeção com temperatura controlada para enxergar swirls, hologramas e defeitos no verniz.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenFullscreenLamp}
          data-testid="activate-inspection-lamp-btn"
          className={`inline-flex items-center gap-2 ${
            workshopMode ? 'px-5 py-3 text-sm' : 'px-4 py-2.5 text-xs'
          } rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-extrabold transition-colors cursor-pointer whitespace-nowrap`}
        >
          <Maximize2 className="w-4 h-4 shrink-0" />
          <span>Ativar Lanterna em Tela Cheia</span>
        </button>
      </div>

      {/* Temperature Preset Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {INSPECTION_LIGHT_PRESETS.map((preset) => {
          const active = preset.id === presetId;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => setPresetId(preset.id)}
              data-testid={`lamp-preset-${preset.id}`}
              aria-pressed={active}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer space-y-2 ${
                active
                  ? 'bg-[#141418] border-amber-400 ring-1 ring-amber-400/50'
                  : 'bg-[#09090b] border-[#27272a] hover:border-zinc-600'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="w-6 h-6 rounded-full border border-zinc-700 shrink-0"
                    style={{ backgroundColor: preset.hexBg }}
                  />
                  <span className="text-sm font-extrabold text-zinc-100">
                    {preset.title}
                  </span>
                </div>
                <span className="font-mono text-xs font-extrabold text-amber-400">
                  {preset.kelvin}
                </span>
              </div>
              <div className="text-xs font-bold text-blue-300">{preset.idealFor}</div>
              <p className="text-xs text-zinc-400 leading-relaxed">{preset.tip}</p>
            </button>
          );
        })}
      </div>

      {/* Live Preview Panel + Brightness Slider */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div
            data-testid="inspection-lamp-preview"
            data-kelvin={activePreset.kelvin}
            className="h-56 sm:h-64 rounded-2xl border border-[#27272a] flex flex-col items-center justify-center p-6 text-center transition-colors shadow-inner"
            style={{
              backgroundColor: activePreset.hexBg,
              filter: `brightness(${brightness}%)`,
            }}
          >
            <div className="px-4 py-2 rounded-xl bg-black/75 text-white space-y-0.5">
              <div className="font-mono text-lg font-extrabold">
                {activePreset.kelvin} · {activePreset.title}
              </div>
              <div className="text-xs text-zinc-200">{activePreset.idealFor}</div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#09090b] border border-[#27272a] flex flex-wrap items-center justify-between gap-3">
            <label
              htmlFor="inspection-brightness-range"
              className="text-xs font-bold text-zinc-200 flex items-center gap-1.5"
            >
              <Sliders className="w-4 h-4 text-blue-400" />
              <span>Intensidade da Luz: {brightness}%</span>
            </label>
            <input
              id="inspection-brightness-range"
              type="range"
              min={30}
              max={100}
              step={5}
              value={brightness}
              onChange={(e) => setBrightness(Number(e.target.value))}
              className="flex-1 min-w-[160px] accent-amber-500 cursor-pointer"
            />
          </div>
        </div>

        <div className="lg:col-span-5 p-5 rounded-2xl bg-[#09090b] border border-[#27272a] flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Como Inspecionar Corretamente</span>
            </div>
            <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-300 leading-relaxed">
              <li>
                <strong className="text-zinc-100">1. Aumente o brilho da tela</strong> do seu celular para 100% antes de acionar o modo tela cheia.
              </li>
              <li>
                <strong className="text-zinc-100">2. Carros Claros (Branco/Prata):</strong> escolha{' '}
                <span className="text-amber-300 font-bold">Luz Quente 2700K</span> e aproxime a 30–40 cm da lataria em ângulo de 45°.
              </li>
              <li>
                <strong className="text-zinc-100">3. Carros Escuros (Preto/Azul):</strong> escolha{' '}
                <span className="text-blue-300 font-bold">Luz Fria 6500K</span> para revelar instantaneamente teias de aranha e hologramas.
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={handleOpenFullscreenLamp}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs sm:text-sm font-extrabold text-white transition-colors cursor-pointer"
          >
            Abrir Tela Cheia Agora ({activePreset.kelvin})
          </button>
        </div>
      </div>

      {/* Full-Screen Detailer Inspection Flashlight Overlay */}
      {fullscreenLamp && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Modo Lanterna de Inspeção em Tela Cheia"
          data-testid="inspection-lamp-fullscreen-overlay"
          onClick={() => setShowOverlayControls((prev) => !prev)}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-end p-6 select-none cursor-pointer"
          style={{
            backgroundColor: activePreset.hexBg,
            filter: `brightness(${brightness}%)`,
          }}
        >
          {showOverlayControls && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex flex-wrap items-center justify-center gap-2 p-3 rounded-2xl bg-zinc-950/90 border border-zinc-700 text-zinc-100 shadow-2xl cursor-default"
            >
              {INSPECTION_LIGHT_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPresetId(p.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                    presetId === p.id
                      ? 'bg-amber-500 text-zinc-950'
                      : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                  }`}
                >
                  {p.kelvin} ({p.title})
                </button>
              ))}
              <button
                type="button"
                onClick={handleCloseFullscreenLamp}
                data-testid="close-inspection-lamp-btn"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-extrabold text-white cursor-pointer"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Sair (Esc)</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
