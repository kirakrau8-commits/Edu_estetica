import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterCustomerAppointments,
  formatBRL,
  getAppointmentMetrics,
  normalizePlate,
  parseLocalizedPrice,
  CustomerAppointment,
} from './customerHistoryLogic';

const sample: CustomerAppointment[] = [
  {
    id: 'old', clientName: 'Ana Lima', plate: 'ABC-1D23', vehicle: 'Honda Civic Touring', phone: '',
    date: '2026-01-10', time: '09:00', services: 'Polimento técnico', quotePrice: 800, finalPrice: 750,
    status: 'Concluído', notes: 'Vitrificação solicitada', createdAt: 1, updatedAt: 1,
  },
  {
    id: 'new', clientName: 'Ana Lima', plate: 'ABC1D23', vehicle: 'Honda Civic Touring', phone: '',
    date: '2026-12-30', time: '14:30', services: 'Higienização interna', quotePrice: 450, finalPrice: null,
    status: 'Agendado', notes: '', createdAt: 2, updatedAt: 2,
  },
  {
    id: 'other', clientName: 'Bruno Souza', plate: 'XYZ-9Z99', vehicle: 'Toyota Corolla', phone: '',
    date: '2026-12-25', time: '10:00', services: 'Lavagem', quotePrice: 120, finalPrice: null,
    status: 'Cancelado', notes: '', createdAt: 3, updatedAt: 3,
  },
];

test('normalizePlate removes punctuation and spaces and uppercases the plate', () => {
  assert.equal(normalizePlate('abc 1d23'), 'ABC1D23');
});

test('filterCustomerAppointments finds the full plate history despite punctuation differences', () => {
  const matches = filterCustomerAppointments(sample, 'abc1d23');
  assert.deepEqual(matches.map((item) => item.id), ['new', 'old']);
});

test('filterCustomerAppointments supports customer/vehicle search and status filtering', () => {
  assert.deepEqual(filterCustomerAppointments(sample, 'honda', 'Concluído').map((item) => item.id), ['old']);
  assert.deepEqual(filterCustomerAppointments(sample, '', 'Cancelado').map((item) => item.id), ['other']);
});

test('getAppointmentMetrics counts unique plates, future bookings, and completed values only', () => {
  assert.deepEqual(getAppointmentMetrics(sample, '2026-12-24'), {
    clients: 2,
    upcoming: 1,
    completedRevenue: 750,
  });
});

test('parseLocalizedPrice handles Brazilian price formatting and invalid values', () => {
  assert.equal(parseLocalizedPrice('R$ 1.234,56'), 1234.56);
  assert.equal(parseLocalizedPrice('350,00'), 350);
  assert.equal(parseLocalizedPrice(''), null);
  assert.equal(parseLocalizedPrice('-20'), null);
});

test('formatBRL formats currency in pt-BR and preserves blank values', () => {
  assert.equal(formatBRL(1234.5), 'R$ 1.234,50');
  assert.equal(formatBRL(null), '—');
});
