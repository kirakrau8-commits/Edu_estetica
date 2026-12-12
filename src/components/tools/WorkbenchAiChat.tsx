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
} from 'lucide-react';

export interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}

const STARTER_QUESTIONS = [
  'Posso misturar V-Mol com Izer no mesmo borrifador?',
  'Como tirar chuva ácida de retrovisor sem risco?',
  'Qual diluição do Sintra Pro para limpar forro de teto?',
  'Posso usar V-Floc no reservatório da extratora?',
];

interface WorkbenchAiChatProps {
  mode: 'page' | 'floating';
  workshopMode?: boolean;
}

export const WorkbenchAiChat: React.FC<WorkbenchAiChatProps> = ({
  mode,
  workshopMode = false,
}) => {
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Fala, detailer! Sou o Assistente Rápido de Bancada da Edu Estética Automotiva. Pode perguntar sobre combinações seguras de produtos, diluições, substituições sem risco (ex: V-Cut no vidro) ou superfícies sensíveis.',
    },
  ]);
  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const scrollRef = useRef<HTMLDivElement>(null);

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

    const historyPayload = messages
      .filter((m) => m.id !== 'welcome' && !m.isError)
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            text:
              data.error ||
              'Não foi possível obter resposta do Assistente IA no momento. Tente novamente.',
            isError: true,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: data.reply!,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: 'Erro de conexão com o servidor do Assistente IA. Verifique sua conexão e tente novamente.',
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleClear = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: 'Conversa limpa! Mande sua próxima dúvida rápida de bancada sobre produtos, diluições ou segurança química.',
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
              Combinações seguras, diluições e macetes técnicos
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
              className={`max-w-[86%] rounded-xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap ${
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
              {msg.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#18181b] border border-[#27272a] text-xs text-zinc-300">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-400" />
              <span>Consultando base técnica...</span>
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
          aria-label="Perguntar ao Assistente Rápido de Bancada"
          placeholder="Ex: Posso passar Izer em roda diamantada?"
          className={`flex-1 min-w-0 px-3.5 ${
            workshopMode ? 'py-3 text-sm' : 'py-2 text-xs sm:text-sm'
          } rounded-xl bg-[#18181b] border border-[#27272a] focus:border-blue-500 text-zinc-100 placeholder:text-zinc-500 focus:outline-none`}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Enviar pergunta ao Assistente IA"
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
            Tire dúvidas rápidas sobre combinações seguras de produtos químicos, diluições e substituições sem risco.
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
