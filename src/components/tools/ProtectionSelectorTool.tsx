import React, { useState } from 'react';
import { Shield, Check, X } from 'lucide-react';
import {
  PROTECTION_OPTIONS,
  ProtectionCategory,
} from '../../data/workshopData';
import { resolveAssetPath } from '../../utils/assetPath';

interface ProtectionSelectorToolProps {
  onClose: () => void;
  workshopMode: boolean;
}

const CATEGORIES: ProtectionCategory[] = ['Todos', 'Cera', 'Selante', 'Vitrificador'];

export const ProtectionSelectorTool: React.FC<ProtectionSelectorToolProps> = ({
  onClose,
  workshopMode,
}) => {
  const [category, setCategory] = useState<ProtectionCategory>('Todos');
  const [compareIds, setCompareIds] = useState<string[]>([
    'native-spray',
    'blend-spray',
    'synergy-paint',
  ]);

  const filtered = PROTECTION_OPTIONS.filter(
    (p) => category === 'Todos' || p.category === category
  );

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const comparedItems = PROTECTION_OPTIONS.filter((p) => compareIds.includes(p.id));

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-5 border-b border-[#27272a]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-400 shrink-0" />
            Seletor de Proteção e Durabilidade (Ceras, Selantes e Vitrificadores)
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Compare brilho, hidrofobia (repelência), facilidade de aplicação e durabilidade real. Selecione até 3 produtos para comparar lado a lado.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar Seletor de Proteção"
          className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`${
                workshopMode ? 'px-4 py-2.5 text-sm' : 'px-3 py-1.5 text-xs'
              } rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                category === cat
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#09090b] border border-[#27272a] text-zinc-300 hover:border-zinc-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="text-xs text-zinc-400 tabular-nums">
          Comparando <strong className="text-blue-400">{comparedItems.length}/3</strong> produtos
        </div>
      </div>

      {/* Selectable Protection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 mb-6">
        {filtered.map((item) => {
          const isCompared = compareIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleCompare(item.id)}
              aria-pressed={isCompared}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                isCompared
                  ? 'bg-blue-600/12 border-blue-500'
                  : 'bg-[#09090b] border-[#27272a] hover:border-zinc-700'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-14 h-16 rounded-lg bg-[#141418] border border-[#27272a] flex items-center justify-center p-1 shrink-0 overflow-hidden">
                      <img
                        src={resolveAssetPath(item.imagePath)}
                        alt={`Foto oficial ${item.name} Vonixx`}
                        loading="lazy"
                        className="w-full h-full object-contain drop-shadow-[0_4px_8px_rgba(0,0,0,0.65)]"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-blue-400">
                        {item.category} · {item.baseChemistry}
                      </div>
                      <h3 className="text-sm font-extrabold text-zinc-100 mt-0.5 leading-snug">
                        {item.name}
                      </h3>
                    </div>
                  </div>
                  <span
                    className={`w-5 h-5 rounded flex items-center justify-center shrink-0 border ${
                      isCompared
                        ? 'bg-blue-600 border-blue-500 text-white'
                        : 'border-zinc-700 text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div className="mt-2.5 font-mono text-xs font-extrabold text-amber-400 tabular-nums">
                  Durabilidade: {item.durabilityLabel}
                </div>

                <div className="mt-3 space-y-2">
                  <div>
                    <div className="flex justify-between text-[11px] text-zinc-400 mb-0.5">
                      <span>Brilho (Gloss)</span>
                      <span className="font-mono text-zinc-200 tabular-nums">{item.glossScore}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                      <div className="h-full bg-amber-400" style={{ width: `${item.glossScore}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] text-zinc-400 mb-0.5">
                      <span>Repelência (Hidrofobia)</span>
                      <span className="font-mono text-zinc-200 tabular-nums">{item.hydrophobicityScore}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                      <div className="h-full bg-blue-500" style={{ width: `${item.hydrophobicityScore}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] text-zinc-400 mb-0.5">
                      <span>Facilidade de Aplicação</span>
                      <span className="font-mono text-zinc-200 tabular-nums">{item.easeOfUseScore}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                      <div className="h-full bg-emerald-500" style={{ width: `${item.easeOfUseScore}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-zinc-400 pt-2 border-t border-zinc-800/80 leading-relaxed">
                {item.bestFor}
              </p>
            </button>
          );
        })}
      </div>

      {/* Side-by-Side Comparison Matrix */}
      <div className="rounded-xl bg-[#09090b] border border-[#27272a] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[560px]">
          <thead>
            <tr className="border-b border-[#27272a] text-xs text-zinc-400">
              <th className="py-3 px-4 font-semibold">Critério Técnico</th>
              {comparedItems.map((item) => (
                <th key={item.id} className="py-3 px-4 font-extrabold text-zinc-100">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={resolveAssetPath(item.imagePath)}
                      alt={item.name}
                      loading="lazy"
                      className="w-7 h-9 object-contain shrink-0"
                    />
                    <span>{item.name}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#27272a] text-xs">
            <tr>
              <td className="py-2.5 px-4 text-zinc-400 font-medium">Tipo / Base</td>
              {comparedItems.map((item) => (
                <td key={item.id} className="py-2.5 px-4 text-zinc-200">
                  {item.category} · {item.baseChemistry}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 px-4 text-zinc-400 font-medium">Durabilidade Média</td>
              {comparedItems.map((item) => (
                <td key={item.id} className="py-2.5 px-4 font-mono font-bold text-amber-400 tabular-nums">
                  {item.durabilityLabel}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 px-4 text-zinc-400 font-medium">Brilho / Hidrofobia</td>
              {comparedItems.map((item) => (
                <td key={item.id} className="py-2.5 px-4 font-mono text-zinc-200 tabular-nums">
                  Brilho {item.glossScore}% · Repelência {item.hydrophobicityScore}%
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 px-4 text-zinc-400 font-medium">Tempo de Cura</td>
              {comparedItems.map((item) => (
                <td key={item.id} className="py-2.5 px-4 text-zinc-300">
                  {item.cureTime}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 px-4 text-zinc-400 font-medium">Dica de Manutenção</td>
              {comparedItems.map((item) => (
                <td key={item.id} className="py-2.5 px-4 text-zinc-400">
                  {item.maintenanceTip}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
