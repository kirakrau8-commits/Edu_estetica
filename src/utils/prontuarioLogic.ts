import { VONIXX_PRODUCTS_CATALOG } from '../data/vonixxDatabase';
import { PRO_DETAILER_CATALOG } from '../data/proDetailerCatalog';
import { normalizeSearchText } from './detailingLogic';
import type { CustomDetailingProduct } from './customProductsLogic';

export type NivelCuidado = 'Essencial' | 'Atenção' | 'Proteção';

export type LinhaDoTempoPeriodo =
  | 'Primeiras 24h'
  | 'Primeiros 7 dias'
  | 'Próximas lavagens';

export interface ProntuarioItem {
  zona: string;
  produto: string;
  diagnosticoETratamento: string;
  nivelCuidado: NivelCuidado;
}

export interface ProntuarioMarco {
  periodo: LinhaDoTempoPeriodo;
  orientacao: string;
}

export type PdfPaperFormat = 'a4' | '80mm' | '58mm';

export interface ProntuarioData {
  numeroOS: string;
  cliente: string;
  telefoneCliente: string;
  veiculo: string;
  placa: string;
  dataServico: string;
  valorTotal: string;
  formaPagamento: string;
  situacao: string;
  resumoConsultivo?: string;
  itensAplicados: ProntuarioItem[];
  linhaDoTempo: ProntuarioMarco[];
  evitar: string[];
  geradoEm: string;
  emitidoEm: string;
}

const NAO_INFORMADO = 'Não informado';

const REQUIRED_TIMELINE_PERIODS: LinhaDoTempoPeriodo[] = [
  'Primeiras 24h',
  'Primeiros 7 dias',
  'Próximas lavagens',
];

function cleanFieldOrFallback(value: unknown, fallback = NAO_INFORMADO): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim().replace(/\s+/g, ' ');
  if (!trimmed) return fallback;
  return trimmed;
}

export function normalizeNivelCuidado(raw: unknown): NivelCuidado {
  if (typeof raw !== 'string') return 'Essencial';
  const norm = normalizeSearchText(raw);
  if (norm.includes('prote')) return 'Proteção';
  if (norm.includes('atenc') || norm.includes('alert') || norm.includes('crit')) {
    return 'Atenção';
  }
  return 'Essencial';
}

function normalizeTimelinePeriodo(raw: unknown, index: number): LinhaDoTempoPeriodo {
  if (typeof raw === 'string') {
    const norm = normalizeSearchText(raw);
    if (norm.includes('24')) return 'Primeiras 24h';
    if (norm.includes('7') || norm.includes('semana')) return 'Primeiros 7 dias';
    if (norm.includes('lavag') || norm.includes('manut') || norm.includes('proxim')) {
      return 'Próximas lavagens';
    }
  }
  return REQUIRED_TIMELINE_PERIODS[Math.min(index, REQUIRED_TIMELINE_PERIODS.length - 1)];
}

export function buildTailoredTimelineAndAlerts(items: ProntuarioItem[]): {
  linhaDoTempo: ProntuarioMarco[];
  evitar: string[];
} {
  const combined = normalizeSearchText(
    items.map((i) => `${i.zona} ${i.produto} ${i.diagnosticoETratamento}`).join(' ')
  );

  const hasCoatingOrSealant =
    /v-?paint|v-?plastic|v-?light|sinergy|synergy|blend|cera|selante|vitrific|ceram|sio2|tok final|native|carnauba|glaco|prote/.test(
      combined
    );
  const hasPlasticsOrRubber =
    /plastico|restaurax|v-?plastic|intense|hydras|shiny|pneu|borracha|rejuvex/.test(
      combined
    );
  const hasInteriorOrLeather =
    /interior|painel|couro|higicouro|hidracouro|sintra|extractus|banco|teto|tecido|estofad/.test(
      combined
    );
  const hasEngine = /motor|cofre|verniz de motor|impact|vexus|moto-?v/.test(combined);

  const first24h = hasCoatingOrSealant
    ? 'Evite molhar, lavar ou deixar o veículo exposto à chuva para permitir a cura completa da proteção aplicada.'
    : hasInteriorOrLeather
    ? 'Mantenha o veículo ventilado e evite apoiar objetos pesados ou úmidos nos estofados e plásticos recém-tratados.'
    : 'Evite estacionar sob árvores ou em locais com poeira intensa enquanto o acabamento assenta.';

  const first7Days = hasCoatingOrSealant
    ? 'Não lave com produtos químicos; se cair fezes de pássaro ou seiva, remova imediatamente com pano macio úmido.'
    : hasPlasticsOrRubber
    ? 'Acompanhe o aspecto uniforme dos plásticos e borrachas; remova poeira apenas com microfibra macia sem solventes.'
    : hasEngine
    ? 'Faça uma inspeção visual rápida no cofre do motor com ele frio; evite jatos de água diretos na região tratada.'
    : 'Remova rapidamente fezes de pássaros, insetos ou respingos para preservar o acabamento entregue.';

  const nextWashes = hasInteriorOrLeather && !hasCoatingOrSealant
    ? 'Use shampoo automotivo de pH neutro por fora e apenas pano de microfibra levemente umedecido no interior.'
    : 'Utilize sempre shampoo automotivo de pH neutro (como V-Floc) e luva de microfibra, evitando lavagens com detergente comum.';

  const evitar: string[] = [];

  if (hasCoatingOrSealant || combined.includes('pintura') || combined.includes('v-floc')) {
    evitar.push(
      'Não lavar com detergente de cozinha, sabão em pó, solupan ou ativado — removem a proteção e ressecam o verniz.'
    );
  }
  if (hasPlasticsOrRubber || combined.includes('v-total')) {
    evitar.push(
      'Não aplicar silicone oleoso barato, óleo diesel ou produtos à base de solvente nos plásticos e borrachas tratados.'
    );
  }
  if (hasInteriorOrLeather) {
    evitar.push(
      'Não usar álcool, multiuso doméstico ou escovas duras no painel, telas e bancos para não manchar ou ressecar.'
    );
  }
  if (hasEngine) {
    evitar.push(
      'Nunca jogar água ou desengraxante com o motor quente e evite jato de alta pressão sobre chicotes e módulos.'
    );
  }

  // Ensure strictly 2 to 3 crisp, unique alerts
  const defaults = [
    'Não usar detergente doméstico, sabão em pó ou lava-jato com produtos ácidos/alcalinos agressivos.',
    'Não secar ou esfregar o carro sob sol forte nem usar panos ásperos que possam gerar micro-riscos.',
    'Não deixar fezes de pássaro, seiva de árvore ou combustíveis secarem sobre a superfície tratada.',
  ];
  for (const fallbackAlert of defaults) {
    if (evitar.length >= 3) break;
    if (!evitar.includes(fallbackAlert)) {
      evitar.push(fallbackAlert);
    }
  }

  return {
    linhaDoTempo: [
      { periodo: 'Primeiras 24h', orientacao: first24h },
      { periodo: 'Primeiros 7 dias', orientacao: first7Days },
      { periodo: 'Próximas lavagens', orientacao: nextWashes },
    ],
    evitar: evitar.slice(0, 3),
  };
}

export function normalizeProntuarioData(raw: unknown): ProntuarioData {
  const input =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};

  const rawOs = cleanFieldOrFallback(input.numeroOS, '');
  const numeroOS = rawOs
    ? rawOs.startsWith('#')
      ? rawOs
      : `#${rawOs.replace(/^os\s*/i, '').trim()}`
    : '';
  const cliente = cleanFieldOrFallback(input.cliente, NAO_INFORMADO);
  const telefoneCliente = cleanFieldOrFallback(
    input.telefoneCliente,
    NAO_INFORMADO
  );
  const veiculo = cleanFieldOrFallback(input.veiculo, NAO_INFORMADO);
  const rawPlaca = cleanFieldOrFallback(input.placa, NAO_INFORMADO);
  const placa =
    rawPlaca !== NAO_INFORMADO ? rawPlaca.toUpperCase() : NAO_INFORMADO;
  const dataServico = cleanFieldOrFallback(input.dataServico, NAO_INFORMADO);
  const valorTotal = cleanFieldOrFallback(input.valorTotal, NAO_INFORMADO);
  const formaPagamento = cleanFieldOrFallback(
    input.formaPagamento,
    NAO_INFORMADO
  );
  const situacao = cleanFieldOrFallback(input.situacao, 'Entregue');
  const resumoConsultivo =
    typeof input.resumoConsultivo === 'string' && input.resumoConsultivo.trim()
      ? input.resumoConsultivo.trim().replace(/\s+/g, ' ')
      : undefined;

  const rawItems = Array.isArray(input.itensAplicados)
    ? input.itensAplicados
    : [];

  const itensAplicados: ProntuarioItem[] = rawItems
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item) => ({
      zona: cleanFieldOrFallback(item.zona, 'Área Geral'),
      produto: cleanFieldOrFallback(item.produto, NAO_INFORMADO),
      diagnosticoETratamento: cleanFieldOrFallback(
        item.diagnosticoETratamento,
        'Tratamento técnico realizado conforme necessidade da superfície.'
      ),
      nivelCuidado: normalizeNivelCuidado(item.nivelCuidado),
    }))
    .slice(0, 14);

  if (itensAplicados.length === 0) {
    itensAplicados.push({
      zona: 'Serviço Geral',
      produto: NAO_INFORMADO,
      diagnosticoETratamento:
        'Atendimento técnico realizado conforme especificações informadas na ordem de serviço.',
      nivelCuidado: 'Essencial',
    });
  }

  const defaults = buildTailoredTimelineAndAlerts(itensAplicados);

  // Normalize timeline strictly to the 3 required milestones
  const rawTimeline = Array.isArray(input.linhaDoTempo)
    ? input.linhaDoTempo
    : [];
  const timelineMap = new Map<LinhaDoTempoPeriodo, string>();
  rawTimeline.forEach((entry, idx) => {
    if (entry && typeof entry === 'object') {
      const obj = entry as Record<string, unknown>;
      const periodo = normalizeTimelinePeriodo(
        obj.periodo ?? obj.marco ?? obj.titulo,
        idx
      );
      const orientacao = cleanFieldOrFallback(
        obj.orientacao ?? obj.descricao ?? obj.texto,
        ''
      );
      if (orientacao && !timelineMap.has(periodo)) {
        timelineMap.set(periodo, orientacao);
      }
    } else if (typeof entry === 'string' && entry.trim()) {
      const periodo = REQUIRED_TIMELINE_PERIODS[idx];
      if (periodo && !timelineMap.has(periodo)) {
        timelineMap.set(periodo, entry.trim());
      }
    }
  });

  const linhaDoTempo: ProntuarioMarco[] = REQUIRED_TIMELINE_PERIODS.map(
    (periodo, idx) => ({
      periodo,
      orientacao:
        timelineMap.get(periodo) || defaults.linhaDoTempo[idx].orientacao,
    })
  );

  // Normalize evitar strictly to 2-3 objective alerts
  const rawEvitar = Array.isArray(input.evitar) ? input.evitar : [];
  const evitarClean = rawEvitar
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .map((v) => v.trim().replace(/^[-•*]\s*/, ''))
    .slice(0, 3);

  while (evitarClean.length < 2) {
    const nextFallback = defaults.evitar[evitarClean.length];
    if (nextFallback) {
      evitarClean.push(nextFallback);
    } else {
      break;
    }
  }

  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  const generatedDate = `${dd}/${mm}/${yyyy}`;
  const generatedTimestamp = `${generatedDate}, ${hh}:${min}`;

  return {
    numeroOS,
    cliente,
    telefoneCliente,
    veiculo,
    placa,
    dataServico,
    valorTotal,
    formaPagamento,
    situacao,
    resumoConsultivo,
    itensAplicados,
    linhaDoTempo,
    evitar: evitarClean,
    geradoEm:
      typeof input.geradoEm === 'string' && input.geradoEm.trim()
        ? input.geradoEm.trim()
        : generatedDate,
    emitidoEm:
      typeof input.emitidoEm === 'string' && input.emitidoEm.trim()
        ? input.emitidoEm.trim()
        : generatedTimestamp,
  };
}

/**
 * Detects when the user asks the assistant to generate a client PDF report /
 * prontuário / ficha / resumo do serviço.
 */
export function detectProntuarioPdfIntent(rawText: string): boolean {
  const norm = normalizeSearchText(rawText);
  if (!norm) return false;

  const hasDocWord =
    /\b(pdf|prontuario|relatorio|ficha|comprovante|laudo|resumo do servico|resumo pro cliente|resumo para o cliente|ficha tecnica do cliente)\b/.test(
      norm
    );
  if (!hasDocWord) return false;

  // Exclude questions merely asking about a product's ficha técnica / FISPQ without client service context
  if (
    /\b(ficha tecnica|fispq)\b/.test(norm) &&
    !/\b(pdf|prontuario|cliente|relatorio|servico|veiculo|carro|fiz|apliquei|valor|r\$)\b/.test(
      norm
    )
  ) {
    return false;
  }

  const hasActionOrServiceContext =
    /\b(gera|gerar|gere|faz|fazer|faca|cria|criar|crie|monta|montar|monte|emite|emitir|emita|pdf|prontuario|relatorio|ficha|cliente|servico|resumo|manda|enviar)\b/.test(
      norm
    );
  return hasActionOrServiceContext;
}

interface KnownProductRule {
  aliases: string[];
  displayName: string;
  zona: string;
  diagnosticoETratamento: string;
  nivelCuidado: NivelCuidado;
}

const KNOWN_PRODUCT_RULES: KnownProductRule[] = [
  {
    aliases: ['v-floc', 'vfloc', 'v floc'],
    displayName: 'V-Floc',
    zona: 'Pintura',
    diagnosticoETratamento:
      'Lavagem técnica de alta lubrificação com pH neutro, removendo sujeira superficial sem agredir o verniz.',
    nivelCuidado: 'Essencial',
  },
  {
    aliases: ['v-mol', 'vmol', 'v mol'],
    displayName: 'V-Mol',
    zona: 'Lataria e Caixas de Roda',
    diagnosticoETratamento:
      'Pré-lavagem desengraxante biodegradável para remoção segura de barro, óleo e sujeira pesada.',
    nivelCuidado: 'Essencial',
  },
  {
    aliases: ['v-total', 'vtotal', 'v total'],
    displayName: 'V-Total',
    zona: 'Plásticos Externos',
    diagnosticoETratamento:
      'Condicionamento e revitalização técnica dos plásticos, devolvendo aspecto uniforme com toque seco.',
    nivelCuidado: 'Proteção',
  },
  {
    aliases: ['v-plastic', 'vplastic', 'v plastic'],
    displayName: 'V-Plastic',
    zona: 'Plásticos Externos',
    diagnosticoETratamento:
      'Revestimento cerâmico de SiO2 para restauração de cor e proteção UV duradoura dos plásticos.',
    nivelCuidado: 'Proteção',
  },
  {
    aliases: ['restaurax'],
    displayName: 'Restaurax',
    zona: 'Plásticos Externos',
    diagnosticoETratamento:
      'Renovação de plásticos ressecados com polímeros protetores contra ação do sol e chuva.',
    nivelCuidado: 'Proteção',
  },
  {
    aliases: ['impact'],
    displayName: 'Impact',
    zona: 'Motor e Desengraxe',
    diagnosticoETratamento:
      'Desengraxe técnico de sujidades pesadas de óleo e graxa com preservação dos componentes.',
    nivelCuidado: 'Atenção',
  },
  {
    aliases: ['vexus'],
    displayName: 'Vexus',
    zona: 'Rodas e Motor',
    diagnosticoETratamento:
      'Limpeza técnica de fuligem de freio e sujeira impregnada sem oxidar metais ou borrachas.',
    nivelCuidado: 'Essencial',
  },
  {
    aliases: ['verniz de motor'],
    displayName: 'Verniz de Motor',
    zona: 'Motor',
    diagnosticoETratamento:
      'Aplicação de película protetora resistente ao calor para prevenir oxidação e facilitar futuras limpezas.',
    nivelCuidado: 'Proteção',
  },
  {
    aliases: ['delet'],
    displayName: 'Delet',
    zona: 'Pneus e Borrachas',
    diagnosticoETratamento:
      'Descontaminação profunda de pneus e borrachas, removendo encardido e resíduos antigos.',
    nivelCuidado: 'Essencial',
  },
  {
    aliases: ['shiny'],
    displayName: 'Shiny',
    zona: 'Pneus',
    diagnosticoETratamento:
      'Selagem e acabamento dos pneus com proteção contra ressecamento e brilho controlado.',
    nivelCuidado: 'Proteção',
  },
  {
    aliases: ['izer'],
    displayName: 'Izer',
    zona: 'Pintura e Rodas',
    diagnosticoETratamento:
      'Descontaminação ferrosa com pH neutro para dissolver partículas metálicas presas na superfície.',
    nivelCuidado: 'Atenção',
  },
  {
    aliases: ['strike'],
    displayName: 'Strike',
    zona: 'Pintura',
    diagnosticoETratamento:
      'Remoção localizada de piche e resíduos de cola sem comprometer o verniz original.',
    nivelCuidado: 'Atenção',
  },
  {
    aliases: ['blend spray', 'blend cera', 'blend ceramic', 'blend'],
    displayName: 'Blend Ceramic & Carnauba',
    zona: 'Pintura',
    diagnosticoETratamento:
      'Proteção híbrida com carnaúba e SiO2 para aumento de brilho, toque liso e hidrorrepelência.',
    nivelCuidado: 'Proteção',
  },
  {
    aliases: ['sinergy', 'synergy', 'synergy paint'],
    displayName: 'Synergy Paint',
    zona: 'Pintura',
    diagnosticoETratamento:
      'Coating spray de alta resistência com proteção prolongada e forte repelência à água e sujeira.',
    nivelCuidado: 'Proteção',
  },
  {
    aliases: ['v-paint', 'vpaint'],
    displayName: 'V-Paint',
    zona: 'Pintura',
    diagnosticoETratamento:
      'Vitrificação de pintura com camada cerâmica de alta durabilidade e proteção contra intempéries.',
    nivelCuidado: 'Proteção',
  },
  {
    aliases: ['sintra pro', 'sintra fast', 'sintra'],
    displayName: 'Sintra',
    zona: 'Interior',
    diagnosticoETratamento:
      'Higienização bactericida de painéis, portas e superfícies internas com controle de odores.',
    nivelCuidado: 'Essencial',
  },
  {
    aliases: ['intense'],
    displayName: 'Intense',
    zona: 'Plásticos Internos',
    diagnosticoETratamento:
      'Proteção UV com acabamento original fosco e toque seco nos plásticos internos.',
    nivelCuidado: 'Proteção',
  },
  {
    aliases: ['higicouro'],
    displayName: 'Higicouro',
    zona: 'Bancos de Couro',
    diagnosticoETratamento:
      'Limpeza delicada dos poros do couro, removendo oleosidade e encardido sem ressecar.',
    nivelCuidado: 'Essencial',
  },
  {
    aliases: ['hidracouro'],
    displayName: 'Hidracouro',
    zona: 'Bancos de Couro',
    diagnosticoETratamento:
      'Hidratação nutritiva do couro para manter maciez, evitar rachaduras e preservar a cor original.',
    nivelCuidado: 'Proteção',
  },
  {
    aliases: ['extractus'],
    displayName: 'Extractus',
    zona: 'Estofados',
    diagnosticoETratamento:
      'Higienização profunda por extração em tecidos e carpetes com remoção de manchas e sujeira impregnada.',
    nivelCuidado: 'Essencial',
  },
  {
    aliases: ['prizm'],
    displayName: 'Prizm',
    zona: 'Vidros',
    diagnosticoETratamento:
      'Remoção técnica de marcas de chuva ácida e minerais incrustados para recuperar a transparência.',
    nivelCuidado: 'Atenção',
  },
  {
    aliases: ['glaco', 'v-glass'],
    displayName: 'Cristalizador de Vidros',
    zona: 'Vidros',
    diagnosticoETratamento:
      'Aplicação de proteção hidrorrepelente nos vidros para melhorar visibilidade sob chuva.',
    nivelCuidado: 'Proteção',
  },
  {
    aliases: ['v-cut', 'vcut', 'v-20', 'v20', 'v-40', 'v40'],
    displayName: 'Polimento Técnico (Linha V)',
    zona: 'Pintura',
    diagnosticoETratamento:
      'Correção e refino técnico do verniz para redução de marcas e recuperação do brilho.',
    nivelCuidado: 'Atenção',
  },
  {
    aliases: ['revelax'],
    displayName: 'Revelax',
    zona: 'Pintura / Preparação',
    diagnosticoETratamento:
      'Desengorduramento técnico de inspeção para garantir ancoragem limpa antes da proteção.',
    nivelCuidado: 'Essencial',
  },
];

function extractCliente(text: string): string {
  const patterns = [
    /(?:cliente|dono|proprietario|proprietário)\s*[:\-]?\s*([A-ZÀ-Úa-zà-ú][A-ZÀ-Úa-zà-ú]+(?:\s+[A-ZÀ-Úa-zà-ú]+){0,2}?)(?=\s*(?:,|;|\.|\n|\b(?:veiculo|veículo|carro|moto|modelo|placa|valor|r\$|servico|serviço|fiz|fizemos|usamos|usando|lavagem|polimento|higienizacao|higienização|honda|toyota|vw|volkswagen|fiat|chevrolet|ford|hyundai|jeep|nissan|renault|bmw|audi|mercedes|civic|corolla|onix|hb20|gol|polo|compass|renegade|hilux|tracker|creta|kicks|nivus|t-cross|tcross|prisma|cruze|hrv|hr-v|fit|city|ka|fiesta|focus|ranger|s10|toro|strada|argo|mobi|cronos|pulse|fastback|uno|palio|celta|corsa|astra|vectra|golf|jetta|virtus|saveiro|amarok|fusca|up|sandero|logan|duster|kwid|captur|oroch|clio|sentra|versa|march|frontier|yaris|etios|sw4|rav4|ecosport|fusion|ka|argo|kwid)\b|$))/i,
    /(?:pro|para o|para a|pra)\s+cliente\s+([A-ZÀ-Úa-zà-ú][A-ZÀ-Úa-zà-ú]+(?:\s+[A-ZÀ-Úa-zà-ú]+){0,2}?)(?=\s*(?:,|;|\.|\n|\b(?:veiculo|veículo|carro|moto|valor|r\$|fiz|fizemos|com)\b|$))/i,
  ];

  for (const regex of patterns) {
    const match = text.match(regex);
    if (match?.[1]) {
      const candidate = match[1].trim().replace(/[,.;:]+$/, '');
      if (
        candidate.length >= 2 &&
        !/^(o|a|do|da|de|um|uma|cliente|carro|veiculo|veículo)$/i.test(candidate)
      ) {
        return candidate;
      }
    }
  }
  return NAO_INFORMADO;
}

function extractVeiculo(text: string): string {
  const explicit = text.match(
    /(?:ve[ií]culo|carro|modelo|moto)\s*[:\-]\s*([^,.;\n]+?)(?=\s*(?:,|;|\.|\n|\b(?:valor|r\$|servi[cç]o|fiz|fizemos|usamos|produto)\b|$))/i
  );
  if (explicit?.[1]?.trim()) {
    return explicit[1].trim();
  }

  const brandModelRegex =
    /\b((?:Carro\s+(?:grande|m[eé]dio|pequeno)(?:\s*\/\s*SUV)?|SUV|Picape|Caminhonete|Sedan|Hatch|Honda|Toyota|Volkswagen|VW|Fiat|Chevrolet|GM|Ford|Hyundai|Jeep|Nissan|Renault|Peugeot|Citro[eë]n|Mitsubishi|Kia|BMW|Audi|Mercedes(?:-Benz)?|Volvo|Caoa\s*Chery|Chery|BYD|GWM|Ram|Suzuki|Subaru|Land\s*Rover|Porsche|Civic|Corolla|Onix|HB20|Gol|Polo|Virtus|Nivus|T-?Cross|Jetta|Golf|Saveiro|Amarok|Compass|Renegade|Commander|Hilux|SW4|Yaris|Etios|Tracker|Cruze|Prisma|S10|Spin|Montana|Toro|Strada|Argo|Mobi|Cronos|Pulse|Fastback|Uno|Palio|Creta|Tucson|Kicks|Versa|Sentra|Frontier|Sandero|Logan|Duster|Kwid|HR-?V|Fit|City|Ranger|EcoSport|Ka|Fiesta|Focus|Fusion|Dolphin|Song|Seal)(?:\s+[A-ZÀ-Úa-zà-ú0-9\-\/]+){0,4})/i;

  const bmMatch = text.match(brandModelRegex);
  if (bmMatch?.[1]) {
    const cleaned = bmMatch[1]
      .replace(
        /\s+\b(?:placa|fiz|fizemos|foi|feita|feito|com|usando|usamos|valor|r\$|cliente|servi[cç]o|servi[cç]os|lavagem|polimento|higieniza[cç][aã]o|vitrifica[cç][aã]o).*$/i,
        ''
      )
      .trim()
      .replace(/[,.;:]+$/, '');
    if (cleaned.length >= 2) {
      return cleaned;
    }
  }

  return NAO_INFORMADO;
}

function extractValor(text: string): string {
  const rsMatch = text.match(
    /(?:valor(?:\s+total)?\s*(?:de)?\s*[:\-]?\s*)?(R\$\s*\d{1,3}(?:[.\s]\d{3})*(?:,\d{2})?|\bR\$\s*\d+(?:[.,]\d{1,2})?)/i
  );
  if (rsMatch?.[1]) {
    return rsMatch[1].replace(/\s+/g, ' ').trim();
  }

  const reaisMatch = text.match(
    /(?:valor(?:\s+total)?|cobrado|total|pre[cç]o|ficou(?:\s+em)?)\s*[:\-]?\s*(?:de\s+)?(\d+(?:[.,]\d{1,2})?)\s*(?:reais)?/i
  );
  if (reaisMatch?.[1]) {
    return `R$ ${reaisMatch[1]}`;
  }

  return NAO_INFORMADO;
}

function extractPlaca(text: string): string {
  const explicit = text.match(
    /(?:placa)\s*[:\-]?\s*([A-Za-z]{3}[-\s]?\d[A-Za-z0-9]\d{2})\b/i
  );
  if (explicit?.[1]) {
    const raw = explicit[1].toUpperCase().replace(/\s+/g, '');
    return raw.includes('-') ? raw : `${raw.slice(0, 3)}-${raw.slice(3)}`;
  }

  const standalone = text.match(/\b([A-Za-z]{3}-\d[A-Za-z0-9]\d{2})\b/);
  if (standalone?.[1]) {
    return standalone[1].toUpperCase();
  }
  return NAO_INFORMADO;
}

function extractTelefoneCliente(text: string): string {
  const explicit = text.match(
    /(?:tel(?:efone)?|cel(?:ular)?|whats(?:app)?|fone)\s*[:\-]?\s*(\(?\d{2}\)?\s*9?\d{4}[-\s]?\d{4})/i
  );
  if (explicit?.[1]) {
    return explicit[1].trim().replace(/\s+/g, ' ');
  }
  const standalone = text.match(/(\(\d{2}\)\s*9?\d{4}-\d{4})/);
  if (standalone?.[1]) {
    return standalone[1].trim();
  }
  return NAO_INFORMADO;
}

function extractFormaPagamento(text: string): string {
  const norm = normalizeSearchText(text);
  if (/\bpix\b/.test(norm)) return 'Pix';
  if (/\b(credito|cartao de credito)\b/.test(norm)) return 'Cartão de Crédito';
  if (/\b(debito|cartao de debito)\b/.test(norm)) return 'Cartão de Débito';
  if (/\bcartao\b/.test(norm)) return 'Cartão';
  if (/\bdinheiro\b/.test(norm)) return 'Dinheiro';
  if (/\btransferencia|ted\b/.test(norm)) return 'Transferência';
  return NAO_INFORMADO;
}

function extractSituacao(text: string): string {
  const norm = normalizeSearchText(text);
  if (/\b(aguardando retirada|pronto para retirada|pronto)\b/.test(norm)) {
    return 'Pronto para retirada';
  }
  if (/\b(em andamento|executando|na bancada)\b/.test(norm)) {
    return 'Em andamento';
  }
  if (/\borcamento\b/.test(norm)) {
    return 'Orçamento';
  }
  return 'Entregue';
}

function extractNumeroOS(text: string): string {
  const match = text.match(/(?:o\.?s\.?|ordem\s+de\s+servi[cç]o)\s*#?\s*(\d{1,6})\b/i);
  if (match?.[1]) {
    return `#${match[1]}`;
  }
  return '';
}

function extractDataServico(text: string): string {
  const dateMatch = text.match(/\b(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\b/);
  if (dateMatch?.[1]) return dateMatch[1];
  if (/\bhoje\b/i.test(text)) {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    return `${dd}/${mm}/${now.getFullYear()}`;
  }
  return NAO_INFORMADO;
}

function mapAreaToZona(areaId: string): string {
  switch (areaId) {
    case 'lataria':
      return 'Pintura';
    case 'motor':
      return 'Motor';
    case 'pneus':
      return 'Pneus';
    case 'caixa-de-roda':
      return 'Rodas e Caixas de Roda';
    case 'vidros':
      return 'Vidros';
    case 'plasticos-internos':
      return 'Interior';
    case 'couro':
      return 'Bancos de Couro';
    case 'extratora':
      return 'Estofados';
    default:
      return 'Área Geral';
  }
}

/**
 * Deterministic local fallback generator for `gerarProntuarioPDF` when the
 * server is unreachable (e.g., offline Chrome PWA). Strictly uses ONLY facts
 * present in the user's messages and puts "Não informado" for missing fields.
 */
export function buildLocalProntuarioFromPrompt(
  prompt: string,
  history: Array<{ role: 'user' | 'assistant'; text: string }> = [],
  customProducts: CustomDetailingProduct[] = []
): ProntuarioData {
  // Combine recent user messages only (never invent data from assistant defaults)
  const userOnlyText = [
    ...history.filter((m) => m.role === 'user').slice(-3).map((m) => m.text),
    prompt,
  ].join('\n');

  const normText = normalizeSearchText(userOnlyText);

  const numeroOS = extractNumeroOS(userOnlyText);
  const cliente = extractCliente(userOnlyText);
  const telefoneCliente = extractTelefoneCliente(userOnlyText);
  const veiculo = extractVeiculo(userOnlyText);
  const placa = extractPlaca(userOnlyText);
  const valorTotal = extractValor(userOnlyText);
  const formaPagamento = extractFormaPagamento(userOnlyText);
  const situacao = extractSituacao(userOnlyText);
  const dataServico = extractDataServico(userOnlyText);

  const items: ProntuarioItem[] = [];
  const addedKeys = new Set<string>();

  // 1. Match well-known detailing products
  for (const rule of KNOWN_PRODUCT_RULES) {
    const matched = rule.aliases.some((alias) => {
      const escaped = normalizeSearchText(alias).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`).test(normText);
    });
    if (matched) {
      const key = normalizeSearchText(rule.displayName);
      if (!addedKeys.has(key)) {
        addedKeys.add(key);
        items.push({
          zona: rule.zona,
          produto: rule.displayName,
          diagnosticoETratamento: rule.diagnosticoETratamento,
          nivelCuidado: rule.nivelCuidado,
        });
      }
    }
  }

  // 2. Match user's custom products
  for (const cp of customProducts) {
    const normName = normalizeSearchText(cp.name);
    if (normName.length >= 3 && normText.includes(normName) && !addedKeys.has(normName)) {
      addedKeys.add(normName);
      items.push({
        zona: mapAreaToZona(cp.areaId),
        produto: `${cp.brand} ${cp.name}`.trim(),
        diagnosticoETratamento:
          cp.quickAction || 'Aplicação técnica direcionada para limpeza e preservação da superfície.',
        nivelCuidado: cp.phType === 'acabamento' ? 'Proteção' : cp.phType === 'acido' ? 'Atenção' : 'Essencial',
      });
    }
  }

  // 3. Match extra catalog items (Vonixx + Pro Detailer) if not already added
  for (const prod of [...VONIXX_PRODUCTS_CATALOG, ...PRO_DETAILER_CATALOG]) {
    const normName = normalizeSearchText(prod.name);
    if (normName.length >= 4 && !addedKeys.has(normName)) {
      const escaped = normName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`).test(normText)) {
        addedKeys.add(normName);
        const zona =
          'relatedCategory' in prod && typeof prod.relatedCategory === 'string'
            ? prod.relatedCategory
            : 'Área Geral';
        items.push({
          zona,
          produto: prod.name,
          diagnosticoETratamento: prod.quickAction,
          nivelCuidado:
            prod.phType === 'acabamento'
              ? 'Proteção'
              : prod.phType === 'acido'
              ? 'Atenção'
              : 'Essencial',
        });
      }
    }
  }

  // 4. If user cited service areas without naming specific products
  if (items.length === 0) {
    const areaMatchers: Array<{
      pattern: RegExp;
      zona: string;
      diagnosticoETratamento: string;
      nivelCuidado: NivelCuidado;
    }> = [
      {
        pattern: /\b(lavagem|pintura|lataria|cera|polimento|vitrifica)/,
        zona: 'Pintura',
        diagnosticoETratamento:
          'Lavagem e cuidado técnico da pintura conforme serviço informado.',
        nivelCuidado: /\b(cera|vitrifica|selante|prote)/.test(normText)
          ? 'Proteção'
          : 'Essencial',
      },
      {
        pattern: /\b(plastico|plasticos)/,
        zona: 'Plásticos Externos',
        diagnosticoETratamento:
          'Limpeza e revitalização dos plásticos conforme serviço informado.',
        nivelCuidado: 'Proteção',
      },
      {
        pattern: /\b(motor|cofre)/,
        zona: 'Motor',
        diagnosticoETratamento:
          'Limpeza técnica do cofre do motor com proteção dos componentes.',
        nivelCuidado: 'Atenção',
      },
      {
        pattern: /\b(interior|painel|higieniza|banco|estofado|couro|teto)/,
        zona: 'Interior',
        diagnosticoETratamento:
          'Higienização interna e cuidado com superfícies e estofados.',
        nivelCuidado: 'Essencial',
      },
      {
        pattern: /\b(roda|rodas|pneu|pneus|caixa de roda)/,
        zona: 'Rodas e Pneus',
        diagnosticoETratamento:
          'Limpeza de rodas e condicionamento técnico dos pneus.',
        nivelCuidado: 'Essencial',
      },
      {
        pattern: /\b(vidro|vidros|parabrisa|para-brisa|chuva acida)/,
        zona: 'Vidros',
        diagnosticoETratamento:
          'Limpeza e tratamento técnico de visibilidade dos vidros.',
        nivelCuidado: 'Atenção',
      },
    ];

    for (const matcher of areaMatchers) {
      if (matcher.pattern.test(normText)) {
        items.push({
          zona: matcher.zona,
          produto: NAO_INFORMADO,
          diagnosticoETratamento: matcher.diagnosticoETratamento,
          nivelCuidado: matcher.nivelCuidado,
        });
      }
    }
  }

  const { linhaDoTempo, evitar } = buildTailoredTimelineAndAlerts(items);

  return normalizeProntuarioData({
    numeroOS,
    cliente,
    telefoneCliente,
    veiculo,
    placa,
    dataServico,
    valorTotal,
    formaPagamento,
    situacao,
    resumoConsultivo:
      veiculo !== NAO_INFORMADO
        ? `Veículo ${veiculo} entregue após atendimento técnico na Edu Estética Automotiva. Siga a linha do tempo abaixo para prolongar o resultado.`
        : 'Veículo entregue após atendimento técnico na Edu Estética Automotiva. Siga a linha do tempo abaixo para preservar o resultado.',
    itensAplicados: items,
    linhaDoTempo,
    evitar,
  });
}

export function buildProntuarioPdfFilename(
  prontuario: ProntuarioData,
  format: PdfPaperFormat = 'a4'
): string {
  const parts: string[] = ['prontuario'];
  if (prontuario.cliente && prontuario.cliente !== NAO_INFORMADO) {
    parts.push(prontuario.cliente);
  }
  if (prontuario.veiculo && prontuario.veiculo !== NAO_INFORMADO) {
    parts.push(prontuario.veiculo);
  }
  if (parts.length === 1) {
    parts.push('edu-estetica');
  }
  if (format !== 'a4') {
    parts.push(format);
  }
  const slug = normalizeSearchText(parts.join(' '))
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return `${slug || 'prontuario-edu-estetica'}.pdf`;
}

export function formatProntuarioWhatsAppSummary(
  prontuario: ProntuarioData,
  studio?: {
    nomeEstetica?: string;
    whatsapp?: string;
    instagram?: string;
    endereco?: string;
    mensagemRodape?: string;
  }
): string {
  const studioName = (studio?.nomeEstetica || 'EDU ESTÉTICA AUTOMOTIVA').toUpperCase();
  const headerLines = [`*${studioName} — Prontuário & Ordem de Serviço*`];
  if (prontuario.numeroOS) {
    headerLines.push(`📋 *Ordem de Serviço:* ${prontuario.numeroOS}`);
  }
  if (studio?.whatsapp) {
    headerLines.push(`📱 *WhatsApp:* ${studio.whatsapp}`);
  }
  if (studio?.instagram) {
    const ig = studio.instagram.startsWith('@')
      ? studio.instagram
      : `@${studio.instagram}`;
    headerLines.push(`📸 *Instagram:* ${ig}`);
  }

  const metaLines: string[] = [
    `• *Cliente:* ${prontuario.cliente}`,
    ...(prontuario.telefoneCliente !== NAO_INFORMADO
      ? [`• *Tel.:* ${prontuario.telefoneCliente}`]
      : []),
    `• *Veículo:* ${prontuario.veiculo}`,
    ...(prontuario.placa !== NAO_INFORMADO
      ? [`• *Placa:* ${prontuario.placa}`]
      : []),
    `• *Valor:* ${prontuario.valorTotal}`,
    ...(prontuario.formaPagamento !== NAO_INFORMADO
      ? [`• *Pagamento:* ${prontuario.formaPagamento}`]
      : []),
    `• *Situação:* ${prontuario.situacao}`,
  ];

  const lines: string[] = [
    ...headerLines,
    '',
    ...metaLines,
    '',
    '*Serviços e Produtos Aplicados:*',
    ...prontuario.itensAplicados.map(
      (item) =>
        `• *${item.zona}* (${item.produto}) [${item.nivelCuidado}]: ${item.diagnosticoETratamento}`
    ),
    '',
    '*Cuidados Pós-Serviço:*',
    ...prontuario.linhaDoTempo.map(
      (m) => `• *${m.periodo}:* ${m.orientacao}`
    ),
    '',
    '*O que evitar:*',
    ...prontuario.evitar.map((alerta) => `⚠️ ${alerta}`),
    '',
    `_${studio?.mensagemRodape || 'Obrigado pela preferência!'} · Emitido em ${prontuario.emitidoEm}_`,
  ];
  return lines.join('\n');
}
