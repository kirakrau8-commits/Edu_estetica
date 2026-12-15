import { jsPDF } from 'jspdf';
import {
  buildProntuarioPdfFilename,
  NivelCuidado,
  PdfPaperFormat,
  ProntuarioData,
} from './prontuarioLogic';
import {
  DEFAULT_STUDIO_PROFILE,
  formatStudioContactLines,
  StudioContactProfile,
} from './studioProfileLogic';
import { resolveAssetPath } from './assetPath';

export const STUDIO_LOGO_ASSET_PATH =
  '/assets/aistudio/file_00000000e8fc820eb8528a094e8620cd_3be2ec68.png';

export interface EmbeddedLogoData {
  dataUrl: string;
  width: number;
  height: number;
  format: 'JPEG' | 'PNG';
}

export interface ProntuarioPdfOptions {
  format?: PdfPaperFormat;
  studio?: Partial<StudioContactProfile>;
  logo?: EmbeddedLogoData | null;
}

interface BadgeColors {
  bg: [number, number, number];
  text: [number, number, number];
  border: [number, number, number];
}

let cachedLogoPromise: Promise<EmbeddedLogoData | null> | null = null;

/**
 * Loads the official Edu Estética Automotiva studio logo once and caches a
 * compressed JPEG DataURL + natural dimensions so every PDF embeds it crisply
 * with zero distortion and minimal file size.
 */
export function loadStudioLogoForPdf(): Promise<EmbeddedLogoData | null> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(null);
  }
  if (cachedLogoPromise) {
    return cachedLogoPromise;
  }

  cachedLogoPromise = new Promise<EmbeddedLogoData | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    const timeout = window.setTimeout(() => {
      resolve(null);
    }, 5000);

    img.onload = () => {
      window.clearTimeout(timeout);
      try {
        const maxW = 900;
        const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
        const targetW = Math.max(1, Math.round(img.naturalWidth * scale));
        const targetH = Math.max(1, Math.round(img.naturalHeight * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.fillStyle = '#09090b';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        resolve({
          dataUrl,
          width: targetW,
          height: targetH,
          format: 'JPEG',
        });
      } catch {
        resolve(null);
      }
    };

    img.onerror = () => {
      window.clearTimeout(timeout);
      cachedLogoPromise = null;
      resolve(null);
    };

    img.src = resolveAssetPath(STUDIO_LOGO_ASSET_PATH);
  });

  return cachedLogoPromise;
}

function getCareBadgeColors(nivel: NivelCuidado): BadgeColors {
  switch (nivel) {
    case 'Proteção':
      return {
        bg: [209, 250, 229],
        text: [6, 95, 70],
        border: [16, 185, 129],
      };
    case 'Atenção':
      return {
        bg: [254, 243, 199],
        text: [146, 64, 14],
        border: [245, 158, 11],
      };
    case 'Essencial':
    default:
      return {
        bg: [219, 234, 254],
        text: [30, 64, 175],
        border: [59, 130, 246],
      };
  }
}

function isProvided(value: string | undefined): boolean {
  return Boolean(
    value && value.trim() && value.trim().toLowerCase() !== 'não informado'
  );
}

function drawDashedLine(
  doc: jsPDF,
  x1: number,
  y: number,
  x2: number
): void {
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.25);
  const dash = 1.4;
  const gap = 1.1;
  let x = x1;
  while (x < x2) {
    const segEnd = Math.min(x + dash, x2);
    doc.line(x, y, segEnd, y);
    x += dash + gap;
  }
}

function buildA4Pdf(
  prontuario: ProntuarioData,
  studio: StudioContactProfile,
  logo: EmbeddedLogoData | null
): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let y = 0;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 24) {
      doc.addPage();
      y = 16;
    }
  };

  // --- HEADER BANNER (Carbon Black + Metallic Red Accent matching Studio Logo) ---
  const contactLines = formatStudioContactLines(studio);
  const headerH = 40;
  doc.setFillColor(9, 9, 11); // carbon black
  doc.rect(0, 0, pageWidth, headerH, 'F');
  doc.setFillColor(220, 38, 38); // crimson red accent matching logo
  doc.rect(0, headerH, pageWidth, 2, 'F');

  let textStartX = margin;
  if (logo && logo.width > 0 && logo.height > 0) {
    const logoH = 27;
    const logoW = Math.min(48, (logo.width / logo.height) * logoH);
    const logoY = (headerH - logoH) / 2;
    doc.setDrawColor(63, 63, 70);
    doc.setLineWidth(0.4);
    doc.roundedRect(margin - 0.6, logoY - 0.6, logoW + 1.2, logoH + 1.2, 2, 2, 'S');
    doc.addImage(logo.dataUrl, logo.format, margin, logoY, logoW, logoH);
    textStartX = margin + logoW + 5;
  }

  // Left/Center Studio Title + Contact Info
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14.5);
  doc.text(studio.nomeEstetica.toUpperCase(), textStartX, 13.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(248, 113, 113); // red-400
  doc.text('PRONTUÁRIO TÉCNICO & ORDEM DE SERVIÇO', textStartX, 19);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(212, 212, 216); // zinc-300
  if (contactLines.length > 0) {
    const maxContactW = pageWidth - margin - textStartX - 42;
    const line1 = contactLines.slice(0, 2).join('  ·  ');
    const line2 = contactLines.slice(2).join('  ·  ');
    const l1Wrapped = doc.splitTextToSize(line1, Math.max(55, maxContactW));
    doc.text(l1Wrapped[0] || '', textStartX, 25.5);
    if (line2) {
      const l2Wrapped = doc.splitTextToSize(line2, Math.max(55, maxContactW));
      doc.text(l2Wrapped[0] || '', textStartX, 30.5);
    } else if (l1Wrapped[1]) {
      doc.text(l1Wrapped[1], textStartX, 30.5);
    }
  } else {
    doc.text('Atendimento técnico consultivo de estética automotiva', textStartX, 25.5);
  }

  // Right OS Badge
  const osLabel = prontuario.numeroOS
    ? `ORDEM DE SERVIÇO ${prontuario.numeroOS}`
    : 'ORDEM DE SERVIÇO';
  doc.setFillColor(24, 24, 27);
  doc.setDrawColor(220, 38, 38);
  doc.setLineWidth(0.45);
  const badgeW = 42;
  const badgeX = pageWidth - margin - badgeW;
  doc.roundedRect(badgeX, 7.5, badgeW, 24, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(248, 113, 113);
  doc.text('COMPROVANTE', badgeX + badgeW / 2, 13, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(255, 255, 255);
  doc.text(osLabel.replace('ORDEM DE SERVIÇO', 'OS'), badgeX + badgeW / 2, 19, {
    align: 'center',
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(203, 213, 225);
  doc.text(prontuario.emitidoEm, badgeX + badgeW / 2, 24.5, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(52, 211, 153);
  doc.text(prontuario.situacao.toUpperCase(), badgeX + badgeW / 2, 29.2, {
    align: 'center',
  });

  y = headerH + 8;

  // --- BLOCO DE IDENTIFICAÇÃO DA ORDEM DE SERVIÇO (2 linhas limpas) ---
  const colW3 = contentWidth / 3;
  const row1Cols = [
    { label: 'CLIENTE', value: prontuario.cliente },
    {
      label: 'VEÍCULO',
      value: isProvided(prontuario.placa)
        ? `${prontuario.veiculo} · Placa ${prontuario.placa}`
        : prontuario.veiculo,
    },
    { label: 'VALOR TOTAL', value: prontuario.valorTotal, accent: true },
  ];
  const row2Cols = [
    {
      label: 'TELEFONE DO CLIENTE',
      value: prontuario.telefoneCliente,
    },
    {
      label: 'FORMA DE PAGAMENTO',
      value: prontuario.formaPagamento,
    },
    {
      label: 'SITUAÇÃO / DATA',
      value: isProvided(prontuario.dataServico)
        ? `${prontuario.situacao} · ${prontuario.dataServico}`
        : prontuario.situacao,
    },
  ];

  const r1Lines = row1Cols.map((c) => doc.splitTextToSize(c.value, colW3 - 7));
  const r2Lines = row2Cols.map((c) => doc.splitTextToSize(c.value, colW3 - 7));
  const r1H = 10.5 + Math.max(...r1Lines.map((l) => l.length), 1) * 4.6;
  const r2H = 10.5 + Math.max(...r2Lines.map((l) => l.length), 1) * 4.6;
  const metaBoxH = r1H + r2H + 2;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, contentWidth, metaBoxH, 2.5, 2.5, 'FD');

  // Row 1
  row1Cols.forEach((col, idx) => {
    const colX = margin + idx * colW3 + 4;
    if (idx > 0) {
      doc.setDrawColor(226, 232, 240);
      doc.line(margin + idx * colW3, y + 3, margin + idx * colW3, y + metaBoxH - 3);
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(col.label, colX, y + 5.8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    if (col.accent) {
      doc.setTextColor(6, 95, 70);
    } else {
      doc.setTextColor(15, 23, 42);
    }
    doc.text(r1Lines[idx], colX, y + 10.8);
  });

  // Dashed divider between Row 1 and Row 2
  drawDashedLine(doc, margin + 3, y + r1H + 0.5, margin + contentWidth - 3);

  // Row 2
  const row2Y = y + r1H + 2;
  row2Cols.forEach((col, idx) => {
    const colX = margin + idx * colW3 + 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(col.label, colX, row2Y + 5.2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(30, 41, 59);
    doc.text(r2Lines[idx], colX, row2Y + 10);
  });

  y += metaBoxH + 5;

  // --- RESUMO CONSULTIVO ---
  if (prontuario.resumoConsultivo) {
    const resumoLines = doc.splitTextToSize(
      prontuario.resumoConsultivo,
      contentWidth - 10
    );
    const resumoH = 5.5 + resumoLines.length * 4.4;
    ensureSpace(resumoH + 4);
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.3);
    doc.roundedRect(margin, y, contentWidth, resumoH, 2, 2, 'FD');
    doc.setFillColor(220, 38, 38);
    doc.rect(margin, y + 0.4, 1.8, resumoH - 0.8, 'F');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(resumoLines, margin + 5, y + 5);
    y += resumoH + 6;
  }

  // --- SEÇÃO 1: DIAGNÓSTICO E TRATAMENTOS APLICADOS ---
  ensureSpace(16);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.8);
  doc.setTextColor(15, 23, 42);
  doc.text('1. DIAGNÓSTICO E TRATAMENTOS APLICADOS', margin, y);
  y += 2;
  doc.setDrawColor(220, 38, 38);
  doc.setLineWidth(0.6);
  doc.line(margin, y, margin + 54, y);
  y += 4.5;

  for (const item of prontuario.itensAplicados) {
    const diagLines = doc.splitTextToSize(
      item.diagnosticoETratamento,
      contentWidth - 9
    );
    const cardH = 11.8 + diagLines.length * 4.3;
    ensureSpace(cardH + 3);

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.roundedRect(margin, y, contentWidth, cardH, 2, 2, 'FD');

    const badge = getCareBadgeColors(item.nivelCuidado);
    doc.setFillColor(badge.border[0], badge.border[1], badge.border[2]);
    doc.rect(margin, y + 0.5, 1.8, cardH - 1, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.6);
    doc.setTextColor(15, 23, 42);
    const headerTitle = `${item.zona}  ·  ${item.produto}`;
    const maxTitleW = contentWidth - 36;
    const clippedTitle =
      doc.getTextWidth(headerTitle) > maxTitleW
        ? `${headerTitle.slice(0, 52)}...`
        : headerTitle;
    doc.text(clippedTitle, margin + 5, y + 6.2);

    const badgeText = item.nivelCuidado.toUpperCase();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    const bW = Math.max(22, doc.getTextWidth(badgeText) + 6);
    const bX = margin + contentWidth - bW - 3.2;
    doc.setFillColor(badge.bg[0], badge.bg[1], badge.bg[2]);
    doc.setDrawColor(badge.border[0], badge.border[1], badge.border[2]);
    doc.roundedRect(bX, y + 2.2, bW, 5.2, 1.4, 1.4, 'FD');
    doc.setTextColor(badge.text[0], badge.text[1], badge.text[2]);
    doc.text(badgeText, bX + bW / 2, y + 5.8, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    doc.text(diagLines, margin + 5, y + 11.4);

    y += cardH + 2.8;
  }

  y += 3;

  // --- SEÇÃO 2: LINHA DO TEMPO PÓS-SERVIÇO ---
  ensureSpace(22);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.8);
  doc.setTextColor(15, 23, 42);
  doc.text('2. LINHA DO TEMPO DE CUIDADOS PÓS-SERVIÇO', margin, y);
  y += 2;
  doc.setDrawColor(220, 38, 38);
  doc.setLineWidth(0.6);
  doc.line(margin, y, margin + 58, y);
  y += 4.5;

  for (const marco of prontuario.linhaDoTempo) {
    const orientLines = doc.splitTextToSize(marco.orientacao, contentWidth - 46);
    const rowH = Math.max(10.5, 5 + orientLines.length * 4.3);
    ensureSpace(rowH + 2.8);

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.roundedRect(margin, y, contentWidth, rowH, 2, 2, 'FD');

    doc.setFillColor(15, 23, 42);
    doc.roundedRect(margin + 2.5, y + 2.3, 36, 6, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(255, 255, 255);
    doc.text(marco.periodo, margin + 20.5, y + 6.3, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.text(orientLines, margin + 42, y + 6.2);

    y += rowH + 2.5;
  }

  y += 3;

  // --- SEÇÃO 3: O QUE EVITAR ---
  const alertLineSets = prontuario.evitar.map((alerta) =>
    doc.splitTextToSize(`• ${alerta}`, contentWidth - 10)
  );
  const totalAlertLines = alertLineSets.reduce((acc, l) => acc + l.length, 0);
  const avoidBoxH = 11.5 + totalAlertLines * 4.4 + (alertLineSets.length - 1) * 1.4;
  ensureSpace(avoidBoxH + 10);

  doc.setFillColor(254, 242, 242);
  doc.setDrawColor(248, 113, 113);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, contentWidth, avoidBoxH, 2.5, 2.5, 'FD');
  doc.setFillColor(220, 38, 38);
  doc.rect(margin, y + 0.5, 2.2, avoidBoxH - 1, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.8);
  doc.setTextColor(153, 27, 27);
  doc.text('3. O QUE EVITAR PARA NÃO ESTRAGAR O RESULTADO', margin + 5.5, y + 6.8);

  let alertY = y + 12.2;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(127, 29, 29);
  for (const lines of alertLineSets) {
    doc.text(lines, margin + 5.5, alertY);
    alertY += lines.length * 4.4 + 1.4;
  }

  y += avoidBoxH + 6;

  // --- BLOCO DE AGRADECIMENTO & CONTATO / PIX ---
  const pixNote = studio.chavePix ? `Chave Pix: ${studio.chavePix}` : '';
  const contactFooterText = [...contactLines, pixNote].filter(Boolean).join('  ·  ');
  const closingH = contactFooterText ? 16 : 11;
  ensureSpace(closingH + 8);
  drawDashedLine(doc, margin, y, margin + contentWidth);
  y += 5.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(studio.mensagemRodape, pageWidth / 2, y, { align: 'center' });
  if (contactFooterText) {
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(71, 85, 105);
    const wrappedContact = doc.splitTextToSize(contactFooterText, contentWidth);
    doc.text(wrappedContact, pageWidth / 2, y, { align: 'center' });
  }

  // --- FOOTER ON ALL PAGES ---
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Emitido em ${prontuario.emitidoEm} · ${studio.nomeEstetica}`,
      margin,
      pageHeight - 8.5
    );
    doc.text(`Página ${p}/${pageCount}`, pageWidth - margin, pageHeight - 8.5, {
      align: 'right',
    });
  }

  return doc;
}

/**
 * Generates an authentic thermal receipt / Ordem de Serviço PDF in 80mm or 58mm
 * width matching the reference "Tudo no papel" layout, complete with the
 * Edu Estética Automotiva logo, studio contacts, OS number, items, totals,
 * payment, care timeline, and thank-you footer.
 */
function buildThermalReceiptPdf(
  prontuario: ProntuarioData,
  studio: StudioContactProfile,
  logo: EmbeddedLogoData | null,
  widthMm: 80 | 58
): jsPDF {
  const is58 = widthMm === 58;
  const pad = is58 ? 3.5 : 4.5;
  const innerW = widthMm - pad * 2;
  const titleSize = is58 ? 9.5 : 11;
  const bodySize = is58 ? 7.2 : 8.2;
  const smallSize = is58 ? 6.4 : 7.2;
  const lineStep = is58 ? 3.1 : 3.5;

  const renderPass = (doc: jsPDF): number => {
    let y = 5;

    // 1. Logo centered at top
    if (logo && logo.width > 0 && logo.height > 0) {
      const maxLogoW = innerW * 0.84;
      const maxLogoH = is58 ? 22 : 28;
      const ratio = logo.width / logo.height;
      let logoW = maxLogoW;
      let logoH = logoW / ratio;
      if (logoH > maxLogoH) {
        logoH = maxLogoH;
        logoW = logoH * ratio;
      }
      const logoX = (widthMm - logoW) / 2;
      doc.setFillColor(9, 9, 11);
      doc.roundedRect(logoX - 0.8, y - 0.8, logoW + 1.6, logoH + 1.6, 1.5, 1.5, 'F');
      doc.addImage(logo.dataUrl, logo.format, logoX, y, logoW, logoH);
      y += logoH + 4.5;
    }

    // 2. Studio Name & Contact Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(titleSize);
    doc.setTextColor(15, 23, 42);
    const studioNameLines = doc.splitTextToSize(studio.nomeEstetica, innerW);
    doc.text(studioNameLines, widthMm / 2, y, { align: 'center' });
    y += studioNameLines.length * (lineStep + 0.6) + 0.5;

    const contacts = formatStudioContactLines(studio);
    if (contacts.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(smallSize);
      doc.setTextColor(51, 65, 85);
      for (const cLine of contacts) {
        const wrapped = doc.splitTextToSize(cLine, innerW);
        doc.text(wrapped, widthMm / 2, y, { align: 'center' });
        y += wrapped.length * (lineStep - 0.3);
      }
      y += 1.5;
    }

    // 3. ORDEM DE SERVIÇO #... + Emissão
    doc.setFont('courier', 'bold');
    doc.setFontSize(bodySize + 0.6);
    doc.setTextColor(15, 23, 42);
    const osHeading = prontuario.numeroOS
      ? `ORDEM DE SERVIÇO ${prontuario.numeroOS}`
      : 'ORDEM DE SERVIÇO';
    doc.text(osHeading, widthMm / 2, y, { align: 'center' });
    y += lineStep + 0.3;

    doc.setFont('courier', 'normal');
    doc.setFontSize(smallSize);
    doc.setTextColor(71, 85, 105);
    const entryLabel = isProvided(prontuario.dataServico)
      ? `Entrada: ${prontuario.dataServico}`
      : `Entrada: ${prontuario.emitidoEm}`;
    doc.text(entryLabel, widthMm / 2, y, { align: 'center' });
    y += lineStep + 1;

    drawDashedLine(doc, pad, y, widthMm - pad);
    y += 4;

    // 4. Client & Vehicle Block (matching reference receipt order!)
    const drawKeyVal = (label: string, val: string, boldVal = false) => {
      doc.setFont('courier', boldVal ? 'bold' : 'normal');
      doc.setFontSize(bodySize);
      doc.setTextColor(15, 23, 42);
      const wrapped = doc.splitTextToSize(`${label}${val}`, innerW);
      doc.text(wrapped, pad, y);
      y += wrapped.length * lineStep + 0.5;
    };

    if (isProvided(prontuario.placa)) {
      drawKeyVal('Placa: ', prontuario.placa, true);
    }
    drawKeyVal('Veículo: ', prontuario.veiculo, false);
    drawKeyVal('Cliente: ', prontuario.cliente, false);
    if (isProvided(prontuario.telefoneCliente)) {
      drawKeyVal('Tel.: ', prontuario.telefoneCliente, false);
    }

    y += 1;
    drawDashedLine(doc, pad, y, widthMm - pad);
    y += 4;

    // 5. Services & Products Applied
    doc.setFont('courier', 'bold');
    doc.setFontSize(smallSize);
    doc.setTextColor(100, 116, 139);
    doc.text('SERVIÇOS & PRODUTOS APLICADOS', pad, y);
    y += lineStep + 0.5;

    for (const item of prontuario.itensAplicados) {
      doc.setFont('courier', 'bold');
      doc.setFontSize(bodySize);
      doc.setTextColor(15, 23, 42);
      const titleLine = doc.splitTextToSize(
        `${item.zona} (${item.produto}) [${item.nivelCuidado}]`,
        innerW
      );
      doc.text(titleLine, pad, y);
      y += titleLine.length * lineStep;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(smallSize);
      doc.setTextColor(71, 85, 105);
      const descLines = doc.splitTextToSize(item.diagnosticoETratamento, innerW);
      doc.text(descLines, pad, y);
      y += descLines.length * (lineStep - 0.3) + 1.4;
    }

    // TOTAL line (left label, right value — just like the reference!)
    y += 0.8;
    doc.setFont('courier', 'bold');
    doc.setFontSize(bodySize + 1.2);
    doc.setTextColor(15, 23, 42);
    doc.text('TOTAL', pad, y);
    doc.text(prontuario.valorTotal, widthMm - pad, y, { align: 'right' });
    y += lineStep + 1.5;

    drawDashedLine(doc, pad, y, widthMm - pad);
    y += 4;

    // 6. Pagamento & Situação
    doc.setFont('courier', 'bold');
    doc.setFontSize(bodySize);
    doc.setTextColor(15, 23, 42);
    doc.text('Pagamento', pad, y);
    y += lineStep + 0.4;

    doc.setFont('courier', 'normal');
    doc.setFontSize(bodySize);
    doc.text(prontuario.formaPagamento, pad, y);
    doc.text(prontuario.valorTotal, widthMm - pad, y, { align: 'right' });
    y += lineStep + 0.8;

    doc.setFont('courier', 'bold');
    doc.text(`Situação: ${prontuario.situacao}`, pad, y);
    y += lineStep + 0.6;

    if (studio.chavePix) {
      doc.setFont('courier', 'normal');
      doc.setFontSize(smallSize);
      const pixLines = doc.splitTextToSize(`Pix: ${studio.chavePix}`, innerW);
      doc.text(pixLines, pad, y);
      y += pixLines.length * (lineStep - 0.2);
    }

    y += 1.2;
    drawDashedLine(doc, pad, y, widthMm - pad);
    y += 4;

    // 7. Cuidados Pós-Serviço (Linha do tempo)
    doc.setFont('courier', 'bold');
    doc.setFontSize(smallSize);
    doc.setTextColor(15, 23, 42);
    doc.text('CUIDADOS PÓS-SERVIÇO', pad, y);
    y += lineStep;

    for (const marco of prontuario.linhaDoTempo) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(smallSize);
      doc.setTextColor(30, 58, 138);
      doc.text(`${marco.periodo}:`, pad, y);
      y += lineStep - 0.4;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(smallSize);
      doc.setTextColor(51, 65, 85);
      const mLines = doc.splitTextToSize(marco.orientacao, innerW);
      doc.text(mLines, pad, y);
      y += mLines.length * (lineStep - 0.3) + 1;
    }

    // 8. O Que Evitar
    y += 0.5;
    doc.setFont('courier', 'bold');
    doc.setFontSize(smallSize);
    doc.setTextColor(153, 27, 27);
    doc.text('O QUE EVITAR:', pad, y);
    y += lineStep;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(smallSize);
    doc.setTextColor(127, 29, 29);
    for (const alerta of prontuario.evitar) {
      const aLines = doc.splitTextToSize(`- ${alerta}`, innerW);
      doc.text(aLines, pad, y);
      y += aLines.length * (lineStep - 0.3) + 0.8;
    }

    y += 1.2;
    drawDashedLine(doc, pad, y, widthMm - pad);
    y += 4.5;

    // 9. Thank-you Footer (exact feel of the reference!)
    doc.setFont('courier', 'bold');
    doc.setFontSize(bodySize);
    doc.setTextColor(15, 23, 42);
    const thanksLines = doc.splitTextToSize(studio.mensagemRodape, innerW);
    doc.text(thanksLines, widthMm / 2, y, { align: 'center' });
    y += thanksLines.length * lineStep + 0.8;

    doc.setFont('courier', 'normal');
    doc.setFontSize(smallSize - 0.2);
    doc.setTextColor(100, 116, 139);
    const emittedLines = doc.splitTextToSize(
      `Emitido em ${prontuario.emitidoEm} · ${studio.nomeEstetica}`,
      innerW
    );
    doc.text(emittedLines, widthMm / 2, y, { align: 'center' });
    y += emittedLines.length * (lineStep - 0.3) + 5;

    return y;
  };

  // Pass 1: measure exact content height on a scratch doc
  const measureDoc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [widthMm, 400],
  });
  const requiredHeight = Math.max(115, Math.ceil(renderPass(measureDoc)));

  // Pass 2: render final crisp single-sheet thermal receipt at exact height
  const finalDoc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [widthMm, requiredHeight],
  });
  renderPass(finalDoc);
  return finalDoc;
}

/**
 * Generates a print-ready PDF document in A4 Completo, 80mm receipt, or 58mm
 * receipt format with the official Edu Estética Automotiva logo and contacts.
 */
export function createProntuarioPdfDoc(
  prontuario: ProntuarioData,
  options: ProntuarioPdfOptions = {}
): jsPDF {
  const format: PdfPaperFormat = options.format ?? 'a4';
  const studio: StudioContactProfile = {
    ...DEFAULT_STUDIO_PROFILE,
    ...(options.studio ?? {}),
  };
  const logo = options.logo ?? null;

  if (format === '80mm') {
    return buildThermalReceiptPdf(prontuario, studio, logo, 80);
  }
  if (format === '58mm') {
    return buildThermalReceiptPdf(prontuario, studio, logo, 58);
  }
  return buildA4Pdf(prontuario, studio, logo);
}

/**
 * Loads the official studio logo and downloads the client Prontuário PDF file
 * cleanly without popups (`window.open`), working seamlessly inside iframes and
 * installed Chrome PWAs.
 */
export async function downloadProntuarioPdf(
  prontuario: ProntuarioData,
  options: Omit<ProntuarioPdfOptions, 'logo'> = {}
): Promise<string> {
  const format: PdfPaperFormat = options.format ?? 'a4';
  const filename = buildProntuarioPdfFilename(prontuario, format);
  const logo = await loadStudioLogoForPdf();
  const doc = createProntuarioPdfDoc(prontuario, {
    ...options,
    format,
    logo,
  });
  doc.save(filename);
  return filename;
}
