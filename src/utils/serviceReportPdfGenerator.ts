import { jsPDF } from 'jspdf';
import {
  EmbeddedLogoData,
  loadStudioLogoForPdf,
} from './prontuarioPdfGenerator';
import {
  DEFAULT_STUDIO_PROFILE,
  formatStudioContactLines,
  normalizeStudioProfile,
  StudioContactProfile,
} from './studioProfileLogic';
import {
  buildServiceReportPdfFilename,
  SERVICE_REPORT_AREAS,
  SERVICE_REPORT_CONDITION_LABELS,
  ServiceReportData,
} from './serviceReportLogic';

export interface ServiceReportPdfOptions {
  studio?: Partial<StudioContactProfile>;
  logo?: EmbeddedLogoData | null;
}

export interface ServiceReportPdfDownloadResult {
  logoIncluded: boolean;
}

const isProvided = (value: string | undefined): boolean => Boolean(value?.trim());

function safeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function createServiceReportPdfDoc(
  report: ServiceReportData,
  options: ServiceReportPdfOptions = {}
): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const studio = normalizeStudioProfile({ ...DEFAULT_STUDIO_PROFILE, ...options.studio });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const footerY = pageHeight - 10;
  let y = 0;

  const drawRunningHeader = (): number => {
    const logo = options.logo ?? null;
    const hasLogo = Boolean(logo && logo.width > 0 && logo.height > 0);
    const textX = hasLogo ? margin + 39 : margin;
    const contactLines = [
      ...formatStudioContactLines(studio),
      ...(studio.chavePix.trim() ? [`Pix: ${studio.chavePix.trim()}`] : []),
    ];
    const contactWidth = pageWidth - textX - margin;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    const contactRows = contactLines.flatMap(
      (line) => doc.splitTextToSize(safeText(line), contactWidth) as string[]
    );
    const headerHeight = Math.max(40, 25 + contactRows.length * 3.8 + 5);

    doc.setFillColor(12, 12, 15);
    doc.rect(0, 0, pageWidth, headerHeight, 'F');
    doc.setFillColor(220, 38, 38);
    doc.rect(0, headerHeight, pageWidth, 1.6, 'F');
    if (hasLogo && logo) {
      const maxWidth = 34;
      const maxHeight = 23;
      const scale = Math.min(maxWidth / logo.width, maxHeight / logo.height);
      const width = logo.width * scale;
      const height = logo.height * scale;
      doc.addImage(logo.dataUrl, logo.format, margin, 7, width, height);
    }
    const studioName = safeText(studio.nomeEstetica || DEFAULT_STUDIO_PROFILE.nomeEstetica);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text(studioName, textX, 16, { maxWidth: pageWidth - textX - margin });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(215, 215, 220);
    if (contactRows.length) doc.text(contactRows, textX, 23);
    return headerHeight;
  };

  const startNewPage = () => {
    doc.addPage();
    const headerHeight = drawRunningHeader();
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(32, 35, 40);
    y = headerHeight + 11;
  };

  const ensureSpace = (height: number) => {
    if (y + height > footerY - 8) startNewPage();
  };

  const addSection = (title: string, lines: string[]) => {
    const usableLines = lines.map(safeText).filter(Boolean);
    if (!usableLines.length) return;
    ensureSpace(14);
    doc.setFillColor(240, 244, 248);
    doc.roundedRect(margin, y, contentWidth, 8.5, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(31, 41, 55);
    doc.text(title, margin + 3, y + 5.8);
    y += 12;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(45, 52, 60);
    for (const line of usableLines) {
      const wrapped = doc.splitTextToSize(line, contentWidth - 7) as string[];
      const lineHeight = 5.1;
      ensureSpace(Math.max(lineHeight, wrapped.length * lineHeight) + 1.5);
      doc.text(wrapped, margin + 3, y);
      y += wrapped.length * lineHeight + 1.5;
    }
    y += 2;
  };

  const headerHeight = drawRunningHeader();
  y = headerHeight + 11;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(18, 24, 32);
  doc.text('RELATÓRIO DO SERVIÇO', margin, y);
  y += 10;
  doc.setDrawColor(220, 38, 38);
  doc.setLineWidth(0.7);
  doc.line(margin, y - 4, margin + 28, y - 4);

  const identityLines = [
    ...(isProvided(report.clientName) ? [`Cliente: ${safeText(report.clientName)}`] : []),
    ...(isProvided(report.vehicle) ? [`Veículo: ${safeText(report.vehicle)}`] : []),
    ...(isProvided(report.color) ? [`Cor: ${safeText(report.color)}`] : []),
    ...(isProvided(report.serviceDate)
      ? [`Data do atendimento: ${report.serviceDate.split('-').reverse().join('/')}`]
      : []),
  ];
  addSection('CLIENTE E VEÍCULO', identityLines);

  addSection('SERVIÇOS REALIZADOS', report.services.map((service) => `- ${service}`));

  const areaLines: string[] = [];
  for (const { id, label } of SERVICE_REPORT_AREAS) {
    const selection = report.areas[id];
    if (!selection || (!selection.condition && selection.products.length === 0)) continue;
    areaLines.push(label);
    if (selection.condition) {
      areaLines.push(`  Condição encontrada: ${SERVICE_REPORT_CONDITION_LABELS[selection.condition]}`);
    }
    for (const product of selection.products) {
      const volume = product.volume?.trim() ? ` (${product.volume.trim()})` : '';
      areaLines.push(`  - ${product.brand}: ${product.name}${volume}`);
    }
  }
  addSection('PRODUTOS UTILIZADOS POR PARTE DO VEÍCULO', areaLines);

  addSection(
    'OBSERVAÇÕES',
    [...report.observations, ...(report.customObservation.trim() ? [report.customObservation.trim()] : [])]
      .map((item) => `- ${item}`)
  );
  addSection('CUIDADOS RECOMENDADOS', report.recommendedCare.map((item) => `- ${item}`));

  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(215, 219, 224);
    doc.setLineWidth(0.25);
    doc.line(margin, footerY - 4, pageWidth - margin, footerY - 4);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(115, 122, 130);
    doc.text(studio.nomeEstetica || DEFAULT_STUDIO_PROFILE.nomeEstetica, margin, footerY);
    doc.text(`Página ${page} de ${pageCount}`, pageWidth - margin, footerY, { align: 'right' });
  }

  return doc;
}

export async function downloadServiceReportPdf(
  report: ServiceReportData,
  options: ServiceReportPdfOptions = {}
): Promise<ServiceReportPdfDownloadResult> {
  const logo = options.logo === undefined ? await loadStudioLogoForPdf() : options.logo;
  const doc = createServiceReportPdfDoc(report, { ...options, logo });
  doc.save(buildServiceReportPdfFilename(report));
  return { logoIncluded: Boolean(logo) };
}
