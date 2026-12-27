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
  formatServiceReportCurrency,
  formatServiceReportDate,
  getServiceReportFinancialSummary,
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

interface ReportPdfLine {
  label: string;
  value?: string;
  bold?: boolean;
  muted?: boolean;
}

const safeText = (value: string): string => value.trim().replace(/\s+/g, ' ');
const isProvided = (value: string | undefined): boolean => Boolean(value?.trim());

export function createServiceReportPdfDoc(
  report: ServiceReportData,
  options: ServiceReportPdfOptions = {}
): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const studio = normalizeStudioProfile({ ...DEFAULT_STUDIO_PROFILE, ...options.studio });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  const footerY = pageHeight - 12;
  const contentBottom = footerY - 9;
  const bodyFontSize = 11.5;
  const bodyLineHeight = 5.8;
  let y = 0;

  const drawRunningHeader = (): number => {
    const logo = options.logo ?? null;
    const hasLogo = Boolean(logo && logo.width > 0 && logo.height > 0);
    const textX = hasLogo ? margin + 42 : margin;
    const textWidth = pageWidth - textX - margin;
    const contactLines = [
      ...formatStudioContactLines(studio),
      ...(studio.chavePix.trim() ? [`Pix: ${studio.chavePix.trim()}`] : []),
    ];
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const contactText = contactLines.map(safeText).filter(Boolean).join('  ·  ');
    const contactRows = contactText
      ? doc.splitTextToSize(contactText, textWidth) as string[]
      : [];
    const headerHeight = Math.max(43, 26 + contactRows.length * 4.1 + 4);

    doc.setFillColor(12, 12, 15);
    doc.rect(0, 0, pageWidth, headerHeight, 'F');
    doc.setFillColor(220, 38, 38);
    doc.rect(0, headerHeight, pageWidth, 1.8, 'F');
    if (hasLogo && logo) {
      const maxWidth = 36;
      const maxHeight = 28;
      const scale = Math.min(maxWidth / logo.width, maxHeight / logo.height);
      const width = logo.width * scale;
      const height = logo.height * scale;
      doc.addImage(logo.dataUrl, logo.format, margin, 7, width, height);
    }

    if (studio.nomeEstetica.trim()) {
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      const nameLines = doc.splitTextToSize(safeText(studio.nomeEstetica), textWidth) as string[];
      doc.text(nameLines, textX, 14);
      if (contactRows.length) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(220, 220, 224);
        doc.text(contactRows, textX, 21 + Math.max(0, nameLines.length - 1) * 5.5);
      }
    }
    return headerHeight;
  };

  const startNewPage = (): void => {
    doc.addPage();
    y = drawRunningHeader() + 11;
  };

  const ensureSpace = (height: number): void => {
    if (y + height > contentBottom) startNewPage();
  };

  const drawSectionHeading = (title: string): void => {
    ensureSpace(17);
    doc.setFillColor(239, 243, 247);
    doc.roundedRect(margin, y, contentWidth, 9, 2, 2, 'F');
    doc.setFillColor(220, 38, 38);
    doc.roundedRect(margin, y, 2, 9, 1, 1, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.2);
    doc.setTextColor(31, 41, 55);
    doc.text(title.toLocaleUpperCase('pt-BR'), margin + 5, y + 6.3, {
      maxWidth: contentWidth - 10,
    });
    y += 12;
  };

  const drawRow = (row: ReportPdfLine, title: string): void => {
    const label = safeText(row.label);
    const value = row.value?.trim() ? safeText(row.value) : undefined;
    if (!label && !value) return;

    const fontSize = row.muted ? 10.5 : bodyFontSize;
    const labelFontStyle = row.bold ? 'bold' : 'normal';
    doc.setFont('helvetica', labelFontStyle);
    doc.setFontSize(fontSize);
    let valueWidth = 0;
    let valueRows: string[] = [];
    if (value) {
      doc.setFont('helvetica', 'bold');
      valueWidth = Math.min(contentWidth * 0.54, Math.max(30, doc.getTextWidth(value) + 2));
      valueRows = doc.splitTextToSize(value, valueWidth) as string[];
    }
    doc.setFont('helvetica', labelFontStyle);
    const labelWidth = contentWidth - 10 - valueWidth;
    const wrapped = label
      ? doc.splitTextToSize(label, labelWidth) as string[]
      : [''];
    const rowHeight = Math.max(1, wrapped.length, valueRows.length) * bodyLineHeight + 1.1;
    if (y + rowHeight > contentBottom) {
      startNewPage();
      drawSectionHeading(`${title} (continuação)`);
    }

    doc.setFont('helvetica', labelFontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(row.muted ? 105 : 45, row.muted ? 112 : 52, row.muted ? 120 : 60);
    if (wrapped[0]) doc.text(wrapped[0], margin + 5, y, { maxWidth: labelWidth });
    if (value) {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(31, 41, 55);
      doc.text(valueRows, pageWidth - margin - 5, y, { align: 'right', maxWidth: valueWidth });
    }
    if (wrapped.length > 1) {
      doc.setFont('helvetica', labelFontStyle);
      doc.setFontSize(fontSize);
      doc.setTextColor(row.muted ? 105 : 45, row.muted ? 112 : 52, row.muted ? 120 : 60);
      doc.text(wrapped.slice(1), margin + 5, y + bodyLineHeight, { maxWidth: contentWidth - 10 });
    }
    y += rowHeight;
  };

  const addSection = (title: string, rows: ReportPdfLine[]): void => {
    if (!rows.some((row) => row.label.trim() || row.value?.trim())) return;
    drawSectionHeading(title);
    for (const row of rows) drawRow(row, title);
    y += 2;
  };

  y = drawRunningHeader() + 10;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(21);
  doc.setTextColor(18, 24, 32);
  doc.text('RELATÓRIO DO SERVIÇO', margin, y);
  y += 4;
  doc.setFillColor(220, 38, 38);
  doc.roundedRect(margin, y, 31, 1.8, 0.8, 0.8, 'F');
  y += 11;

  const identityRows: ReportPdfLine[] = [
    ...(isProvided(report.clientName) ? [{ label: 'Cliente', value: safeText(report.clientName) }] : []),
    ...(isProvided(report.vehicle) ? [{ label: 'Veículo', value: safeText(report.vehicle) }] : []),
    ...(isProvided(report.color) ? [{ label: 'Cor', value: safeText(report.color) }] : []),
    ...(isProvided(report.serviceDate)
      ? [{ label: 'Data do atendimento', value: formatServiceReportDate(report.serviceDate), bold: true }]
      : []),
  ];
  addSection('Dados do cliente e do veículo', identityRows);

  const areaRows: ReportPdfLine[] = [];
  for (const { id, label } of SERVICE_REPORT_AREAS) {
    const selection = report.areas[id];
    if (!selection || (!selection.condition && selection.products.length === 0)) continue;
    areaRows.push(selection.condition
      ? { label: `${label} — condição`, value: SERVICE_REPORT_CONDITION_LABELS[selection.condition], bold: true }
      : { label, bold: true });
  }
  addSection('Partes atendidas e condição', areaRows);

  addSection('Observações', [
    ...report.observations.map((item) => ({ label: item })),
    ...(report.customObservation.trim() ? [{ label: report.customObservation.trim() }] : []),
  ]);
  addSection('Cuidados recomendados', report.recommendedCare.map((item) => ({ label: item })));

  const financial = getServiceReportFinancialSummary(report);
  const financialRows: ReportPdfLine[] = [
    ...financial.serviceLines
      .map((line) => ({ label: line.service, ...(line.amount !== undefined ? { value: formatServiceReportCurrency(line.amount) } : {}) })),
    ...(financial.subtotal !== undefined
      ? [{ label: 'Subtotal dos serviços', value: formatServiceReportCurrency(financial.subtotal), bold: true }]
      : []),
    ...(financial.discount !== undefined
      ? [{ label: 'Desconto', value: formatServiceReportCurrency(financial.discount) }]
      : []),
    ...(isProvided(report.paymentMethod) ? [{ label: 'Forma de pagamento', value: safeText(report.paymentMethod) }] : []),
    ...(isProvided(report.paymentStatus) ? [{ label: 'Status do pagamento', value: safeText(report.paymentStatus) }] : []),
  ];
  addSection('Serviços realizados e resumo financeiro', financialRows);

  if (financial.total !== undefined) {
    ensureSpace(22);
    doc.setFillColor(153, 27, 27);
    doc.roundedRect(margin, y, contentWidth, 17, 2.5, 2.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.text('VALOR FINAL COBRADO', margin + 5, y + 10.8);
    doc.setFontSize(18);
    doc.text(formatServiceReportCurrency(financial.total), pageWidth - margin - 5, y + 11.5, { align: 'right' });
    y += 22;
  }

  const thankYou = safeText(studio.mensagemRodape || 'Obrigado pela confiança em nosso trabalho!');
  if (thankYou) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(11.5);
    const thankLines = doc.splitTextToSize(thankYou, contentWidth - 12) as string[];
    const thankHeight = Math.max(16, thankLines.length * 5.8 + 6);
    ensureSpace(thankHeight + 3);
    doc.setFillColor(250, 242, 242);
    doc.roundedRect(margin, y, contentWidth, thankHeight, 2, 2, 'F');
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(11.5);
    doc.setTextColor(105, 35, 35);
    doc.text(thankLines, pageWidth / 2, y + 6, { align: 'center', maxWidth: contentWidth - 12 });
    y += thankHeight + 3;
  }

  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(215, 219, 224);
    doc.setLineWidth(0.3);
    doc.line(margin, footerY - 4, pageWidth - margin, footerY - 4);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(105, 112, 120);
    if (studio.nomeEstetica.trim()) doc.text(safeText(studio.nomeEstetica), margin, footerY + 1);
    doc.text(`Página ${page} de ${pageCount}`, pageWidth - margin, footerY + 1, { align: 'right' });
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
