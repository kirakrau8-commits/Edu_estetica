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
} from 'lucide-react';
import {
  CustomDetailingProduct,
  detectAddProductIntent,
  finalizeCustomProduct,
  normalizeAiProductPayload,
} from '../../utils/customProductsLogic';
import {
  answerFromLocalKnowledgeBase,
  isBackendUnavailableResponse,
  normalizeChatHistoryForApi,
} from '../../utils/assistantLogic';
import { ProductPackageImage } from '../ProductPackageImage';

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
  "Adiciona o Meguiar's Gold Class 473ml no estoque",
  'Posso misturar V-Mol com Izer no mesmo borrifador?',
  'Como tirar chuva ácida de retrovisor sem risco?',
  'Qual diluição do Sintra Pro para limpar forro de teto?',
];

interface WorkbenchAiChatProps {
  mode: 'page' | 'floating';
  workshopMode?: boolean;
  customProducts?: CustomDetailingProduct[];
  onAddCustomProduct?: (product: CustomDetailingProduct) => void;
  onOpenInventory?: () => void;
}

const FETCH_TIMEOUT_MS = 25000;

export const WorkbenchAiChat: React.FC<WorkbenchAiChatProps> = ({
  mode,
  workshopMode = false,
  customProducts = [],
  onAddCustomProduct,
  onOpenInventory,
}) => {
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Fala, detailer! Sou o Assistente Rápido de Bancada da Edu Estética Automotiva. Pergunte sobre combinações seguras e diluições de qualquer marca — ou peça para eu cadastrar qualquer produto novo (ex: "Adiciona o 3M Auto Brilho 500ml no estoque") que já salvo com ficha completa e imagem!',
    },
  ]);
  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingLabel, setLoadingLabel] = useState<string>('Consultando base técnica...');
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef<boolean>(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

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
    const timeoutId = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    const addIntent = detectAddProductIntent(trimmed);

    if (addIntent.isAddIntent && onAddCustomProduct) {
      setLoadingLabel(`Pesquisando ficha técnica e imagem de "${addIntent.productQuery}"...`);
      try {
        const res = await fetch('/api/products/ai-draft', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: addIntent.productQuery }),
          signal: controller.signal,
        });

        const contentType = res.headers.get('content-type');
        const data = (await res.json().catch(() => ({}))) as {
          product?: unknown;
          imageFound?: boolean;
          error?: string;
        };

        if (!mountedRef.current) return;

        if (isBackendUnavailableResponse(res.status, contentType, Boolean(data.error))) {
          setMessages((prev) => [
            ...prev,
            {
              id: `e-${Date.now()}`,
              role: 'assistant',
              text:
                'O preenchimento automático por IA precisa do servidor ativo (esta versão está rodando em modo offline/estático). Você pode cadastrar o produto manualmente clicando em "+ Adicionar Produto" na aba Produtos ou Estoque.',
              isError: true,
              retryPrompt: trimmed,
            },
          ]);
        } else if (!res.ok || !data.product) {
          setMessages((prev) => [
            ...prev,
            {
              id: `e-${Date.now()}`,
              role: 'assistant',
              text:
                data.error ||
                'Não foi possível cadastrar o produto pela IA agora. Tente novamente ou use o botão "+ Adicionar Produto" em Produtos/Estoque.',
              isError: true,
              retryPrompt: trimmed,
            },
          ]);
        } else {
          const draft = normalizeAiProductPayload(data.product, addIntent.productQuery);
          const finalized = finalizeCustomProduct(draft);
          onAddCustomProduct(finalized);

          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              role: 'assistant',
              text: `Pronto! Adicionei ${finalized.brand} ${finalized.name} (${finalized.volume}) na aba Produtos e no seu Controle de Estoque com ficha técnica completa${
                data.imageFound ? ' e foto do produto' : ' e embalagem estilizada'
              }.`,
              addedProduct: finalized,
            },
          ]);
        }
      } catch {
        if (!mountedRef.current) return;
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            text: 'Tempo esgotado ou sem conexão ao cadastrar o produto pela IA. Tente novamente ou cadastre manualmente em Produtos/Estoque.',
            isError: true,
            retryPrompt: trimmed,
          },
        ]);
      } finally {
        window.clearTimeout(timeoutId);
        if (mountedRef.current) {
          setLoading(false);
          setLoadingLabel('Consultando base técnica...');
        }
      }
      return;
    }

    setLoadingLabel('Consultando base técnica...');
    try {
      const res = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
        }),
        signal: controller.signal,
      });

      const contentType = res.headers.get('content-type');
      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!mountedRef.current) return;

      if (res.ok && data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: data.reply!,
          },
        ]);
      } else if (isBackendUnavailableResponse(res.status, contentType, Boolean(data.error))) {
        const localReply = answerFromLocalKnowledgeBase(trimmed, customProducts);
        setMessages((prev) => [
          ...prev,
          {
            id: `local-${Date.now()}`,
            role: 'assistant',
            text: localReply,
            isLocalFallback: true,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            text:
              data.error ||
              'Não foi possível obter resposta do Assistente IA no momento. Tente novamente.',
            isError: true,
            retryPrompt: trimmed,
          },
        ]);
      }
    } catch {
      if (!mountedRef.current) return;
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
    } finally {
      window.clearTimeout(timeoutId);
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
        text: 'Conversa limpa! Mande sua dúvida técnica de qualquer marca ou peça para eu adicionar um novo produto em Produtos e Estoque.',
      },
    ]);
  };

  const renderChatBody = (isFloating: boolean) => (
    <div
      className={`flex flex-col ${
        isFloating ? 'h-[470px]' : 'h-[620px]'
      } rounded-2xl bg-[#09090b] border border-[#27272a] overflow-hidden`}
    >
      {/* Top Bar */}
      <div className="px-4 py-3 border-b border-[#27272a] bg-[#101014] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/40 flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4 text-blue-400" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-extrabold text-zinc-100 truncate">
              Assistente Rápido de Bancada (IA)
            </div>
            <div className="text-[11px] text-zinc-400 truncate">
              Dúvidas técnicas multimarcas + cadastro automático no estoque
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleClear}
            title="Limpar conversa"
            aria-label="Limpar conversa do Assistente IA"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          {isFloating && (
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Fechar Mini-Chat IA"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Starter Quick Chips */}
      <div className="px-3.5 py-2.5 border-b border-[#27272a]/80 bg-[#0d0d11] flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
        <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        {STARTER_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={loading}
            onClick={() => sendMessage(q)}
            className="px-2.5 py-1 rounded-lg bg-[#18181b] border border-[#27272a] hover:border-blue-500/60 text-[11px] font-semibold text-zinc-300 hover:text-zinc-100 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Messages Feed */}
      <div
        ref={scrollRef}
        data-testid={isFloating ? 'floating-ai-messages' : 'page-ai-messages'}
        className="flex-1 overflow-y-auto p-4 space-y-3"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${
              msg.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white font-medium'
                  : msg.isError
                  ? 'bg-red-950/40 border border-red-500/40 text-red-200'
                  : 'bg-[#18181b] border border-[#27272a] text-zinc-200'
              }`}
            >
              {msg.isError && (
                <div className="flex items-center gap-1.5 font-bold text-red-300 mb-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Aviso do Assistente</span>
                </div>
              )}
              {msg.isLocalFallback && (
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-400 mb-1.5">
                  <Database className="w-3 h-3 shrink-0" />
                  <span>Base Técnica Local do App</span>
                </div>
              )}
              <div>{msg.text}</div>

              {msg.retryPrompt && (
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => sendMessage(msg.retryPrompt!)}
                  className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-600/70 text-[11px] font-bold text-zinc-100 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RotateCcw className="w-3 h-3 shrink-0" />
                  <span>Tentar novamente</span>
                </button>
              )}

              {msg.addedProduct && (
                <div
                  data-testid="ai-added-product-card"
                  className="mt-3 p-3 rounded-xl bg-[#09090b] border border-emerald-500/40 space-y-2.5 whitespace-normal"
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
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
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="text-xs font-extrabold text-zinc-100 leading-snug">
                        {msg.addedProduct.brand} {msg.addedProduct.name}{' '}
                        <span className="text-zinc-400 font-mono font-normal">
                          ({msg.addedProduct.volume})
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-amber-400">
                        {msg.addedProduct.phLabel} · {msg.addedProduct.dilution}
                      </div>
                      <p className="text-[11px] text-zinc-300 leading-snug">
                        {msg.addedProduct.quickAction}
                      </p>
                      <p className="text-[11px] text-zinc-400 leading-snug">
                        <strong className="text-zinc-300">Onde usar:</strong>{' '}
                        {msg.addedProduct.whereToUse}
                      </p>
                    </div>
                  </div>
                  {onOpenInventory && (
                    <button
                      type="button"
                      onClick={() => {
                        if (isFloating) setDrawerOpen(false);
                        onOpenInventory();
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-[11px] font-extrabold text-white transition-colors cursor-pointer"
                    >
                      <PackageCheck className="w-3.5 h-3.5" />
                      <span>Ver no Controle de Estoque</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#18181b] border border-[#27272a] text-xs text-zinc-300">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-400" />
              <span>{loadingLabel}</span>
            </div>
          </div>
        )}
      </div>

      {/* Input Composer */}
      <form
        onSubmit={handleSubmit}
        className="p-3 border-t border-[#27272a] bg-[#101014] flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          aria-label="Perguntar ou pedir para adicionar produto ao Assistente IA"
          placeholder='Ex: "Adiciona o 3M Auto Brilho 500ml" ou tire sua dúvida...'
          className={`flex-1 min-w-0 px-3.5 ${
            workshopMode ? 'py-3 text-sm' : 'py-2 text-xs sm:text-sm'
          } rounded-xl bg-[#18181b] border border-[#27272a] focus:border-blue-500 text-zinc-100 placeholder:text-zinc-500 focus:outline-none`}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Enviar mensagem ao Assistente IA"
          className={`inline-flex items-center justify-center gap-1.5 ${
            workshopMode ? 'px-4 py-3' : 'px-3.5 py-2'
          } rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-45 text-xs font-bold text-white transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0`}
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Enviar</span>
        </button>
      </form>
    </div>
  );

  if (mode === 'page') {
    return (
      <div className="space-y-4">
        <div className="pb-4 border-b border-[#27272a]">
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-100 flex items-center gap-2">
            <Bot className="w-5 h-5 text-blue-400 shrink-0" />
            <span>Assistente Rápido de Bancada (Chat IA)</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Tire dúvidas rápidas sobre combinações seguras e diluições ou peça para a IA cadastrar novos produtos direto em Produtos e Estoque com imagem e ficha completa.
          </p>
        </div>
        {renderChatBody(false)}
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {drawerOpen ? (
        <div
          data-testid="floating-ai-chat-panel"
          className="w-[340px] sm:w-[400px] max-w-[calc(100vw-2rem)] shadow-2xl"
        >
          {renderChatBody(true)}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          data-testid="open-floating-ai-chat-btn"
          aria-label="Abrir Assistente Rápido de Bancada (Chat IA)"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold shadow-xl border border-blue-400/50 transition-all cursor-pointer"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span>Assistente IA</span>
        </button>
      )}
    </div>
  );
};
