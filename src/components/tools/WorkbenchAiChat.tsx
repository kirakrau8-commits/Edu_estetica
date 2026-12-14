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
} from 'lucide-react';
import {
  buildLocalProductDraft,
  CustomDetailingProduct,
  detectAddProductIntent,
  finalizeCustomProduct,
  normalizeAiProductPayload,
} from '../../utils/customProductsLogic';
import {
  answerFromLocalKnowledgeBase,
  normalizeChatHistoryForApi,
  parseBoldTextParts,
  postJsonWithPwaRetry,
} from '../../utils/assistantLogic';
import { resolveAssetPath } from '../../utils/assetPath';
import { ProductPackageImage } from '../ProductPackageImage';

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
}

const STARTER_QUESTIONS = [
  'Posso misturar V-Mol com Izer?',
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
  const [chatTheme, setChatTheme] = useState<ChatThemeMode>(getInitialChatTheme);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Olá! Pergunte sobre **diluições, produtos de qualquer marca ou segurança** — respondo curto e direto. Também posso adicionar produtos no estoque para você!',
    },
  ]);
  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingLabel, setLoadingLabel] = useState<string>('Respondendo...');
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef<boolean>(true);

  const coverBgSrc = resolveAssetPath(SITE_COVER_BG_PATH);
  const isDark = chatTheme === 'dark';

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
    if (!trimmed || loading) return;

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
          // Seamless local fallback so installed Chrome PWAs (or offline/static installs) STILL add any product!
          const { draft } = buildLocalProductDraft(addIntent.productQuery);
          const finalized = finalizeCustomProduct(draft);
          onAddCustomProduct(finalized);

          setMessages((prev) => [
            ...prev,
            {
              id: `local-prod-${Date.now()}`,
              role: 'assistant',
              text: `Pronto! Salvei **${finalized.brand} ${finalized.name} (${finalized.volume})** em Produtos e Estoque usando a base técnica do app.`,
              isLocalFallback: true,
              addedProduct: finalized,
            },
          ]);
        }
      } finally {
        if (mountedRef.current) {
          setLoading(false);
          setLoadingLabel('Respondendo...');
        }
      }
      return;
    }

    setLoadingLabel('Respondendo...');
    try {
      const result = await postJsonWithPwaRetry<{
        reply?: string;
        error?: string;
      }>(
        '/api/assistant/chat',
        {
          message: trimmed,
          history: historyPayload,
        },
        {
          signal: controller.signal,
          perAttemptTimeoutMs: PER_ATTEMPT_TIMEOUT_MS,
          maxRetries: 1,
        }
      );

      if (!mountedRef.current) return;

      if (result.ok && result.data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: result.data.reply!,
          },
        ]);
      } else {
        // Seamless local technical assistant fallback: guarantees the assistant NEVER stops working when installed via Chrome PWA
        const localReply = answerFromLocalKnowledgeBase(trimmed, customProducts);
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
    } finally {
      if (mountedRef.current) {
        setLoading(false);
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
              Respostas curtas e diretas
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
          aria-label="Perguntar ou pedir para adicionar produto ao Assistente IA"
          placeholder="Digite sua dúvida ou produto..."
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
    </div>
  );

  if (mode === 'page') {
    return <div className="w-full">{renderChatBody(false)}</div>;
  }

  return (
    <>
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
