import React, { useMemo, useState } from 'react';
import {
  MessageSquareShare,
  Copy,
  Check,
  Send,
  Siren,
  AlertTriangle,
  ShieldCheck,
  BriefcaseMedical,
} from 'lucide-react';
import {
  EMERGENCY_KIT_ESSENTIALS,
  EMERGENCY_PLAYBOOKS,
  POST_SERVICE_OPTIONS,
} from '../../data/newToolsData';
import {
  buildPostServiceWhatsAppText,
  buildWhatsAppShareUrl,
} from '../../utils/newToolsLogic';

interface PostServiceAndEmergencyToolProps {
  workshopMode: boolean;
}

export const PostServiceAndEmergencyTool: React.FC<
  PostServiceAndEmergencyToolProps
> = ({ workshopMode }) => {
  const [subTab, setSubTab] = useState<'whatsapp' | 'emergencia'>('whatsapp');
  const [clientName, setClientName] = useState<string>('');
  const [vehicleModel, setVehicleModel] = useState<string>('');
  const [selectedServices, setSelectedServices] = useState<string[]>([
    'lavagem',
    'cera-selante',
  ]);
  const [customNote, setCustomNote] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const toggleService = (id: string) => {
    setSelectedServices((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id]
    );
  };

  const generatedMessage = useMemo(
    () =>
      buildPostServiceWhatsAppText({
        clientName,
        vehicleModel,
        selectedServiceIds: selectedServices,
        customNote,
      }),
    [clientName, vehicleModel, selectedServices, customNote]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // fallback textarea copy
      const ta = document.createElement('textarea');
      ta.value = generatedMessage;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#27272a]">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-100 flex items-center gap-2">
            <MessageSquareShare className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>Dicas Pós-Serviço (WhatsApp) &amp; Kit de Emergência</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Gere textos prontos de cuidados pós-lavagem para enviar ao cliente no WhatsApp e consulte o kit rápido para imprevistos urgentes.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Alternar entre Gerador WhatsApp e Kit de Emergência"
          className="inline-flex items-center p-1 rounded-xl bg-[#09090b] border border-[#27272a] gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'whatsapp'}
            onClick={() => setSubTab('whatsapp')}
            data-testid="tab-post-service-whatsapp"
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'whatsapp'
                ? 'bg-emerald-600 text-white'
                : 'text-zinc-400 hover:text-zinc-100'
            }`}
          >
            Gerador WhatsApp
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'emergencia'}
            onClick={() => setSubTab('emergencia')}
            data-testid="tab-emergency-kit"
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'emergencia'
                ? 'bg-red-600 text-white'
                : 'text-zinc-400 hover:text-zinc-100'
            }`}
          >
            Kit Rápido de Emergência
          </button>
        </div>
      </div>

      {subTab === 'whatsapp' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Service Picker & Client Details */}
          <div className="lg:col-span-6 space-y-4 p-4 sm:p-5 rounded-xl bg-[#09090b] border border-[#27272a]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="wa-client-name"
                  className="block text-xs font-bold text-zinc-300 mb-1"
                >
                  Nome do Cliente (opcional)
                </label>
                <input
                  id="wa-client-name"
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ex: Carlos"
                  className="w-full px-3 py-2 rounded-lg bg-[#141418] border border-[#27272a] focus:border-emerald-500 text-xs sm:text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="wa-vehicle-model"
                  className="block text-xs font-bold text-zinc-300 mb-1"
                >
                  Modelo do Veículo (opcional)
                </label>
                <input
                  id="wa-vehicle-model"
                  type="text"
                  value={vehicleModel}
                  onChange={(e) => setVehicleModel(e.target.value)}
                  placeholder="Ex: Honda Civic Preto"
                  className="w-full px-3 py-2 rounded-lg bg-[#141418] border border-[#27272a] focus:border-emerald-500 text-xs sm:text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-bold text-zinc-300 mb-2">
                Selecione os Serviços Realizados (adiciona os cuidados corretos):
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {POST_SERVICE_OPTIONS.map((opt) => {
                  const active = selectedServices.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleService(opt.id)}
                      aria-pressed={active}
                      className={`${
                        workshopMode ? 'p-3.5 text-sm' : 'p-2.5 text-xs'
                      } rounded-lg border text-left font-bold transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        active
                          ? 'bg-emerald-600/20 border-emerald-500 text-emerald-200'
                          : 'bg-[#141418] border-[#27272a] text-zinc-300 hover:border-zinc-600'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {active && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="wa-custom-note"
                className="block text-xs font-bold text-zinc-300 mb-1"
              >
                Observação Extra (ex: revisão ou próxima manutenção)
              </label>
              <input
                id="wa-custom-note"
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Ex: Recomendo manutenção da cera em 90 dias!"
                className="w-full px-3 py-2 rounded-lg bg-[#141418] border border-[#27272a] focus:border-emerald-500 text-xs sm:text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Right: Ready-to-Send Preview & Copy/Send Actions */}
          <div className="lg:col-span-6 p-4 sm:p-5 rounded-xl bg-[#09090b] border border-[#27272a] flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-emerald-400">
                Prévia da Mensagem Pronta para WhatsApp
              </div>
              <pre
                data-testid="whatsapp-message-preview"
                className="p-4 rounded-xl bg-[#111b18] border border-emerald-500/30 text-xs text-zinc-100 whitespace-pre-wrap font-sans leading-relaxed max-h-[360px] overflow-y-auto"
              >
                {generatedMessage}
              </pre>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                data-testid="copy-whatsapp-btn"
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs sm:text-sm font-extrabold text-white transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Texto Copiado!' : 'Copiar Texto'}</span>
              </button>

              <a
                href={buildWhatsAppShareUrl(generatedMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs sm:text-sm font-extrabold text-white transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>Enviar no WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      ) : (
        /* Emergency Quick Kit & Rapid Playbooks */
        <div className="space-y-6">
          {/* Essential Kit Checklist */}
          <section className="p-4 sm:p-5 rounded-xl bg-[#09090b] border border-red-500/35 space-y-3">
            <h2 className="text-sm font-extrabold text-red-400 flex items-center gap-2">
              <BriefcaseMedical className="w-4 h-4 shrink-0" />
              <span>Kit Rápido de Emergência (Tenha Sempre à Mão no Box ou Porta-Malas)</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {EMERGENCY_KIT_ESSENTIALS.map((kit) => (
                <div
                  key={kit.item}
                  className="p-3 rounded-lg bg-[#141418] border border-[#27272a] space-y-1"
                >
                  <div className="text-xs font-extrabold text-zinc-100 flex items-start gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{kit.item}</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-snug">{kit.role}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Rapid Action Emergency Playbooks */}
          <section className="space-y-3">
            <h2 className="text-sm font-extrabold text-zinc-100 flex items-center gap-2">
              <Siren className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Protocolos de Imprevistos Urgentes (Primeiros 60 Segundos)</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {EMERGENCY_PLAYBOOKS.map((ep) => (
                <article
                  key={ep.id}
                  className="p-4 rounded-xl bg-[#09090b] border border-[#27272a] space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-zinc-100">{ep.title}</h3>
                    <span
                      className={`text-[10.5px] font-bold px-2 py-0.5 rounded whitespace-nowrap shrink-0 ${
                        ep.urgency.includes('Imediata')
                          ? 'bg-red-950/60 text-red-300 border border-red-500/40'
                          : 'bg-amber-950/60 text-amber-300 border border-amber-500/40'
                      }`}
                    >
                      {ep.urgency}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-200 leading-relaxed">
                    <strong className="text-emerald-400">Faça nos 1ºs 60s:</strong>{' '}
                    {ep.first60Seconds}
                  </p>
                  <div className="text-[11px] text-blue-300 font-semibold">
                    Itens: {ep.productsNeeded.join(' · ')}
                  </div>
                  <div className="p-2.5 rounded-lg bg-red-950/25 border border-red-500/30 text-[11.5px] text-red-200 flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                    <span>{ep.neverDo}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
