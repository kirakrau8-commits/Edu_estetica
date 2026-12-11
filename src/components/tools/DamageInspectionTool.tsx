import React, { useState, useEffect } from 'react';
import {
  ClipboardCheck,
  Trash2,
  RotateCcw,
  Copy,
  Check,
  X,
  Plus,
} from 'lucide-react';
import {
  DAMAGE_TYPES,
  DamagePin,
  DamageTypeId,
  InspectionMeta,
} from '../../data/workshopData';
import {
  buildInspectionReportText,
  resolveCarZoneFromCoords,
} from '../../utils/workshopLogic';

interface DamageInspectionToolProps {
  onClose: () => void;
  workshopMode: boolean;
}

const STORAGE_KEY_PINS = 'top_detail_inspection_pins_v1';
const STORAGE_KEY_META = 'top_detail_inspection_meta_v1';

export const DamageInspectionTool: React.FC<DamageInspectionToolProps> = ({
  onClose,
  workshopMode,
}) => {
  const [selectedType, setSelectedType] = useState<DamageTypeId>('risco');
  const [noteInput, setNoteInput] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const [meta, setMeta] = useState<InspectionMeta>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_META);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return { vehicleModel: '', plate: '', clientName: '' };
  });

  const [pins, setPins] = useState<DamagePin[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PINS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PINS, JSON.stringify(pins));
    } catch {
      // ignore
    }
  }, [pins]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_META, JSON.stringify(meta));
    } catch {
      // ignore
    }
  }, [meta]);

  const addPinAt = (xPercent: number, yPercent: number, forcedZone?: string) => {
    const clampedX = Math.max(8, Math.min(92, Math.round(xPercent)));
    const clampedY = Math.max(6, Math.min(94, Math.round(yPercent)));
    const nextNumber = pins.length > 0 ? Math.max(...pins.map((p) => p.number)) + 1 : 1;
    const newPin: DamagePin = {
      id: `pin-${Date.now()}-${nextNumber}`,
      number: nextNumber,
      x: clampedX,
      y: clampedY,
      zoneLabel: forcedZone ?? resolveCarZoneFromCoords(clampedX, clampedY),
      type: selectedType,
      note: noteInput.trim(),
    };
    setPins((prev) => [...prev, newPin]);
    setNoteInput('');
  };

  const handleSchematicClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    addPinAt(xPct, yPct);
  };

  const handleRemovePin = (id: string) => {
    setPins((prev) =>
      prev
        .filter((p) => p.id !== id)
        .map((p, idx) => ({ ...p, number: idx + 1 }))
    );
  };

  const handleResetInspection = () => {
    setPins([]);
    setMeta({ vehicleModel: '', plate: '', clientName: '' });
    setNoteInput('');
  };

  const reportText = buildInspectionReportText(meta, pins);

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(reportText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const QUICK_ZONES = [
    { label: 'Capô', x: 50, y: 16 },
    { label: 'Para-brisa', x: 50, y: 34 },
    { label: 'Lateral Esq.', x: 20, y: 54 },
    { label: 'Lateral Dir.', x: 80, y: 54 },
    { label: 'Teto', x: 50, y: 56 },
    { label: 'Traseira', x: 50, y: 88 },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-5 border-b border-[#27272a]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-zinc-100 flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-blue-400 shrink-0" />
            Inspeção de Entrada (Mapa de Avarias)
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Registre riscos, amassados ou trincas já existentes antes de iniciar o serviço para proteger sua estética contra reclamações indevidas.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetInspection}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#09090b] border border-[#27272a] text-zinc-300 hover:border-zinc-600 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Nova Inspeção</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar Inspeção de Entrada"
            className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Vehicle Info Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        <div>
          <label htmlFor="insp-model" className="block text-xs font-semibold text-zinc-400 mb-1">
            Modelo do Veículo
          </label>
          <input
            id="insp-model"
            type="text"
            value={meta.vehicleModel}
            onChange={(e) => setMeta((m) => ({ ...m, vehicleModel: e.target.value }))}
            placeholder="Ex: Corolla XEi Preto"
            className="w-full px-3 py-2 rounded-lg bg-[#09090b] border border-[#27272a] text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-blue-500"
          />
        </div>
        <div>
          <label htmlFor="insp-plate" className="block text-xs font-semibold text-zinc-400 mb-1">
            Placa
          </label>
          <input
            id="insp-plate"
            type="text"
            value={meta.plate}
            onChange={(e) => setMeta((m) => ({ ...m, plate: e.target.value }))}
            placeholder="Ex: ABC-1D23"
            className="w-full px-3 py-2 rounded-lg bg-[#09090b] border border-[#27272a] text-sm font-mono uppercase text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-blue-500"
          />
        </div>
        <div>
          <label htmlFor="insp-client" className="block text-xs font-semibold text-zinc-400 mb-1">
            Cliente
          </label>
          <input
            id="insp-client"
            type="text"
            value={meta.clientName}
            onChange={(e) => setMeta((m) => ({ ...m, clientName: e.target.value }))}
            placeholder="Nome do proprietário"
            className="w-full px-3 py-2 rounded-lg bg-[#09090b] border border-[#27272a] text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Damage Type Selector + Optional Note */}
      <div className="p-4 rounded-xl bg-[#09090b] border border-[#27272a] mb-5 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-zinc-300 mr-1">1. Tipo de Avaria:</span>
          {DAMAGE_TYPES.map((dt) => {
            const active = selectedType === dt.id;
            return (
              <button
                key={dt.id}
                type="button"
                onClick={() => setSelectedType(dt.id)}
                className={`${
                  workshopMode ? 'px-3.5 py-2.5 text-xs' : 'px-3 py-1.5 text-xs'
                } inline-flex items-center gap-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-zinc-100 text-zinc-950 shadow-sm'
                    : 'bg-[#18181b] border border-[#27272a] text-zinc-300 hover:border-zinc-600'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full text-[10px] font-mono font-extrabold inline-flex items-center justify-center ${dt.badgeClass}`}
                >
                  {dt.shortCode}
                </span>
                <span>{dt.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            type="text"
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            aria-label="Observação opcional antes de marcar no carro"
            placeholder="Observação opcional antes de clicar no mapa (ex: risco fundo 8cm na porta)..."
            className="flex-1 px-3 py-2 rounded-lg bg-[#18181b] border border-[#27272a] text-xs sm:text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-blue-500"
          />
          <div className="flex flex-wrap items-center gap-1.5">
            {QUICK_ZONES.map((qz) => (
              <button
                key={qz.label}
                type="button"
                onClick={() => addPinAt(qz.x, qz.y, qz.label)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#18181b] border border-[#27272a] hover:border-blue-500 text-[11px] font-semibold text-zinc-300 hover:text-zinc-100 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3 h-3 text-blue-400" />
                <span>{qz.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Interactive Clickable Blueprint */}
        <div className="lg:col-span-5 rounded-xl bg-[#09090b] border border-[#27272a] p-4 flex flex-col items-center justify-center">
          <div className="text-xs text-blue-300 font-semibold mb-2">
            2. Clique diretamente no local exato da avaria no carro
          </div>

          <div className="relative w-full max-w-[290px] aspect-[3/5]">
            <button
              type="button"
              onClick={handleSchematicClick}
              aria-label="Mapa do carro para marcar avaria ao clicar"
              data-testid="damage-car-canvas"
              className="w-full h-full block relative rounded-2xl cursor-crosshair focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <svg viewBox="0 0 300 500" aria-hidden="true" className="w-full h-full">
                <rect x="0" y="0" width="300" height="500" rx="16" fill="#0d0d11" stroke="#27272a" />
                {/* Wheels */}
                <rect x="34" y="88" width="24" height="72" rx="8" fill="#27272a" stroke="#52525b" strokeWidth="2" />
                <rect x="242" y="88" width="24" height="72" rx="8" fill="#27272a" stroke="#52525b" strokeWidth="2" />
                <rect x="34" y="338" width="24" height="72" rx="8" fill="#27272a" stroke="#52525b" strokeWidth="2" />
                <rect x="242" y="338" width="24" height="72" rx="8" fill="#27272a" stroke="#52525b" strokeWidth="2" />
                {/* Car Outline */}
                <path
                  d="M 92 34 C 125 22, 175 22, 208 34 C 232 42, 244 68, 244 106 L 244 396 C 244 434, 232 458, 208 466 C 175 476, 125 476, 92 466 C 68 458, 56 434, 56 396 L 56 106 C 56 68, 68 42, 92 34 Z"
                  fill="#18181b"
                  stroke="#52525b"
                  strokeWidth="2.5"
                />
                {/* Windshield & Roof lines */}
                <path d="M 82 148 Q 150 134 218 148 L 208 206 Q 150 198 92 206 Z" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                <rect x="86" y="212" width="128" height="148" rx="18" fill="#141418" stroke="#3f3f46" strokeWidth="1.5" />
                <path d="M 92 366 Q 150 374 208 366 L 218 414 Q 150 426 82 414 Z" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                <text x="150" y="18" textAnchor="middle" fill="#71717a" fontSize="10" fontWeight="600">FRENTE</text>
                <text x="150" y="492" textAnchor="middle" fill="#71717a" fontSize="10" fontWeight="600">TRASEIRA</text>
              </svg>
            </button>

            {/* Plotted Damage Pins */}
            {pins.map((pin) => {
              const dt = DAMAGE_TYPES.find((t) => t.id === pin.type) ?? DAMAGE_TYPES[0];
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => handleRemovePin(pin.id)}
                  title={`#${pin.number} ${dt.label} (${pin.zoneLabel}) — clique para remover`}
                  aria-label={`Remover avaria #${pin.number} ${dt.label} em ${pin.zoneLabel}`}
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full font-mono text-[11px] font-extrabold flex items-center justify-center shadow-lg ring-2 ring-[#09090b] cursor-pointer ${dt.badgeClass}`}
                >
                  {pin.number}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Damage Log + Copyable Entry Report */}
        <div className="lg:col-span-7 rounded-xl bg-[#09090b] border border-[#27272a] p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#27272a]">
              <h3 className="text-sm font-bold text-zinc-100 tabular-nums">
                Avarias Registradas ({pins.length})
              </h3>
              <button
                type="button"
                onClick={handleCopyReport}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Resumo Copiado!' : 'Copiar Resumo para WhatsApp'}</span>
              </button>
            </div>

            {pins.length === 0 ? (
              <div className="p-6 rounded-lg bg-[#18181b] border border-[#27272a] text-center">
                <p className="text-sm font-semibold text-zinc-200">
                  Nenhuma avaria marcada neste veículo ainda
                </p>
                <p className="text-xs text-zinc-400 mt-1">
                  Escolha o tipo de avaria acima e clique no mapa do carro ao lado ou use os botões rápidos de área.
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
                {pins.map((pin) => {
                  const dt = DAMAGE_TYPES.find((t) => t.id === pin.type) ?? DAMAGE_TYPES[0];
                  return (
                    <div
                      key={pin.id}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-[#18181b] border border-[#27272a]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-6 h-6 rounded-full font-mono text-xs font-extrabold flex items-center justify-center shrink-0 ${dt.badgeClass}`}
                        >
                          {pin.number}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-zinc-100 truncate">
                            {dt.label} · {pin.zoneLabel}
                          </div>
                          {pin.note && (
                            <div className="text-[11px] text-zinc-400 truncate">
                              Obs: {pin.note}
                            </div>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemovePin(pin.id)}
                        aria-label={`Excluir avaria número ${pin.number}`}
                        className="p-1.5 rounded text-zinc-400 hover:text-red-400 hover:bg-zinc-800 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="p-3 rounded-lg bg-[#18181b] border border-[#27272a]">
            <div className="text-[11px] font-semibold text-zinc-400 mb-1.5">
              Prévia do Relatório de Entrada
            </div>
            <pre className="text-[11px] font-mono text-zinc-300 whitespace-pre-wrap leading-relaxed max-h-28 overflow-y-auto">
              {reportText}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
