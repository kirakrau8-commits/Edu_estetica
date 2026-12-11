import React, { useState, useMemo } from 'react';
import { BookMarked, Search, X } from 'lucide-react';
import { GLOSSARY_TERMS, GlossaryCategory } from '../../data/workshopData';
import { filterGlossaryTerms } from '../../utils/workshopLogic';

interface GlossaryToolProps {
  onClose: () => void;
  workshopMode: boolean;
}

const CATEGORIES: GlossaryCategory[] = [
  'Todos',
  'Química & pH',
  'Lavagem',
  'Proteção',
  'Defeitos & Técnicas',
];

export const GlossaryTool: React.FC<GlossaryToolProps> = ({ onClose, workshopMode }) => {
  const [query, setQuery] = useState<string>('');
  const [category, setCategory] = useState<GlossaryCategory>('Todos');

  const filtered = useMemo(
    () => filterGlossaryTerms(GLOSSARY_TERMS, { query, category }),
    [query, category]
  );

  return (
    <div>
      <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-[#27272a]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-zinc-100 flex items-center gap-2">
            <BookMarked className="w-5 h-5 text-blue-400 shrink-0" />
            Glossário Rápido da Estética Automotiva
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Dicionário técnico buscável explicando termos essenciais do dia a dia no box (Snow Foam, APC, Clay Bar, pH, SiO2, Swirls, GSM e mais).
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar Glossário Técnico"
          className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Search & Category Tabs */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mb-5">
        <div className="relative flex-1 max-w-md">
          <Search
            aria-hidden="true"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400 pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Pesquisar termo técnico no glossário"
            placeholder='Buscar termo (ex: "SiO2", "APC", "Clay Bar", "Swirls", "GSM")...'
            className="w-full pl-10 pr-9 py-2.5 rounded-lg bg-[#09090b] border border-[#27272a] text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-blue-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpar busca do glossário"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`${
                workshopMode ? 'px-3.5 py-2.5 text-xs' : 'px-3 py-1.5 text-xs'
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
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 rounded-xl bg-[#09090b] border border-[#27272a] text-center">
          <p className="text-sm font-bold text-zinc-200">
            Nenhum termo encontrado para &ldquo;{query}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('Todos');
            }}
            className="mt-3 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white cursor-pointer"
          >
            Mostrar todos os {GLOSSARY_TERMS.length} termos
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl bg-[#09090b] border border-[#27272a] flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="text-[11px] font-semibold text-blue-400">{item.category}</div>
                <h3 className="text-sm sm:text-base font-extrabold text-zinc-100 mt-0.5">
                  {item.term}
                </h3>
                <p className="text-xs sm:text-[13px] text-zinc-300 mt-1.5 leading-relaxed">
                  {item.shortDef}
                </p>
              </div>
              <div className="pt-2.5 border-t border-[#27272a] text-xs text-amber-300">
                <strong>Na prática:</strong> {item.practicalTip}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
