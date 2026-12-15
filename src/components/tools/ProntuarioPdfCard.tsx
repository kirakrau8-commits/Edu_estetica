import React, { useState } from 'react';
import {
  Download,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Copy,
  Check,
  ShieldCheck,
  Building2,
  Loader2,
  Printer,
} from 'lucide-react';
import {
  formatProntuarioWhatsAppSummary,
  NivelCuidado,
  PdfPaperFormat,
  ProntuarioData,
} from '../../utils/prontuarioLogic';
import {
  downloadProntuarioPdf,
  STUDIO_LOGO_ASSET_PATH,
} from '../../utils/prontuarioPdfGenerator';
import {
  formatStudioContactLines,
  StudioContactProfile,
} from '../../utils/studioProfileLogic';
import { resolveAssetPath } from '../../utils/assetPath';

interface ProntuarioPdfCardProps {
  prontuario: ProntuarioData;
  studioProfile: StudioContactProfile;
  isDark: boolean;
  autoDownloaded?: boolean;
  onEditStudioProfile?: () => void;
}

function getCareBadgeClasses(nivel: NivelCuidado, isDark: boolean): string {
  switch (nivel) {
    case 'Proteção':
      return isDark
        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
        : 'bg-emerald-100 text-emerald-900 border-emerald-400';
    case 'Atenção':
      return isDark
        ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
        : 'bg-amber-100 text-amber-900 border-amber-400';
    case 'Essencial':
    default:
      return isDark
        ? 'bg-blue-500/20 text-blue-300 border-blue-500/50'
        : 'bg-blue-100 text-blue-900 border-blue-400';
  }
}

function isProvided(val: string | undefined): boolean {
  return Boolean(
    val && val.trim() && val.trim().toLowerCase() !== 'não informado'
  );
}

const FORMAT_OPTIONS: Array<{ id: PdfPaperFormat; label: string }> = [
  { id: 'a4', label: 'A4 Completo' },
  { id: '80mm', label: '80mm' },
  { id: '58mm', label: '58mm' },
];

export const ProntuarioPdfCard: React.FC<ProntuarioPdfCardProps> = ({
  prontuario,
  studioProfile,
  isDark,
  autoDownloaded = false,
  onEditStudioProfile,
}) => {
  const [paperFormat, setPaperFormat] = useState<PdfPaperFormat>('a4');
  const [downloading, setDownloading] = useState<boolean>(false);
  const [downloadedCount, setDownloadedCount] = useState<number>(
    autoDownloaded ? 1 : 0
  );
  const [copied, setCopied] = useState<boolean>(false);

  const logoSrc = resolveAssetPath(STUDIO_LOGO_ASSET_PATH);
  const contactLines = formatStudioContactLines(studioProfile);
  const isReceiptView = paperFormat === '80mm' || paperFormat === '58mm';

  const handleDownloadPdf = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadProntuarioPdf(prontuario, {
        format: paperFormat,
        studio: studioProfile,
      });
      setDownloadedCount((c) => c + 1);
    } catch (err) {
      console.error('Erro ao baixar Prontuário PDF:', err);
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyWhatsApp = async () => {
    try {
      const text = formatProntuarioWhatsAppSummary(prontuario, studioProfile);
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div
      data-testid="prontuario-pdf-card"
      className={`mt-3.5 rounded-2xl border-2 overflow-hidden whitespace-normal ${
        isDark
          ? 'bg-[#0f1117] border-zinc-700 text-zinc-100'
          : 'bg-zinc-50 border-zinc-300 text-zinc-950'
      }`}
    >
      {/* Top Toolbar: Format Toggle (A4 / 80mm / 58mm) + Contact Shortcut */}
      <div
        className={`px-3.5 py-2.5 border-b flex items-center justify-between gap-2 flex-wrap ${
          isDark
            ? 'bg-zinc-950 border-zinc-800'
            : 'bg-white border-zinc-200'
        }`}
      >
        <div
          role="group"
          aria-label="Escolher formato do PDF"
          className={`inline-flex items-center p-0.5 rounded-xl border ${
            isDark
              ? 'bg-zinc-900 border-zinc-700'
              : 'bg-zinc-100 border-zinc-300'
          }`}
        >
          {FORMAT_OPTIONS.map((opt) => {
            const active = paperFormat === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPaperFormat(opt.id)}
                aria-pressed={active}
                data-testid={`pdf-format-${opt.id}-btn`}
                className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white shadow-xs'
                    : isDark
                    ? 'text-zinc-300 hover:text-white'
                    : 'text-zinc-700 hover:text-zinc-950'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          {onEditStudioProfile && (
            <button
              type="button"
              onClick={onEditStudioProfile}
              data-testid="card-edit-studio-contact-btn"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-extrabold transition-colors cursor-pointer ${
                isDark
                  ? 'bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-zinc-200'
                  : 'bg-zinc-100 hover:bg-zinc-200 border-zinc-300 text-zinc-900'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-red-500 shrink-0" />
              <span>{contactLines.length > 0 ? 'Meus Contatos' : '+ Meu Contato'}</span>
            </button>
          )}
          <span
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-extrabold ${
              isDark
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
                : 'bg-emerald-100 text-emerald-900 border border-emerald-400'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{downloadedCount > 0 ? 'PDF Pronto' : 'Pronto'}</span>
          </span>
        </div>
      </div>

      {/* Primary Action Bar (inspired by reference "Imprimir ou salvar PDF") */}
      <div
        className={`px-3.5 pt-3 pb-1 flex flex-col sm:flex-row gap-2 ${
          isDark ? 'bg-[#0f1117]' : 'bg-zinc-50'
        }`}
      >
        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={downloading}
          data-testid="download-prontuario-pdf-btn"
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 disabled:opacity-60 text-sm font-extrabold text-white transition-colors cursor-pointer shadow-sm"
        >
          {downloading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>Montando PDF com Logo...</span>
            </>
          ) : (
            <>
              {isReceiptView ? (
                <Printer className="w-4 h-4 shrink-0" />
              ) : (
                <Download className="w-4 h-4 shrink-0" />
              )}
              <span>
                Imprimir ou salvar PDF ({paperFormat === 'a4' ? 'A4' : paperFormat})
              </span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleCopyWhatsApp}
          data-testid="copy-prontuario-whatsapp-btn"
          className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-extrabold transition-colors cursor-pointer ${
            isDark
              ? 'bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-zinc-100'
              : 'bg-white hover:bg-zinc-100 border-zinc-300 text-zinc-950'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Copiado!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 shrink-0" />
              <span>Copiar p/ WhatsApp</span>
            </>
          )}
        </button>
      </div>

      {/* Preview Body: Thermal Receipt Style (80mm / 58mm) OR Executive A4 Studio Style */}
      <div className="p-3.5">
        {isReceiptView ? (
          /* Thermal Receipt Paper Preview matching the reference photo */
          <div
            data-testid="prontuario-receipt-preview"
            className={`mx-auto rounded-xl bg-white text-zinc-950 border border-zinc-300 shadow-lg p-4 font-mono ${
              paperFormat === '58mm' ? 'max-w-[270px] text-[12px]' : 'max-w-[340px] text-[13px]'
            } leading-snug space-y-3`}
          >
            {/* Studio Logo */}
            <div className="rounded-lg overflow-hidden bg-[#09090b] border border-zinc-800">
              <img
                src={logoSrc}
                alt={`Logo ${studioProfile.nomeEstetica}`}
                data-testid="prontuario-logo-img"
                className="w-full aspect-[3/2] object-contain bg-[#09090b]"
              />
            </div>

            {/* Studio Name & Contacts */}
            <div className="text-center space-y-0.5 font-sans">
              <div className="font-extrabold text-base text-zinc-950">
                {studioProfile.nomeEstetica}
              </div>
              {contactLines.length > 0 ? (
                contactLines.map((line, i) => (
                  <div key={i} className="text-xs font-semibold text-zinc-700">
                    {line}
                  </div>
                ))
              ) : (
                <div className="text-[11px] text-zinc-500">
                  Toque em &quot;+ Meu Contato&quot; para exibir seu WhatsApp e endereço
                </div>
              )}
            </div>

            {/* OS Header */}
            <div className="text-center space-y-0.5">
              <div className="font-extrabold text-sm tracking-wide">
                ORDEM DE SERVIÇO {prontuario.numeroOS || '#101'}
              </div>
              <div className="text-xs text-zinc-600">
                Entrada:{' '}
                {isProvided(prontuario.dataServico)
                  ? prontuario.dataServico
                  : prontuario.emitidoEm}
              </div>
            </div>

            <div className="border-t border-dashed border-zinc-400" />

            {/* Vehicle & Client */}
            <div className="space-y-0.5">
              {isProvided(prontuario.placa) && (
                <div>
                  <span className="text-zinc-600">Placa: </span>
                  <strong className="font-extrabold">{prontuario.placa}</strong>
                </div>
              )}
              <div>
                <span className="text-zinc-600">Veículo: </span>
                <span>{prontuario.veiculo}</span>
              </div>
              <div>
                <span className="text-zinc-600">Cliente: </span>
                <span>{prontuario.cliente}</span>
              </div>
              {isProvided(prontuario.telefoneCliente) && (
                <div>
                  <span className="text-zinc-600">Tel.: </span>
                  <span>{prontuario.telefoneCliente}</span>
                </div>
              )}
            </div>

            <div className="border-t border-dashed border-zinc-400" />

            {/* Applied Services & Products */}
            <div className="space-y-2">
              {prontuario.itensAplicados.map((item, idx) => (
                <div key={idx} className="space-y-0.5">
                  <div className="font-bold text-zinc-950">
                    {item.zona} · {item.produto}{' '}
                    <span className="text-[11px] font-semibold text-zinc-600">
                      [{item.nivelCuidado}]
                    </span>
                  </div>
                  <div className="font-sans text-[11px] text-zinc-700">
                    {item.diagnosticoETratamento}
                  </div>
                </div>
              ))}

              <div className="pt-1 flex items-center justify-between font-extrabold text-sm">
                <span>TOTAL</span>
                <span>{prontuario.valorTotal}</span>
              </div>
            </div>

            <div className="border-t border-dashed border-zinc-400" />

            {/* Payment & Status */}
            <div className="space-y-0.5">
              <div className="font-extrabold">Pagamento</div>
              <div className="flex items-center justify-between">
                <span>{prontuario.formaPagamento}</span>
                <span>{prontuario.valorTotal}</span>
              </div>
              <div className="font-bold pt-0.5">
                Situação: {prontuario.situacao}
              </div>
              {studioProfile.chavePix && (
                <div className="text-[11px] text-zinc-700 break-all">
                  Pix: {studioProfile.chavePix}
                </div>
              )}
            </div>

            <div className="border-t border-dashed border-zinc-400" />

            {/* Short Timeline & Avoid */}
            <div className="space-y-1.5 font-sans text-[11px]">
              <div className="font-mono font-extrabold text-zinc-900">
                CUIDADOS PÓS-SERVIÇO
              </div>
              {prontuario.linhaDoTempo.map((m) => (
                <div key={m.periodo} className="text-zinc-800">
                  <strong className="text-blue-900">{m.periodo}:</strong> {m.orientacao}
                </div>
              ))}
              <div className="font-mono font-extrabold text-red-800 pt-1">
                O QUE EVITAR:
              </div>
              {prontuario.evitar.map((alerta, idx) => (
                <div key={idx} className="text-red-900">
                  • {alerta}
                </div>
              ))}
            </div>

            <div className="border-t border-dashed border-zinc-400" />

            {/* Thank-you Footer */}
            <div className="text-center space-y-0.5 pt-0.5">
              <div className="font-bold text-zinc-950">
                {studioProfile.mensagemRodape}
              </div>
              <div className="text-[11px] text-zinc-500">
                Emitido em {prontuario.emitidoEm} · {studioProfile.nomeEstetica}
              </div>
            </div>
          </div>
        ) : (
          /* Executive A4 Studio Preview */
          <div
            data-testid="prontuario-a4-preview"
            className={`rounded-xl border overflow-hidden ${
              isDark
                ? 'bg-[#12141c] border-zinc-800'
                : 'bg-white border-zinc-200 shadow-sm'
            }`}
          >
            {/* Dark Carbon Header with Official Logo */}
            <div className="bg-[#09090b] border-b-2 border-red-600 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={logoSrc}
                  alt={`Logo ${studioProfile.nomeEstetica}`}
                  data-testid="prontuario-logo-img"
                  className="w-24 aspect-[3/2] rounded-lg object-contain bg-[#09090b] border border-zinc-700 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-extrabold text-white leading-tight truncate">
                    {studioProfile.nomeEstetica}
                  </div>
                  <div className="text-[11px] font-bold text-red-400 uppercase tracking-wide truncate">
                    Prontuário Técnico · Ordem de Serviço {prontuario.numeroOS || '#101'}
                  </div>
                  {contactLines.length > 0 && (
                    <div className="text-[11px] text-zinc-300 truncate mt-0.5">
                      {contactLines.slice(0, 2).join(' · ')}
                    </div>
                  )}
                </div>
              </div>
              <div className="sm:text-right shrink-0">
                <div className="inline-block px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/50 text-[11px] font-extrabold text-emerald-300">
                  {prontuario.situacao}
                </div>
                <div className="text-[11px] text-zinc-400 mt-0.5">
                  {prontuario.emitidoEm}
                </div>
              </div>
            </div>

            <div className="p-4 space-y-4">
              {/* OS Metadata Grid */}
              <div
                className={`grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-xl border ${
                  isDark
                    ? 'bg-zinc-900/80 border-zinc-800'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div>
                  <div
                    className={`text-[11px] font-extrabold uppercase tracking-wider ${
                      isDark ? 'text-zinc-400' : 'text-slate-500'
                    }`}
                  >
                    Cliente
                  </div>
                  <div
                    className={`text-sm font-extrabold leading-snug ${
                      isDark ? 'text-white' : 'text-slate-950'
                    }`}
                  >
                    {prontuario.cliente}
                  </div>
                  {isProvided(prontuario.telefoneCliente) && (
                    <div
                      className={`text-xs font-semibold ${
                        isDark ? 'text-zinc-400' : 'text-slate-600'
                      }`}
                    >
                      Tel.: {prontuario.telefoneCliente}
                    </div>
                  )}
                </div>
                <div>
                  <div
                    className={`text-[11px] font-extrabold uppercase tracking-wider ${
                      isDark ? 'text-zinc-400' : 'text-slate-500'
                    }`}
                  >
                    Veículo
                  </div>
                  <div
                    className={`text-sm font-extrabold leading-snug ${
                      isDark ? 'text-white' : 'text-slate-950'
                    }`}
                  >
                    {prontuario.veiculo}
                  </div>
                  {isProvided(prontuario.placa) && (
                    <div
                      className={`text-xs font-mono font-bold ${
                        isDark ? 'text-zinc-300' : 'text-slate-700'
                      }`}
                    >
                      Placa: {prontuario.placa}
                    </div>
                  )}
                </div>
                <div>
                  <div
                    className={`text-[11px] font-extrabold uppercase tracking-wider ${
                      isDark ? 'text-zinc-400' : 'text-slate-500'
                    }`}
                  >
                    Valor / Pagamento
                  </div>
                  <div
                    className={`text-sm font-extrabold leading-snug ${
                      isDark ? 'text-emerald-300' : 'text-emerald-800'
                    }`}
                  >
                    {prontuario.valorTotal}
                  </div>
                  {isProvided(prontuario.formaPagamento) && (
                    <div
                      className={`text-xs font-semibold ${
                        isDark ? 'text-zinc-300' : 'text-slate-700'
                      }`}
                    >
                      Pagamento: {prontuario.formaPagamento}
                    </div>
                  )}
                </div>
              </div>

              {/* Applied Items */}
              <div className="space-y-2">
                <div
                  className={`flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider ${
                    isDark ? 'text-red-400' : 'text-red-700'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Itens Aplicados ({prontuario.itensAplicados.length})</span>
                </div>
                <div className="space-y-2">
                  {prontuario.itensAplicados.map((item, idx) => (
                    <div
                      key={`${item.zona}-${item.produto}-${idx}`}
                      className={`p-3 rounded-xl border space-y-1 ${
                        isDark
                          ? 'bg-zinc-900/70 border-zinc-800'
                          : 'bg-zinc-50 border-zinc-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div
                          className={`text-sm font-extrabold ${
                            isDark ? 'text-white' : 'text-zinc-950'
                          }`}
                        >
                          {item.zona}{' '}
                          <span
                            className={`font-semibold ${
                              isDark ? 'text-zinc-400' : 'text-zinc-600'
                            }`}
                          >
                            · {item.produto}
                          </span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-md border text-[11px] font-extrabold ${getCareBadgeClasses(
                            item.nivelCuidado,
                            isDark
                          )}`}
                        >
                          {item.nivelCuidado}
                        </span>
                      </div>
                      <p
                        className={`text-sm leading-snug m-0 ${
                          isDark ? 'text-zinc-300' : 'text-zinc-800'
                        }`}
                      >
                        {item.diagnosticoETratamento}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Timeline */}
              <div className="space-y-2">
                <div
                  className={`flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider ${
                    isDark ? 'text-red-400' : 'text-red-700'
                  }`}
                >
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>Linha do Tempo Pós-Serviço</span>
                </div>
                <div className="space-y-1.5">
                  {prontuario.linhaDoTempo.map((marco) => (
                    <div
                      key={marco.periodo}
                      className={`p-2.5 rounded-xl border text-sm leading-snug ${
                        isDark
                          ? 'bg-zinc-900/60 border-zinc-800 text-zinc-200'
                          : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    >
                      <span
                        className={`inline-block font-extrabold mr-1.5 ${
                          isDark ? 'text-blue-300' : 'text-blue-800'
                        }`}
                      >
                        {marco.periodo}:
                      </span>
                      <span>{marco.orientacao}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Avoid Alerts */}
              <div
                className={`p-3 rounded-xl border space-y-1.5 ${
                  isDark
                    ? 'bg-red-950/35 border-red-500/50 text-red-100'
                    : 'bg-red-50 border-red-300 text-red-950'
                }`}
              >
                <div
                  className={`flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider ${
                    isDark ? 'text-red-300' : 'text-red-800'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>O Que Evitar</span>
                </div>
                <ul className="m-0 pl-4 space-y-1 text-sm leading-snug list-disc">
                  {prontuario.evitar.map((alerta, idx) => (
                    <li key={idx}>{alerta}</li>
                  ))}
                </ul>
              </div>

              {/* Studio Footer Contact Summary */}
              <div
                className={`pt-2 border-t border-dashed text-center space-y-0.5 ${
                  isDark ? 'border-zinc-700' : 'border-zinc-300'
                }`}
              >
                <div
                  className={`text-xs font-extrabold ${
                    isDark ? 'text-zinc-200' : 'text-zinc-900'
                  }`}
                >
                  {studioProfile.mensagemRodape}
                </div>
                <div
                  className={`text-[11px] ${
                    isDark ? 'text-zinc-400' : 'text-zinc-600'
                  }`}
                >
                  {contactLines.length > 0
                    ? contactLines.join(' · ')
                    : `Emitido em ${prontuario.emitidoEm} · ${studioProfile.nomeEstetica}`}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
