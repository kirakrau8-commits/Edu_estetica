import React, { useEffect, useMemo, useState } from 'react';
import {
  BadgeDollarSign,
  Calculator,
  Check,
  ClipboardList,
  CloudSun,
  Clock3,
  Copy,
  MessageSquareText,
  PackagePlus,
  Plus,
  Trash2,
  TrendingUp,
  X,
  XCircle,
} from 'lucide-react';

type BusinessTab = 'whatsapp' | 'orcamento' | 'lucro' | 'tempo' | 'clima' | 'combo' | 'pendencias';
type VehicleSize = 'hatch' | 'sedan' | 'suv';
type PendingItem = { id: string; text: string; done: boolean; createdAt: number };

const PENDING_KEY = 'edu_estetica_assistant_pending_v1';
const EXPENSE_KEY = 'edu_estetica_assistant_expenses_v1';

const sizeLabel: Record<VehicleSize, string> = { hatch: 'Hatch / compacto', sedan: 'Sedan', suv: 'SUV / picape' };
const sizeMultiplier: Record<VehicleSize, number> = { hatch: 1, sedan: 1.2, suv: 1.5 };
const serviceOptions = ['Lavagem técnica', 'Higienização interna', 'Polimento', 'Proteção / selante', 'Limpeza de motor', 'Detalhamento de rodas'];
const tabs: Array<{ id: BusinessTab; label: string; icon: React.ReactNode }> = [
  { id: 'whatsapp', label: 'WhatsApp', icon: <MessageSquareText className="w-3.5 h-3.5" /> },
  { id: 'orcamento', label: 'Orçamento', icon: <BadgeDollarSign className="w-3.5 h-3.5" /> },
  { id: 'lucro', label: 'Lucro', icon: <TrendingUp className="w-3.5 h-3.5" /> },
  { id: 'tempo', label: 'Tempo', icon: <Clock3 className="w-3.5 h-3.5" /> },
  { id: 'clima', label: 'Clima', icon: <CloudSun className="w-3.5 h-3.5" /> },
  { id: 'combo', label: 'Combo', icon: <PackagePlus className="w-3.5 h-3.5" /> },
  { id: 'pendencias', label: 'Pendências', icon: <ClipboardList className="w-3.5 h-3.5" /> },
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}

function money(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function estimateHours(size: VehicleSize, services: string[]): number {
  const base: Record<string, number> = {
    'Lavagem técnica': 1.5,
    'Higienização interna': 3,
    Polimento: 5,
    'Proteção / selante': 2,
    'Limpeza de motor': 1.25,
    'Detalhamento de rodas': 1,
  };
  const total = services.reduce((sum, service) => sum + (base[service] || 1), 0) * sizeMultiplier[size];
  return Math.max(1, Math.round(total * 2) / 2);
}

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-300 space-y-1">
    <span>{label}</span>{children}
  </label>
);

const inputClass = 'w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-950 dark:text-zinc-100 outline-none focus:border-blue-500';

export const AssistantBusinessTools: React.FC<{ isDark: boolean; onClose?: () => void }> = ({ isDark, onClose }) => {
  const [tab, setTab] = useState<BusinessTab>('whatsapp');
  const [size, setSize] = useState<VehicleSize>('hatch');
  const [client, setClient] = useState('');
  const [serviceText, setServiceText] = useState('');
  const [price, setPrice] = useState('');
  const [whatsappAnswer, setWhatsappAnswer] = useState('');
  const [fixed, setFixed] = useState(() => readJson<{ fixed?: string }>(EXPENSE_KEY, {}).fixed || '');
  const [variable, setVariable] = useState(() => readJson<{ variable?: string }>(EXPENSE_KEY, {}).variable || '');
  const [monthlyServices, setMonthlyServices] = useState(() => readJson<{ monthlyServices?: string }>(EXPENSE_KEY, {}).monthlyServices || '');
  const [pendingText, setPendingText] = useState('');
  const [pending, setPending] = useState<PendingItem[]>(() => readJson(PENDING_KEY, []));
  const [selectedServices, setSelectedServices] = useState<string[]>(['Lavagem técnica']);
  const [temperature, setTemperature] = useState('');
  const [humidity, setHumidity] = useState('');
  const [rain, setRain] = useState(false);

  useEffect(() => { localStorage.setItem(PENDING_KEY, JSON.stringify(pending)); }, [pending]);
  useEffect(() => { localStorage.setItem(EXPENSE_KEY, JSON.stringify({ fixed, variable, monthlyServices })); }, [fixed, variable, monthlyServices]);

  const estimated = useMemo(() => estimateHours(size, selectedServices), [size, selectedServices]);
  const suggestedMin = Math.round(estimated * 70);
  const suggestedMax = Math.round(estimated * 110);
  const priceNumber = Number(price.replace(',', '.')) || 0;
  const fixedNumber = Number(fixed.replace(',', '.')) || 0;
  const variableNumber = Number(variable.replace(',', '.')) || 0;
  const serviceCount = Number(monthlyServices) || 0;
  const profit = priceNumber - variableNumber - (serviceCount ? fixedNumber / serviceCount : 0);
  const climateWarning = rain || Number(humidity) >= 80 || Number(temperature) >= 34;

  const toggleService = (service: string) => setSelectedServices((current) => current.includes(service) ? current.filter((item) => item !== service) : [...current, service]);
  const addPending = () => {
    const text = pendingText.trim();
    if (!text) return;
    setPending((current) => [{ id: `${Date.now()}`, text, done: false, createdAt: Date.now() }, ...current]);
    setPendingText('');
  };
  const copyText = async (text: string) => { try { await navigator.clipboard?.writeText(text); } catch { /* clipboard may be unavailable */ } };

  const whatsappTemplates = [
    { label: 'Prazo de serviço', text: `Olá${client ? `, ${client}` : ''}! Para ${sizeLabel[size]}, o serviço leva aproximadamente ${estimated} horas de trabalho. O prazo pode variar conforme o estado do veículo; aviso você assim que estiver pronto.` },
    { label: 'Precisa deixar o dia todo?', text: `Não necessariamente${client ? `, ${client}` : ''}. Para este serviço, reserve aproximadamente ${estimated} horas. Se preferir, combinamos o melhor horário de entrega e retirada para você.` },
    { label: 'Simples x completo', text: `O serviço simples resolve a limpeza e o cuidado essencial. O completo inclui mais etapas de detalhamento, acabamento e proteção, deixando um resultado mais profundo e duradouro. Posso montar as duas opções para você comparar.` },
  ];

  return (
    <section className={`mx-4 sm:mx-6 my-2 rounded-xl border-2 ${isDark ? 'border-blue-500/40 bg-zinc-950/90' : 'border-blue-200 bg-white/95'} shadow-sm`} data-testid="assistant-business-tools">
      <div className="px-3 pt-3 flex items-center gap-2">
        <Calculator className="w-4 h-4 text-blue-600 shrink-0" />
        <div className="min-w-0 flex-1"><h3 className={`text-sm font-extrabold ${isDark ? 'text-white' : 'text-zinc-950'}`}>Gestão rápida da estética</h3><p className="text-[11px] text-zinc-500">Orçamentos, respostas e controle do serviço</p></div>
        {onClose && <button type="button" onClick={onClose} aria-label="Fechar gestão rápida" className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"><X className="w-4 h-4" /></button>}
      </div>
      <div className="px-3 pt-2 flex gap-1.5 overflow-x-auto no-scrollbar">
        {tabs.map((item) => <button key={item.id} type="button" onClick={() => setTab(item.id)} className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-extrabold border cursor-pointer ${tab === item.id ? 'bg-blue-700 text-white border-blue-700' : isDark ? 'bg-zinc-900 text-zinc-300 border-zinc-700' : 'bg-zinc-50 text-zinc-700 border-zinc-300'}`}>{item.icon}{item.label}</button>)}
      </div>
      <div className="p-3 space-y-3">
        {(tab === 'whatsapp' || tab === 'tempo' || tab === 'orcamento' || tab === 'combo') && <div className="grid grid-cols-1 sm:grid-cols-2 gap-2"><Field label="Porte do carro"><select className={inputClass} value={size} onChange={(e) => setSize(e.target.value as VehicleSize)}>{Object.entries(sizeLabel).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></Field><Field label="Nome do cliente (opcional)"><input className={inputClass} value={client} onChange={(e) => setClient(e.target.value)} placeholder="Ex.: Ricardo" /></Field></div>}

        {tab === 'whatsapp' && <div className="space-y-2">{whatsappTemplates.map((item) => <div key={item.label} className={`rounded-lg border p-2.5 ${isDark ? 'border-zinc-700 bg-zinc-900' : 'border-zinc-200 bg-zinc-50'}`}><div className="flex items-center justify-between gap-2"><strong className={`text-xs ${isDark ? 'text-white' : 'text-zinc-950'}`}>{item.label}</strong><button type="button" onClick={() => { setWhatsappAnswer(item.text); void copyText(item.text); }} className="inline-flex items-center gap-1 rounded-md bg-blue-700 px-2 py-1 text-[11px] font-bold text-white cursor-pointer"><Copy className="w-3 h-3" /> Copiar</button></div><p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">{item.text}</p></div>)}{whatsappAnswer && <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 p-2 text-xs font-bold text-emerald-800 dark:text-emerald-300">Resposta copiada. Cole no WhatsApp.</div>}</div>}

        {tab === 'orcamento' && <div className="space-y-2"><Field label="Serviços necessários"><textarea className={inputClass} rows={3} value={serviceText} onChange={(e) => setServiceText(e.target.value)} placeholder="Ex.: lavagem técnica + higienização interna" /></Field><Field label="Valor final (opcional, R$)"><input className={inputClass} inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder={`${suggestedMin} a ${suggestedMax}`} /></Field><div className="rounded-lg bg-blue-50 dark:bg-blue-950/40 p-3 text-sm leading-relaxed text-blue-900 dark:text-blue-200">Faixa sugerida: <strong>{money(suggestedMin)} a {money(suggestedMax)}</strong>.<br />Olá{client ? `, ${client}` : ''}! Para o seu {sizeLabel[size].toLowerCase()}, o serviço de <strong>{serviceText || 'detalhamento automotivo'}</strong> fica em <strong>{priceNumber ? money(priceNumber) : `${money(suggestedMin)} a ${money(suggestedMax)}`}</strong>. O prazo estimado é de aproximadamente <strong>{estimated} horas</strong>, sujeito à avaliação do veículo.</div><button type="button" onClick={() => void copyText(`Olá${client ? `, ${client}` : ''}! Para o seu ${sizeLabel[size].toLowerCase()}, o serviço de ${serviceText || 'detalhamento automotivo'} fica em ${priceNumber ? money(priceNumber) : `${money(suggestedMin)} a ${money(suggestedMax)}`}. O prazo estimado é de aproximadamente ${estimated} horas, sujeito à avaliação do veículo.`)} className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white cursor-pointer">Copiar orçamento</button></div>}

        {tab === 'lucro' && <div className="space-y-2"><div className="grid grid-cols-1 sm:grid-cols-3 gap-2"><Field label="Despesas fixas/mês"><input className={inputClass} inputMode="decimal" value={fixed} onChange={(e) => setFixed(e.target.value)} placeholder="2500" /></Field><Field label="Custo variável do serviço"><input className={inputClass} inputMode="decimal" value={variable} onChange={(e) => setVariable(e.target.value)} placeholder="80" /></Field><Field label="Serviços/mês"><input className={inputClass} inputMode="numeric" value={monthlyServices} onChange={(e) => setMonthlyServices(e.target.value)} placeholder="30" /></Field></div><Field label="Preço cobrado neste serviço"><input className={inputClass} inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="350" /></Field><div className={`grid grid-cols-2 gap-2 rounded-lg p-3 ${profit >= 0 ? 'bg-emerald-50 dark:bg-emerald-950/40' : 'bg-red-50 dark:bg-red-950/40'}`}><div><span className="text-[11px] text-zinc-500">Custo fixo rateado</span><strong className="block text-sm">{serviceCount ? money(fixedNumber / serviceCount) : 'R$ —'}</strong></div><div><span className="text-[11px] text-zinc-500">Sobra estimada</span><strong className={`block text-sm ${profit >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-700 dark:text-red-300'}`}>{priceNumber ? money(profit) : 'R$ —'}</strong></div></div></div>}

        {tab === 'tempo' && <div className="space-y-2"><div className="grid grid-cols-2 gap-2">{serviceOptions.map((service) => <label key={service} className={`flex items-center gap-2 rounded-lg border p-2 text-xs font-bold cursor-pointer ${selectedServices.includes(service) ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40' : 'border-zinc-300 dark:border-zinc-700'}`}><input type="checkbox" checked={selectedServices.includes(service)} onChange={() => toggleService(service)} />{service}</label>)}</div><div className="rounded-lg bg-amber-50 dark:bg-amber-950/40 p-3 text-sm text-amber-900 dark:text-amber-200"><Clock3 className="inline w-4 h-4 mr-1" /> Estimativa: <strong>{estimated} horas de trabalho</strong>. Reserve margem para inspeção, secagem e acabamento final.</div></div>}

        {tab === 'clima' && <div className="space-y-2"><div className="grid grid-cols-2 gap-2"><Field label="Temperatura (°C)"><input className={inputClass} inputMode="decimal" value={temperature} onChange={(e) => setTemperature(e.target.value)} placeholder="32" /></Field><Field label="Umidade (%)"><input className={inputClass} inputMode="numeric" value={humidity} onChange={(e) => setHumidity(e.target.value)} placeholder="75" /></Field></div><label className="flex items-center gap-2 text-sm font-bold text-zinc-700 dark:text-zinc-200"><input type="checkbox" checked={rain} onChange={(e) => setRain(e.target.checked)} /> Há chuva ou previsão de chuva</label><div className={`rounded-lg p-3 text-sm leading-relaxed ${climateWarning ? 'bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200' : 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'}`}>{climateWarning ? 'Atenção: aumente o tempo de secagem, trabalhe em local coberto e evite aplicar proteção sob calor excessivo ou umidade alta.' : 'Condições aparentemente favoráveis. Ainda confirme sombra, ventilação e ausência de poeira antes de iniciar.'}</div></div>}

        {tab === 'combo' && <div className="space-y-2"><div className="grid grid-cols-2 gap-2">{serviceOptions.map((service) => <label key={service} className={`flex items-center gap-2 rounded-lg border p-2 text-xs font-bold cursor-pointer ${selectedServices.includes(service) ? 'border-violet-500 bg-violet-50 dark:bg-violet-950/40' : 'border-zinc-300 dark:border-zinc-700'}`}><input type="checkbox" checked={selectedServices.includes(service)} onChange={() => toggleService(service)} />{service}</label>)}</div><div className="rounded-lg bg-violet-50 dark:bg-violet-950/40 p-3 text-sm leading-relaxed text-violet-900 dark:text-violet-200"><strong>Sugestão de pacote:</strong> {selectedServices.length ? selectedServices.join(' + ') : 'selecione serviços'}{selectedServices.length >= 2 ? '. Ofereça como um combo com economia percebida e explique o benefício de fazer as etapas na mesma visita.' : '. Combine com detalhamento de rodas ou proteção/selante para aumentar o resultado sem forçar a venda.'}</div></div>}

        {tab === 'pendencias' && <div className="space-y-2"><div className="flex gap-2"><input className={inputClass} value={pendingText} onChange={(e) => setPendingText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addPending(); } }} placeholder="Ex.: detalhe no para-choque dianteiro" /><button type="button" onClick={addPending} className="shrink-0 rounded-lg bg-blue-700 px-3 text-white cursor-pointer"><Plus className="w-4 h-4" /></button></div>{pending.length === 0 && <p className="rounded-lg border border-dashed border-zinc-300 p-3 text-xs text-zinc-500">Nenhuma pendência registrada. Adicione uma observação do carro.</p>}{pending.map((item) => <div key={item.id} className={`flex items-center gap-2 rounded-lg border-2 p-2.5 ${item.done ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' : 'border-red-400 bg-red-50 dark:bg-red-950/40'}`}><button type="button" onClick={() => setPending((current) => current.map((entry) => entry.id === item.id ? { ...entry, done: !entry.done } : entry))} className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white cursor-pointer ${item.done ? 'bg-emerald-600' : 'bg-red-600'}`} aria-label={item.done ? 'Marcar pendência como não feita' : 'Marcar pendência como feita'}>{item.done ? <Check className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}</button><span className={`flex-1 text-sm font-bold ${item.done ? 'text-emerald-900 dark:text-emerald-200 line-through' : 'text-red-900 dark:text-red-200'}`}>{item.text}</span><span className="text-[10px] font-extrabold uppercase">{item.done ? 'Feito' : 'Pendente'}</span><button type="button" onClick={() => setPending((current) => current.filter((entry) => entry.id !== item.id))} className="p-1 text-zinc-500 hover:text-red-600 cursor-pointer" aria-label="Excluir pendência"><Trash2 className="w-4 h-4" /></button></div>)}</div>}
      </div>
    </section>
  );
};
