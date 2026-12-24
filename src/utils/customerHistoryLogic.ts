import { normalizeSearchText } from './detailingLogic';

export type AppointmentStatus = 'Agendado' | 'Concluído' | 'Cancelado';

export interface CustomerAppointment {
  id: string;
  clientName: string;
  plate: string;
  vehicle: string;
  phone: string;
  date: string;
  time: string;
  services: string;
  quotePrice: number | null;
  finalPrice: number | null;
  status: AppointmentStatus;
  notes: string;
  createdAt: number;
  updatedAt: number;
}

export type AppointmentFilter = 'Todos' | AppointmentStatus;

export function normalizePlate(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function filterCustomerAppointments(
  appointments: CustomerAppointment[],
  search: string,
  status: AppointmentFilter = 'Todos'
): CustomerAppointment[] {
  const normalizedQuery = normalizeSearchText(search.trim());
  const plateQuery = normalizePlate(search);
  return appointments
    .filter((item) => {
      const matchesStatus = status === 'Todos' || item.status === status;
      if (!matchesStatus || !normalizedQuery) return matchesStatus;
      const textHaystack = normalizeSearchText(
        `${item.clientName} ${item.vehicle} ${item.services} ${item.phone} ${item.notes}`
      );
      const matchesText = textHaystack.includes(normalizedQuery);
      const matchesPlate = plateQuery.length > 0 && normalizePlate(item.plate).includes(plateQuery);
      return matchesText || matchesPlate;
    })
    .sort((a, b) => {
      const byDate = `${b.date}T${b.time || '00:00'}`.localeCompare(`${a.date}T${a.time || '00:00'}`);
      return byDate || b.updatedAt - a.updatedAt;
    });
}

export function getAppointmentMetrics(
  appointments: CustomerAppointment[],
  today: string
): { clients: number; upcoming: number; completedRevenue: number } {
  const clients = new Set(
    appointments.map((item) => normalizePlate(item.plate) || normalizeSearchText(item.clientName))
  );
  return {
    clients: clients.size,
    upcoming: appointments.filter(
      (item) => item.status === 'Agendado' && item.date >= today
    ).length,
    completedRevenue: appointments.reduce(
      (sum, item) => sum + (item.status === 'Concluído' ? item.finalPrice ?? 0 : 0),
      0
    ),
  };
}

export function parseLocalizedPrice(value: string): number | null {
  const cleaned = value.trim().replace(/[^\d,.-]/g, '');
  if (!cleaned) return null;
  const normalized = cleaned.includes(',')
    ? cleaned.replace(/\./g, '').replace(',', '.')
    : cleaned;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed * 100) / 100 : null;
}

export function formatBRL(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
