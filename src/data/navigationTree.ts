export type WorkspaceViewId =
  // Visão Geral
  | 'customer-history'
  | 'car-map'
  | 'minha-bancada'
  | 'ai-assistant'
  | 'all-procedures'
  | 'products'
  // Áreas do veículo (Exterior, Rodas e Interior)
  | 'topic:caixa-de-roda'
  | 'topic:pneus'
  | 'topic:lataria'
  | 'topic:motor'
  | 'topic:chassi-por-baixo'
  | 'topic:vidros'
  | 'topic:protecao'
  // Interior e estofados
  | 'topic:plasticos-internos'
  | 'topic:couro'
  | 'topic:extratora'
  | 'topic:teto'
  | 'topic:ar-condicionado'
  // Técnicas
  | 'pro-techniques'
  // Ferramentas & Controle
  | 'guided-flow'
  | 'post-service-emergency'
  | 'wash-order'
  | 'inventory'
  | 'calculator'
  | 'combo-simulator'
  | 'protection-selector'
  | 'tools-guide'
  | 'polishing-studio'
  | 'glossary'
  | 'quiz'
  | 'real-gallery'
  | 'pro-catalog';

export type NavFolderId =
  | 'visao-geral'
  | 'exterior-rodas'
  | 'tecnicas-seguranca'
  | 'ferramentas-controle';

export interface NavLeafItem {
  id: WorkspaceViewId;
  label: string;
  shortHint?: string;
  topicId?: string;
}

export interface NavFolderNode {
  id: NavFolderId;
  label: string;
  defaultOpen: boolean;
  accentColor: 'blue' | 'amber' | 'emerald' | 'rose' | 'violet';
  items: NavLeafItem[];
}

export const VS_CODE_NAV_TREE: NavFolderNode[] = [
  {
    id: 'visao-geral',
    label: 'Visão Geral',
    defaultOpen: true,
    accentColor: 'blue',
    items: [
      { id: 'customer-history', label: 'Agenda & Histórico', shortHint: 'Clientes' },
      { id: 'car-map', label: 'Carro 3D Interativo', shortHint: '360°' },
      { id: 'minha-bancada', label: 'Minha Bancada', shortHint: 'Favoritos' },
      { id: 'ai-assistant', label: 'Assistente IA de Bancada', shortHint: 'Chat' },
      { id: 'all-procedures', label: 'Todos os Protocolos', shortHint: '10 áreas' },
      { id: 'products', label: 'Catálogo Completo & Equipamentos', shortHint: 'Fotos' },
    ],
  },
  {
    id: 'exterior-rodas',
    label: 'Áreas do Veículo',
    defaultOpen: true,
    accentColor: 'amber',
    items: [
      { id: 'topic:caixa-de-roda', label: 'Caixa de Rodas', topicId: 'caixa-de-roda' },
      { id: 'topic:pneus', label: 'Pneus', topicId: 'pneus' },
      { id: 'topic:lataria', label: 'Lataria', topicId: 'lataria' },
      { id: 'topic:motor', label: 'Motor', topicId: 'motor' },
      { id: 'topic:chassi-por-baixo', label: 'Por Baixo / Chassi', topicId: 'chassi-por-baixo' },
      { id: 'topic:vidros', label: 'Vidros', topicId: 'vidros' },
      { id: 'topic:protecao', label: 'Proteção & Brilho', topicId: 'protecao' },
      { id: 'topic:plasticos-internos', label: 'Plásticos', topicId: 'plasticos-internos' },
      { id: 'topic:couro', label: 'Couro', topicId: 'couro' },
      { id: 'topic:extratora', label: 'Bancos / Extratora', topicId: 'extratora' },
      { id: 'topic:teto', label: 'Teto', topicId: 'teto' },
      { id: 'topic:ar-condicionado', label: 'Ar-Condicionado', topicId: 'ar-condicionado' },
    ],
  },
  {
    id: 'tecnicas-seguranca',
    label: 'Técnicas & Segurança',
    defaultOpen: false,
    accentColor: 'rose',
    items: [
      { id: 'pro-techniques', label: 'Macetes de Bancada' },
    ],
  },
  {
    id: 'ferramentas-controle',
    label: 'Ferramentas & Controle',
    defaultOpen: false,
    accentColor: 'violet',
    items: [
      { id: 'guided-flow', label: 'Passo a Passo Guiado', shortHint: 'Timer' },
      { id: 'post-service-emergency', label: 'Pós-Serviço (WhatsApp) & SOS' },
      { id: 'wash-order', label: 'Checklist de Lavagem' },
      { id: 'inventory', label: 'Estoque & Compras' },
      { id: 'calculator', label: 'Calculadora de Diluição' },
      { id: 'combo-simulator', label: 'Simulador de Combos' },
      { id: 'protection-selector', label: 'Seletor de Proteção' },
      { id: 'tools-guide', label: 'Equipamentos, Boinas & Lixas' },
      { id: 'polishing-studio', label: 'Estúdio de Polimento', shortHint: 'Rotina' },
      { id: 'glossary', label: 'Glossário Técnico' },
      { id: 'quiz', label: 'Quiz de Treinamento' },
      { id: 'pro-catalog', label: 'Catálogo Pro BR (5L)' },
      { id: 'real-gallery', label: 'Galeria Fotos Oficiais' },
    ],
  },
];

/** Map from Procedure ID in the 3D car map to its Strength Topic view */
export const PROCEDURE_TO_TOPIC_VIEW: Record<string, WorkspaceViewId> = {
  'rodas-caixa-chassi': 'topic:caixa-de-roda',
  'lataria-lavagem': 'topic:lataria',
  'protecao-brilho': 'topic:protecao',
  'motor-detalhamento': 'topic:motor',
  'chassi-por-baixo': 'topic:chassi-por-baixo',
  'vidros-chuva-acida': 'topic:vidros',
  'interior-plasticos-ar': 'topic:plasticos-internos',
  'bancos-de-couro': 'topic:couro',
  'vapor-e-extratora': 'topic:extratora',
};
