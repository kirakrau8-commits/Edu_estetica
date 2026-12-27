import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ClipboardList,
  Download,
  FileText,
  Loader2,
  PackagePlus,
  Plus,
  Save,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import { ProAreaId } from '../../data/proDetailerCatalog';
import { CustomDetailingProduct } from '../../utils/customProductsLogic';
import {
  applyServiceReportTemplate,
  createEmptyServiceReport,
  createServiceReportTemplate,
  DEFAULT_SERVICE_REPORT_SERVICES,
  formatServiceReportCurrency,
  formatServiceReportDate,
  getServiceReportFinancialErrors,
  getServiceReportFinancialSummary,
  getServiceReportProductsForArea,
  hasServiceReportContent,
  loadServiceReportTemplates,
  SERVICE_REPORT_AREAS,
  SERVICE_REPORT_CONDITION_LABELS,
  SERVICE_REPORT_CUSTOM_SERVICES_STORAGE_KEY,
  SERVICE_REPORT_OBSERVATION_OPTIONS,
  SERVICE_REPORT_CARE_OPTIONS,
  ServiceReportCondition,
  ServiceReportData,
  ServiceReportProductOption,
  ServiceReportTemplate,
  saveServiceReportTemplates,
  setServiceReportAreaCondition,
  toggleServiceReportProduct,
  toggleStringSelection,
} from '../../utils/serviceReportLogic';
import { downloadServiceReportPdf } from '../../utils/serviceReportPdfGenerator';
import {
  formatStudioContactLines,
  StudioContactProfile,
} from '../../utils/studioProfileLogic';
import { resolveAssetPath } from '../../utils/assetPath';
import { STUDIO_LOGO_ASSET_PATH } from '../../utils/prontuarioPdfGenerator';
import { AddProductAiModal } from '../AddProductAiModal';

const STEPS = [
  { label: 'Cliente e veículo', title: 'Dados do atendimento' },
  { label: 'Serviços e valores', title: 'Serviços realizados e valores' },
  { label: 'Produtos', title: 'Produtos por parte do veículo' },
  { label: 'Observações', title: 'Observações e cuidados' },
  { label: 'Prévia', title: 'Revise antes de gerar' },
] as const;

const CONDITION_OPTIONS: Array<{ value: ServiceReportCondition | ''; label: string }> = [
  { value: '', label: 'Não informar condição' },
  { value: 'pouco-sujo', label: 'Pouco sujo' },
  { value: 'moderadamente-sujo', label: 'Moderadamente sujo' },
  { value: 'muito-sujo', label: 'Muito sujo' },
];

const PAYMENT_METHOD_OPTIONS = [
  'Pix',
  'Dinheiro',
  'Cartão de débito',
  'Cartão de crédito',
  'Transferência',
  'Outro',
] as const;

const PAYMENT_STATUS_OPTIONS = ['Pago', 'Pendente', 'Parcial'] as const;

const inputClass = 'min-h-11 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100';
const cardClass = 'rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950/70';

interface ServiceReportWizardProps {
  isOpen: boolean;
  isDark: boolean;
  customProducts: CustomDetailingProduct[];
  studioProfile: StudioContactProfile;
  onAddCustomProduct?: (product: CustomDetailingProduct) => void;
  onClose: () => void;
}

function readCustomServices(): string[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(SERVICE_REPORT_CUSTOM_SERVICES_STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((value): value is string => typeof value === 'string').map((value) => value.trim()).filter(Boolean))];
  } catch {
    return [];
  }
}

function checkboxClasses(checked: boolean, isDark: boolean): string {
  return `flex min-h-12 items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${checked
    ? 'border-blue-500 bg-blue-50 text-blue-950 dark:border-blue-400 dark:bg-blue-950/40 dark:text-blue-100'
    : isDark
      ? 'border-zinc-700 bg-zinc-900/70 text-zinc-200 hover:border-zinc-500'
      : 'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-400'
  }`;
}

const EmptySection: React.FC<{ text: string }> = ({ text }) => (
  <p className="rounded-xl border border-dashed border-zinc-300 px-4 py-5 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">{text}</p>
);

export const ServiceReportWizard: React.FC<ServiceReportWizardProps> = ({
  isOpen,
  isDark,
  customProducts,
  studioProfile,
  onAddCustomProduct,
  onClose,
}) => {
  const [step, setStep] = useState(0);
  const [report, setReport] = useState<ServiceReportData>(() => createEmptyServiceReport());
  const [customServices, setCustomServices] = useState<string[]>(readCustomServices);
  const [newService, setNewService] = useState('');
  const [activeArea, setActiveArea] = useState<ProAreaId>('lataria');
  const [templates, setTemplates] = useState<ServiceReportTemplate[]>(loadServiceReportTemplates);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [templateName, setTemplateName] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [addingProduct, setAddingProduct] = useState(false);
  const [generating, setGenerating] = useState(false);

  const serviceOptions = useMemo(
    () => [...DEFAULT_SERVICE_REPORT_SERVICES, ...customServices],
    [customServices]
  );
  const currentArea = SERVICE_REPORT_AREAS.find((area) => area.id === activeArea) ?? SERVICE_REPORT_AREAS[0];
  const areaProducts = useMemo(
    () => getServiceReportProductsForArea(activeArea, customProducts),
    [activeArea, customProducts]
  );
  const selectedArea = report.areas[activeArea];
  const logoSrc = resolveAssetPath(STUDIO_LOGO_ASSET_PATH);
  const contactLines = [
    ...formatStudioContactLines(studioProfile),
    ...(studioProfile.chavePix.trim() ? [`Pix: ${studioProfile.chavePix.trim()}`] : []),
  ];
  const meaningfulContent = hasServiceReportContent(report);
  const financialSummary = getServiceReportFinancialSummary(report);
  const financialErrors = getServiceReportFinancialErrors(financialSummary);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const updateField = <K extends keyof ServiceReportData>(
    key: K,
    value: ServiceReportData[K]
  ) => setReport((current) => ({ ...current, [key]: value }));

  const toggleSelection = (
    key: 'services' | 'observations' | 'recommendedCare',
    value: string
  ) => setReport((current) => ({ ...current, [key]: toggleStringSelection(current[key], value) }));

  const toggleService = (service: string) => setReport((current) => {
    const selected = current.services.includes(service);
    const services = toggleStringSelection(current.services, service);
    const servicePrices = { ...current.servicePrices };
    if (selected) delete servicePrices[service];
    return { ...current, services, servicePrices };
  });

  const updateServicePrice = (service: string, value: string) => setReport((current) => ({
    ...current,
    servicePrices: { ...current.servicePrices, [service]: value },
  }));

  const toggleProduct = (product: ServiceReportProductOption) => {
    setReport((current) => toggleServiceReportProduct(current, activeArea, product));
  };

  const handleAddService = () => {
    const value = newService.trim().slice(0, 70);
    if (!value) return;
    const duplicate = serviceOptions.some((service) => service.toLocaleLowerCase('pt-BR') === value.toLocaleLowerCase('pt-BR'));
    if (duplicate) {
      setFeedback({ type: 'info', text: 'Esse serviço já está na lista.' });
      return;
    }
    const next = [...customServices, value];
    setCustomServices(next);
    try {
      localStorage.setItem(SERVICE_REPORT_CUSTOM_SERVICES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      setFeedback({ type: 'error', text: 'O navegador não conseguiu salvar a lista editável de serviços.' });
      return;
    }
    setReport((current) => ({ ...current, services: toggleStringSelection(current.services, value) }));
    setNewService('');
    setFeedback({ type: 'success', text: `“${value}” foi adicionado à lista de serviços.` });
  };

  const removeCustomService = (service: string) => {
    const next = customServices.filter((item) => item !== service);
    setCustomServices(next);
    try {
      localStorage.setItem(SERVICE_REPORT_CUSTOM_SERVICES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      setFeedback({ type: 'error', text: 'Não foi possível atualizar a lista de serviços neste dispositivo.' });
    }
    setReport((current) => ({
      ...current,
      services: current.services.filter((item) => item !== service),
      servicePrices: Object.fromEntries(Object.entries(current.servicePrices).filter(([name]) => name !== service)),
    }));
  };

  const handleClearForm = () => {
    setReport(createEmptyServiceReport());
    setStep(0);
    setActiveArea('lataria');
    setSelectedTemplateId('');
    setTemplateName('');
    setFeedback({ type: 'info', text: 'Formulário limpo. Modelos salvos e opções de serviço foram mantidos.' });
  };

  const handleLoadTemplate = () => {
    const template = templates.find((item) => item.id === selectedTemplateId);
    if (!template) return;
    setReport((current) => applyServiceReportTemplate(current, template));
    setFeedback({ type: 'success', text: `Modelo “${template.name}” carregado. Cliente, veículo, cor e data não são guardados no modelo.` });
  };

  const handleSaveTemplate = () => {
    if (!templateName.trim()) {
      setFeedback({ type: 'error', text: 'Dê um nome ao modelo antes de salvar.' });
      return;
    }
    const template = createServiceReportTemplate(templateName, report);
    const next = [template, ...templates.filter((item) => item.name.toLocaleLowerCase('pt-BR') !== template.name.toLocaleLowerCase('pt-BR'))].slice(0, 30);
    if (!saveServiceReportTemplates(next)) {
      setFeedback({ type: 'error', text: 'O navegador não conseguiu salvar o modelo. Libere espaço e tente novamente.' });
      return;
    }
    setTemplates(next);
    setSelectedTemplateId(template.id);
    setTemplateName('');
    setFeedback({ type: 'success', text: `Modelo “${template.name}” salvo neste dispositivo. Nenhum dado do cliente foi armazenado.` });
  };

  const handleGeneratePdf = async () => {
    if (!meaningfulContent || generating) return;
    if (financialErrors.length) {
      setFeedback({ type: 'error', text: financialErrors.join(' ') });
      return;
    }
    setGenerating(true);
    setFeedback(null);
    try {
      const result = await downloadServiceReportPdf(report, { studio: studioProfile });
      setFeedback(result.logoIncluded
        ? { type: 'success', text: 'PDF gerado e enviado para os downloads do dispositivo.' }
        : { type: 'error', text: 'O PDF foi gerado, mas a logo não carregou. Confira o arquivo da logo e tente novamente.' });
    } catch (error) {
      console.error('[Relatório do serviço] Falha ao gerar PDF:', error);
      setFeedback({ type: 'error', text: 'Não consegui gerar o PDF. Seus dados continuam no formulário; revise e tente novamente.' });
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveProduct = (product: CustomDetailingProduct) => {
    onAddCustomProduct?.(product);
    if (product.areaId === activeArea) {
      const option: ServiceReportProductOption = {
        key: `custom:${product.id}`,
        brand: product.brand,
        name: product.name,
        volume: product.volume,
        areaId: product.areaId,
      };
      setReport((current) => toggleServiceReportProduct(current, activeArea, option));
      setFeedback({ type: 'success', text: `${product.brand} ${product.name} foi salvo e selecionado nesta área.` });
    } else {
      setFeedback({ type: 'info', text: `${product.brand} ${product.name} foi salvo para “${SERVICE_REPORT_AREAS.find((area) => area.id === product.areaId)?.label ?? 'outra área'}”.` });
    }
  };

  if (!isOpen) return null;

  const sectionHeadingClass = `text-base font-extrabold ${isDark ? 'text-white' : 'text-zinc-950'}`;
  const secondaryTextClass = isDark ? 'text-zinc-300' : 'text-zinc-600';
  const selectedTemplate = templates.find((item) => item.id === selectedTemplateId);
  const hasFinancialDetails = financialSummary.serviceLines.some((line) => line.amount !== undefined)
    || financialSummary.discount !== undefined
    || Boolean(report.paymentMethod || report.paymentStatus);

  return (
    <>
      <div
        className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/75 p-2 sm:p-5"
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-report-title"
        data-testid="service-report-wizard"
      >
        <section className={`my-auto flex max-h-[96dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${isDark ? 'border-zinc-700 bg-zinc-950 text-zinc-100' : 'border-zinc-200 bg-zinc-50 text-zinc-950'}`}>
          <header className={`shrink-0 border-b px-4 py-3 sm:px-6 ${isDark ? 'border-zinc-800 bg-zinc-950' : 'border-zinc-200 bg-white'}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white"><FileText className="h-5 w-5" /></div>
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-600 dark:text-blue-300">Assistente de relatório</p>
                  <h2 id="service-report-title" className="text-base leading-tight font-black sm:text-xl">Gerar relatório do serviço</h2>
                  <p className={`text-xs ${secondaryTextClass}`}>Etapa {step + 1} de {STEPS.length} · {STEPS[step].title}</p>
                </div>
              </div>
              <button type="button" onClick={onClose} aria-label="Fechar relatório do serviço" className="rounded-lg p-2 text-zinc-500 transition hover:bg-zinc-200 hover:text-zinc-950 dark:hover:bg-zinc-800 dark:hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-3">
              <div className="mb-1.5 flex justify-between gap-2 text-[10px] font-semibold text-zinc-500 dark:text-zinc-400"><span>{STEPS[step].label}</span><span>{Math.round(((step + 1) / STEPS.length) * 100)}%</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800" role="progressbar" aria-label="Progresso do relatório" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(((step + 1) / STEPS.length) * 100)}><div className="h-full rounded-full bg-blue-600 transition-all duration-300" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>
              <div className="mt-2 grid grid-cols-5 gap-1" aria-hidden="true">{STEPS.map((item, index) => <span key={item.label} className={`h-1 rounded-full ${index <= step ? 'bg-blue-500' : isDark ? 'bg-zinc-800' : 'bg-zinc-200'}`} />)}</div>
            </div>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
            {step === 0 && (
              <div className="space-y-4">
                <div>
                  <h3 className={sectionHeadingClass}><UserRound className="mr-2 inline h-4 w-4 text-blue-600" />Cliente e veículo</h3>
                  <p className={`mt-1 text-sm ${secondaryTextClass}`}>Preencha o que desejar. Campos em branco não aparecem no PDF.</p>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="space-y-1.5 text-xs font-bold">Nome do cliente<input className={inputClass} autoComplete="name" value={report.clientName} onChange={(event) => updateField('clientName', event.target.value)} placeholder="Opcional" /></label>
                  <label className="space-y-1.5 text-xs font-bold">Marca e modelo do veículo<input className={inputClass} value={report.vehicle} onChange={(event) => updateField('vehicle', event.target.value)} placeholder="Ex.: Honda Civic" /></label>
                  <label className="space-y-1.5 text-xs font-bold">Cor<input className={inputClass} value={report.color} onChange={(event) => updateField('color', event.target.value)} placeholder="Ex.: prata" /></label>
                  <label className="space-y-1.5 text-xs font-bold">Data do atendimento<input className={inputClass} type="date" value={report.serviceDate} onChange={(event) => updateField('serviceDate', event.target.value)} /></label>
                </div>
                <div className={`${cardClass} space-y-3 p-4`}>
                  <div className="flex items-center gap-2"><ClipboardList className="h-4 w-4 text-violet-500" /><h3 className="text-sm font-extrabold">Reutilizar um modelo</h3></div>
                  {templates.length ? (
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <select className={inputClass} value={selectedTemplateId} onChange={(event) => setSelectedTemplateId(event.target.value)} aria-label="Selecionar modelo de atendimento">
                        <option value="">Selecione um modelo salvo</option>
                        {templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
                      </select>
                      <button type="button" onClick={handleLoadTemplate} disabled={!selectedTemplate} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-2 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-50"><ClipboardList className="h-4 w-4" />Carregar modelo</button>
                    </div>
                  ) : <p className={`text-sm ${secondaryTextClass}`}>Nenhum modelo salvo ainda. Você poderá salvar uma combinação na etapa de prévia.</p>}
                  <p className="text-[11px] leading-relaxed text-zinc-500">O modelo guarda serviços, produtos e opções; não guarda nome, veículo, cor, data ou observação livre de outro cliente.</p>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <h3 className={sectionHeadingClass}>Marque os serviços realizados</h3>
                  <p className={`mt-1 text-sm ${secondaryTextClass}`}>Seleção múltipla. Os serviços que você adicionar ficam disponíveis neste dispositivo.</p>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {serviceOptions.map((service) => (
                    <div key={service} className="relative">
                      <label className={`${checkboxClasses(report.services.includes(service), isDark)} pr-10`}>
                        <input type="checkbox" checked={report.services.includes(service)} onChange={() => toggleService(service)} className="h-4 w-4 accent-blue-600" />
                        <span>{service}</span>
                        {report.services.includes(service) && <Check className="ml-auto h-4 w-4 text-blue-600 dark:text-blue-300" />}
                      </label>
                      {customServices.includes(service) && <button type="button" onClick={() => removeCustomService(service)} aria-label={`Excluir serviço personalizado ${service}`} title="Remover da lista" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-zinc-400 hover:bg-red-100 hover:text-red-700 dark:hover:bg-red-950"><Trash2 className="h-4 w-4" /></button>}
                    </div>
                  ))}
                </div>
                <div className={`${cardClass} flex flex-col gap-2 p-3 sm:flex-row`}>
                  <input className={inputClass} value={newService} onChange={(event) => setNewService(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); handleAddService(); } }} maxLength={70} placeholder="Adicionar outro serviço à lista" aria-label="Novo serviço personalizado" />
                  <button type="button" onClick={handleAddService} disabled={!newService.trim()} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-extrabold text-white disabled:opacity-50"><Plus className="h-4 w-4" />Adicionar</button>
                </div>
                {report.services.length > 0 && <div className={`${cardClass} space-y-3 p-4`}>
                  <div><h3 className="text-sm font-extrabold">Preço de cada serviço</h3><p className="mt-1 text-xs leading-relaxed text-zinc-500">Informe os valores em reais. Campos vazios não aparecem no PDF; o valor final só é calculado quando todos os serviços selecionados têm preço.</p></div>
                  <div className="space-y-2">
                    {report.services.map((service) => <label key={service} className="grid grid-cols-[minmax(0,1fr)_minmax(120px,160px)] items-center gap-3 rounded-xl border border-zinc-200 p-3 text-sm font-semibold dark:border-zinc-800">
                      <span className="min-w-0">{service}</span>
                      <span className="relative"><span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500">R$</span><input className={`${inputClass} pl-9`} type="text" inputMode="decimal" autoComplete="off" value={report.servicePrices[service] ?? ''} onChange={(event) => updateServicePrice(service, event.target.value)} placeholder="Não preenchido" aria-label={`Preço para ${service}`} /></span>
                    </label>)}
                  </div>
                  <label className="block max-w-xs space-y-1.5 text-xs font-bold">Desconto (R$), se houver<span className="relative block"><span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500">R$</span><input className={`${inputClass} pl-9`} type="text" inputMode="decimal" autoComplete="off" value={report.discount} onChange={(event) => updateField('discount', event.target.value)} placeholder="Opcional" aria-label="Desconto em reais" /></span></label>
                  {financialSummary.total !== undefined && <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-extrabold text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">Valor final calculado: {formatServiceReportCurrency(financialSummary.total)}</p>}
                  {financialSummary.unpricedServices.length > 0 && <p className="text-xs text-amber-800 dark:text-amber-200">O total ficará oculto até preencher os preços de todos os serviços selecionados.</p>}
                  {financialErrors.map((error) => <p key={error} role="alert" className="text-xs font-semibold text-red-700 dark:text-red-300">{error}</p>)}
                </div>}
                <div className={`${cardClass} space-y-3 p-4`}>
                  <div><h3 className="text-sm font-extrabold">Pagamento (opcional)</h3><p className="mt-1 text-xs text-zinc-500">Só será incluído no relatório se você selecionar os campos.</p></div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="space-y-1.5 text-xs font-bold">Forma de pagamento<select className={inputClass} value={report.paymentMethod} onChange={(event) => updateField('paymentMethod', event.target.value)}><option value="">Não informar</option>{PAYMENT_METHOD_OPTIONS.map((method) => <option key={method} value={method}>{method}</option>)}</select></label>
                    <label className="space-y-1.5 text-xs font-bold">Status do pagamento<select className={inputClass} value={report.paymentStatus} onChange={(event) => updateField('paymentStatus', event.target.value)}><option value="">Não informar</option>{PAYMENT_STATUS_OPTIONS.map((status) => <option key={status} value={status}>{status}</option>)}</select></label>
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <h3 className={sectionHeadingClass}>Escolha uma parte do veículo</h3>
                  <p className={`mt-1 text-sm ${secondaryTextClass}`}>A lista abaixo mostra somente produtos associados à parte selecionada.</p>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {SERVICE_REPORT_AREAS.map((area) => {
                    const current = report.areas[area.id];
                    const count = current?.products.length ?? 0;
                    const active = activeArea === area.id;
                    return <button key={area.id} type="button" aria-pressed={active} onClick={() => setActiveArea(area.id)} className={`min-h-11 rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${active ? 'border-blue-500 bg-blue-700 text-white' : isDark ? 'border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-zinc-500' : 'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-400'}`}>
                      <span className="block">{area.label}</span><span className={`mt-1 block text-[10px] ${active ? 'text-blue-100' : 'text-zinc-500'}`}>{count ? `${count} produto(s)` : current?.condition ? 'condição marcada' : 'sem seleção'}</span>
                    </button>;
                  })}
                </div>
                <div className={`${cardClass} space-y-3 p-3 sm:p-4`}>
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div><h4 className="text-sm font-extrabold">{currentArea.label}</h4><p className="text-xs text-zinc-500">Selecione a condição se quiser incluí-la no relatório.</p></div>
                    <label className="w-full space-y-1 text-[11px] font-bold sm:max-w-[260px]">Condição encontrada
                      <select className={inputClass} value={selectedArea?.condition ?? ''} onChange={(event) => setReport((current) => setServiceReportAreaCondition(current, activeArea, event.target.value ? event.target.value as ServiceReportCondition : undefined))} aria-label={`Condição encontrada para ${currentArea.label}`}>
                        {CONDITION_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                    </label>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                    <h4 className="text-xs font-extrabold uppercase tracking-wide text-zinc-500">Produtos Vonixx e cadastrados manualmente</h4>
                    {onAddCustomProduct && <button type="button" onClick={() => setAddingProduct(true)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-blue-500/40 bg-blue-50 px-3 py-2 text-xs font-extrabold text-blue-800 dark:bg-blue-950/30 dark:text-blue-200"><PackagePlus className="h-4 w-4" />Cadastrar produto nesta área</button>}
                  </div>
                  {areaProducts.length ? (
                    <div className="space-y-2">
                      {areaProducts.map((product) => {
                        const checked = Boolean(selectedArea?.products.some((item) => item.key === product.key));
                        return <label key={product.key} className={`${checkboxClasses(checked, isDark)} cursor-pointer`}>
                          <input type="checkbox" checked={checked} onChange={() => toggleProduct(product)} className="h-4 w-4 accent-blue-600" />
                          <span className="min-w-0 flex-1"><span className="block">{product.name}</span><span className="mt-0.5 block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">{product.brand}{product.volume ? ` · ${product.volume}` : ''}</span></span>
                          {checked && <Check className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-300" />}
                        </label>;
                      })}
                    </div>
                  ) : <EmptySection text={`Nenhum produto associado a ${currentArea.label}. Cadastre um produto e vincule-o a esta área para usar nos próximos relatórios.`} />}
                </div>
                <p className="text-[11px] leading-relaxed text-zinc-500">Produtos fixos exibidos aqui são da Vonixx. Produtos de outras marcas só aparecem depois de cadastrados manualmente e associados à área correta.</p>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <h3 className={sectionHeadingClass}>Observações opcionais</h3>
                  <p className={`mt-1 text-sm ${secondaryTextClass}`}>Marque somente o que foi observado ou informado no atendimento.</p>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {SERVICE_REPORT_OBSERVATION_OPTIONS.map((item) => <label key={item} className={checkboxClasses(report.observations.includes(item), isDark)}><input type="checkbox" checked={report.observations.includes(item)} onChange={() => toggleSelection('observations', item)} className="h-4 w-4 accent-blue-600" /><span>{item}</span></label>)}
                </div>
                <label className="block space-y-1.5 text-xs font-bold">Observação personalizada (opcional)<textarea className={`${inputClass} min-h-24 resize-y`} value={report.customObservation} onChange={(event) => updateField('customObservation', event.target.value)} maxLength={700} placeholder="Digite apenas se quiser acrescentar algum detalhe específico." /></label>
                <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
                  <h3 className={sectionHeadingClass}>Cuidados recomendados</h3>
                  <p className={`mb-3 mt-1 text-sm ${secondaryTextClass}`}>Selecione apenas orientações adequadas ao produto e serviço realizados.</p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{SERVICE_REPORT_CARE_OPTIONS.map((item) => <label key={item} className={checkboxClasses(report.recommendedCare.includes(item), isDark)}><input type="checkbox" checked={report.recommendedCare.includes(item)} onChange={() => toggleSelection('recommendedCare', item)} className="h-4 w-4 accent-blue-600" /><span>{item}</span></label>)}</div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <div>
                  <h3 className={sectionHeadingClass}>Prévia do relatório</h3>
                  <p className={`mt-1 text-sm ${secondaryTextClass}`}>Revise abaixo. O PDF não inclui fotos, omite campos vazios e mostra as áreas atendidas sem listar produtos usados.</p>
                </div>
                <article data-testid="service-report-preview" className="mx-auto max-w-2xl overflow-hidden rounded-xl border border-zinc-300 bg-white text-zinc-950 shadow-lg">
                  <header className="flex items-center gap-4 bg-zinc-950 px-4 py-4 text-white sm:px-6">
                    <img src={logoSrc} alt="Logo do estúdio" className="h-12 max-w-24 rounded object-contain" />
                    <div className="min-w-0"><p className="truncate text-sm font-extrabold sm:text-base">{studioProfile.nomeEstetica}</p>{contactLines.length > 0 && <p className="mt-1 text-[10px] leading-relaxed text-zinc-300">{contactLines.join(' · ')}</p>}</div>
                  </header>
                  <div className="space-y-4 p-4 sm:p-6">
                    <div><h4 className="text-xl font-black tracking-wide">RELATÓRIO DO SERVIÇO</h4><div className="mt-2 h-1 w-14 rounded bg-red-600" /></div>
                    {(report.clientName || report.vehicle || report.color) && <PreviewSection title="Cliente e veículo">{report.clientName && <p>Cliente: {report.clientName}</p>}{report.vehicle && <p>Veículo: {report.vehicle}</p>}{report.color && <p>Cor: {report.color}</p>}</PreviewSection>}
                    {report.serviceDate && <PreviewSection title="Data do atendimento"><p>{formatServiceReportDate(report.serviceDate)}</p></PreviewSection>}
                    {report.services.length > 0 && <PreviewSection title="Serviços realizados"><BulletList items={report.services} /></PreviewSection>}
                    {SERVICE_REPORT_AREAS.some(({ id }) => { const area = report.areas[id]; return Boolean(area && (area.condition || area.products.length)); }) && <PreviewSection title="Partes atendidas e condição">{SERVICE_REPORT_AREAS.map(({ id, label }) => { const area = report.areas[id]; if (!area || (!area.condition && area.products.length === 0)) return null; return <div key={id} className="mb-2 last:mb-0"><p className="font-extrabold">{label}</p>{area.condition && <p className="text-zinc-600">Condição: {SERVICE_REPORT_CONDITION_LABELS[area.condition]}</p>}</div>; })}</PreviewSection>}
                    {(report.observations.length > 0 || report.customObservation.trim()) && <PreviewSection title="Observações"><BulletList items={[...report.observations, ...(report.customObservation.trim() ? [report.customObservation.trim()] : [])]} /></PreviewSection>}
                    {report.recommendedCare.length > 0 && <PreviewSection title="Cuidados recomendados"><BulletList items={report.recommendedCare} /></PreviewSection>}
                    {hasFinancialDetails && <PreviewSection title="Resumo financeiro">
                      {financialSummary.serviceLines.filter((line) => line.amount !== undefined).map((line) => <p key={line.service} className="flex justify-between gap-3"><span>{line.service}</span><span className="shrink-0 font-semibold">{formatServiceReportCurrency(line.amount!)}</span></p>)}
                      {financialSummary.subtotal !== undefined && <p className="flex justify-between gap-3 border-t border-zinc-200 pt-2 font-semibold"><span>Subtotal dos serviços</span><span>{formatServiceReportCurrency(financialSummary.subtotal)}</span></p>}
                      {financialSummary.discount !== undefined && <p className="flex justify-between gap-3"><span>Desconto</span><span>{formatServiceReportCurrency(financialSummary.discount)}</span></p>}
                      {report.paymentMethod && <p>Forma de pagamento: {report.paymentMethod}</p>}
                      {report.paymentStatus && <p>Status do pagamento: {report.paymentStatus}</p>}
                      {financialSummary.total !== undefined && <p className="mt-2 rounded-lg bg-red-700 px-3 py-3 text-center text-base font-black text-white">Valor final cobrado: {formatServiceReportCurrency(financialSummary.total)}</p>}
                    </PreviewSection>}
                    {financialSummary.unpricedServices.length > 0 && <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">O valor final não será exibido enquanto houver serviço sem preço informado. Nenhum valor será estimado.</p>}
                    {financialErrors.map((error) => <p key={error} role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-xs font-semibold text-red-800">{error}</p>)}
                    <p className="rounded-lg bg-zinc-100 px-3 py-3 text-center text-sm font-semibold text-zinc-700">{studioProfile.mensagemRodape.trim() || 'Obrigado pela confiança em nosso trabalho!'}</p>
                    {!meaningfulContent && <p className="rounded-lg border border-dashed border-amber-400 bg-amber-50 p-3 text-sm text-amber-900">Selecione ao menos um serviço, produto, condição, observação ou cuidado antes de gerar o PDF.</p>}
                  </div>
                  <footer className="border-t border-zinc-200 px-4 py-3 text-[10px] text-zinc-500 sm:px-6">{studioProfile.nomeEstetica}</footer>
                </article>

                <div className={`${cardClass} space-y-3 p-4`}>
                  <div><h3 className="text-sm font-extrabold">Salvar esta combinação como modelo</h3><p className="mt-1 text-xs leading-relaxed text-zinc-500">O modelo guarda serviços, produtos, condições e opções selecionadas; não guarda identidade, observação livre nem preço, desconto ou dados de pagamento do atendimento.</p></div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input className={inputClass} value={templateName} onChange={(event) => setTemplateName(event.target.value)} maxLength={60} placeholder="Ex.: Lavagem técnica + proteção" aria-label="Nome do modelo de atendimento" />
                    <button type="button" onClick={handleSaveTemplate} disabled={!templateName.trim()} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-2 text-sm font-extrabold text-white disabled:opacity-50"><Save className="h-4 w-4" />Salvar como modelo</button>
                  </div>
                </div>
              </div>
            )}

            {feedback && <div role={feedback.type === 'error' ? 'alert' : 'status'} className={`mt-4 flex items-start gap-2 rounded-xl border px-3 py-2.5 text-sm ${feedback.type === 'success' ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200' : feedback.type === 'error' ? 'border-red-300 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200' : 'border-blue-300 bg-blue-50 text-blue-900 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-200'}`}><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{feedback.text}</div>}
          </div>

          <footer className={`grid shrink-0 grid-cols-2 gap-2 border-t px-4 py-3 sm:flex sm:items-center sm:justify-between sm:px-6 ${isDark ? 'border-zinc-800 bg-zinc-950' : 'border-zinc-200 bg-white'}`}>
            <button type="button" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={step === 0 || generating} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-zinc-300 px-3 py-2 text-sm font-bold text-zinc-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-200"><ArrowLeft className="h-4 w-4" />Voltar</button>
            <button type="button" onClick={handleClearForm} disabled={generating} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-bold text-amber-900 disabled:opacity-50 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200"><Trash2 className="h-4 w-4" />Limpar formulário</button>
            <button type="button" onClick={() => { setFeedback(null); setStep((current) => Math.min(STEPS.length - 1, current + 1)); }} disabled={step === STEPS.length - 1 || generating} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-40">Próximo<ArrowRight className="h-4 w-4" /></button>
            {step === STEPS.length - 1 ? <button type="button" onClick={() => void handleGeneratePdf()} disabled={!meaningfulContent || generating || financialErrors.length > 0} data-testid="generate-service-report-pdf-btn" className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-extrabold text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-1">{generating ? <><Loader2 className="h-4 w-4 animate-spin" />Gerando PDF...</> : <><Download className="h-4 w-4" />Gerar PDF</>}</button> : <button type="button" disabled className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-extrabold text-white opacity-40 sm:col-span-1" title="Disponível após revisar a prévia"><Download className="h-4 w-4" />Gerar PDF</button>}
          </footer>
        </section>
      </div>
      <AddProductAiModal
        isOpen={addingProduct}
        initialAreaId={activeArea}
        onClose={() => setAddingProduct(false)}
        onSaveProduct={handleSaveProduct}
      />
    </>
  );
};

const PreviewSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="border-t border-zinc-200 pt-3 first:border-0 first:pt-0">
    <h5 className="mb-1.5 text-xs font-black uppercase tracking-wide text-zinc-700">{title}</h5>
    <div className="space-y-1 text-sm leading-relaxed text-zinc-800">{children}</div>
  </section>
);

const BulletList: React.FC<{ items: string[] }> = ({ items }) => (
  <ul className="space-y-1">{items.filter((item) => item.trim()).map((item, index) => <li key={`${item}-${index}`} className="flex gap-2"><span aria-hidden="true">•</span><span>{item}</span></li>)}</ul>
);
