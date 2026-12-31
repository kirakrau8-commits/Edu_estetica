export type PolishingModeId = 'no-sanding' | 'p5000' | 'p3000-p5000';

export interface PolishingMode {
  id: PolishingModeId;
  title: string;
  summary: string;
  sequenceLabel: string;
  usesSanding: boolean;
}

export const POLISHING_MODES: PolishingMode[] = [
  {
    id: 'no-sanding',
    title: 'Sem lixamento',
    summary: 'Para quando o diagnóstico indicar que basta corrigir e refinar com a politriz.',
    sequenceLabel: 'Diagnóstico → lã/corte → inspeção → espuma/lustro',
    usesSanding: false,
  },
  {
    id: 'p5000',
    title: 'Lixamento fino · 5.000',
    summary: 'Alternativa demonstrada no vídeo para nivelamento fino, somente se a pintura permitir.',
    sequenceLabel: 'Diagnóstico → 3M P5000 úmida → lã/corte → espuma/lustro',
    usesSanding: true,
  },
  {
    id: 'p3000-p5000',
    title: 'Sequência · 3.000 → 5.000',
    summary: 'Se iniciar com P3000, o vídeo orienta refinar depois com P5000 antes da politriz.',
    sequenceLabel: 'Diagnóstico → 3M P3000 úmida → 3M P5000 úmida → lã/corte → espuma/lustro',
    usesSanding: true,
  },
];

export interface PolishingChecklistStep {
  id: string;
  title: string;
  detail: string;
  stage: string;
  requiresDiagnosis?: boolean;
}

const FINISHING_STEPS: PolishingChecklistStep[] = [
  {
    id: 'cut-wool',
    title: 'Corte com boina de lã branca',
    detail:
      'No vídeo, o corte é feito com politriz orbital e boina de lã branca. Combine prato, boina e máquina corretamente; o vídeo não informa rotação ou quantidade universal de produto.',
    stage: 'Corte',
  },
  {
    id: 'inspect-cut',
    title: 'Inspecionar e remover resíduos',
    detail:
      'Confira o resultado com iluminação de inspeção e microfibra limpa antes de avançar; reavalie a área se ainda houver marcas.',
    stage: 'Controle',
  },
  {
    id: 'finish-foam',
    title: 'Lustro com boina de espuma amarela',
    detail:
      'O vídeo mostra espuma amarela para refino final. O Sonax NP 03-06 aparece como exemplo de lustro, mas o apresentador diz que usou outro composto naquela demonstração.',
    stage: 'Lustro',
  },
  {
    id: 'final-inspection',
    title: 'Conferir reflexo e acabamento final',
    detail:
      'Inspecione em mais de um ângulo com iluminação LED; confirme que o acabamento ficou uniforme antes de encerrar o serviço.',
    stage: 'Finalização',
  },
];

const DIAGNOSTIC_STEP: PolishingChecklistStep = {
  id: 'diagnostic-test-spot',
  title: 'Diagnóstico da pintura e teste em área pequena',
  detail:
    'Verifique se o lixamento é realmente necessário. Antes de lixar, avalie o estado e a espessura do verniz com o método/equipamento apropriado, proteja arestas e faça um teste localizado. Se houver dúvida, não lixe.',
  stage: 'Preparação',
};

const SANDING_5000_STEP: PolishingChecklistStep = {
  id: 'wet-sand-5000',
  title: 'Lixamento úmido com 3M P5000 · 6″',
  detail:
    'O vídeo demonstra lixamento úmido com água e interface de espuma macia. Use somente se o diagnóstico permitir e confira a compatibilidade do disco de 6″ com a máquina/prato.',
  stage: 'Lixamento',
  requiresDiagnosis: true,
};

const SANDING_3000_STEP: PolishingChecklistStep = {
  id: 'wet-sand-3000',
  title: 'Lixamento úmido com 3M P3000 · 6″',
  detail:
    'O vídeo usa P3000 para nivelamento fino. Se escolher esta etapa, a sequência demonstrada continua obrigatoriamente com P5000 antes do corte na politriz.',
  stage: 'Lixamento',
  requiresDiagnosis: true,
};

export function getPolishingSteps(mode: PolishingModeId): PolishingChecklistStep[] {
  if (mode === 'no-sanding') return [DIAGNOSTIC_STEP, ...FINISHING_STEPS];
  if (mode === 'p5000') return [DIAGNOSTIC_STEP, SANDING_5000_STEP, ...FINISHING_STEPS];
  return [DIAGNOSTIC_STEP, SANDING_3000_STEP, SANDING_5000_STEP, ...FINISHING_STEPS];
}

export type PolishingCatalogCategory = 'Lixas' | 'Compostos' | 'Boinas' | 'Equipamentos' | 'Acessórios';
export type PolishingVideoEvidence = 'demonstrado' | 'exibido-nao-usado' | 'mencionado' | 'visivel';

export interface PolishingCatalogItem {
  id: string;
  brand: string;
  name: string;
  category: PolishingCatalogCategory;
  stage: string;
  evidence: PolishingVideoEvidence;
  useNote: string;
  sourceNote: string;
}

/** Itens documentados a partir do vídeo do usuário. Não há preços nem imagens inventados. */
export const POLISHING_CATALOG_ITEMS: PolishingCatalogItem[] = [
  {
    id: 'video-3m-trizact-p3000',
    brand: '3M',
    name: 'Trizact P3000 · disco 6″',
    category: 'Lixas',
    stage: 'Nivelamento fino',
    evidence: 'demonstrado',
    useNote: 'O vídeo demonstra lixamento úmido. Quando o processo começa em P3000, o apresentador orienta finalizar com P5000.',
    sourceNote: 'Marca, granulação e medida de 6″ são faladas no vídeo; a linha Trizact é identificada visualmente.',
  },
  {
    id: 'video-3m-trizact-p5000',
    brand: '3M',
    name: 'Trizact P5000 · disco 6″',
    category: 'Lixas',
    stage: 'Refino do lixamento',
    evidence: 'demonstrado',
    useNote: 'No vídeo, P5000 aparece como alternativa de lixamento fino e como refino após P3000, antes do corte na politriz.',
    sourceNote: 'Marca, granulação e medida de 6″ são faladas no vídeo; a linha Trizact é identificada visualmente.',
  },
  {
    id: 'video-sonax-ex-04-06',
    brand: 'Sonax',
    name: 'Profiline EX 04-06',
    category: 'Compostos',
    stage: 'Corte',
    evidence: 'exibido-nao-usado',
    useNote: 'É apresentado junto à etapa de corte. O autor afirma que usou outro composto no exemplo filmado; portanto, este item não deve ser registrado como o composto aplicado naquela peça.',
    sourceNote: 'Nome identificado no rótulo mostrado no vídeo; o próprio apresentador distingue estes frascos do composto usado na demonstração.',
  },
  {
    id: 'video-sonax-np-03-06',
    brand: 'Sonax',
    name: 'Profiline NP 03-06',
    category: 'Compostos',
    stage: 'Lustro',
    evidence: 'exibido-nao-usado',
    useNote: 'É apresentado como exemplo para lustro. O autor afirma que usou outro composto no exemplo filmado; confirme o rótulo e a combinação antes de usar.',
    sourceNote: 'Nome identificado no rótulo mostrado no vídeo; o próprio apresentador distingue estes frascos do composto usado na demonstração.',
  },
  {
    id: 'video-white-wool-pad',
    brand: 'Marca não informada',
    name: 'Boina de lã branca',
    category: 'Boinas',
    stage: 'Corte',
    evidence: 'demonstrado',
    useNote: 'Usada no vídeo na etapa de corte após o lixamento fino. Cor e material são referências do vídeo; confirme o código da boina do fabricante.',
    sourceNote: 'A boina é visível e descrita pelo apresentador; marca e modelo não são informados.',
  },
  {
    id: 'video-yellow-foam-pad',
    brand: 'Marca não informada',
    name: 'Boina de espuma amarela',
    category: 'Boinas',
    stage: 'Lustro / acabamento',
    evidence: 'visivel',
    useNote: 'Mostrada na etapa final de lustro. A cor das boinas varia entre fabricantes; confira a indicação do produto que você comprar.',
    sourceNote: 'Material/cor identificados visualmente; marca e modelo não são informados.',
  },
  {
    id: 'video-foam-interface-6in',
    brand: 'Marca não informada',
    name: 'Interface macia de espuma · 6″',
    category: 'Acessórios',
    stage: 'Lixamento',
    evidence: 'mencionado',
    useNote: 'O apresentador cita a interface de espuma para acompanhar as curvas da peça. Confira a compatibilidade de diâmetro com o disco e o prato.',
    sourceNote: 'Interface e medida de 6″ são mencionadas no vídeo; marca/modelo não informados.',
  },
  {
    id: 'video-orbital-polisher',
    brand: 'Marca/modelo não confirmados',
    name: 'Politriz orbital · conjunto 5″/6″',
    category: 'Equipamentos',
    stage: 'Corte e lustro',
    evidence: 'demonstrado',
    useNote: 'O vídeo mostra uma orbital e menciona máquinas/pratos de 5″ e 6″. Verifique a compatibilidade do prato e da boina; o modelo exato não é identificado.',
    sourceNote: 'Tipo de máquina e medidas são mencionados; marca e modelo não confirmados.',
  },
  {
    id: 'video-water-sprayer',
    brand: 'Sem marca informada',
    name: 'Borrifador com água',
    category: 'Acessórios',
    stage: 'Lixamento úmido',
    evidence: 'demonstrado',
    useNote: 'A água é usada para umedecer a área durante o lixamento demonstrado. Não foi indicada diluição ou aditivo.',
    sourceNote: 'Borrifador e água aparecem/falam no vídeo; marca/modelo não informados.',
  },
  {
    id: 'video-kers-inspection-light',
    brand: 'Kers',
    name: 'Lanterna LED de inspeção · modelo não confirmado',
    category: 'Equipamentos',
    stage: 'Diagnóstico e inspeção',
    evidence: 'visivel',
    useNote: 'Usada para avaliar o reflexo e conferir marcas entre as etapas. O vídeo não permite confirmar o modelo exato.',
    sourceNote: 'Marca identificada visualmente; modelo não confirmado.',
  },
  {
    id: 'video-stk-microfiber',
    brand: 'STK Center Shop',
    name: 'Toalha de microfibra · modelo não informado',
    category: 'Acessórios',
    stage: 'Remoção de resíduos',
    evidence: 'mencionado',
    useNote: 'O apresentador cita a loja/marca ao falar da toalha. O modelo e a gramatura exatos não são confirmados.',
    sourceNote: 'Nome STK Center Shop falado no vídeo; produto/modelo específico não identificado.',
  },
];

export const POLISHING_VIDEO_NOTES = [
  'O apresentador descarta P1500 para o caso mostrado, porque buscava refinar o reflexo; isso não é uma regra universal sobre esse grão.',
  'Ele relata que costuma fazer de quatro a seis passadas por área; trate como a prática pessoal mostrada, não como parâmetro obrigatório para todo carro, máquina ou verniz.',
  'No exemplo, ele diz ter usado outro composto e depois mostra Sonax Profiline EX 04-06 e NP 03-06 como referências de corte e lustro.',
];
