import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Sparkles,
  X,
  Loader2,
  AlertCircle,
  Check,
  Upload,
  ExternalLink,
  PackagePlus,
} from 'lucide-react';
import { PhType } from '../data/vonixxDatabase';
import {
  PackageType,
  PRO_CATALOG_AREAS,
  ProAreaId,
} from '../data/proDetailerCatalog';
import { StockStatus } from '../data/workshopData';
import {
  AREA_TO_CATEGORY_MAP,
  buildLocalProductDraft,
  createEmptyCustomProductDraft,
  CustomDetailingProduct,
  CustomProductDraft,
  finalizeCustomProduct,
  normalizeAiProductPayload,
  packageTypeToBottleShape,
  PH_META_MAP,
  validateCustomProductDraft,
} from '../utils/customProductsLogic';
import { postJsonWithPwaRetry } from '../utils/assistantLogic';
import { ProductPackageImage } from './ProductPackageImage';

interface AddProductAiModalProps {
  isOpen: boolean;
  initialPrompt?: string;
  initialProduct?: CustomDetailingProduct;
  initialAreaId?: ProAreaId;
  onClose: () => void;
  onSaveProduct: (product: CustomDetailingProduct) => void;
}

const EXAMPLE_PROMPTS = [
  "Meguiar's Gold Class Shampoo 473ml",
  '3M Auto Brilho 500ml',
  'CarPro IronX 500ml',
  'Koch-Chemie Green Star 1L',
  'Protelim Multi Ecco 5L',
  'Easytech Melancia 5L',
];

const SUGGESTED_BRANDS = [
  '3M',
  'Alcance',
  'Autoamerica',
  'Cadillac',
  'CarPro',
  'Easytech',
  'Finisher',
  'Gyeon',
  'Kers',
  'Koch-Chemie',
  'Lincoln',
  'Luxcar',
  "Meguiar's",
  'Menzerna',
  'Mothers',
  'Nobrecar',
  'Pérola',
  'Proauto',
  'Protelim',
  'Rodabrill',
  'Rupes',
  'Sandet',
  'Soft99',
  'Sonax',
  'Vintex',
  'Vonixx',
  'Wurth',
  'Zacs',
];

function compressImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao ler arquivo de imagem.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Arquivo não é uma imagem válida.'));
      img.onload = () => {
        const maxSide = 420;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/webp', 0.82);
        resolve(compressed.startsWith('data:image/') ? compressed : canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const AddProductAiModal: React.FC<AddProductAiModalProps> = ({
  isOpen,
  initialPrompt = '',
  initialProduct,
  initialAreaId,
  onClose,
  onSaveProduct,
}) => {
  const [aiQuery, setAiQuery] = useState<string>(initialPrompt);
  const [draft, setDraft] = useState<CustomProductDraft>(createEmptyCustomProductDraft);
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiFilledNotice, setAiFilledNotice] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (isOpen) {
      setAiQuery(initialPrompt);
      setAiError(null);
      setAiFilledNotice(null);
      setFormErrors([]);
      if (initialProduct) {
        const { id: _id, createdAt: _createdAt, ...productDraft } = initialProduct;
        setDraft(productDraft);
      } else if (!initialPrompt) {
        const emptyDraft = createEmptyCustomProductDraft();
        if (initialAreaId) {
          const areaMeta = AREA_TO_CATEGORY_MAP[initialAreaId];
          setDraft({
            ...emptyDraft,
            areaId: initialAreaId,
            relatedCategory: areaMeta.category,
            relatedProcedureId: areaMeta.procedureId,
            dilution: 'Não informado',
          });
        } else {
          setDraft(emptyDraft);
        }
      }
    } else if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setAiLoading(false);
    }
  }, [isOpen, initialPrompt, initialProduct, initialAreaId]);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !aiLoading) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, aiLoading, onClose]);

  if (!isOpen || typeof document === 'undefined') {
    return null;
  }

  const handleGenerateWithAi = async (customQuery?: string) => {
    const query = (customQuery ?? aiQuery).trim();
    if (!query || aiLoading) return;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setAiQuery(query);
    setAiLoading(true);
    setAiError(null);
    setAiFilledNotice(null);
    setFormErrors([]);

    try {
      const result = await postJsonWithPwaRetry<{
        product?: unknown;
        imageFound?: boolean;
        error?: string;
      }>(
        '/api/products/ai-draft',
        { query },
        {
          signal: controller.signal,
          perAttemptTimeoutMs: 12000,
          maxRetries: 1,
        }
      );

      if (controller.signal.aborted) return;

      if (result.ok && result.data.product) {
        try {
          const normalized = normalizeAiProductPayload(result.data.product, query);
          setDraft(normalized);
          setAiFilledNotice(
            result.data.imageFound
              ? 'Ficha técnica completa e foto do produto encontradas pela IA! Confira e salve.'
              : 'Ficha técnica completa preenchida pela IA! Você pode salvar assim ou anexar uma foto do celular.'
          );
          return;
        } catch {
          // Só aceitar uma ficha local quando houver correspondência exata no catálogo conhecido.
        }
      }

      const { draft: localDraft, matchedCatalog } = buildLocalProductDraft(query);
      if (matchedCatalog) {
        setDraft(localDraft);
        setAiFilledNotice(
          'Dados encontrados no catálogo local do app. Não são uma consulta atual; confira as informações e o rótulo antes de salvar.'
        );
        return;
      }

      if (result.status === 429) {
        setAiError('A API limitou esta solicitação (HTTP 429). Nenhuma ficha foi confirmada; tente novamente mais tarde ou confira o produto manualmente.');
      } else if (result.networkError || result.backendUnavailable) {
        setAiError('Não foi possível acessar a API agora. Nenhuma ficha foi confirmada; preencha os dados manualmente e tente novamente quando a conexão voltar.');
      } else if (result.data.error) {
        setAiError(`A API não confirmou uma ficha para esse produto: ${result.data.error}`);
      } else {
        setAiError('Não encontrei dados confirmados para esse produto. A ficha não foi preenchida; confira a embalagem ou informe os dados manualmente.');
      }
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setAiLoading(false);
    }
  };

  const handleAreaChange = (areaId: ProAreaId) => {
    const meta = AREA_TO_CATEGORY_MAP[areaId];
    setDraft((prev) => ({
      ...prev,
      areaId,
      relatedCategory: meta.category,
      relatedProcedureId: meta.procedureId,
    }));
  };

  const handlePhChange = (phType: PhType) => {
    const meta = PH_META_MAP[phType];
    setDraft((prev) => ({
      ...prev,
      phType,
      phLabel: meta.label,
      bottleStyle: {
        ...prev.bottleStyle,
        labelAccent: meta.defaultAccent,
      },
    }));
  };

  const handlePackageTypeChange = (packageType: PackageType) => {
    setDraft((prev) => ({
      ...prev,
      packageType,
      isGallon5L: packageType === 'gallon' ? true : prev.isGallon5L,
      bottleStyle: {
        ...prev.bottleStyle,
        bottleShape: packageTypeToBottleShape(packageType),
      },
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setDraft((prev) => ({ ...prev, imagePath: dataUrl }));
      setAiError(null);
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : 'Não foi possível carregar essa imagem.'
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCustomProductDraft(draft);
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }
    const finalized = finalizeCustomProduct(draft);
    if (initialProduct) {
      finalized.id = initialProduct.id;
      finalized.createdAt = initialProduct.createdAt;
      finalized.initialStock = initialProduct.initialStock;
    }
    onSaveProduct(finalized);
    onClose();
  };

  const googleImagesUrl = `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(
    `${draft.brand} ${draft.name || aiQuery} estetica automotiva`.trim()
  )}`;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-product-ai-title"
      data-testid="add-product-ai-modal"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-3 sm:p-5 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget && !aiLoading) {
          onClose();
        }
      }}
    >
      <div
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#111115] border border-[#27272a] shadow-2xl text-zinc-100 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-20 px-5 py-4 bg-[#111115] border-b border-[#27272a] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center shrink-0">
              <PackagePlus className="w-4 h-4 text-blue-400" />
            </div>
            <div className="min-w-0">
              <h2
                id="add-product-ai-title"
                className="text-base sm:text-lg font-extrabold text-white truncate"
              >
                {initialProduct ? 'Editar Produto' : 'Novo Produto com IA'}
              </h2>
              <p className="text-xs text-zinc-400 truncate">
                Qualquer produto de qualquer marca (Meguiar&apos;s, 3M, CarPro, Protelim, Easytech, Vonixx, Sandet...)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de novo produto"
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* AI Quick Prompt Section */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              void handleGenerateWithAi();
            }}
            className="p-4 rounded-xl bg-gradient-to-br from-blue-600/12 via-[#14141a] to-cyan-500/8 border border-blue-500/35 space-y-3"
          >
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-blue-300">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>1. Peça para a IA adicionar qualquer produto de qualquer marca</span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                disabled={aiLoading}
                data-testid="ai-product-prompt-input"
                aria-label="Nome ou pedido do produto para a IA preencher"
                placeholder={`Ex: "Meguiar's Gold Class", "3M Auto Brilho", "Koch-Chemie Green Star", "Sandet"...`}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#09090b] border border-[#27272a] focus:border-blue-500 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={aiLoading || !aiQuery.trim()}
                data-testid="ai-product-fill-btn"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs sm:text-sm font-extrabold text-white transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Pesquisando com IA...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Preencher com IA</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
              <span className="text-[11px] text-zinc-400 shrink-0">Exemplos:</span>
              {EXAMPLE_PROMPTS.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  disabled={aiLoading}
                  onClick={() => {
                    void handleGenerateWithAi(ex);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#09090b]/90 border border-[#27272a] hover:border-blue-500/60 text-[11px] font-semibold text-zinc-300 hover:text-white whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {ex}
                </button>
              ))}
            </div>

            {aiFilledNotice && (
              <div
                role="status"
                data-testid="ai-product-filled-notice"
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-xs font-semibold text-emerald-300"
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>{aiFilledNotice}</span>
              </div>
            )}

            {aiError && (
              <div
                role="alert"
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-950/50 border border-red-500/40 text-xs font-semibold text-red-200"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{aiError}</span>
              </div>
            )}
          </form>

          {/* Live Preview + Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Live Preview Card + Image Controls */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 rounded-xl bg-[#09090b] border border-[#27272a]">
              <div className="md:col-span-5 space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Prévia da Imagem do Produto
                </div>
                <div className="relative">
                  <ProductPackageImage
                    src={draft.imagePath}
                    brand={draft.brand || 'Marca'}
                    productName={draft.name || 'Novo Produto'}
                    volume={draft.volume || '500ml'}
                    packageType={draft.packageType}
                    accentColor={draft.bottleStyle.labelAccent}
                    variant="stage"
                  />
                  <span className="absolute top-2 left-2 z-20 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-zinc-950/90 border border-zinc-700 text-zinc-100">
                    {draft.volume || '500ml'}
                  </span>
                  <span className="absolute top-2 right-2 z-20 px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-zinc-950/90 border border-zinc-700 text-zinc-100">
                    {draft.brand || 'Marca'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#18181b] border border-[#27272a] hover:border-blue-500/60 text-[11px] font-bold text-zinc-200 cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-blue-400" />
                    <span>Foto do celular</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="sr-only"
                    />
                  </label>
                  <a
                    href={googleImagesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#18181b] border border-[#27272a] hover:border-zinc-500 text-[11px] font-semibold text-zinc-300 hover:text-white"
                  >
                    <span>Google Imagens</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <input
                  type="text"
                  inputMode="url"
                  value={draft.imagePath.startsWith('data:') ? '' : draft.imagePath}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, imagePath: e.target.value.trim() }))
                  }
                  aria-label="Link direto da imagem do produto (opcional)"
                  placeholder="Ou cole o link (URL) da foto do produto..."
                  className="w-full px-3 py-1.5 rounded-lg bg-[#18181b] border border-[#27272a] text-[11px] text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="custom-prod-name"
                    className="block text-[11px] font-bold text-zinc-400 mb-1"
                  >
                    Nome do Produto *
                  </label>
                  <input
                    id="custom-prod-name"
                    type="text"
                    value={draft.name}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="Ex: Gold Class, Auto Brilho, IronX, Green Star..."
                    className="w-full px-3 py-2 rounded-lg bg-[#18181b] border border-[#27272a] text-xs sm:text-sm text-zinc-100 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="custom-prod-brand"
                    className="block text-[11px] font-bold text-zinc-400 mb-1"
                  >
                    Marca (qualquer marca) *
                  </label>
                  <input
                    id="custom-prod-brand"
                    type="text"
                    list="any-brand-suggestions"
                    value={draft.brand}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, brand: e.target.value }))
                    }
                    placeholder="Ex: Meguiar's, 3M, CarPro, Protelim, Sandet..."
                    className="w-full px-3 py-2 rounded-lg bg-[#18181b] border border-[#27272a] text-xs sm:text-sm text-zinc-100 focus:outline-none focus:border-blue-500"
                  />
                  <datalist id="any-brand-suggestions">
                    {SUGGESTED_BRANDS.map((brand) => (
                      <option key={brand} value={brand} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label
                    htmlFor="custom-prod-area"
                    className="block text-[11px] font-bold text-zinc-400 mb-1"
                  >
                    Área do Carro
                  </label>
                  <select
                    id="custom-prod-area"
                    value={draft.areaId}
                    onChange={(e) => handleAreaChange(e.target.value as ProAreaId)}
                    className="w-full px-3 py-2 rounded-lg bg-[#18181b] border border-[#27272a] text-xs sm:text-sm text-zinc-100 focus:outline-none focus:border-blue-500"
                  >
                    {PRO_CATALOG_AREAS.map((area) => (
                      <option key={area.id} value={area.id}>
                        {area.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="custom-prod-ph"
                    className="block text-[11px] font-bold text-zinc-400 mb-1"
                  >
                    Tipo de pH
                  </label>
                  <select
                    id="custom-prod-ph"
                    value={draft.phType}
                    onChange={(e) => handlePhChange(e.target.value as PhType)}
                    className="w-full px-3 py-2 rounded-lg bg-[#18181b] border border-[#27272a] text-xs sm:text-sm text-zinc-100 focus:outline-none focus:border-blue-500"
                  >
                    <option value="neutro">🟢 pH Neutro</option>
                    <option value="alcalino">🔵 pH Alcalino</option>
                    <option value="acido">🔴 pH Ácido</option>
                    <option value="acabamento">⚪ Acabamento / Proteção</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="custom-prod-soil" className="block text-[11px] font-bold text-zinc-400 mb-1">
                    Condição de sujeira (opcional)
                  </label>
                  <select
                    id="custom-prod-soil"
                    value={draft.soilCondition ?? ''}
                    onChange={(e) => setDraft((prev) => ({
                      ...prev,
                      soilCondition: e.target.value === '' ? undefined : e.target.value as 'light' | 'heavy',
                    }))}
                    className="w-full px-3 py-2 rounded-lg bg-[#18181b] border border-[#27272a] text-xs sm:text-sm text-zinc-100 focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Sem condição específica</option>
                    <option value="light">Pouco sujo</option>
                    <option value="heavy">Muito sujo</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="custom-prod-dilution"
                    className="block text-[11px] font-bold text-zinc-400 mb-1"
                  >
                    Diluição
                  </label>
                  <input
                    id="custom-prod-dilution"
                    type="text"
                    value={draft.dilution}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, dilution: e.target.value }))
                    }
                    placeholder="Ex: Pronto Uso ou 1:10 a 1:50"
                    className="w-full px-3 py-2 rounded-lg bg-[#18181b] border border-[#27272a] font-mono text-xs text-amber-300 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label
                      htmlFor="custom-prod-volume"
                      className="block text-[11px] font-bold text-zinc-400 mb-1"
                    >
                      Volume
                    </label>
                    <input
                      id="custom-prod-volume"
                      type="text"
                      value={draft.volume}
                      onChange={(e) => {
                        const vol = e.target.value;
                        setDraft((prev) => ({
                          ...prev,
                          volume: vol,
                          isGallon5L: /\b5\s*l\b/i.test(vol),
                        }));
                      }}
                      placeholder="500ml / 5L"
                      className="w-full px-2.5 py-2 rounded-lg bg-[#18181b] border border-[#27272a] text-xs text-zinc-100 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="custom-prod-pkg"
                      className="block text-[11px] font-bold text-zinc-400 mb-1"
                    >
                      Embalagem
                    </label>
                    <select
                      id="custom-prod-pkg"
                      value={draft.packageType}
                      onChange={(e) =>
                        handlePackageTypeChange(e.target.value as PackageType)
                      }
                      className="w-full px-2 py-2 rounded-lg bg-[#18181b] border border-[#27272a] text-xs text-zinc-100 focus:outline-none focus:border-blue-500"
                    >
                      <option value="bottle">Frasco</option>
                      <option value="gallon">Galão 5L</option>
                      <option value="spray">Borrifador</option>
                      <option value="tin">Lata/Pasta</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="custom-prod-price"
                    className="block text-[11px] font-bold text-zinc-400 mb-1"
                  >
                    Faixa de Preço
                  </label>
                  <input
                    id="custom-prod-price"
                    type="text"
                    value={draft.avgPriceRange}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        avgPriceRange: e.target.value,
                      }))
                    }
                    placeholder="R$ 40 – R$ 70"
                    className="w-full px-3 py-2 rounded-lg bg-[#18181b] border border-[#27272a] font-mono text-xs text-zinc-200 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="custom-prod-stock"
                    className="block text-[11px] font-bold text-zinc-400 mb-1"
                  >
                    Nível Inicial no Estoque
                  </label>
                  <select
                    id="custom-prod-stock"
                    value={draft.initialStock}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        initialStock: e.target.value as StockStatus,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#18181b] border border-[#27272a] text-xs text-zinc-100 focus:outline-none focus:border-blue-500"
                  >
                    <option value="cheio">🟢 Cheio</option>
                    <option value="metade">🟡 Na Metade</option>
                    <option value="acabando">🔴 Acabando (Lista de Compras)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Detailed Technical Fields (identical to existing catalog cards) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="custom-prod-quickaction"
                  className="block text-[11px] font-bold text-zinc-400 mb-1"
                >
                  O que faz (resumo direto) *
                </label>
                <input
                  id="custom-prod-quickaction"
                  type="text"
                  value={draft.quickAction}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, quickAction: e.target.value }))
                  }
                  placeholder="Ex: Maquiador que mascara micro-riscos e intensifica o brilho"
                  className="w-full px-3 py-2 rounded-lg bg-[#09090b] border border-[#27272a] text-xs sm:text-sm text-zinc-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="custom-prod-wheretouse"
                  className="block text-[11px] font-bold text-zinc-400 mb-1"
                >
                  Onde usar *
                </label>
                <input
                  id="custom-prod-wheretouse"
                  type="text"
                  value={draft.whereToUse}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, whereToUse: e.target.value }))
                  }
                  placeholder="Ex: Pintura automotiva escura ou clara, limpa e seca"
                  className="w-full px-3 py-2 rounded-lg bg-[#09090b] border border-[#27272a] text-xs sm:text-sm text-zinc-100 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="custom-prod-role"
                className="block text-[11px] font-bold text-zinc-400 mb-1"
              >
                Dica de Box / Modo de Uso Técnico
              </label>
              <textarea
                id="custom-prod-role"
                rows={2}
                value={draft.role}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, role: e.target.value }))
                }
                placeholder="Ex: Aplicar com aplicador de espuma à sombra, aguardar 2 minutos e lustrar com microfibra limpa."
                className="w-full px-3 py-2 rounded-lg bg-[#09090b] border border-[#27272a] text-xs sm:text-sm text-zinc-100 focus:outline-none focus:border-blue-500 resize-none"
              />
            </div>

            {formErrors.length > 0 && (
              <div
                role="alert"
                data-testid="add-product-validation-errors"
                className="p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-xs text-red-200 space-y-1"
              >
                {formErrors.map((err) => (
                  <div key={err} className="flex items-center gap-1.5 font-semibold">
                    <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                    <span>{err}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#27272a]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs sm:text-sm font-semibold text-zinc-200 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                data-testid="save-custom-product-btn"
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs sm:text-sm font-extrabold text-white transition-colors cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{initialProduct ? 'Salvar alterações' : 'Salvar em Produtos e Estoque'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>,
    document.body
  );
};
