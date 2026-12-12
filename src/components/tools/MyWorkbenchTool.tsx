import React from 'react';
import {
  Star,
  NotebookPen,
  Trash2,
  ArrowRight,
  EyeOff,
  Scale,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { PROCEDURES_DATABASE } from '../../data/vonixxDatabase';
import { STRENGTH_LEVELS } from '../../data/strengthCatalogData';
import {
  ComparableProductItem,
  buildNearbyStoresMapsUrl,
  getAllComparableProducts,
} from '../../utils/newToolsLogic';
import { ProductPackageImage } from '../ProductPackageImage';
import { ProductActionLinks } from '../ProductActionLinks';
import { WorkspaceViewId } from '../../data/navigationTree';

interface MyWorkbenchToolProps {
  favoriteProcedureIds: string[];
  onToggleFavoriteProcedure: (procId: string) => void;
  favoriteProductKeys: string[];
  onToggleFavoriteProduct: (productKey: string) => void;
  personalNotes: Record<string, string>;
  onChangePersonalNote: (key: string, note: string) => void;
  generalNotes: string;
  onChangeGeneralNotes: (value: string) => void;
  presentationMode: boolean;
  workshopMode: boolean;
  onOpenView: (viewId: WorkspaceViewId) => void;
  onJumpToProcedure: (procedureId: string, productName: string) => void;
  onAddToCompare: (productKey: string) => void;
}

export const MyWorkbenchTool: React.FC<MyWorkbenchToolProps> = ({
  favoriteProcedureIds,
  onToggleFavoriteProcedure,
  favoriteProductKeys,
  onToggleFavoriteProduct,
  personalNotes,
  onChangePersonalNote,
  generalNotes,
  onChangeGeneralNotes,
  presentationMode,
  workshopMode,
  onOpenView,
  onJumpToProcedure,
  onAddToCompare,
}) => {
  const allProducts = getAllComparableProducts();
  const savedProducts: ComparableProductItem[] = favoriteProductKeys
    .map((key) => allProducts.find((p) => p.key === key))
    .filter((item): item is ComparableProductItem => Boolean(item));

  const savedProcedures = PROCEDURES_DATABASE.filter((p) =>
    favoriteProcedureIds.includes(p.id)
  );

  const totalSaved = savedProducts.length + savedProcedures.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#27272a]">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-100 flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-400 fill-amber-400 shrink-0" />
            <span>Minha Bancada ({totalSaved} salvos)</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Seus produtos favoritos, protocolos preferidos e anotações pessoais de diluição e clientes em um só lugar.
          </p>
        </div>

        <a
          href={buildNearbyStoresMapsUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#09090b] border border-emerald-500/40 hover:bg-emerald-950/40 text-xs font-bold text-emerald-300 transition-colors whitespace-nowrap"
        >
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span>Onde Comprar Perto de Mim</span>
        </a>
      </div>

      {/* Presentation Mode Notice when notes are hidden */}
      {presentationMode ? (
        <div
          data-testid="presentation-mode-banner"
          className="p-3.5 rounded-xl bg-blue-950/30 border border-blue-500/35 flex items-center gap-2.5 text-xs text-blue-200"
        >
          <EyeOff className="w-4 h-4 text-blue-400 shrink-0" />
          <span>
            <strong>Modo Apresentação ativo:</strong> suas anotações pessoais estão ocultas para exibir uma tela limpa a clientes ou colegas.
          </span>
        </div>
      ) : (
        /* General Personal Workbench Notes */
        <section
          aria-label="Anotações Pessoais da Bancada"
          data-testid="general-personal-notes-section"
          className="rounded-xl bg-[#09090b] border border-[#27272a] p-4 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="workbench-general-notes"
              className="text-xs font-bold text-amber-400 flex items-center gap-1.5"
            >
              <NotebookPen className="w-4 h-4 shrink-0" />
              <span>Bloco de Anotações Pessoais da Bancada</span>
            </label>
            <span className="text-[11px] text-zinc-500">Salvo automaticamente no dispositivo</span>
          </div>
          <textarea
            id="workbench-general-notes"
            value={generalNotes}
            onChange={(e) => onChangeGeneralNotes(e.target.value)}
            rows={3}
            placeholder="Ex: V-Floc 1:200 na Snow Foam ficou perfeito; Cliente do Civic preto prefere pneu fosco com Dark; lembrar de comprar luva nitrílica G..."
            className="w-full rounded-lg bg-[#141418] border border-[#27272a] focus:border-amber-500 p-3 text-xs sm:text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none resize-y"
          />
        </section>
      )}

      {/* Saved Multi-brand Products */}
      <section aria-label="Produtos Favoritos" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold text-zinc-100">
            Produtos Favoritos ({savedProducts.length})
          </h2>
          {savedProducts.length === 0 && (
            <button
              type="button"
              onClick={() => onOpenView('topic:vidros')}
              className="text-xs font-bold text-blue-400 hover:text-blue-300 cursor-pointer inline-flex items-center gap-1"
            >
              <span>Explorar catálogo por força</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {savedProducts.length === 0 ? (
          <div className="p-6 rounded-xl bg-[#09090b] border border-dashed border-[#27272a] text-center space-y-2">
            <Sparkles className="w-5 h-5 text-amber-400 mx-auto" />
            <p className="text-xs sm:text-sm font-bold text-zinc-200">
              Nenhum produto estrelado ainda
            </p>
            <p className="text-xs text-zinc-400 max-w-md mx-auto">
              Clique na estrelinha ⭐ em qualquer produto das pastas de Exterior ou Interior para salvar aqui na sua bancada rápida.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {savedProducts.map((item) => {
              const lvl =
                STRENGTH_LEVELS.find((l) => l.id === item.product.strength) ??
                STRENGTH_LEVELS[0];
              const noteVal = personalNotes[item.key] ?? '';

              return (
                <article
                  key={item.key}
                  data-testid={`saved-product-${item.product.id}`}
                  className="rounded-xl bg-[#09090b] border border-[#27272a] p-3.5 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">
                        {item.product.brand} · {lvl.emoji} {lvl.shortLabel}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onAddToCompare(item.key)}
                          title="Enviar para o comparador X vs Y"
                          aria-label={`Comparar ${item.product.officialName}`}
                          className="p-1.5 rounded-lg bg-[#18181b] border border-[#27272a] hover:border-blue-500 text-zinc-300 hover:text-blue-300 cursor-pointer"
                        >
                          <Scale className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleFavoriteProduct(item.key)}
                          title="Remover dos favoritos"
                          aria-label={`Remover ${item.product.officialName} da Minha Bancada`}
                          className="p-1.5 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-400 hover:bg-red-950/50 hover:text-red-300 hover:border-red-500/40 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <ProductPackageImage
                      src={item.product.imageUrl}
                      brand={item.product.brand}
                      productName={item.product.officialName}
                      volume={item.product.dilutionHint}
                      packageType={item.product.packageType}
                      accentColor={item.product.accentColor}
                      variant="stage"
                      className="h-32 mb-2.5"
                    />

                    <h3 className="text-sm font-extrabold text-zinc-100">
                      {item.product.officialName}
                    </h3>
                    <div className="text-[11px] text-zinc-400 mt-0.5">
                      {item.whereToUse}
                    </div>
                    <p className="text-xs text-zinc-300 mt-1.5 leading-relaxed">
                      {item.product.summary}
                    </p>

                    {!presentationMode && (
                      <div className="mt-3 pt-2.5 border-t border-zinc-800/80">
                        <label
                          htmlFor={`note-${item.key}`}
                          className="block text-[11px] font-bold text-amber-400 mb-1"
                        >
                          Sua anotação pessoal:
                        </label>
                        <input
                          id={`note-${item.key}`}
                          type="text"
                          value={noteVal}
                          onChange={(e) => onChangePersonalNote(item.key, e.target.value)}
                          placeholder="Ex: Diluir 1:15 no borrifador azul..."
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#141418] border border-[#27272a] focus:border-amber-500 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
                        />
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-zinc-800/80">
                    <ProductActionLinks
                      brand={item.product.brand}
                      productName={item.product.officialName}
                      compact
                      workshopMode={workshopMode}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Saved Procedures */}
      <section aria-label="Protocolos Favoritos" className="space-y-3 pt-2">
        <h2 className="text-sm font-extrabold text-zinc-100">
          Protocolos / Áreas Salvas ({savedProcedures.length})
        </h2>

        {savedProcedures.length === 0 ? (
          <div className="p-5 rounded-xl bg-[#09090b] border border-dashed border-[#27272a] text-center text-xs text-zinc-400">
            Marque &ldquo;Favoritar&rdquo; no Carro 3D ou nos Protocolos para fixar processos recorrentes aqui.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {savedProcedures.map((proc) => {
              const noteKey = `proc:${proc.id}`;
              return (
                <div
                  key={proc.id}
                  className="p-4 rounded-xl bg-[#09090b] border border-[#27272a] space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold text-blue-400">
                        {proc.category}
                      </span>
                      <h3 className="text-sm font-extrabold text-zinc-100 mt-0.5">
                        {proc.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleFavoriteProcedure(proc.id)}
                      aria-label={`Remover protocolo ${proc.title} dos favoritos`}
                      className="p-1.5 rounded-lg bg-amber-500/15 text-amber-400 hover:bg-red-950/50 hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {!presentationMode && (
                    <input
                      type="text"
                      value={personalNotes[noteKey] ?? ''}
                      onChange={(e) => onChangePersonalNote(noteKey, e.target.value)}
                      aria-label={`Anotação pessoal para ${proc.title}`}
                      placeholder="Escreva uma nota rápida para este protocolo..."
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#141418] border border-[#27272a] focus:border-amber-500 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
                    />
                  )}

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        onJumpToProcedure(
                          proc.id,
                          proc.lightMode.products[0]?.name ?? ''
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-400 hover:text-blue-300 cursor-pointer"
                    >
                      <span>Abrir protocolo completo</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
