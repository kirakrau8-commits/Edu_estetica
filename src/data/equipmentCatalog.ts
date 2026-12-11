export type EquipmentIconType =
  | 'spray'
  | 'brush'
  | 'pressure'
  | 'bucket'
  | 'towel'
  | 'foam'
  | 'glove'
  | 'steam'
  | 'extractor'
  | 'sponge'
  | 'shield';

export type EquipmentArea =
  | 'Rodas & Pneus'
  | 'Lataria & Lavagem'
  | 'Motor'
  | 'Interior & Couro'
  | 'Estofados & Vapor'
  | 'Vidros & Proteção';

export interface EquipmentItem {
  id: string;
  name: string;
  icon: EquipmentIconType;
  imagePath: string;
  /** Explicação objetiva de 1 linha sobre a função do equipamento */
  usage: string;
  /** Área principal de uso para filtro rápido */
  area: EquipmentArea;
  /** 'contain' para recortes oficiais transparentes; 'cover' para fotos de estúdio fechadas */
  imageFit?: 'contain' | 'cover';
}

export const EQUIPMENT_AREAS: (EquipmentArea | 'Todos')[] = [
  'Todos',
  'Rodas & Pneus',
  'Motor',
  'Estofados & Vapor',
  'Lataria & Lavagem',
  'Interior & Couro',
  'Vidros & Proteção',
];

export const EQUIPMENT_CATALOG: EquipmentItem[] = [
  {
    id: 'escova-rodas',
    name: 'Escova Macia para Rodas (Esfregão de Aro)',
    icon: 'brush',
    imagePath: '/imagens/equipamentos/escova-rodas.webp',
    usage: 'Esfregão de microfibra que alcança a tala interna e raios da roda sem riscar o verniz',
    area: 'Rodas & Pneus',
    imageFit: 'contain',
  },
  {
    id: 'escova-caixa-roda',
    name: 'Escova Caixa de Roda Cabo Longo',
    icon: 'brush',
    imagePath: '/imagens/equipamentos/escova-caixa-roda.png',
    usage: 'Esfregão de cabo alongado com cerdas firmes para limpar barro e graxa no fundo da caixa de roda',
    area: 'Rodas & Pneus',
    imageFit: 'contain',
  },
  {
    id: 'escova-pneus',
    name: 'Escova de Cerdas Duras para Pneus',
    icon: 'brush',
    imagePath: '/imagens/equipamentos/escova-pneus.png',
    usage: 'Cerdas rígidas ergonômicas para esfregar pneus encardidos com Delet até sair a espuma branca',
    area: 'Rodas & Pneus',
    imageFit: 'contain',
  },
  {
    id: 'pincel-motor-quimicos',
    name: 'Pincéis Resistentes a Químicos (Motor e Externo)',
    icon: 'brush',
    imagePath: '/imagens/equipamentos/pincel-motor-quimicos.webp',
    usage: 'Cerdas médias resistentes a alcalinos (Impact/Moto-V) para motor, parafusos de roda e cantos externos',
    area: 'Motor',
    imageFit: 'contain',
  },
  {
    id: 'pincel-detalhamento',
    name: 'Pincéis Macios de Detalhamento (Interno/Emblemas)',
    icon: 'brush',
    imagePath: '/imagens/equipamentos/pincel-detalhamento.png',
    usage: 'Cerdas macias que agitam sujeira em painel, botões, saídas de ar, emblemas e rodas sem riscar',
    area: 'Interior & Couro',
    imageFit: 'contain',
  },
  {
    id: 'escova-rotativa-estofado',
    name: 'Escova Rotativa Macia para Estofados',
    icon: 'brush',
    imagePath: '/imagens/equipamentos/escova-rotativa-estofado.webp',
    usage: 'Acoplada à furadeira para agitar bancos de tecido e carpetes muito sujos antes da extratora',
    area: 'Estofados & Vapor',
    imageFit: 'contain',
  },
  {
    id: 'escova-estofado-carpete',
    name: 'Escova Manual para Estofados e Carpetes',
    icon: 'brush',
    imagePath: '/imagens/equipamentos/escova-estofado-carpete.png',
    usage: 'Esfregação manual controlada em bancos de tecido, tapetes e manchas localizadas com Extractus ou Bactran',
    area: 'Estofados & Vapor',
    imageFit: 'contain',
  },
  {
    id: 'escova-couro-macia',
    name: 'Escova de Cerdas Macias para Couro',
    icon: 'brush',
    imagePath: '/imagens/equipamentos/escova-couro-macia.png',
    usage: 'Cerdas macias (crina/PBT) que limpam os poros do banco de couro com Higicouro sem arrancar o verniz',
    area: 'Interior & Couro',
    imageFit: 'contain',
  },
  {
    id: 'lavadora-alta-pressao',
    name: 'Lavadora de Alta Pressão',
    icon: 'pressure',
    imagePath: '/imagens/equipamentos/lavadora-alta-pressao.png',
    usage: 'Remove terra grossa, enxágua rodas e ativa a Snow Foam ou o selante hidrofóbico Spell',
    area: 'Lataria & Lavagem',
    imageFit: 'contain',
  },
  {
    id: 'snow-foam',
    name: 'Canhão Snow Foam',
    icon: 'foam',
    imagePath: '/imagens/equipamentos/snow-foam.webp',
    usage: 'Gera espuma densa de V-Mol (pré-lavagem) ou V-Floc (1:20) para soltar sujeira sem tocar na pintura',
    area: 'Lataria & Lavagem',
    imageFit: 'contain',
  },
  {
    id: 'baldes-separador',
    name: '2 Baldes com Separador de Partículas',
    icon: 'bucket',
    imagePath: '/src/assets/images/equip_baldes_separador_1796983222828.jpg',
    usage: 'Retém a areia no fundo do balde de enxágue (Grit Guard) para evitar microrriscos na pintura',
    area: 'Lataria & Lavagem',
    imageFit: 'cover',
  },
  {
    id: 'luva-microfibra',
    name: 'Luva de Microfibra',
    icon: 'glove',
    imagePath: '/imagens/equipamentos/luva-microfibra.png',
    usage: 'Desliza suavemente na lataria com V-Floc encapsulando a sujeira sem riscar o verniz',
    area: 'Lataria & Lavagem',
    imageFit: 'contain',
  },
  {
    id: 'toalha-secagem',
    name: 'Toalha de Secagem de Microfibra',
    icon: 'towel',
    imagePath: '/imagens/equipamentos/toalha-secagem.png',
    usage: 'Alta gramatura e absorção para secar toda a lataria sem arrastar e sem deixar marcas d’água',
    area: 'Lataria & Lavagem',
    imageFit: 'contain',
  },
  {
    id: 'pano-microfibra',
    name: 'Panos de Microfibra (Lustro e Interior)',
    icon: 'towel',
    imagePath: '/imagens/equipamentos/pano-microfibra.webp',
    usage: 'Corte sem costura para dar lustro em ceras (Blend/Native), remover espuma no interior e limpar couro',
    area: 'Interior & Couro',
    imageFit: 'contain',
  },
  {
    id: 'pano-vidros',
    name: 'Pano de Microfibra para Vidros (Sem Pelos)',
    icon: 'towel',
    imagePath: '/imagens/equipamentos/pano-vidros.webp',
    usage: 'Trama fechada exclusiva para usar com Glazy, deixando o vidro cristalino sem fiapos nem manchas',
    area: 'Vidros & Proteção',
    imageFit: 'contain',
  },
  {
    id: 'aplicador-espuma',
    name: 'Aplicador de Espuma',
    icon: 'sponge',
    imagePath: '/imagens/equipamentos/aplicador-espuma.png',
    usage: 'Aplica de forma uniforme cera em pasta, Intense, Restaurax, Hidracouro e Shiny nos pneus',
    area: 'Vidros & Proteção',
    imageFit: 'contain',
  },
  {
    id: 'aplicador-microfibra',
    name: 'Aplicador de Microfibra',
    icon: 'sponge',
    imagePath: '/imagens/equipamentos/aplicador-microfibra.webp',
    usage: 'Indicado para espalhar Prizm em pequenas áreas na remoção de chuva ácida dos vidros',
    area: 'Vidros & Proteção',
    imageFit: 'contain',
  },
  {
    id: 'pulverizador-borrifador',
    name: 'Pulverizador / Borrifador Graduado',
    icon: 'spray',
    imagePath: '/imagens/equipamentos/pulverizador-borrifador.png',
    usage: 'Frasco resistente a químicos com marcações de diluição (1:5, 1:10, 1:20) para produtos concentrados',
    area: 'Motor',
    imageFit: 'contain',
  },
  {
    id: 'pulverizador-compressao',
    name: 'Pulverizador de Compressão Prévia (2L)',
    icon: 'spray',
    imagePath: '/imagens/equipamentos/pulverizador-compressao.webp',
    usage: 'Pressão contínua para pulverizar Impact/Moto-V no motor ou Extractus/Bactran nos bancos sem cansar a mão',
    area: 'Motor',
    imageFit: 'contain',
  },
  {
    id: 'pulverizador-nebulizador',
    name: 'Pulverizador Spray Contínuo / Nebulizador',
    icon: 'spray',
    imagePath: '/imagens/equipamentos/pulverizador-nebulizador.png',
    usage: 'Névoa ultrafina e uniforme ideal para sanitização de cabine, dutos de ar e limpeza interna',
    area: 'Interior & Couro',
    imageFit: 'contain',
  },
  {
    id: 'fita-isolamento',
    name: 'Plástico e Fita Crepe Automotiva',
    icon: 'shield',
    imagePath: '/imagens/equipamentos/fita-isolamento.webp',
    usage: 'Isolamento obrigatório do módulo (ECU), alternador, caixa de fusíveis e entrada de ar antes de lavar o motor',
    area: 'Motor',
    imageFit: 'contain',
  },
  {
    id: 'luva-nitrilica',
    name: 'Luva Nitrílica de Proteção Química',
    icon: 'glove',
    imagePath: '/src/assets/images/equip_luva_nitrilica_1796983226218.jpg',
    usage: 'Proteção obrigatória das mãos ao manusear Prizm (ácido), Removex, Impact ou desengraxantes fortes',
    area: 'Vidros & Proteção',
    imageFit: 'cover',
  },
  {
    id: 'vaporizadora',
    name: 'Vaporizadora com Pano no Bico',
    icon: 'steam',
    imagePath: '/src/assets/images/equip_vaporizadora_automotiva_1796983225452.jpg',
    usage: 'Higieniza saídas de ar, trilhos, botões e volante eliminando fungos e bactérias sem encharcar',
    area: 'Estofados & Vapor',
    imageFit: 'cover',
  },
  {
    id: 'extratora',
    name: 'Extratora Profissional de Estofados',
    icon: 'extractor',
    imagePath: '/src/assets/images/equip_extratora_profissional_1796983224030.jpg',
    usage: 'Injeta água limpa e aspira profundamente a sujeira solta por Extractus/Bactran em bancos e carpetes',
    area: 'Estofados & Vapor',
    imageFit: 'cover',
  },
];

const EQUIPMENT_BY_ID: Record<string, EquipmentItem> = Object.fromEntries(
  EQUIPMENT_CATALOG.map((item) => [item.id, item])
);

/**
 * Returns a catalog equipment entry with an optional procedure-specific display label
 * while keeping its official imagePath, usage caption, icon, and area.
 */
export function getEquipment(id: string, customName?: string): EquipmentItem {
  const base = EQUIPMENT_BY_ID[id];
  if (!base) {
    throw new Error(`Unknown equipment id: ${id}`);
  }
  return customName ? { ...base, name: customName } : base;
}
