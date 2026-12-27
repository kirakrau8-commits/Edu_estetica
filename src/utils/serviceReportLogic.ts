import { PRO_DETAILER_CATALOG, PRO_CATALOG_AREAS, ProAreaId } from '../data/proDetailerCatalog';
import type { CustomDetailingProduct } from './customProductsLogic';

export type ServiceReportCondition =
  | 'pouco-sujo'
  | 'moderadamente-sujo'
  | 'muito-sujo';

export const SERVICE_REPORT_CONDITION_LABELS: Record<ServiceReportCondition, string> = {
  'pouco-sujo': 'Pouco sujo',
  'moderadamente-sujo': 'Moderadamente sujo',
  'muito-sujo': 'Muito sujo',
};

export const SERVICE_REPORT_AREAS = PRO_CATALOG_AREAS.map(({ id, label }) => ({
  id,
  label,
}));

export const DEFAULT_SERVICE_REPORT_SERVICES = [
  'Lavagem técnica',
  'Limpeza interna',
  'Higienização',
  'Descontaminação',
  'Polimento',
  'Proteção da pintura',
  'Detalhamento de rodas',
  'Limpeza do motor',
] as const;

export const SERVICE_REPORT_OBSERVATION_OPTIONS = [
  'Riscos ou marcas preexistentes observados',
  'Pintura com repintura ou retoque informado/identificado',
  'Desgaste visível em bancos ou plásticos',
  'Manchas preexistentes no tecido ou carpete',
  'Acessórios/peças frágeis informados pelo cliente',
  'Cliente acompanhou a inspeção inicial',
] as const;

export const SERVICE_REPORT_CARE_OPTIONS = [
  'Na manutenção, seguir o rótulo dos produtos e usar acessórios limpos e macios.',
  'Evitar produtos abrasivos ou não indicados para a superfície tratada.',
  'Remover contaminantes como fezes de aves e seiva sem esfregar a superfície.',
  'Seguir o prazo de cura informado pelo fabricante da proteção aplicada.',
  'Evitar lavar o veículo sob sol forte ou com as peças quentes.',
  'Agendar uma revisão da proteção conforme a necessidade e o produto utilizado.',
] as const;

export interface ServiceReportProductOption {
  key: string;
  brand: string;
  name: string;
  volume?: string;
  areaId: ProAreaId;
}

export interface ServiceReportProductSelection {
  key: string;
  brand: string;
  name: string;
  volume?: string;
}

export interface ServiceReportAreaSelection {
  condition?: ServiceReportCondition;
  products: ServiceReportProductSelection[];
}

export type ServiceReportAreaSelections = Partial<
  Record<ProAreaId, ServiceReportAreaSelection>
>;

export interface ServiceReportData {
  clientName: string;
  vehicle: string;
  color: string;
  serviceDate: string;
  services: string[];
  /** Text values keep localized comma-decimal input intact until parsed. */
  servicePrices: Record<string, string>;
  discount: string;
  paymentMethod: string;
  paymentStatus: string;
  areas: ServiceReportAreaSelections;
  observations: string[];
  recommendedCare: string[];
  customObservation: string;
}

export interface ServiceReportFinancialSummary {
  serviceLines: Array<{ service: string; amount?: number }>;
  unpricedServices: string[];
  invalidPriceServices: string[];
  subtotal?: number;
  discount?: number;
  invalidDiscount: boolean;
  discountExceedsSubtotal: boolean;
  total?: number;
}

export interface ServiceReportTemplate {
  id: string;
  name: string;
  createdAt: number;
  services: string[];
  areas: ServiceReportAreaSelections;
  observations: string[];
  recommendedCare: string[];
  customObservation: string;
}

export const SERVICE_REPORT_TEMPLATES_STORAGE_KEY =
  'edu_estetica_service_report_templates_v1';
export const SERVICE_REPORT_CUSTOM_SERVICES_STORAGE_KEY =
  'edu_estetica_service_report_custom_services_v1';

export function localDateInputValue(now = new Date()): string {
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

export function createEmptyServiceReport(now = new Date()): ServiceReportData {
  return {
    clientName: '',
    vehicle: '',
    color: '',
    serviceDate: localDateInputValue(now),
    services: [],
    servicePrices: {},
    discount: '',
    paymentMethod: '',
    paymentStatus: '',
    areas: {},
    observations: [],
    recommendedCare: [],
    customObservation: '',
  };
}

export function formatServiceReportDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return value.trim();
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (Number.isNaN(date.getTime())) return value.trim();
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

export function getServiceReportProductsForArea(
  areaId: ProAreaId,
  customProducts: CustomDetailingProduct[] = []
): ServiceReportProductOption[] {
  const fixed = PRO_DETAILER_CATALOG
    .filter(
      (product) =>
        product.areaId === areaId &&
        product.brand.trim().toLocaleLowerCase('pt-BR') === 'vonixx'
    )
    .map((product) => ({
      key: `catalog:${product.id}`,
      brand: product.brand,
      name: product.name,
      volume: product.volume,
      areaId: product.areaId,
    }));

  const manual = customProducts
    .filter((product) => product.areaId === areaId && product.name.trim() && product.brand.trim())
    .map((product) => ({
      key: `custom:${product.id}`,
      brand: product.brand.trim(),
      name: product.name.trim(),
      volume: product.volume.trim() || undefined,
      areaId: product.areaId,
    }));

  return [...fixed, ...manual];
}

function cleanProductSelection(
  product: ServiceReportProductOption
): ServiceReportProductSelection {
  return {
    key: product.key,
    brand: product.brand.trim(),
    name: product.name.trim(),
    ...(product.volume?.trim() ? { volume: product.volume.trim() } : {}),
  };
}

function setAreaSelection(
  report: ServiceReportData,
  areaId: ProAreaId,
  selection: ServiceReportAreaSelection
): ServiceReportData {
  const areas: ServiceReportAreaSelections = { ...report.areas };
  if (!selection.condition && selection.products.length === 0) {
    delete areas[areaId];
  } else {
    areas[areaId] = {
      ...(selection.condition ? { condition: selection.condition } : {}),
      products: selection.products,
    };
  }
  return { ...report, areas };
}

export function setServiceReportAreaCondition(
  report: ServiceReportData,
  areaId: ProAreaId,
  condition?: ServiceReportCondition
): ServiceReportData {
  const current = report.areas[areaId] ?? { products: [] };
  return setAreaSelection(report, areaId, {
    ...(condition ? { condition } : {}),
    products: current.products,
  });
}

export function toggleServiceReportProduct(
  report: ServiceReportData,
  areaId: ProAreaId,
  product: ServiceReportProductOption
): ServiceReportData {
  if (product.areaId !== areaId) return report;
  const current = report.areas[areaId] ?? { products: [] };
  const exists = current.products.some((item) => item.key === product.key);
  const products = exists
    ? current.products.filter((item) => item.key !== product.key)
    : [...current.products, cleanProductSelection(product)];
  return setAreaSelection(report, areaId, {
    ...(current.condition ? { condition: current.condition } : {}),
    products,
  });
}

export function hasServiceReportContent(report: ServiceReportData): boolean {
  const hasProductOrCondition = Object.values(report.areas).some(
    (area) => Boolean(area && (area.products.length > 0 || area.condition))
  );
  return Boolean(
    report.services.length ||
      hasProductOrCondition ||
      report.observations.length ||
      report.recommendedCare.length ||
      report.customObservation.trim() ||
      report.paymentMethod.trim() ||
      report.paymentStatus.trim()
  );
}

/** Parse non-negative BRL input, accepting 1234,56, 1.234,56 and 1234.56. */
export function parseServiceReportMoney(value: string): number | undefined {
  const raw = value.trim().replace(/^R\$\s*/i, '').replace(/\s/g, '');
  if (!raw) return undefined;
  if (raw.startsWith('-') || raw.startsWith('+')) return undefined;

  let normalized: string;
  if (raw.includes(',')) {
    if (!/^\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?$/.test(raw) && !/^\d+(?:,\d{1,2})?$/.test(raw)) {
      return undefined;
    }
    normalized = raw.replace(/\./g, '').replace(',', '.');
  } else {
    if (!/^\d+(?:\.\d{1,2})?$/.test(raw)) return undefined;
    normalized = raw;
  }

  const amount = Number(normalized);
  if (!Number.isFinite(amount) || amount < 0) return undefined;
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function formatServiceReportCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount);
}

/**
 * The grand total is available only when every selected service has a valid
 * price. This prevents a partial sum from being presented as the final amount.
 */
export function getServiceReportFinancialSummary(
  report: ServiceReportData
): ServiceReportFinancialSummary {
  const serviceLines = report.services.map((service) => {
    const raw = report.servicePrices?.[service]?.trim() ?? '';
    return { service, raw, amount: raw ? parseServiceReportMoney(raw) : undefined };
  });
  const unpricedServices = serviceLines.filter((line) => !line.raw).map((line) => line.service);
  const invalidPriceServices = serviceLines
    .filter((line) => Boolean(line.raw) && line.amount === undefined)
    .map((line) => line.service);
  const allPricesComplete = serviceLines.length > 0 && unpricedServices.length === 0 && invalidPriceServices.length === 0;
  const subtotal = allPricesComplete
    ? Math.round(serviceLines.reduce((sum, line) => sum + (line.amount ?? 0), 0) * 100) / 100
    : undefined;
  const rawDiscount = report.discount.trim();
  const parsedDiscount = rawDiscount ? parseServiceReportMoney(rawDiscount) : undefined;
  const invalidDiscount = Boolean(rawDiscount) && parsedDiscount === undefined;
  const discount = parsedDiscount;
  const discountExceedsSubtotal = subtotal !== undefined && discount !== undefined && discount > subtotal;
  const total = subtotal !== undefined && !invalidDiscount && !discountExceedsSubtotal
    ? Math.round((subtotal - (discount ?? 0)) * 100) / 100
    : undefined;

  return {
    serviceLines: serviceLines.map(({ service, amount }) => ({ service, ...(amount !== undefined ? { amount } : {}) })),
    unpricedServices,
    invalidPriceServices,
    ...(subtotal !== undefined ? { subtotal } : {}),
    ...(discount !== undefined ? { discount } : {}),
    invalidDiscount,
    discountExceedsSubtotal,
    ...(total !== undefined ? { total } : {}),
  };
}

export function getServiceReportFinancialErrors(
  summary: ServiceReportFinancialSummary
): string[] {
  const errors: string[] = [];
  if (summary.invalidPriceServices.length) {
    errors.push(`Revise o preço informado para: ${summary.invalidPriceServices.join(', ')}.`);
  }
  if (summary.invalidDiscount) errors.push('Informe o desconto em reais, por exemplo 20,00, ou deixe o campo vazio.');
  if (summary.discountExceedsSubtotal) errors.push('O desconto não pode ser maior que o subtotal dos serviços.');
  return errors;
}

export function createServiceReportTemplate(
  name: string,
  report: ServiceReportData,
  now = Date.now()
): ServiceReportTemplate {
  const cleanName = name.trim().slice(0, 60);
  const areas: ServiceReportAreaSelections = {};
  for (const [areaId, selection] of Object.entries(report.areas) as Array<
    [ProAreaId, ServiceReportAreaSelection | undefined]
  >) {
    if (!selection) continue;
    areas[areaId] = {
      ...(selection.condition ? { condition: selection.condition } : {}),
      products: selection.products.map((product) => ({ ...product })),
    };
  }
  return {
    id: `service-template-${now.toString(36)}`,
    name: cleanName,
    createdAt: now,
    services: [...report.services],
    areas,
    observations: [...report.observations],
    recommendedCare: [...report.recommendedCare],
    // Free text may contain personal details; it is intentionally excluded from reusable templates.
    customObservation: '',
  };
}

export function applyServiceReportTemplate(
  report: ServiceReportData,
  template: ServiceReportTemplate
): ServiceReportData {
  const areas: ServiceReportAreaSelections = {};
  for (const [areaId, selection] of Object.entries(template.areas) as Array<
    [ProAreaId, ServiceReportAreaSelection | undefined]
  >) {
    if (!selection) continue;
    areas[areaId] = {
      ...(selection.condition ? { condition: selection.condition } : {}),
      products: selection.products.map((product) => ({ ...product })),
    };
  }
  return {
    ...report,
    services: [...template.services],
    // Models intentionally do not carry a previous customer's transaction values.
    servicePrices: {},
    discount: '',
    paymentMethod: '',
    paymentStatus: '',
    areas,
    observations: [...template.observations],
    recommendedCare: [...template.recommendedCare],
    customObservation: report.customObservation,
  };
}

export function parseServiceReportTemplates(raw: unknown): ServiceReportTemplate[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is ServiceReportTemplate => {
    if (!item || typeof item !== 'object') return false;
    const candidate = item as Partial<ServiceReportTemplate>;
    return (
      typeof candidate.id === 'string' &&
      typeof candidate.name === 'string' &&
      typeof candidate.createdAt === 'number' &&
      Array.isArray(candidate.services) &&
      candidate.areas !== null &&
      typeof candidate.areas === 'object' &&
      Array.isArray(candidate.observations) &&
      Array.isArray(candidate.recommendedCare) &&
      typeof candidate.customObservation === 'string'
    );
  });
}

export function buildServiceReportPdfFilename(report: ServiceReportData): string {
  const subject = [report.clientName, report.vehicle]
    .map((part) => part.trim())
    .filter(Boolean)
    .join('-');
  const slug = subject
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return `relatorio-servico${slug ? `-${slug}` : ''}.pdf`;
}

export function toggleStringSelection(values: string[], value: string): string[] {
  return values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value];
}

export function loadServiceReportTemplates(): ServiceReportTemplate[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(SERVICE_REPORT_TEMPLATES_STORAGE_KEY);
    return raw ? parseServiceReportTemplates(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

export function saveServiceReportTemplates(
  templates: ServiceReportTemplate[]
): boolean {
  try {
    if (typeof localStorage === 'undefined') return false;
    localStorage.setItem(SERVICE_REPORT_TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
    return true;
  } catch {
    return false;
  }
}
