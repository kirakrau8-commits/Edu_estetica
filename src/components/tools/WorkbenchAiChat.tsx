import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  AlertCircle,
  Trash2,
  X,
  MessageCircle,
  Loader2,
  PackageCheck,
  CheckCircle2,
  RotateCcw,
  Database,
  Sun,
  Moon,
  Building2,
  Save,
  Calculator,
  FileText,
} from 'lucide-react';
import {
  CustomDetailingProduct,
  detectAddProductIntent,
  finalizeCustomProduct,
  normalizeAiProductPayload,
} from '../../utils/customProductsLogic';
import {
  answerFromLocalKnowledgeBase,
  hasLocalKnowledgeBaseAnswer,
  normalizeChatHistoryForApi,
  parseBoldTextParts,
  postJsonWithPwaRetry,
} from '../../utils/assistantLogic';
import { resolveAssetPath } from '../../utils/assetPath';
import { ProductPackageImage } from '../ProductPackageImage';
import {
  buildLocalProntuarioFromPrompt,
  detectProntuarioPdfIntent,
  normalizeProntuarioData,
  ProntuarioData,
} from '../../utils/prontuarioLogic';
import { downloadProntuarioPdf } from '../../utils/prontuarioPdfGenerator';
import { ProntuarioPdfCard } from './ProntuarioPdfCard';
import { AssistantBusinessTools } from './AssistantBusinessTools';
import { ServiceReportWizard } from './ServiceReportWizard';
import {
  consumeNextOsNumber,
  loadStudioProfile,
  saveStudioProfile,
  StudioContactProfile,
} from '../../utils/studioProfileLogic';

export type ChatThemeMode = 'light' | 'dark';

const CHAT_THEME_STORAGE_KEY = 'edu_estetica_chat_theme_v1';

export interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
  isLocalFallback?: boolean;
  retryPrompt?: string;
  addedProduct?: CustomDetailingProduct;
  prontuario?: ProntuarioData;
  pdfAutoDownloaded?: boolean;
}

const STARTER_QUESTIONS = [
  'Gere um PDF de serviço sem dados pessoais; deixe campos não informados como “Não informado”.',
  'Posso misturar V-Mol com Izer?',
  'Qual EPI devo usar com este produto? Vou informar o nome e a diluição.',
  'O que fazer imediatamente se produto automotivo cair nos olhos ou na pele?',
  'Este produto pode ser usado nesta superfície? Diga o produto e o material do carro.',
  'Quanto tempo este produto pode agir nesta peça antes do enxágue?',
  'Como tirar chuva ácida de retrovisor?',
  'Diluição do Sintra Pro para teto?',
  "Adiciona Meguiar's Gold Class 473ml",
];

const SITE_COVER_BG_PATH =
  '/assets/aistudio/file_00000000e8fc820eb8528a094e8620cd_3be2ec68.png';

interface WorkbenchAiChatProps {
  mode: 'page' | 'floating';
  workshopMode?: boolean;
  customProducts?: CustomDetailingProduct[];
  onAddCustomProduct?: (product: CustomDetailingProduct) => void;
  onOpenInventory?: () => void;
}

const PER_ATTEMPT_TIMEOUT_MS = 12000;

function buildSafeLocalReply(
  prompt: string,
  customProducts: CustomDetailingProduct[]
): string {
  if (hasLocalKnowledgeBaseAnswer(prompt, customProducts)) {
    return (
      '⚠️ **Não consegui consultar a internet agora.** A orientação abaixo vem apenas da base local do app, não de uma busca atualizada na web.\n\n' +
      answerFromLocalKnowledgeBase(prompt, customProducts)
    );
  }
  return '⚠️ Não consegui acessar a IA nem consultar a internet agora, então não vou inventar uma resposta. Tente novamente quando a conexão voltar ou descreva a peça, o produto e a situação para eu orientar com o que estiver confirmado na base local.';
}

function getInitialChatTheme(): ChatThemeMode {
  try {
    const saved = localStorage.getItem(CHAT_THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'light';
}

const FormattedMessageText: React.FC<{ text: string; isDark: boolean }> = ({
  text,
  isDark,
}) => {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5">
      {lines.map((line, lineIdx) => {
        if (!line.trim()) {
          return <div key={lineIdx} className="h-1" />;
        }
        const segments = parseBoldTextParts(line);
        return (
          <p key={lineIdx} className="m-0">
            {segments.map((seg, segIdx) =>
              seg.bold ? (
                <strong
                  key={segIdx}
                  className={`font-extrabold ${isDark ? 'text-white' : 'text-black'}`}
                >
                  {seg.text}
                </strong>
              ) : seg.url ? (
                <a
                  key={segIdx}
                  href={seg.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`underline underline-offset-2 ${isDark ? 'text-sky-300' : 'text-blue-700'}`}
                >
                  {seg.text}
                </a>
              ) : (
                <React.Fragment key={segIdx}>{seg.text}</React.Fragment>
              )
            )}
          </p>
        );
      })}
    </div>
  );
};

export const WorkbenchAiChat: React.FC<WorkbenchAiChatProps> = ({
  mode,
  workshopMode = false,
  customProducts = [],
  onAddCustomProduct,
  onOpenInventory,
}) => {
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [businessToolsOpen, setBusinessToolsOpen] = useState<boolean>(false);
  const [serviceReportOpen, setServiceReportOpen] = useState<boolean>(false);
  const [chatTheme, setChatTheme] = useState<ChatThemeMode>(getInitialChatTheme);
  const [studioProfile, setStudioProfile] =
    useState<StudioContactProfile>(loadStudioProfile);
  const [contactEditorOpen, setContactEditorOpen] = useState<boolean>(false);
  const [contactDraft, setContactDraft] =
    useState<StudioContactProfile>(loadStudioProfile);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Olá! Pergunte sobre **diluições, produtos ou segurança** — ou peça para **gerar o Prontuário / Ordem de Serviço em PDF** com sua logo e contatos (em A4, 80mm ou 58mm)!',
    },
  ]);
  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingLabel, setLoadingLabel] = useState<string>('Respondendo...');
  const sendingRef = useRef<boolean>(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef<boolean>(true);

  const coverBgSrc = resolveAssetPath(SITE_COVER_BG_PATH);
  const isDark = chatTheme === 'dark';

  const openContactEditor = () => {
    setContactDraft(studioProfile);
    setContactEditorOpen(true);
  };

  const handleSaveContactProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = saveStudioProfile(contactDraft);
    setStudioProfile(saved);
    setContactEditorOpen(false);
  };

  const handleSelectChatTheme = (nextTheme: ChatThemeMode) => {
    setChatTheme(nextTheme);
    try {
      localStorage.setItem(CHAT_THEME_STORAGE_KEY, nextTheme);
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  // Lock background scroll and allow Escape to close when fullscreen drawer is open
  useEffect(() => {
    if (mode !== 'floating' || !drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mode, drawerOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, drawerOpen]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading || sendingRef.current) return;
    sendingRef.current = true;

    const userMsg: ChatMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historyPayload = normalizeChatHistoryForApi(messages, 8);

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const addIntent = detectAddProductIntent(trimmed);

    if (addIntent.isAddIntent && onAddCustomProduct) {
      setLoadingLabel(`Cadastrando "${addIntent.productQuery}"...`);
      try {
        const result = await postJsonWithPwaRetry<{
          product?: unknown;
          imageFound?: boolean;
          error?: string;
        }>(
          '/api/products/ai-draft',
          { query: addIntent.productQuery },
          {
            signal: controller.signal,
            perAttemptTimeoutMs: PER_ATTEMPT_TIMEOUT_MS,
            maxRetries: 1,
          }
        );

        if (!mountedRef.current) return;

        if (result.ok && result.data.product) {
          const draft = normalizeAiProductPayload(
            result.data.product,
            addIntent.productQuery
          );
          const finalized = finalizeCustomProduct(draft);
          onAddCustomProduct(finalized);

          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              role: 'assistant',
              text: `Pronto! Salvei **${finalized.brand} ${finalized.name} (${finalized.volume})** em Produtos e Estoque.`,
              addedProduct: finalized,
            },
          ]);
        } else {
          setMessages((prev) => [
            ...prev,
            {
              id: `local-prod-${Date.now()}`,
              role: 'assistant',
              text: `Não salvei **${addIntent.productQuery}**: não consegui confirmar uma ficha técnica confiável agora. O preenchimento automático pode inventar diluição, uso ou marca quando a API falha. Tente novamente mais tarde ou cadastre manualmente conferindo o rótulo e a ficha do fabricante.\n\n${result.data.error ? `Detalhe da API: ${result.data.error}` : 'A API não retornou uma ficha válida.'}`,
              isLocalFallback: true,
            },
          ]);
        }
      } finally {
        sendingRef.current = false;
        if (mountedRef.current) {
          setLoading(false);
          setLoadingLabel('Respondendo...');
        }
      }
      return;
    }

    const isPdfRequest = detectProntuarioPdfIntent(trimmed);
    setLoadingLabel(isPdfRequest ? 'Gerando Prontuário em PDF...' : 'Consultando a base e preparando a resposta...');
    try {
      const result = await postJsonWithPwaRetry<{
        reply?: string;
        prontuario?: unknown;
        error?: string;
      }>(
        '/api/assistant/chat',
        {
          message: trimmed,
          history: historyPayload,
          customProducts: customProducts.slice(0, 80).map((product) => ({
            brand: product.brand,
            name: product.name,
            areaId: product.areaId,
            dilution: product.dilution,
            quickAction: product.quickAction,
            whereToUse: product.whereToUse,
            role: product.role,
          })),
        },
        {
          signal: controller.signal,
          perAttemptTimeoutMs: 28000,
          maxRetries: isPdfRequest ? 1 : 0,
        }
      );

      if (!mountedRef.current) return;

      if (result.ok && (result.data.reply || result.data.prontuario)) {
        let normalizedProntuario: ProntuarioData | undefined;
        let autoDownloaded = false;

        if (result.data.prontuario) {
          const baseProntuario = normalizeProntuarioData(
            result.data.prontuario
          );
          const assignedOs = baseProntuario.numeroOS || consumeNextOsNumber();
          normalizedProntuario = {
            ...baseProntuario,
            numeroOS: assignedOs,
          };
          setStudioProfile(loadStudioProfile());
          try {
            await downloadProntuarioPdf(normalizedProntuario, {
              format: 'a4',
              studio: studioProfile,
            });
            autoDownloaded = true;
          } catch (pdfErr) {
            console.warn('Auto-download PDF falhou, botão manual disponível:', pdfErr);
          }
        }

        const fallbackConfirmText = normalizedProntuario
          ? `Prontuário em PDF gerado para **${normalizedProntuario.cliente}** (${normalizedProntuario.veiculo}).`
          : '';

        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: result.data.reply || fallbackConfirmText,
            prontuario: normalizedProntuario,
            pdfAutoDownloaded: autoDownloaded,
          },
        ]);
      } else if (isPdfRequest) {
        // Offline / installed Chrome PWA fallback: still builds and downloads the real PDF strictly from user input!
        const baseLocal = buildLocalProntuarioFromPrompt(
          trimmed,
          historyPayload,
          customProducts
        );
        const localProntuario: ProntuarioData = {
          ...baseLocal,
          numeroOS: baseLocal.numeroOS || consumeNextOsNumber(),
        };
        const latestProfile = loadStudioProfile();
        setStudioProfile(latestProfile);
        let autoDownloaded = false;
        try {
          await downloadProntuarioPdf(localProntuario, {
            format: 'a4',
            studio: latestProfile,
          });
          autoDownloaded = true;
        } catch (pdfErr) {
          console.warn('Auto-download PDF local falhou:', pdfErr);
        }

        const clientLabel =
          localProntuario.cliente !== 'Não informado'
            ? `para **${localProntuario.cliente}**`
            : 'do serviço';
        const vehicleLabel =
          localProntuario.veiculo !== 'Não informado'
            ? ` (${localProntuario.veiculo})`
            : '';

        setMessages((prev) => [
          ...prev,
          {
            id: `local-pdf-${Date.now()}`,
            role: 'assistant',
            text: `Prontuário em PDF gerado ${clientLabel}${vehicleLabel} (OS ${localProntuario.numeroOS}). Escolha **A4 Completo**, **80mm** ou **58mm** abaixo.`,
            isLocalFallback: true,
            prontuario: localProntuario,
            pdfAutoDownloaded: autoDownloaded,
          },
        ]);
      } else {
        // Offline fallback is conservative: never map an unknown question to an unrelated topic.
        const statusExplanation = result.status === 429
          ? 'O Google/Gemini recusou a solicitação por limite de uso ou quota (HTTP 429). A chave está configurada, mas o proprietário do projeto precisa verificar quota e limites no Google AI Studio/Cloud.'
          : result.status === 403
          ? 'A API recusou a chave ou a permissão (HTTP 403). O proprietário precisa revisar a credencial e as permissões no Google AI Studio/Cloud.'
          : result.status === 504
          ? 'A chamada ao Gemini excedeu o tempo limite do servidor (HTTP 504). A busca atual pode estar lenta ou indisponível.'
          : result.data.error || 'A resposta do servidor não pôde ser validada.';
        const localReply = `${statusExplanation}\n\n${buildSafeLocalReply(trimmed, customProducts)}`;
        setMessages((prev) => [
          ...prev,
          {
            id: `local-${Date.now()}`,
            role: 'assistant',
            text: localReply,
            isLocalFallback: true,
            retryPrompt: trimmed,
          },
        ]);
      }
    } catch (error) {
      if (mountedRef.current && !controller.signal.aborted) {
        const localReply = `Não consegui concluir a consulta ao servidor. Isso não confirma que a internet do seu aparelho esteja offline; o backend Gemini pode estar indisponível ou ter excedido o tempo de resposta.\n\n${buildSafeLocalReply(trimmed, customProducts)}`;
        setMessages((prev) => [
          ...prev,
          {
            id: `local-error-${Date.now()}`,
            role: 'assistant',
            text: localReply,
            isLocalFallback: true,
            retryPrompt: trimmed,
          },
        ]);
        console.warn('[Assistente IA] Fallback local após erro inesperado:', error);
      }
    } finally {
      sendingRef.current = false;
      if (mountedRef.current) {
        setLoading(false);
        setLoadingLabel('Respondendo...');
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleClear = () => {
    abortRef.current?.abort();
    setLoading(false);
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: 'Conversa limpa! Mande sua dúvida curta ou peça para cadastrar um produto.',
      },
    ]);
  };

  const bubbleTextSize = workshopMode
    ? 'text-[18px] sm:text-[19px] leading-[1.6]'
    : 'text-[16px] sm:text-[17px] leading-[1.6]';

  const renderChatBody = (isFullscreenOverlay: boolean) => (
    <div
      data-chat-theme={chatTheme}
      className={`flex flex-col ${
        isFullscreenOverlay
          ? 'h-full w-full rounded-none border-0'
          : 'h-[calc(100dvh-8.5rem)] min-h-[560px] rounded-2xl border border-[#27272a]'
      } ${isDark ? 'bg-[#09090b]' : 'bg-white'} overflow-hidden transition-colors`}
    >
      {/* Top Bar */}
      <div
        className={`px-3.5 sm:px-6 ${
          isFullscreenOverlay
            ? 'pt-[max(0.75rem,env(safe-area-inset-top))] pb-3'
            : 'py-3'
        } border-b flex items-center justify-between gap-2 shrink-0 ${
          isDark
            ? 'border-zinc-800 bg-[#0d0d12]'
            : 'border-zinc-200 bg-white'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 border ${
              isDark
                ? 'bg-blue-600/20 border-blue-500/50'
                : 'bg-blue-50 border-blue-300'
            }`}
          >
            <Bot
              className={`w-5 h-5 ${isDark ? 'text-blue-400' : 'text-blue-700'}`}
            />
          </div>
          <div className="min-w-0">
            <div
              className={`text-sm sm:text-lg font-extrabold truncate ${
                isDark ? 'text-zinc-100' : 'text-zinc-950'
              }`}
            >
              Assistente IA
            </div>
            <div
              className={`text-[11px] sm:text-sm truncate ${
                isDark ? 'text-zinc-400' : 'text-zinc-600'
              }`}
            >
              Respostas completas, com limites e fontes claras
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Light / Dark Mode Switcher */}
          <div
            role="group"
            aria-label="Escolher modo claro ou escuro do chat"
            className={`inline-flex items-center p-0.5 rounded-xl border ${
              isDark
                ? 'bg-zinc-900 border-zinc-700'
                : 'bg-zinc-100 border-zinc-300'
            }`}
          >
            <button
              type="button"
              onClick={() => handleSelectChatTheme('light')}
              aria-pressed={!isDark}
              aria-label="Modo claro do chat"
              data-testid="chat-theme-light-btn"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                !isDark
                  ? 'bg-white text-zinc-950 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>Claro</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectChatTheme('dark')}
              aria-pressed={isDark}
              aria-label="Modo escuro do chat"
              data-testid="chat-theme-dark-btn"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                isDark
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-zinc-700 hover:text-zinc-950'
              }`}
            >
              <Moon className="w-3.5 h-3.5 shrink-0" />
              <span>Escuro</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setBusinessToolsOpen((current) => !current)}
            title="Abrir gestão rápida"
            aria-label="Abrir gestão rápida do assistente"
            aria-expanded={businessToolsOpen}
            data-testid="assistant-business-tools-btn"
            className={`inline-flex items-center gap-1.5 p-2 sm:px-3 sm:py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer border ${
              businessToolsOpen
                ? 'bg-blue-700 text-white border-blue-700'
                : isDark
                ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border-zinc-700'
                : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-900 border-zinc-300'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span className="hidden sm:inline">Gestão rápida</span>
          </button>

          <button
            type="button"
            onClick={() => setServiceReportOpen(true)}
            title="Preencher e gerar relatório do serviço em PDF"
            aria-label="Gerar relatório do serviço"
            data-testid="open-service-report-btn"
            className={`inline-flex items-center gap-1.5 p-2 sm:px-3 sm:py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer border ${
              isDark
                ? 'bg-emerald-900/40 hover:bg-emerald-900/70 text-emerald-100 border-emerald-800'
                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-200'
            }`}
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Relatório do serviço</span>
          </button>

          <button
            type="button"
            onClick={openContactEditor}
            title="Configurar dados da estética para sair no PDF"
            aria-label="Configurar dados de contato para o PDF"
            data-testid="open-studio-contact-btn"
            className={`inline-flex items-center gap-1.5 p-2 sm:px-3 sm:py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
              isDark
                ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700'
                : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-900 border border-zinc-300'
            }`}
          >
            <Building2 className="w-4 h-4 text-red-500 shrink-0" />
            <span className="hidden lg:inline">Meus Dados PDF</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            title="Limpar conversa"
            aria-label="Limpar conversa do Assistente IA"
            className={`inline-flex items-center gap-1.5 p-2 sm:px-3 sm:py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
              isDark
                ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100'
                : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-900 border border-zinc-300'
            }`}
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden md:inline">Limpar</span>
          </button>

          {isFullscreenOverlay && (
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Fechar Assistente IA"
              className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs sm:text-sm font-extrabold cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">Fechar</span>
            </button>
          )}
        </div>
      </div>

      {/* Starter Quick Chips */}
      <div
        className={`px-4 sm:px-6 py-2.5 border-b flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0 ${
          isDark
            ? 'border-zinc-800 bg-[#101015]'
            : 'border-zinc-300 bg-zinc-100'
        }`}
      >
        <Sparkles
          className={`w-4 h-4 shrink-0 ${
            isDark ? 'text-amber-400' : 'text-amber-600'
          }`}
        />
        {STARTER_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={loading}
            onClick={() => sendMessage(q)}
            className={`px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 shadow-xs transition-colors ${
              isDark
                ? 'bg-[#18181b] border-zinc-700 hover:border-blue-500 text-zinc-100 hover:bg-zinc-800'
                : 'bg-white border-zinc-300 hover:border-blue-600 hover:bg-blue-50 text-zinc-950'
            }`}
          >
            {q}
          </button>
        ))}
      </div>

      {businessToolsOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/60 px-2 py-4 sm:px-6 sm:py-8"
          role="dialog"
          aria-modal="true"
          aria-label="Gestão rápida da estética"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setBusinessToolsOpen(false);
          }}
        >
          <div className="w-full max-w-3xl">
            <AssistantBusinessTools isDark={isDark} onClose={() => setBusinessToolsOpen(false)} />
          </div>
        </div>
      )}

      {/* Messages Feed with Site Cover Photo Background + Adaptive Light/Dark Wash */}
      <div
        className={`relative flex-1 min-h-0 overflow-hidden ${
          isDark ? 'bg-[#050507]' : 'bg-zinc-200'
        }`}
      >
        {/* Site Cover Photo Layer */}
        <img
          src={coverBgSrc}
          alt=""
          aria-hidden="true"
          data-testid="assistant-bg-cover"
          className={`pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center ${
            isDark ? 'opacity-35' : 'opacity-40'
          }`}
        />
        {/* Adaptive Translucent Wash */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${
            isDark
              ? 'from-black/75 via-zinc-950/70 to-black/80'
              : 'from-white/75 via-zinc-100/70 to-white/80'
          }`}
        />

        {/* Scrollable Messages */}
        <div
          ref={scrollRef}
          data-testid={isFullscreenOverlay ? 'floating-ai-messages' : 'page-ai-messages'}
          className="relative z-10 h-full overflow-y-auto px-4 sm:px-6 py-5 space-y-4 max-w-4xl mx-auto"
        >
          {messages.map((msg) => {
            const bubbleColorClasses =
              msg.role === 'user'
                ? isDark
                  ? 'bg-blue-700/95 border-2 border-blue-400/75 text-white font-bold'
                  : 'bg-sky-100/95 border-2 border-sky-400 text-slate-950 font-bold'
                : msg.isError
                ? isDark
                  ? 'bg-red-950/90 border-2 border-red-500/70 text-red-100 font-semibold'
                  : 'bg-red-50/95 border-2 border-red-400 text-red-950 font-semibold'
                : isDark
                ? 'bg-[#18181b]/95 border-2 border-zinc-700 text-zinc-100 font-medium'
                : 'bg-white/95 border-2 border-zinc-300 text-zinc-950 font-medium';

            return (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[92%] sm:max-w-[82%] rounded-2xl px-4 sm:px-5 py-3.5 shadow-md ${bubbleTextSize} ${bubbleColorClasses}`}
                >
                  {msg.isError && (
                    <div
                      className={`flex items-center gap-2 text-sm sm:text-base font-extrabold mb-1.5 ${
                        isDark ? 'text-red-300' : 'text-red-900'
                      }`}
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>Aviso do Assistente</span>
                    </div>
                  )}
                  {msg.isLocalFallback && (
                    <div
                      className={`flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider mb-1.5 ${
                        isDark ? 'text-amber-400' : 'text-amber-800'
                      }`}
                    >
                      <Database className="w-3.5 h-3.5 shrink-0" />
                      <span>Base Técnica do App</span>
                    </div>
                  )}

                  <FormattedMessageText
                    text={msg.text}
                    isDark={isDark && msg.role !== 'user' ? true : isDark}
                  />

                  {msg.retryPrompt && (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => sendMessage(msg.retryPrompt!)}
                      className={`mt-3 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                        isDark
                          ? 'bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-600'
                          : 'bg-zinc-900 hover:bg-zinc-800 text-white'
                      }`}
                    >
                      <RotateCcw className="w-4 h-4 shrink-0" />
                      <span>Tentar novamente</span>
                    </button>
                  )}

                  {msg.addedProduct && (
                    <div
                      data-testid="ai-added-product-card"
                      className={`mt-3.5 p-3.5 rounded-xl border-2 space-y-3 whitespace-normal ${
                        isDark
                          ? 'bg-[#0f0f13] border-emerald-500/75 text-zinc-100'
                          : 'bg-zinc-50 border-emerald-500 text-zinc-950'
                      }`}
                    >
                      <div
                        className={`flex items-center gap-2 text-xs sm:text-sm font-extrabold ${
                          isDark ? 'text-emerald-400' : 'text-emerald-800'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Salvo em Produtos e Estoque</span>
                      </div>
                      <div className="flex items-start gap-3">
                        <ProductPackageImage
                          src={msg.addedProduct.imagePath}
                          brand={msg.addedProduct.brand}
                          productName={msg.addedProduct.name}
                          volume={msg.addedProduct.volume}
                          packageType={msg.addedProduct.packageType}
                          accentColor={msg.addedProduct.bottleStyle.labelAccent}
                          variant="thumb"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div
                            className={`text-sm sm:text-base font-extrabold leading-snug ${
                              isDark ? 'text-zinc-100' : 'text-zinc-950'
                            }`}
                          >
                            {msg.addedProduct.brand} {msg.addedProduct.name}{' '}
                            <span
                              className={`font-mono font-semibold ${
                                isDark ? 'text-zinc-400' : 'text-zinc-700'
                              }`}
                            >
                              ({msg.addedProduct.volume})
                            </span>
                          </div>
                          <div
                            className={`text-xs sm:text-sm font-mono font-bold ${
                              isDark ? 'text-amber-400' : 'text-amber-800'
                            }`}
                          >
                            {msg.addedProduct.phLabel} · {msg.addedProduct.dilution}
                          </div>
                          <p
                            className={`text-sm leading-snug ${
                              isDark ? 'text-zinc-300' : 'text-zinc-900'
                            }`}
                          >
                            {msg.addedProduct.quickAction}
                          </p>
                        </div>
                      </div>
                      {onOpenInventory && (
                        <button
                          type="button"
                          onClick={() => {
                            if (isFullscreenOverlay) setDrawerOpen(false);
                            onOpenInventory();
                          }}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-sm font-extrabold text-white transition-colors cursor-pointer"
                        >
                          <PackageCheck className="w-4 h-4" />
                          <span>Ver no Controle de Estoque</span>
                        </button>
                      )}
                    </div>
                  )}
                  {msg.prontuario && (
                    <ProntuarioPdfCard
                      prontuario={msg.prontuario}
                      studioProfile={studioProfile}
                      isDark={isDark}
                      autoDownloaded={msg.pdfAutoDownloaded}
                      onEditStudioProfile={openContactEditor}
                    />
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex justify-start">
              <div
                className={`inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl border-2 shadow-md text-base font-bold ${
                  isDark
                    ? 'bg-[#18181b]/95 border-zinc-700 text-zinc-100'
                    : 'bg-white/95 border-zinc-300 text-zinc-950'
                }`}
              >
                <Loader2
                  className={`w-5 h-5 animate-spin ${
                    isDark ? 'text-blue-400' : 'text-blue-700'
                  }`}
                />
                <span>{loadingLabel}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input Composer */}
      <form
        onSubmit={handleSubmit}
        className={`px-4 sm:px-6 ${
          isFullscreenOverlay
            ? 'pt-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]'
            : 'py-3.5'
        } border-t flex items-center gap-2.5 shrink-0 ${
          isDark
            ? 'border-zinc-800 bg-[#0d0d12]'
            : 'border-zinc-300 bg-zinc-100'
        }`}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          aria-label="Perguntar, cadastrar produto ou gerar Prontuário PDF no Assistente IA"
          placeholder="Pergunte, cadastre produto ou peça um PDF pro cliente..."
          className={`flex-1 min-w-0 px-4 py-3.5 text-base font-semibold rounded-xl border-2 focus:outline-none shadow-xs ${
            isDark
              ? 'bg-[#18181b] border-zinc-700 focus:border-blue-500 text-zinc-100 placeholder:text-zinc-400'
              : 'bg-white border-zinc-300 focus:border-blue-600 text-zinc-950 placeholder:text-zinc-600'
          }`}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Enviar mensagem ao Assistente IA"
          className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-blue-700 hover:bg-blue-600 disabled:opacity-45 text-base font-extrabold text-white transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0 shadow-sm"
        >
          <Send className="w-5 h-5" />
          <span className="hidden sm:inline">Enviar</span>
        </button>
      </form>

      {/* Studio Contact Profile Editor Modal (saved in localStorage for every PDF) */}
      {contactEditorOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Meus Dados de Contato para o PDF"
          data-testid="studio-contact-modal"
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSaveContactProfile}
            className={`w-full max-w-lg rounded-2xl border-2 shadow-2xl overflow-hidden ${
              isDark
                ? 'bg-[#111218] border-zinc-700 text-zinc-100'
                : 'bg-white border-zinc-300 text-zinc-950'
            }`}
          >
            <div
              className={`px-5 py-3.5 border-b flex items-center justify-between ${
                isDark
                  ? 'bg-[#09090b] border-zinc-800'
                  : 'bg-zinc-950 border-zinc-800 text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Building2 className="w-5 h-5 text-red-500" />
                <div>
                  <h3 className="text-base font-extrabold text-white m-0">
                    Meus Dados no PDF
                  </h3>
                  <p className="text-xs text-zinc-400 m-0">
                    Saem automaticamente em todos os PDFs (A4, 80mm e 58mm)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setContactEditorOpen(false)}
                aria-label="Fechar editor de contatos"
                className="p-1.5 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3 max-h-[70dvh] overflow-y-auto">
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">
                  Nome da Estética
                </label>
                <input
                  type="text"
                  value={contactDraft.nomeEstetica}
                  onChange={(e) =>
                    setContactDraft((d) => ({ ...d, nomeEstetica: e.target.value }))
                  }
                  placeholder="Edu Estética Automotiva"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold ${
                    isDark
                      ? 'bg-zinc-900 border-zinc-700 text-white'
                      : 'bg-zinc-50 border-zinc-300 text-zinc-950'
                  }`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">
                    WhatsApp / Telefone
                  </label>
                  <input
                    type="text"
                    data-testid="studio-input-whatsapp"
                    value={contactDraft.whatsapp}
                    onChange={(e) =>
                      setContactDraft((d) => ({ ...d, whatsapp: e.target.value }))
                    }
                    placeholder="(62) 99118-0436"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold ${
                      isDark
                        ? 'bg-zinc-900 border-zinc-700 text-white'
                        : 'bg-zinc-50 border-zinc-300 text-zinc-950'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">
                    Instagram
                  </label>
                  <input
                    type="text"
                    data-testid="studio-input-instagram"
                    value={contactDraft.instagram}
                    onChange={(e) =>
                      setContactDraft((d) => ({ ...d, instagram: e.target.value }))
                    }
                    placeholder="@eduesteticaautomotiva"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold ${
                      isDark
                        ? 'bg-zinc-900 border-zinc-700 text-white'
                        : 'bg-zinc-50 border-zinc-300 text-zinc-950'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">
                  Endereço / Bairro / Cidade
                </label>
                <input
                  type="text"
                  data-testid="studio-input-endereco"
                  value={contactDraft.endereco}
                  onChange={(e) =>
                    setContactDraft((d) => ({ ...d, endereco: e.target.value }))
                  }
                  placeholder="Rua ..., Bairro - Cidade/UF"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold ${
                    isDark
                      ? 'bg-zinc-900 border-zinc-700 text-white'
                      : 'bg-zinc-50 border-zinc-300 text-zinc-950'
                  }`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">
                    Chave Pix (opcional)
                  </label>
                  <input
                    type="text"
                    data-testid="studio-input-pix"
                    value={contactDraft.chavePix}
                    onChange={(e) =>
                      setContactDraft((d) => ({ ...d, chavePix: e.target.value }))
                    }
                    placeholder="CPF, CNPJ, celular ou e-mail"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold ${
                      isDark
                        ? 'bg-zinc-900 border-zinc-700 text-white'
                        : 'bg-zinc-50 border-zinc-300 text-zinc-950'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">
                    Próxima OS (#)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={contactDraft.proximoNumeroOS}
                    onChange={(e) =>
                      setContactDraft((d) => ({
                        ...d,
                        proximoNumeroOS: Math.max(1, Number(e.target.value) || 1),
                      }))
                    }
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold ${
                      isDark
                        ? 'bg-zinc-900 border-zinc-700 text-white'
                        : 'bg-zinc-50 border-zinc-300 text-zinc-950'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">
                  Mensagem de Rodapé
                </label>
                <input
                  type="text"
                  value={contactDraft.mensagemRodape}
                  onChange={(e) =>
                    setContactDraft((d) => ({ ...d, mensagemRodape: e.target.value }))
                  }
                  placeholder="Obrigado pela preferência!"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold ${
                    isDark
                      ? 'bg-zinc-900 border-zinc-700 text-white'
                      : 'bg-zinc-50 border-zinc-300 text-zinc-950'
                  }`}
                />
              </div>
            </div>

            <div
              className={`px-5 py-3.5 border-t flex items-center justify-end gap-2 ${
                isDark
                  ? 'bg-zinc-950 border-zinc-800'
                  : 'bg-zinc-50 border-zinc-200'
              }`}
            >
              <button
                type="button"
                onClick={() => setContactEditorOpen(false)}
                className={`px-4 py-2 rounded-xl text-sm font-bold cursor-pointer ${
                  isDark
                    ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                    : 'bg-zinc-200 hover:bg-zinc-300 text-zinc-900'
                }`}
              >
                Cancelar
              </button>
              <button
                type="submit"
                data-testid="save-studio-contact-btn"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-sm font-extrabold text-white cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Salvar Dados</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );

  const serviceReportWizard = (
    <ServiceReportWizard
      isOpen={serviceReportOpen}
      isDark={isDark}
      customProducts={customProducts}
      studioProfile={studioProfile}
      onAddCustomProduct={onAddCustomProduct}
      onClose={() => setServiceReportOpen(false)}
    />
  );

  if (mode === 'page') {
    return <>{serviceReportWizard}<div className="w-full">{renderChatBody(false)}</div></>;
  }

  return (
    <>
      {serviceReportWizard}
      {drawerOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Assistente IA em Tela Cheia"
          data-testid="floating-ai-chat-panel"
          className={`fixed inset-0 z-50 w-screen h-[100dvh] ${
            isDark ? 'bg-[#09090b]' : 'bg-white'
          }`}
        >
          {renderChatBody(true)}
        </div>
      ) : (
        <div className="fixed bottom-4 right-4 z-40">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            data-testid="open-floating-ai-chat-btn"
            aria-label="Abrir Assistente Rápido de Bancada (Chat IA)"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-sm font-extrabold shadow-xl border border-blue-400/60 transition-all cursor-pointer"
          >
            <MessageCircle className="w-5 h-5 shrink-0" />
            <span>Assistente IA</span>
          </button>
        </div>
      )}
    </>
  );
};
