import React, { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  CalendarDays,
  CarFront,
  CheckCircle2,
  CircleDollarSign,
  ClipboardList,
  Clock3,
  History,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import {
  AppointmentFilter,
  AppointmentStatus,
  CustomerAppointment,
  filterCustomerAppointments,
  formatBRL,
  getAppointmentMetrics,
  normalizePlate,
  parseLocalizedPrice,
} from '../../utils/customerHistoryLogic';

const STORAGE_KEY = 'edu_estetica_customer_appointments_v1';

type AppointmentForm = {
  clientName: string;
  plate: string;
  vehicle: string;
  phone: string;
  date: string;
  time: string;
  services: string;
  quotePrice: string;
  finalPrice: string;
  status: AppointmentStatus;
  notes: string;
};

const statusStyles: Record<AppointmentStatus, string> = {
  Agendado: 'border-cyan-400/30 bg-cyan-400/10 text-cyan-200',
  Concluído: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200',
  Cancelado: 'border-rose-400/30 bg-rose-400/10 text-rose-200',
};

const filterOptions: AppointmentFilter[] = ['Todos', 'Agendado', 'Concluído', 'Cancelado'];

function localDateInputValue(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

function loadAppointments(): CustomerAppointment[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CustomerAppointment =>
        item !== null && typeof item === 'object' &&
        typeof item.id === 'string' && typeof item.clientName === 'string' &&
        typeof item.plate === 'string' && typeof item.vehicle === 'string' &&
        typeof item.date === 'string' && typeof item.services === 'string'
    );
  } catch {
    return [];
  }
}

function moneyInput(value: number | null): string {
  return value === null ? '' : value.toFixed(2).replace('.', ',');
}

function emptyForm(): AppointmentForm {
  return {
    clientName: '', plate: '', vehicle: '', phone: '', date: localDateInputValue(),
    time: '', services: '', quotePrice: '', finalPrice: '', status: 'Agendado', notes: '',
  };
}

function dateLabel(value: string): string {
  if (!value) return 'Data não informada';
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

const Field: React.FC<{
  label: string;
  children: React.ReactNode;
  className?: string;
}> = ({ label, children, className = '' }) => (
  <label className={`block space-y-1.5 ${className}`}>
    <span className="text-[11px] font-bold uppercase tracking-[0.11em] text-zinc-400">{label}</span>
    {children}
  </label>
);

const inputClass = 'w-full rounded-xl border border-zinc-700 bg-zinc-950/80 px-3.5 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/15';

export const CustomerAppointmentHistory: React.FC = () => {
  const [appointments, setAppointments] = useState<CustomerAppointment[]>(loadAppointments);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<AppointmentFilter>('Todos');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AppointmentForm>(emptyForm);
  const [formError, setFormError] = useState('');
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [appointments]);

  const visibleAppointments = useMemo(
    () => filterCustomerAppointments(appointments, search, filter),
    [appointments, search, filter]
  );
  const metrics = useMemo(
    () => getAppointmentMetrics(appointments, localDateInputValue()),
    [appointments]
  );

  const openNewForm = () => {
    setEditingId(null);
    setForm(emptyForm());
    setFormError('');
    setFormOpen(true);
  };

  const editAppointment = (appointment: CustomerAppointment) => {
    setEditingId(appointment.id);
    setForm({
      clientName: appointment.clientName,
      plate: appointment.plate,
      vehicle: appointment.vehicle,
      phone: appointment.phone ?? '',
      date: appointment.date,
      time: appointment.time ?? '',
      services: appointment.services,
      quotePrice: moneyInput(appointment.quotePrice),
      finalPrice: moneyInput(appointment.finalPrice),
      status: appointment.status,
      notes: appointment.notes ?? '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const saveAppointment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const plate = form.plate.trim().toUpperCase();
    if (!form.clientName.trim() || normalizePlate(plate).length < 7 || !form.vehicle.trim() || !form.date || !form.services.trim()) {
      setFormError('Preencha nome, placa completa, veículo, data e serviço.');
      return;
    }
    const quotePrice = parseLocalizedPrice(form.quotePrice);
    const finalPrice = parseLocalizedPrice(form.finalPrice);
    if ((form.quotePrice.trim() && quotePrice === null) || (form.finalPrice.trim() && finalPrice === null)) {
      setFormError('Confira os valores: use somente números, por exemplo 350,00.');
      return;
    }

    const now = Date.now();
    const existing = appointments.find((item) => item.id === editingId);
    const saved: CustomerAppointment = {
      id: editingId ?? `appointment-${now}-${Math.random().toString(36).slice(2, 7)}`,
      clientName: form.clientName.trim(),
      plate,
      vehicle: form.vehicle.trim(),
      phone: form.phone.trim(),
      date: form.date,
      time: form.time,
      services: form.services.trim(),
      quotePrice,
      finalPrice,
      status: form.status,
      notes: form.notes.trim(),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    setAppointments((current) => existing
      ? current.map((item) => item.id === editingId ? saved : item)
      : [saved, ...current]
    );
    setSearch(plate);
    setFilter('Todos');
    setFormOpen(false);
    setEditingId(null);
  };

  const deleteAppointment = (appointment: CustomerAppointment) => {
    if (!window.confirm(`Excluir o registro de ${appointment.clientName} — placa ${appointment.plate}?`)) return;
    setAppointments((current) => current.filter((item) => item.id !== appointment.id));
  };

  return (
    <section className="view-fade-in mx-auto max-w-6xl space-y-5 sm:space-y-6" data-testid="customer-appointment-history">
      <div className="relative overflow-hidden rounded-[28px] border border-cyan-400/20 bg-[radial-gradient(ellipse_at_top_right,rgba(34,211,238,0.16),transparent_45%),linear-gradient(135deg,#111827_0%,#09090b_70%)] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.28)] sm:p-7">
        <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-cyan-200">
              <History className="h-3.5 w-3.5" /> Gestão de clientes
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">Agenda & histórico</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-300">
              Encontre o cliente pela placa e confira o que já foi feito, os valores combinados e os próximos agendamentos.
            </p>
          </div>
          <button type="button" onClick={openNewForm} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-cyan-300 px-5 py-3 text-sm font-extrabold text-zinc-950 shadow-lg shadow-cyan-950/30 transition hover:bg-cyan-200 active:scale-[0.98]">
            <Plus className="h-4 w-4" /> Novo agendamento
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <MetricCard icon={<UserRound className="h-4 w-4" />} label="Clientes na agenda" value={String(metrics.clients)} accent="cyan" />
        <MetricCard icon={<CalendarDays className="h-4 w-4" />} label="Próximos agendamentos" value={String(metrics.upcoming)} accent="violet" />
        <MetricCard icon={<CircleDollarSign className="h-4 w-4" />} label="Total concluído" value={formatBRL(metrics.completedRevenue)} accent="emerald" />
      </div>

      <div className="rounded-[24px] border border-zinc-800 bg-zinc-900/80 p-3 shadow-xl shadow-black/10 sm:p-4">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-cyan-300" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Pesquise pela placa, nome do cliente ou carro..."
            aria-label="Pesquisar histórico por placa, cliente ou veículo"
            className="h-14 w-full rounded-2xl border border-cyan-400/25 bg-zinc-950 pl-12 pr-4 text-sm font-semibold text-white placeholder:font-normal placeholder:text-zinc-500 outline-none transition focus:border-cyan-300 focus:ring-4 focus:ring-cyan-400/10 sm:text-base"
          />
        </label>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="px-1 text-xs text-zinc-400">
            {search.trim()
              ? <><span className="font-bold text-cyan-200">{visibleAppointments.length}</span> registro(s) encontrado(s)</>
              : `${appointments.length} registro(s) no histórico`}
          </p>
          <div className="flex max-w-full gap-1.5 overflow-x-auto pb-1">
            {filterOptions.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={filter === option}
                onClick={() => setFilter(option)}
                className={`whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-bold transition ${filter === option ? 'border-cyan-300/50 bg-cyan-300/15 text-cyan-100' : 'border-zinc-700 bg-zinc-950/60 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200'}`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>

      {storageError && (
        <div role="alert" className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs leading-relaxed text-amber-100">
          O navegador não conseguiu salvar os registros. Libere espaço no armazenamento do dispositivo e tente novamente.
        </div>
      )}
      <p className="-mt-2 px-1 text-[11px] text-zinc-500">Os dados ficam salvos neste dispositivo/navegador. Faça backup do aparelho para não perder seu histórico.</p>

      {visibleAppointments.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-zinc-700 bg-zinc-900/50 px-5 py-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-300/10 text-cyan-200">
            {appointments.length === 0 ? <CalendarDays className="h-6 w-6" /> : <Search className="h-6 w-6" />}
          </div>
          <h2 className="mt-4 text-lg font-extrabold text-white">
            {appointments.length === 0 ? 'Seu histórico começa aqui' : 'Nenhum registro encontrado'}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-zinc-400">
            {appointments.length === 0
              ? 'Cadastre o próximo atendimento com placa e valores para consultar tudo rapidinho na próxima visita.'
              : 'Confira a placa digitada ou limpe os filtros para ver os outros clientes.'}
          </p>
          {appointments.length === 0 && (
            <button type="button" onClick={openNewForm} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2.5 text-sm font-extrabold text-zinc-950">
              <Plus className="h-4 w-4" /> Adicionar primeiro agendamento
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {search.trim() && normalizePlate(search).length >= 5 && (
            <div className="flex items-center gap-2 px-1 text-xs font-semibold text-zinc-400">
              <Search className="h-3.5 w-3.5 text-cyan-300" />
              Histórico correspondente a <span className="font-mono font-extrabold tracking-wider text-cyan-100">{search.trim().toUpperCase()}</span>
            </div>
          )}
          {visibleAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              onEdit={() => editAppointment(appointment)}
              onDelete={() => deleteAppointment(appointment)}
            />
          ))}
        </div>
      )}

      {formOpen && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setFormOpen(false); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="appointment-form-title" className="max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-t-[28px] border border-zinc-700 bg-[#101014] shadow-2xl shadow-black/60 sm:rounded-[28px]">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-800 bg-[#101014]/95 px-5 py-4 backdrop-blur sm:px-6">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.17em] text-cyan-300">Ficha do atendimento</p>
                <h2 id="appointment-form-title" className="mt-0.5 text-lg font-black text-white">{editingId ? 'Editar registro' : 'Novo agendamento'}</h2>
              </div>
              <button type="button" onClick={() => setFormOpen(false)} aria-label="Fechar formulário" className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 text-zinc-300 hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={saveAppointment} className="space-y-5 p-5 sm:p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Nome do cliente *"><input autoFocus className={inputClass} value={form.clientName} onChange={(e) => setForm((f) => ({ ...f, clientName: e.target.value }))} placeholder="Ex.: Ana Lima" /></Field>
                <Field label="Placa do veículo *"><input className={`${inputClass} font-mono uppercase tracking-wider`} value={form.plate} onChange={(e) => setForm((f) => ({ ...f, plate: e.target.value.toUpperCase() }))} placeholder="ABC1D23" autoCapitalize="characters" /></Field>
                <Field label="Carro / modelo *"><input className={inputClass} value={form.vehicle} onChange={(e) => setForm((f) => ({ ...f, vehicle: e.target.value }))} placeholder="Ex.: Chevrolet Cruze LT 2020" /></Field>
                <Field label="Telefone / WhatsApp do cliente"><div className="relative"><Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" /><input type="tel" inputMode="tel" autoComplete="tel" className={`${inputClass} pl-10`} value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="(11) 99999-9999" /></div></Field>
                <Field label="Data do agendamento *"><input type="date" className={inputClass} value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} /></Field>
                <Field label="Horário"><input type="time" className={inputClass} value={form.time} onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))} /></Field>
              </div>
              <Field label="Serviço / pacote combinado *"><textarea rows={2} className={`${inputClass} resize-y`} value={form.services} onChange={(e) => setForm((f) => ({ ...f, services: e.target.value }))} placeholder="Ex.: lavagem técnica + higienização interna" /></Field>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Field label="Orçamento passado (R$)"><input inputMode="decimal" className={inputClass} value={form.quotePrice} onChange={(e) => setForm((f) => ({ ...f, quotePrice: e.target.value }))} placeholder="350,00" /></Field>
                <Field label="Valor cobrado (R$)"><input inputMode="decimal" className={inputClass} value={form.finalPrice} onChange={(e) => setForm((f) => ({ ...f, finalPrice: e.target.value }))} placeholder="Deixe vazio se ainda não concluiu" /></Field>
                <Field label="Situação"><select className={inputClass} value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as AppointmentStatus }))}><option>Agendado</option><option>Concluído</option><option>Cancelado</option></select></Field>
              </div>
              <Field label="Observações"><textarea rows={3} className={`${inputClass} resize-y`} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} placeholder="Preferências, estado do veículo, combinado especial..." /></Field>
              {formError && <p role="alert" className="rounded-xl border border-rose-400/30 bg-rose-400/10 px-3 py-2.5 text-xs font-semibold text-rose-200">{formError}</p>}
              <div className="flex flex-col-reverse gap-2 border-t border-zinc-800 pt-4 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setFormOpen(false)} className="min-h-11 rounded-xl border border-zinc-700 px-4 text-sm font-bold text-zinc-300 hover:bg-zinc-800">Cancelar</button>
                <button type="submit" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-cyan-300 px-5 text-sm font-extrabold text-zinc-950 hover:bg-cyan-200"><CheckCircle2 className="h-4 w-4" />{editingId ? 'Salvar alterações' : 'Adicionar ao histórico'}</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
};

const MetricCard: React.FC<{ icon: React.ReactNode; label: string; value: string; accent: 'cyan' | 'violet' | 'emerald' }> = ({ icon, label, value, accent }) => {
  const accentClass = {
    cyan: 'border-cyan-400/20 bg-cyan-400/10 text-cyan-200',
    violet: 'border-violet-400/20 bg-violet-400/10 text-violet-200',
    emerald: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-200',
  }[accent];
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl border ${accentClass}`}>{icon}</span>
        <div className="min-w-0"><p className="text-[11px] font-bold text-zinc-400">{label}</p><p className="mt-0.5 truncate text-lg font-black text-white tabular-nums">{value}</p></div>
      </div>
    </div>
  );
};

const AppointmentCard: React.FC<{
  appointment: CustomerAppointment;
  onEdit: () => void;
  onDelete: () => void;
}> = ({ appointment, onEdit, onDelete }) => (
  <article className="overflow-hidden rounded-[22px] border border-zinc-800 bg-zinc-900/75 shadow-lg shadow-black/10 transition hover:border-cyan-400/25">
    <div className="flex flex-col gap-4 p-4 sm:p-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-12 min-w-12 items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-300/10 px-2 font-mono text-xs font-black tracking-wider text-cyan-100">
            {appointment.plate.toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-base font-black text-white">{appointment.clientName}</h3>
              <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${statusStyles[appointment.status]}`}>
                {appointment.status === 'Concluído' ? <BadgeCheck className="h-3 w-3" /> : <Clock3 className="h-3 w-3" />}
                {appointment.status}
              </span>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-300"><CarFront className="h-3.5 w-3.5 shrink-0 text-zinc-500" />{appointment.vehicle}</p>
            {appointment.phone && <a href={`tel:${appointment.phone.replace(/[^+\d]/g, '')}`} className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-cyan-200 hover:text-cyan-100"><Phone className="h-3 w-3" />{appointment.phone}</a>}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-start">
          <button type="button" onClick={onEdit} aria-label={`Editar agendamento de ${appointment.clientName}`} className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-950 text-zinc-400 hover:border-cyan-400/40 hover:text-cyan-200"><Pencil className="h-4 w-4" /></button>
          <button type="button" onClick={onDelete} aria-label={`Excluir agendamento de ${appointment.clientName}`} className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-950 text-zinc-400 hover:border-rose-400/40 hover:text-rose-200"><Trash2 className="h-4 w-4" /></button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 rounded-2xl border border-zinc-800 bg-zinc-950/50 p-3 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-zinc-500"><ClipboardList className="h-3.5 w-3.5" /> Serviço combinado</p>
          <p className="mt-1 text-sm font-semibold leading-relaxed text-zinc-200">{appointment.services}</p>
          {appointment.notes && <p className="mt-2 border-t border-zinc-800 pt-2 text-xs leading-relaxed text-zinc-400">{appointment.notes}</p>}
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 sm:min-w-40">
          <CalendarDays className="h-4 w-4 shrink-0 text-cyan-300" />
          <div><p className="text-xs font-extrabold capitalize text-zinc-100">{dateLabel(appointment.date)}</p><p className="mt-0.5 text-[10px] text-zinc-500">{appointment.time || 'Horário flexível'}</p></div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-2">
        <PriceTile label="Orçamento passado" value={formatBRL(appointment.quotePrice)} />
        <PriceTile label="Valor cobrado" value={formatBRL(appointment.finalPrice)} isFinal />
      </div>
    </div>
  </article>
);

const PriceTile: React.FC<{ label: string; value: string; isFinal?: boolean }> = ({ label, value, isFinal = false }) => (
  <div className={`rounded-xl border px-3 py-2.5 ${isFinal ? 'border-emerald-400/15 bg-emerald-400/[0.045]' : 'border-zinc-800 bg-zinc-950/40'}`}>
    <p className="text-[10px] font-bold text-zinc-500">{label}</p>
    <p className={`mt-0.5 text-sm font-black tabular-nums ${isFinal ? 'text-emerald-200' : 'text-zinc-100'}`}>{value}</p>
  </div>
);
