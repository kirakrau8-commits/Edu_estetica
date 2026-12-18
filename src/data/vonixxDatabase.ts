export type CategoryId =
  | 'Todos'
  | 'Rodas & Chassi'
  | 'Lataria'
  | 'Proteção & Brilho'
  | 'Motor'
  | 'Chassi & Por Baixo'
  | 'Vidros'
  | 'Interior & Ar'
  | 'Bancos de Couro'
  | 'Vapor & Extratora'
  | 'SOS Manchas';

export type PhType = 'neutro' | 'alcalino' | 'acido' | 'acabamento';

export type SoilLevel = 'light' | 'heavy';

import {
  EquipmentIconType,
  EquipmentArea,
  EquipmentItem,
  EQUIPMENT_AREAS,
  EQUIPMENT_CATALOG,
  getEquipment,
} from './equipmentCatalog';

export type { EquipmentIconType, EquipmentArea, EquipmentItem };
export { EQUIPMENT_AREAS, EQUIPMENT_CATALOG, getEquipment };

export interface VonixxProduct {
  id: string;
  name: string;
  imagePath: string;
  phType: PhType;
  phLabel: string;
  dilution: string;
  /** Frase direta de 1 linha para "bater o olho e saber o que faz" */
  quickAction: string;
  /** Explicação objetiva do que o produto faz */
  role: string;
  /** Onde aplicar / superfície alvo */
  whereToUse: string;
  bottleStyle: {
    bodyColor: string;
    labelAccent: string;
    capColor: string;
    bottleShape: 'trigger' | 'cylindrical' | 'gallon' | 'paste';
  };
}

export interface VonixxCatalogItem extends VonixxProduct {
  relatedProcedureId: string;
  relatedCategory: Exclude<CategoryId, 'Todos'>;
}

export interface ProtocolModeData {
  modeTitle: string;
  subtitle: string;
  products: VonixxProduct[];
  equipments: EquipmentItem[];
  steps: string[];
  criticalAlert: string;
}

export interface ProcedureCardData {
  id: string;
  number: number;
  title: string;
  category: Exclude<CategoryId, 'Todos'>;
  areaKeywords: string[];
  symptomKeywords: string[];
  summary: string;
  lightMode: ProtocolModeData;
  heavyMode: ProtocolModeData;
}

export interface WashOrderStep {
  id: number;
  title: string;
  zone: string;
  reason: string;
  recommendedProducts: string;
}

export interface GoldenRule {
  id: string;
  title: string;
  prohibition: string;
  consequence: string;
  correctAction: string;
  severity: 'critical' | 'warning';
}

export const CATEGORIES: CategoryId[] = [
  'Todos',
  'Rodas & Chassi',
  'Lataria',
  'Proteção & Brilho',
  'Motor',
  'Chassi & Por Baixo',
  'Vidros',
  'Interior & Ar',
  'Bancos de Couro',
  'Vapor & Extratora',
  'SOS Manchas',
];

export const QUICK_SEARCH_TERMS: { label: string; type: 'area' | 'symptom' }[] = [
  { label: 'chuva ácida', type: 'symptom' },
  { label: 'piche', type: 'symptom' },
  { label: 'cola', type: 'symptom' },
  { label: 'mofo', type: 'symptom' },
  { label: 'cigarro', type: 'symptom' },
  { label: 'graxa', type: 'symptom' },
  { label: 'insetos', type: 'symptom' },
  { label: 'lataria', type: 'area' },
  { label: 'motor', type: 'area' },
  { label: 'couro', type: 'area' },
  { label: 'teto', type: 'area' },
  { label: 'rodas', type: 'area' },
  { label: 'caixa de roda', type: 'area' },
  { label: 'vidros', type: 'area' },
];

export const DILUTION_RATIOS: { ratio: string; denominator: number; label: string; commonUse: string }[] = [
  { ratio: '1:5', denominator: 5, label: '1:5 (Pesada)', commonUse: 'Impact (Motor), Sintra Pro (Plásticos encardidos), Bactran (Mofo/Odores)' },
  { ratio: '1:10', denominator: 10, label: '1:10 (Média-Forte)', commonUse: 'V-Mol (Pré-lavagem barro), Sintra (Couro sintético), Extractus (Estofado sujo)' },
  { ratio: '1:20', denominator: 20, label: '1:20 (Snow Foam)', commonUse: 'V-Floc no Canhão de Espuma (Snow Foam), Extractus Sensitive' },
  { ratio: '1:50', denominator: 50, label: '1:50 (Leve)', commonUse: 'V-Mol manutenção leve, Sintra Pro limpeza interna de manutenção' },
  { ratio: '1:100', denominator: 100, label: '1:100 (Manutenção)', commonUse: 'Pré-lavagem suave e limpeza preventiva de superfícies sensíveis' },
  { ratio: '1:400', denominator: 400, label: '1:400 (Balde V-Floc)', commonUse: 'V-Floc no balde de lavagem (apenas 12,5 ml para 5 Litros de água)' },
];

export const WASH_ORDER_STEPS: WashOrderStep[] = [
  {
    id: 1,
    title: 'Motor',
    zone: 'Cofre do Motor',
    reason: 'Deve ser feito primeiro com o motor totalmente frio; respingos de desengraxante na pintura serão removidos nas etapas seguintes.',
    recommendedProducts: 'Vexus, Impact (1:5 a 1:10), Moto-V, Verniz de Motor',
  },
  {
    id: 2,
    title: 'Rodas e Caixa de Roda',
    zone: 'Rodas, Pneus & Chassi',
    reason: 'É a parte mais suja do veículo. Lavar antes da lataria evita que respingos de fuligem de freio e barro sujem a pintura já limpa.',
    recommendedProducts: 'Vexus, Delet, Izer, Impact/Removex, Ecoblack, Shiny',
  },
  {
    id: 3,
    title: 'Pré-Lavagem',
    zone: 'Pintura Externa (Sem Toque)',
    reason: 'A espuma alcalina amolece e descola barro, areia e insetos sem contato físico, prevenindo 90% dos microrriscos (swirls).',
    recommendedProducts: 'V-Mol ou Impact na Snow Foam',
  },
  {
    id: 4,
    title: 'Esfregação',
    zone: 'Lataria (Técnica 2 Baldes)',
    reason: 'Com a areia grossa já removida na pré-lavagem, a luva de microfibra desliza com segurança de cima para baixo.',
    recommendedProducts: 'V-Floc (1:20 na Snow Foam / 1:400 no Balde)',
  },
  {
    id: 5,
    title: 'Descontaminação',
    zone: 'Verniz & Baixo de Portas',
    reason: 'Remove piche, cola de adesivos e partículas ferrosas que a lavagem convencional não consegue dissolver.',
    recommendedProducts: 'Strike (Piche/Cola), Izer (Ferroso)',
  },
  {
    id: 6,
    title: 'Vidros',
    zone: 'Para-brisa, Janelas & Espelhos',
    reason: 'Remove marcas d’água (chuva ácida) no vidro externo e garante visibilidade antiembaçante interna.',
    recommendedProducts: 'Prizm (Chuva Ácida - Externo), Glazy (Limpeza & Antiembaçante)',
  },
  {
    id: 7,
    title: 'Interior/Extratora',
    zone: 'Painel, Couro, Teto, Bancos & Ar',
    reason: 'Higienização bactericida da cabine, hidratação do couro, extração de estofados e sanitização dos dutos de ar.',
    recommendedProducts: 'Sintra Fast/Pro, Higicouro, Hidracouro, Extractus, Bactran, Intense/Restaurax',
  },
  {
    id: 8,
    title: 'Proteção e Acabamento',
    zone: 'Selagem de Pintura, Pneus & Plásticos',
    reason: 'Sela o verniz com SiO2/Carnaúba para brilho e hidrofobia, e condiciona pneus e caixas de roda.',
    recommendedProducts: 'Blend Spray/Pasta, Native Spray, Spell, Shiny, Ecoblack',
  },
];

export const GOLDEN_RULES: GoldenRule[] = [
  {
    id: 'prizm-glass',
    title: 'Prizm em Retrovisores, Películas ou sob o Sol',
    prohibition: 'NUNCA aplique Prizm sob o sol, em vidro quente, espelhos retrovisores, pintura ou vidros blindados/com película.',
    consequence: 'O ácido cauteriza e esbranquiça o vidro ou destrói a camada espelhada do retrovisor de forma irreversível em segundos.',
    correctAction: 'Use luvas nitrílicas, trabalhe na sombra com vidro frio em áreas de 40x40cm e enxágue com água abundante imediatamente.',
    severity: 'critical',
  },
  {
    id: 'extractor-shampoo',
    title: 'Shampoo Comum na Extratora',
    prohibition: 'NUNCA coloque V-Floc, detergente ou shampoo automotivo comum no reservatório da extratora ou nos bancos para aspirar.',
    consequence: 'A alta espumação invade a turbina de aspiração e queima o motor elétrico da extratora.',
    correctAction: 'Use exclusivamente limpadores de baixa espumação desenvolvidos para extração: Extractus, Extractus Sensitive ou Bactran.',
    severity: 'critical',
  },
  {
    id: 'headliner-water',
    title: 'Extratora ou Água Direto no Forro de Teto',
    prohibition: 'NUNCA use extratora a vácuo, vapor muito quente parado ou jogue água diretamente no tecido do teto.',
    consequence: 'A umidade e a sucção dissolvem a espuma acoplada e a cola original, fazendo o teto inteiro descolar ("fazer barriga").',
    correctAction: 'Limpe o teto apenas com pano de microfibra levemente umedecido com Extractus Sensitive ou Sintra diluído, sem pressão.',
    severity: 'critical',
  },
  {
    id: 'diamond-wheels',
    title: 'Ácidos ou Alcalinos Fortes Secando em Rodas Diamantadas',
    prohibition: 'NUNCA deixe Izer, Removex ou Impact secar sob o sol ou agir sobre rodas diamantadas sem verniz ou alumínio polido cru.',
    consequence: 'Mancha quimicamente o metal usinado, exigindo repintura ou novo passe de torno diamantado.',
    correctAction: 'Trabalhe uma roda por vez na sombra, com a roda fria, e enxágue com alta pressão antes do produto secar.',
    severity: 'critical',
  },
  {
    id: 'engine-ecu',
    title: 'Jato de Pressão no Módulo (ECU) ou Motor Quente',
    prohibition: 'NUNCA bata água com motor quente nem direcione jato fechado no módulo eletrônico (ECU), alternador, fusíveis ou bobinas.',
    consequence: 'Choque térmico em coletores/cabeçote e infiltração de água nos pinos da central eletrônica, impedindo a partida.',
    correctAction: 'Aguarde o motor esfriar totalmente, isole ECU, alternador, caixa de fusíveis e entrada de ar com plástico e fita crepe, e enxágue apenas com névoa/leque aberto.',
    severity: 'critical',
  },
  {
    id: 'dry-mud-scrub',
    title: 'Esfregar Barro Seco Direto na Pintura',
    prohibition: 'NUNCA passe a luva de microfibra sobre a lataria com barro ou areia grossa sem fazer a pré-lavagem química antes.',
    consequence: 'Transforma a luva em uma lixa, criando milhares de microrriscos circulares (swirls) no verniz.',
    correctAction: 'Bata V-Mol ou Impact na Snow Foam sobre o carro seco, deixe soltar a terra, enxágue com pressão e só depois esfregue com V-Floc.',
    severity: 'warning',
  },
  {
    id: 'leather-brush',
    title: 'Escova Dura ou Alcalino Forte em Bancos de Couro',
    prohibition: 'NUNCA use escova de pneu/carpete ou desengraxantes fortes (Impact/Removex) em bancos de couro.',
    consequence: 'Arranca o verniz protetor original (top coat) e a tinta do couro, deixando-o áspero e descascando.',
    correctAction: 'Use Higicouro (pH Neutro) ou Sintra 1:10 com escova macia de crina de cavalo, borrife na escova e finalize com Hidracouro.',
    severity: 'warning',
  },
];

export const VONIXX_PRODUCTS_CATALOG: VonixxCatalogItem[] = [
  {
    id: 'v-floc',
    name: 'V-Floc',
    imagePath: '/imagens/v-floc.webp',
    phType: 'neutro',
    phLabel: '🟢 pH Neutro',
    dilution: '1:20 (Snow Foam) / 1:400 (Balde)',
    quickAction: 'Lava a lataria sem riscar (alta lubrificação)',
    role: 'Shampoo automotivo superconcentrado com agentes condicionadores que reduz o atrito da luva e não remove ceras.',
    whereToUse: 'Lataria e pintura externa',
    relatedProcedureId: 'lataria-lavagem',
    relatedCategory: 'Lataria',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#ec4899', capColor: '#e4e4e7', bottleShape: 'cylindrical' },
  },
  {
    id: 'v-mol',
    name: 'V-Mol',
    imagePath: '/imagens/v-mol.webp',
    phType: 'alcalino',
    phLabel: '🔵 pH Alcalino',
    dilution: '1:10 a 1:50',
    quickAction: 'Descola barro, lama e insetos na pré-lavagem',
    role: 'Lava-autos desincrustante levemente alcalino e biodegradável ideal para soltar sujeiras pesadas sem agredir a pintura.',
    whereToUse: 'Pré-lavagem da lataria, rodas e caixas de roda',
    relatedProcedureId: 'lataria-lavagem',
    relatedCategory: 'Lataria',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#f59e0b', capColor: '#f59e0b', bottleShape: 'cylindrical' },
  },
  {
    id: 'vexus',
    name: 'Vexus',
    imagePath: '/imagens/vexus.webp',
    phType: 'alcalino',
    phLabel: '🔵 pH Alcalino',
    dilution: 'Pronto Uso',
    quickAction: 'Limpa rodas e motor com segurança',
    role: 'Limpador alcalino balanceado que remove sujeira, óleo e fuligem leve sem oxidar metais, borrachas ou plásticos.',
    whereToUse: 'Rodas, caixas de roda e cofre do motor',
    relatedProcedureId: 'rodas-caixa-chassi',
    relatedCategory: 'Rodas & Chassi',
    bottleStyle: { bodyColor: '#1e293b', labelAccent: '#3b82f6', capColor: '#3b82f6', bottleShape: 'trigger' },
  },
  {
    id: 'delet',
    name: 'Delet',
    imagePath: '/imagens/delet.png',
    phType: 'alcalino',
    phLabel: '🔵 pH Alcalino',
    dilution: 'Pronto Uso',
    quickAction: 'Desencarde pneus e borrachas encardidas',
    role: 'Limpador de alta performance exclusivo para pneus e borrachas que remove o aspecto marrom/acinzentado antes do pretinho.',
    whereToUse: 'Pneus, tapetes e frisos de borracha',
    relatedProcedureId: 'rodas-caixa-chassi',
    relatedCategory: 'Rodas & Chassi',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#eab308', capColor: '#eab308', bottleShape: 'trigger' },
  },
  {
    id: 'izer',
    name: 'Izer',
    imagePath: '/imagens/izer.webp',
    phType: 'neutro',
    phLabel: '🟢 pH Neutro',
    dilution: 'Pronto Uso',
    quickAction: 'Remove fuligem de freio e ferrugem',
    role: 'Descontaminante ferroso pH neutro que reage (cor roxa) para dissolver pó de pastilha de freio e oxidações metálicas.',
    whereToUse: 'Rodas, pinças de freio e descontaminação de pintura',
    relatedProcedureId: 'rodas-caixa-chassi',
    relatedCategory: 'Rodas & Chassi',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#dc2626', capColor: '#dc2626', bottleShape: 'trigger' },
  },
  {
    id: 'impact',
    name: 'Impact',
    imagePath: '/imagens/impact.png',
    phType: 'alcalino',
    phLabel: '🔵 pH Alcalino',
    dilution: '1:1 a 1:20',
    quickAction: 'Desengraxa motor, chassi e sujeira pesada',
    role: 'Multilimpador universal alcalino superconcentrado (APC) que quebra barro denso, graxa, óleo e insetos incrustados.',
    whereToUse: 'Motor, chassi, caixas de roda e pré-lavagem pesada',
    relatedProcedureId: 'motor-detalhamento',
    relatedCategory: 'Motor',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#ef4444', capColor: '#ef4444', bottleShape: 'gallon' },
  },
  {
    id: 'removex',
    name: 'Removex',
    imagePath: '/imagens/removex.png',
    phType: 'alcalino',
    phLabel: '🔵 pH Alcalino',
    dilution: '1:5 a 1:10',
    quickAction: 'Desengraxante pesado de chassi e barro',
    role: 'Limpador alcalino forte da linha Vintex/Vonixx desenvolvido para remover crostas de lama, graxa e óleo no chassi.',
    whereToUse: 'Chassi, suspensão e caixas de roda',
    relatedProcedureId: 'rodas-caixa-chassi',
    relatedCategory: 'Rodas & Chassi',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#f97316', capColor: '#f97316', bottleShape: 'gallon' },
  },
  {
    id: 'ecoblack',
    name: 'Ecoblack',
    imagePath: '/imagens/ecoblack.png',
    phType: 'acabamento',
    phLabel: '⚪ Acabamento/Proteção',
    dilution: 'Pronto Uso',
    quickAction: 'Renova e protege caixas de roda (preto novo)',
    role: 'Finalizador ecológico à base d’água com secagem rápida que devolve cor escura original e protege caixas de roda.',
    whereToUse: 'Caixas de roda e parte inferior do chassi',
    relatedProcedureId: 'rodas-caixa-chassi',
    relatedCategory: 'Rodas & Chassi',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#10b981', capColor: '#10b981', bottleShape: 'trigger' },
  },
  {
    id: 'shiny',
    name: 'Shiny',
    imagePath: '/imagens/shiny.png',
    phType: 'acabamento',
    phLabel: '⚪ Acabamento/Proteção',
    dilution: 'Pronto Uso',
    quickAction: 'Dá brilho intenso molhado nos pneus',
    role: 'Revitalizador e selante para pneus que promove brilho intenso duradouro (efeito molhado) e evita ressecamento da borracha.',
    whereToUse: 'Pneus limpos e secos',
    relatedProcedureId: 'rodas-caixa-chassi',
    relatedCategory: 'Rodas & Chassi',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#a855f7', capColor: '#e4e4e7', bottleShape: 'cylindrical' },
  },
  {
    id: 'blend-spray',
    name: 'Blend Ceramic & Carnauba Spray Wax',
    imagePath: '/imagens/blend-spray-wax.png',
    phType: 'acabamento',
    phLabel: '⚪ Acabamento/Proteção',
    dilution: 'Pronto Uso (Cera líquida)',
    quickAction: 'Cera spray com brilho e proteção SiO2 (4 meses)',
    role: 'Cera líquida híbrida de sílica (SiO2) e carnaúba tipo 1 que entrega brilho quente, toque aveludado e hidro-repelência.',
    whereToUse: 'Pintura limpa e seca',
    relatedProcedureId: 'protecao-brilho',
    relatedCategory: 'Proteção & Brilho',
    bottleStyle: { bodyColor: '#09090b', labelAccent: '#38bdf8', capColor: '#18181b', bottleShape: 'trigger' },
  },
  {
    id: 'native-spray',
    name: 'Native Spray Wax',
    imagePath: '/imagens/native-spray-wax.png',
    phType: 'acabamento',
    phLabel: '⚪ Acabamento/Proteção',
    dilution: 'Pronto Uso (Cera líquida)',
    quickAction: 'Cera líquida de carnaúba pura para brilho máximo',
    role: 'Cera spray de carnaúba brasileira pura para manutenção rápida, realçando a profundidade do brilho e proteção da pintura.',
    whereToUse: 'Pintura limpa e seca',
    relatedProcedureId: 'protecao-brilho',
    relatedCategory: 'Proteção & Brilho',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#d97706', capColor: '#18181b', bottleShape: 'trigger' },
  },
  {
    id: 'spell',
    name: 'Spell',
    imagePath: '/imagens/spell.png',
    phType: 'acabamento',
    phLabel: '⚪ Acabamento/Proteção',
    dilution: 'Pronto Uso',
    quickAction: 'Selante hidrofóbico rápido com carro molhado',
    role: 'Selante de sílica ativado pelo jato d’água que gera repelência imediata à água e proteção UV sem precisar esfregar.',
    whereToUse: 'Pintura, vidros e rodas ainda molhados',
    relatedProcedureId: 'protecao-brilho',
    relatedCategory: 'Proteção & Brilho',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#06b6d4', capColor: '#06b6d4', bottleShape: 'trigger' },
  },
  {
    id: 'blend-pasta',
    name: 'Blend Pasta',
    imagePath: '/imagens/blend-pasta.png',
    phType: 'acabamento',
    phLabel: '⚪ Acabamento/Proteção',
    dilution: 'Pronto Uso (Cera híbrida)',
    quickAction: 'Cera híbrida em pasta de longa proteção (7 meses)',
    role: 'Cera em pasta com SiO2 e carnaúba pura tipo 1 que entrega brilho espelhado profundo e alta resistência química.',
    whereToUse: 'Pintura limpa e seca',
    relatedProcedureId: 'protecao-brilho',
    relatedCategory: 'Proteção & Brilho',
    bottleStyle: { bodyColor: '#09090b', labelAccent: '#3b82f6', capColor: '#18181b', bottleShape: 'paste' },
  },
  {
    id: 'verniz-motor',
    name: 'Verniz de Motor',
    imagePath: '/imagens/verniz-de-motor.png',
    phType: 'acabamento',
    phLabel: '⚪ Acabamento/Proteção',
    dilution: 'Pronto Uso',
    quickAction: 'Protege e renova o motor contra oxidação',
    role: 'Cria película protetora resistente a altas temperaturas que renova plásticos, mangueiras e protege metais contra ferrugem.',
    whereToUse: 'Cofre do motor (plásticos, mangueiras e metais)',
    relatedProcedureId: 'motor-detalhamento',
    relatedCategory: 'Motor',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#f59e0b', capColor: '#ef4444', bottleShape: 'trigger' },
  },
  {
    id: 'moto-v',
    name: 'Moto-V',
    imagePath: '/imagens/moto-v.png',
    phType: 'alcalino',
    phLabel: '🔵 pH Alcalino',
    dilution: '1:5 a 1:10',
    quickAction: 'Remove graxa pesada, óleo e lama de motores',
    role: 'Desengraxante concentrado de alta ação que dissolve óleo e graxa incrustada em blocos metálicos, peças mecânicas e motos.',
    whereToUse: 'Motor muito engraxado, corrente e peças metálicas',
    relatedProcedureId: 'motor-detalhamento',
    relatedCategory: 'Motor',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#22c55e', capColor: '#22c55e', bottleShape: 'cylindrical' },
  },
  {
    id: 'glazy',
    name: 'Glazy',
    imagePath: '/imagens/glazy.webp',
    phType: 'neutro',
    phLabel: '🟢 pH Neutro',
    dilution: 'Pronto Uso',
    quickAction: 'Limpa vidros, evita embaçar e suaviza palhetas',
    role: 'Limpa vidros condicionador 4 em 1 que deixa o vidro cristalino sem manchas, reduz atrito das palhetas e ajuda a não embaçar.',
    whereToUse: 'Vidros internos, externos, para-brisa e espelhos',
    relatedProcedureId: 'vidros-chuva-acida',
    relatedCategory: 'Vidros',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#0ea5e9', capColor: '#0ea5e9', bottleShape: 'trigger' },
  },
  {
    id: 'prizm',
    name: 'Prizm',
    imagePath: '/imagens/prizm.webp',
    phType: 'acido',
    phLabel: '🔴 pH Ácido',
    dilution: 'Pronto Uso (Uso Profissional)',
    quickAction: 'Remove chuva ácida e marcas d’água dos vidros',
    role: 'Restaurador ácido potente que elimina manchas incrustadas de chuva ácida e calcificação, devolvendo transparência original.',
    whereToUse: 'Vidros externos frios (nunca em espelhos ou película)',
    relatedProcedureId: 'vidros-chuva-acida',
    relatedCategory: 'Vidros',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#f43f5e', capColor: '#f43f5e', bottleShape: 'cylindrical' },
  },
  {
    id: 'sintra-fast',
    name: 'Sintra Fast',
    imagePath: '/imagens/sintra-fast.png',
    phType: 'alcalino',
    phLabel: '🔵 pH Alcalino',
    dilution: 'Pronto Uso (Bactericida)',
    quickAction: 'Limpa painel e portas eliminando bactérias',
    role: 'Multilimpador flotador bactericida pronto para uso que remove sujeira, suor e gordura do interior combatendo germes e odores.',
    whereToUse: 'Painel, console, laterais de portas e plásticos internos',
    relatedProcedureId: 'interior-plasticos-ar',
    relatedCategory: 'Interior & Ar',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#8b5cf6', capColor: '#8b5cf6', bottleShape: 'trigger' },
  },
  {
    id: 'intense',
    name: 'Intense',
    imagePath: '/imagens/intense.png',
    phType: 'acabamento',
    phLabel: '⚪ Acabamento/Proteção',
    dilution: 'Pronto Uso',
    quickAction: 'Renova plásticos internos com toque seco original',
    role: 'Renovador exclusivo para plásticos internos que devolve o acabamento acetinado original sem ficar oleoso e protege contra UV.',
    whereToUse: 'Painel, console e plásticos internos',
    relatedProcedureId: 'interior-plasticos-ar',
    relatedCategory: 'Interior & Ar',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#3b82f6', capColor: '#e4e4e7', bottleShape: 'cylindrical' },
  },
  {
    id: 'sintra-pro',
    name: 'Sintra Pro',
    imagePath: '/imagens/sintra-pro.png',
    phType: 'alcalino',
    phLabel: '🔵 pH Alcalino',
    dilution: '1:5 a 1:20',
    quickAction: 'Multilimpador bactericida concentrado de interior',
    role: 'Versão concentrada para desencardir plásticos internos muito sujos, carpetes, teto e couro sintético com ação germicida.',
    whereToUse: 'Plásticos internos encardidos, carpetes, teto e couro (diluído)',
    relatedProcedureId: 'interior-plasticos-ar',
    relatedCategory: 'Interior & Ar',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#7c3aed', capColor: '#7c3aed', bottleShape: 'gallon' },
  },
  {
    id: 'restaurax',
    name: 'Restaurax',
    imagePath: '/imagens/restaurax.png',
    phType: 'acabamento',
    phLabel: '⚪ Acabamento/Proteção',
    dilution: 'Pronto Uso',
    quickAction: 'Restaura plásticos ressecados e esbranquiçados',
    role: 'Renovador intenso com polímeros de última geração que revitaliza plásticos queimados de sol ou desbotados com alta durabilidade.',
    whereToUse: 'Plásticos internos ressecados e para-choques/frisos externos',
    relatedProcedureId: 'interior-plasticos-ar',
    relatedCategory: 'Interior & Ar',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#2563eb', capColor: '#e4e4e7', bottleShape: 'cylindrical' },
  },
  {
    id: 'higicouro',
    name: 'Higicouro',
    imagePath: '/imagens/higicouro.webp',
    phType: 'neutro',
    phLabel: '🟢 pH Neutro',
    dilution: 'Pronto Uso',
    quickAction: 'Limpa bancos de couro sem ressecar',
    role: 'Limpador pH neutro pronto para uso que remove oleosidade, brilho excessivo e sujeira dos poros preservando o verniz do couro.',
    whereToUse: 'Bancos de couro, volante e laterais de couro',
    relatedProcedureId: 'bancos-de-couro',
    relatedCategory: 'Bancos de Couro',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#d97706', capColor: '#d97706', bottleShape: 'trigger' },
  },
  {
    id: 'hidracouro',
    name: 'Hidracouro',
    imagePath: '/imagens/hidracouro.png',
    phType: 'acabamento',
    phLabel: '⚪ Acabamento/Proteção',
    dilution: 'Pronto Uso',
    quickAction: 'Hidrata e amacia o couro (evita rachaduras)',
    role: 'Hidratante à base de lanolina que devolve maciez, elasticidade e acabamento fosco natural ao couro, evitando ressecamento.',
    whereToUse: 'Bancos de couro e revestimentos em couro',
    relatedProcedureId: 'bancos-de-couro',
    relatedCategory: 'Bancos de Couro',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#b45309', capColor: '#e4e4e7', bottleShape: 'cylindrical' },
  },
  {
    id: 'extractus-sensitive',
    name: 'Extractus Sensitive',
    imagePath: '/imagens/extractus-sensitive.png',
    phType: 'neutro',
    phLabel: '🟢 pH Neutro',
    dilution: '1:10 a 1:20 (Baixa espumação)',
    quickAction: 'Limpa teto e tecidos delicados (baixa espuma)',
    role: 'Limpador pH neutro de baixa espumação criado para higienização segura de forro de teto, suede, linho e alcantara.',
    whereToUse: 'Forro de teto (pano úmido), vapor e tecidos delicados',
    relatedProcedureId: 'vapor-e-extratora',
    relatedCategory: 'Vapor & Extratora',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#10b981', capColor: '#10b981', bottleShape: 'cylindrical' },
  },
  {
    id: 'extractus',
    name: 'Extractus',
    imagePath: '/imagens/extractus.png',
    phType: 'alcalino',
    phLabel: '🔵 pH Alcalino',
    dilution: '1:10 a 1:30 (Baixa espumação)',
    quickAction: 'Limpa bancos de tecido e carpetes na extratora',
    role: 'Limpador ultraconcentrado de baixa espumação próprio para extratoras que dissolve suor, graxa e encardido sem queimar o motor.',
    whereToUse: 'Bancos de tecido, carpetes e tapetes na extratora',
    relatedProcedureId: 'vapor-e-extratora',
    relatedCategory: 'Vapor & Extratora',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#3b82f6', capColor: '#3b82f6', bottleShape: 'gallon' },
  },
  {
    id: 'bactran',
    name: 'Bactran',
    imagePath: '/imagens/bactran.png',
    phType: 'neutro',
    phLabel: '🟢 pH Neutro',
    dilution: 'Puro ou 1:5 a 1:20',
    quickAction: 'Elimina mofo, leite, vômito e odores orgânicos',
    role: 'Limpador bactericida e enzimático de baixa espumação que quebra moléculas orgânicas na raiz, eliminando fungos e mau cheiro.',
    whereToUse: 'Estofados, carpetes, dutos de ar e manchas orgânicas',
    relatedProcedureId: 'sos-manchas-problemas',
    relatedCategory: 'SOS Manchas',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#14b8a6', capColor: '#14b8a6', bottleShape: 'gallon' },
  },
  {
    id: 'strike',
    name: 'Strike',
    imagePath: '/imagens/strike.webp',
    phType: 'acabamento',
    phLabel: '⚪ Acabamento/Proteção',
    dilution: 'Pronto Uso (Solvente seguro)',
    quickAction: 'Derrete piche de asfalto e cola de adesivos',
    role: 'Solvente balanceado seguro para verniz que dissolve piche, cola de adesivos, etiquetas e resíduos de insulfilm sem manchar.',
    whereToUse: 'Lataria, baixo de portas e vidros com piche ou cola',
    relatedProcedureId: 'sos-manchas-problemas',
    relatedCategory: 'SOS Manchas',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#f97316', capColor: '#f97316', bottleShape: 'trigger' },
  },
  {
    id: 'oxi-sanitizante',
    name: 'Sanitizante Finalizador / Oxi-Sanitizante',
    imagePath: '/imagens/sanitize.png',
    phType: 'acabamento',
    phLabel: '⚪ Acabamento/Proteção',
    dilution: 'Pronto Uso',
    quickAction: 'Finaliza higienização eliminando germes e odores',
    role: 'Finalizador sanitizante de pulverização que neutraliza odores persistentes (cigarro, mofo, orgânicos) e higieniza dutos e tecidos.',
    whereToUse: 'Dutos de ar-condicionado, estofados, carpetes e cabine',
    relatedProcedureId: 'sos-manchas-problemas',
    relatedCategory: 'SOS Manchas',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#06b6d4', capColor: '#06b6d4', bottleShape: 'trigger' },
  },
  {
    id: 'synergy-paint',
    name: 'Sinergy Paint (Spray Coating)',
    imagePath: '/imagens/synergy-paint.png',
    phType: 'acabamento',
    phLabel: '⚪ Acabamento/Proteção',
    dilution: 'Pronto Uso (Spray Coating)',
    quickAction: 'Proteção cerâmica Carbosiloxy em spray de até 12 meses',
    role: 'Spray coating nanotecnológico à base de carbono + SiO2 com altíssima hidrofobia, redução de atrito e cura rápida em 60 minutos.',
    whereToUse: 'Lataria descontaminada e pintura automotiva limpa',
    relatedProcedureId: 'protecao-brilho',
    relatedCategory: 'Proteção & Brilho',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#3b82f6', capColor: '#18181b', bottleShape: 'trigger' },
  },
  {
    id: 'v-paint',
    name: 'V-Paint (Vitrificador SiO2)',
    imagePath: '/imagens/v-paint.png',
    phType: 'acabamento',
    phLabel: '⚪ Acabamento/Proteção',
    dilution: 'Pronto Uso (Vitrificador)',
    quickAction: 'Vitrificador cerâmico SiO2 de longa duração para pintura',
    role: 'Revestimento cerâmico profissional que cria barreira contra raios UV, seiva, fezes de pássaros e lavagens com brilho espelhado extremo.',
    whereToUse: 'Pintura polida/descontaminada e rodas com verniz',
    relatedProcedureId: 'protecao-brilho',
    relatedCategory: 'Proteção & Brilho',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#0ea5e9', capColor: '#0ea5e9', bottleShape: 'paste' },
  },
  {
    id: 'v-cut',
    name: 'V-Cut (Polidor Corte & Refino)',
    imagePath: '/imagens/v-cut.png',
    phType: 'acabamento',
    phLabel: '⚪ Acabamento/Proteção',
    dilution: 'Pronto Uso (Polidor VHP)',
    quickAction: 'Polidor de corte/refino que também remove chuva ácida em vidros e retrovisores',
    role: 'Polidor híbrido de corte e refino sem pó — corrige vernizes duros e atua como removedor mecânico seguro de marcas d’água e chuva ácida em vidros e espelhos retrovisores.',
    whereToUse: 'Pintura (corte/refino), vidros com marcas d’água e espelhos retrovisores',
    relatedProcedureId: 'vidros-chuva-acida',
    relatedCategory: 'Vidros',
    bottleStyle: { bodyColor: '#18181b', labelAccent: '#e4e4e7', capColor: '#18181b', bottleShape: 'cylindrical' },
  },
  {
    id: 'revelax',
    name: 'Revelax (Revelador de Hologramas)',
    imagePath: '/imagens/revelax.png',
    phType: 'neutro',
    phLabel: '🟢 pH Neutro',
    dilution: 'Pronto Uso (IPA Balanceado)',
    quickAction: 'Desengordura pintura pré-vitrificação e limpa vidros internos engordurados',
    role: 'Solução reveladora que remove óleos de polidores, ceras antigas e filme gorduroso de vidros internos, preparando a superfície para inspeção ou vitrificação.',
    whereToUse: 'Pintura pré-vitrificação, plásticos e vidros internos engordurados',
    relatedProcedureId: 'vidros-chuva-acida',
    relatedCategory: 'Vidros',
    bottleStyle: { bodyColor: '#f4f4f5', labelAccent: '#ec4899', capColor: '#18181b', bottleShape: 'gallon' },
  },
];

export const PROCEDURES_DATABASE: ProcedureCardData[] = [
  {
    id: 'rodas-caixa-chassi',
    number: 1,
    title: 'Rodas, Caixa de Roda e Chassi',
    category: 'Rodas & Chassi',
    areaKeywords: ['rodas', 'roda', 'caixa de roda', 'caixas de roda', 'chassi', 'pneus', 'pneu', 'freio', 'aro'],
    symptomKeywords: ['barro', 'graxa', 'fuligem', 'fuligem de freio', 'pneu encardido', 'pneus encardidos', 'ferroso', 'lama', 'terra'],
    summary: 'Descontaminação de fuligem de freio, limpeza de pneus encardidos, remoção de barro/graxa no chassi e condicionamento.',
    lightMode: {
      modeTitle: '🟢 Pouco Sujo (Manutenção)',
      subtitle: 'Lavagem de Manutenção & Acabamento',
      products: [
        {
          id: 'vexus',
          name: 'Vexus',
          imagePath: '/imagens/vexus.webp',
          phType: 'alcalino',
          phLabel: '🔵 pH Alcalino',
          dilution: 'Pronto Uso',
          quickAction: 'Limpa rodas e motor com segurança',
          role: 'Alcalino leve — remove fuligem e sujeira sem agredir o verniz das rodas e caixas',
          whereToUse: 'Rodas e caixas de roda',
          bottleStyle: { bodyColor: '#1e293b', labelAccent: '#3b82f6', capColor: '#3b82f6', bottleShape: 'trigger' },
        },
        {
          id: 'delet-light',
          name: 'Delet',
          imagePath: '/imagens/delet.png',
          phType: 'alcalino',
          phLabel: '🔵 pH Alcalino',
          dilution: 'Pronto Uso',
          quickAction: 'Limpa pneus e borrachas sem misturar as funções',
          role: 'Limpador específico para pneus e borrachas, removendo a sujeira impregnada',
          whereToUse: 'Pneus e borrachas',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#eab308', capColor: '#eab308', bottleShape: 'trigger' },
        },
        {
          id: 'ecoblack',
          name: 'Ecoblack',
          imagePath: '/imagens/ecoblack.png',
          phType: 'acabamento',
          phLabel: '⚪ Acabamento/Proteção',
          dilution: 'Pronto Uso',
          quickAction: 'Renova e protege caixas de roda (preto novo)',
          role: 'Finalizador ecológico à base d’água com secagem rápida para caixas de roda',
          whereToUse: 'Caixas de roda e chassi',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#10b981', capColor: '#10b981', bottleShape: 'trigger' },
        },
        {
          id: 'shiny',
          name: 'Shiny',
          imagePath: '/imagens/shiny.png',
          phType: 'acabamento',
          phLabel: '⚪ Acabamento/Proteção',
          dilution: 'Pronto Uso',
          quickAction: 'Dá brilho intenso molhado nos pneus',
          role: 'Revitalizador e selante que protege a borracha e entrega brilho duradouro',
          whereToUse: 'Pneus limpos e secos',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#a855f7', capColor: '#e4e4e7', bottleShape: 'cylindrical' },
        },
      ],
      equipments: [
        getEquipment('lavadora-alta-pressao', 'Lavadora alta pressão'),
        getEquipment('pincel-detalhamento', 'Pincel de detalhamento'),
        getEquipment('escova-rodas', 'Escova macia para rodas'),
        getEquipment('aplicador-espuma', 'Aplicador de espuma (pneus)'),
      ],
      steps: [
        'Certifique-se de que as rodas e os discos de freio estejam completamente frios.',
        'Pulverize Vexus na roda fria e use Delet somente no pneu/borracha; não misture as finalidades dos produtos.',
        'Agite com o pincel de detalhamento nos parafusos, emblemas e face da roda, usando a escova macia na tala interna.',
        'Enxágue bem com a lavadora de alta pressão para remover toda a espuma e resíduos.',
        'Após secar completamente, finalize pulverizando Ecoblack na caixa de roda e aplicando Shiny nos pneus.',
      ],
      criticalAlert: 'Trabalhe sempre com a roda fria e na sombra para evitar manchas químicas no verniz do aro.',
    },
    heavyMode: {
      modeTitle: '🔴 Muito Sujo (Pesada)',
      subtitle: 'Desengraxe de Chassi, Descontaminação Ferrosa & Pneus',
      products: [
        {
          id: 'impact',
          name: 'Impact',
          imagePath: '/imagens/impact.png',
          phType: 'alcalino',
          phLabel: '🔵 pH Alcalino',
          dilution: '1:1 a 1:10',
          quickAction: 'Desengraxa barro e graxa pesada no chassi',
          role: 'Multilimpador alcalino forte — quebra crostas de barro e graxa em caixas de roda',
          whereToUse: 'Chassi e caixas de roda',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#ef4444', capColor: '#ef4444', bottleShape: 'gallon' },
        },
        {
          id: 'removex',
          name: 'Removex',
          imagePath: '/imagens/removex.png',
          phType: 'alcalino',
          phLabel: '🔵 pH Alcalino',
          dilution: '1:5 a 1:10',
          quickAction: 'Desengraxante pesado para chassi e barro',
          role: 'Alcalino forte da linha Vintex/Vonixx para limpeza pesada de chassis e lama',
          whereToUse: 'Chassi, suspensão e caixas de roda',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#f97316', capColor: '#f97316', bottleShape: 'gallon' },
        },
        {
          id: 'delet',
          name: 'Delet',
          imagePath: '/imagens/delet.png',
          phType: 'alcalino',
          phLabel: '🔵 pH Alcalino',
          dilution: 'Pronto Uso',
          quickAction: 'Desencarde pneus e borrachas encardidas',
          role: 'Limpador exclusivo para pneus que remove o aspecto marrom/encardido profundo',
          whereToUse: 'Pneus e borrachas',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#eab308', capColor: '#eab308', bottleShape: 'trigger' },
        },
        {
          id: 'izer',
          name: 'Izer',
          imagePath: '/imagens/izer.webp',
          phType: 'neutro',
          phLabel: '🟢 pH Neutro',
          dilution: 'Pronto Uso',
          quickAction: 'Remove fuligem de freio e ferrugem',
          role: 'Descontaminante ferroso pH neutro — dissolve pó de pastilha oxidado (fica roxo)',
          whereToUse: 'Rodas e pinças de freio',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#dc2626', capColor: '#dc2626', bottleShape: 'trigger' },
        },
        {
          id: 'ecoblack-heavy',
          name: 'Ecoblack',
          imagePath: '/imagens/ecoblack.png',
          phType: 'acabamento',
          phLabel: '⚪ Acabamento/Proteção',
          dilution: 'Pronto Uso',
          quickAction: 'Renova e protege caixas de roda (preto novo)',
          role: 'Proteção hidrofóbica e acabamento preto fosco para caixa de roda e chassi',
          whereToUse: 'Caixas de roda e chassi',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#10b981', capColor: '#10b981', bottleShape: 'trigger' },
        },
        {
          id: 'shiny-heavy',
          name: 'Shiny',
          imagePath: '/imagens/shiny.png',
          phType: 'acabamento',
          phLabel: '⚪ Acabamento/Proteção',
          dilution: 'Pronto Uso',
          quickAction: 'Dá brilho intenso molhado nos pneus',
          role: 'Acabamento de brilho molhado intenso e proteção contra ressecamento',
          whereToUse: 'Pneus limpos e secos',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#a855f7', capColor: '#e4e4e7', bottleShape: 'cylindrical' },
        },
      ],
      equipments: [
        getEquipment('lavadora-alta-pressao', 'Lavadora alta pressão'),
        getEquipment('escova-caixa-roda', 'Escova caixa de roda cabo longo'),
        getEquipment('escova-pneus', 'Escova de cerdas duras para pneus'),
        getEquipment('pincel-motor-quimicos', 'Pincel resistente a químicos'),
      ],
      steps: [
        'Pulverize Impact ou Removex no chassi e caixa de roda para amolecer barro e graxa, esfregando com a escova de cabo longo.',
        'Aplique Delet no pneu seco e esfregue com a escova de cerdas duras até a espuma deixar de sair marrom e ficar totalmente branca.',
        'Pulverize Izer na roda fria, aguarde 2 a 3 minutos enquanto reage com a fuligem de freio (cor roxa), agite com pincel e enxágue com alta pressão.',
        'Após a secagem completa, finalize aplicando Ecoblack nas caixas de roda e Shiny na borracha limpa dos pneus.',
      ],
      criticalAlert: 'Não deixar Izer ou Removex secar sob o sol ou em rodas diamantadas sem verniz.',
    },
  },
  {
    id: 'lataria-lavagem',
    number: 2,
    title: 'Lataria (Lavagem)',
    category: 'Lataria',
    areaKeywords: ['lataria', 'pintura', 'carroceria', 'externo', 'capo', 'capô', 'porta', 'portas', 'verniz'],
    symptomKeywords: ['barro', 'insetos', 'poeira', 'terra', 'swirls', 'microrriscos', 'lama', 'sujeira'],
    summary: 'Lavagem técnica segura com alta lubrificação (técnica dos 2 baldes) e pré-lavagem química sem toque para barro e insetos.',
    lightMode: {
      modeTitle: '🟢 Pouco Sujo (Manutenção)',
      subtitle: 'Lavagem Lubrificada com Técnica dos 2 Baldes',
      products: [
        {
          id: 'v-floc',
          name: 'V-Floc',
          imagePath: '/imagens/v-floc.webp',
          phType: 'neutro',
          phLabel: '🟢 pH Neutro',
          dilution: '1:20 (Snow Foam) / 1:400 (Balde)',
          quickAction: 'Lava a lataria sem riscar (alta lubrificação)',
          role: 'Shampoo superconcentrado pH neutro que desliza a luva suavemente e preserva ceras',
          whereToUse: 'Lataria e pintura externa',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#ec4899', capColor: '#e4e4e7', bottleShape: 'cylindrical' },
        },
      ],
      equipments: [
        getEquipment('snow-foam', 'Canhão Snow Foam'),
        getEquipment('baldes-separador', '2 baldes com separador de partículas'),
        getEquipment('luva-microfibra', 'Luva de microfibra'),
        getEquipment('toalha-secagem', 'Toalha de secagem'),
      ],
      steps: [
        'Bata o V-Floc na Snow Foam (diluição 1:20) cobrindo todo o veículo para criar um tapete denso de espuma lubrificante.',
        'Prepare os 2 baldes com separador de partículas (1 balde com V-Floc 1:400 e 1 balde com água limpa para enxaguar a luva).',
        'Lave de cima para baixo (partes altas, capô, laterais superiores e por último partes baixas) com a luva de microfibra sem fazer pressão.',
        'Enxágue completamente e seque imediatamente com a toalha de secagem de microfibra.',
      ],
      criticalAlert: 'Enxágue a luva no balde de água limpa a cada peça lavada e nunca lave em movimentos circulares.',
    },
    heavyMode: {
      modeTitle: '🔴 Muito Sujo (Pesada)',
      subtitle: 'Pré-Lavagem Química Sem Toque + Esfregação Segura',
      products: [
        {
          id: 'v-mol-lataria',
          name: 'V-Mol',
          imagePath: '/imagens/v-mol.webp',
          phType: 'alcalino',
          phLabel: '🔵 pH Alcalino',
          dilution: '1:10 a 1:20 (Snow Foam)',
          quickAction: 'Descola barro, lama e insetos na pré-lavagem',
          role: 'Pré-lavagem desincrustante para soltar barro e matéria orgânica sem tocar na pintura',
          whereToUse: 'Pré-lavagem externa sobre o carro seco',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#f59e0b', capColor: '#f59e0b', bottleShape: 'cylindrical' },
        },
        {
          id: 'impact-lataria',
          name: 'Impact',
          imagePath: '/imagens/impact.png',
          phType: 'alcalino',
          phLabel: '🔵 pH Alcalino',
          dilution: '1:10 a 1:20',
          quickAction: 'Solta barro denso e insetos na dianteira',
          role: 'Multilimpador alcalino pesado para pré-lavagem em veículos muito embarrados',
          whereToUse: 'Dianteira, para-choques e partes baixas',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#ef4444', capColor: '#ef4444', bottleShape: 'gallon' },
        },
        {
          id: 'citron-lataria',
          name: 'Citron',
          imagePath: '/imagens/citron.webp',
          phType: 'alcalino',
          phLabel: '🔵 Produto de limpeza pesada',
          dilution: 'Conforme rótulo do fabricante',
          quickAction: 'Auxilia na remoção de graxa e matéria orgânica pesada',
          role: 'Limpador para lavagem pesada; use somente quando compatível com a pintura e a indicação do fabricante',
          whereToUse: 'Pintura externa e áreas compatíveis, na pré-lavagem',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#f97316', capColor: '#f97316', bottleShape: 'trigger' },
        },
        {
          id: 'v-floc-heavy',
          name: 'V-Floc',
          imagePath: '/imagens/v-floc.webp',
          phType: 'neutro',
          phLabel: '🟢 pH Neutro',
          dilution: '1:20 (Snow Foam) / 1:400 (Balde)',
          quickAction: 'Lava a lataria sem riscar após o enxágue',
          role: 'Shampoo neutro de alta lubrificação para a fase de esfregação segura',
          whereToUse: 'Lataria e pintura externa',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#ec4899', capColor: '#e4e4e7', bottleShape: 'cylindrical' },
        },
      ],
      equipments: [
        getEquipment('snow-foam', 'Canhão Snow Foam'),
        getEquipment('lavadora-alta-pressao', 'Lavadora alta pressão'),
        getEquipment('luva-microfibra', 'Luva de microfibra'),
        getEquipment('baldes-separador', '2 baldes com separador de partículas'),
      ],
      steps: [
        'Aplique V-Mol, Citron quando compatível (ou Impact diluído) na Snow Foam diretamente sobre o carro seco para amolecer e descolar barro, graxa e matéria orgânica.',
        'Aguarde de 3 a 4 minutos sem deixar secar na pintura e enxágue muito bem com a lavadora de alta pressão.',
        'Só depois de remover toda a terra grossa no enxágue, aplique V-Floc e realize a esfregação suave com a luva de microfibra.',
        'Enxágue novamente e seque o veículo por completo.',
      ],
      criticalAlert: 'Nunca esfregue barro seco direto na pintura para não criar microrriscos (swirls).',
    },
  },
  {
    id: 'protecao-brilho',
    number: 3,
    title: 'Proteção e Brilho (Finalização da Pintura)',
    category: 'Proteção & Brilho',
    areaKeywords: ['proteção', 'protecao', 'brilho', 'pintura', 'cera', 'selante', 'acabamento', 'verniz'],
    symptomKeywords: ['sem brilho', 'fosco', 'repelência', 'repelencia', 'hidrofobia', 'proteção uv', 'enceramento'],
    summary: 'Enceramento rápido de manutenção ou selagem hidrofóbica prolongada com tecnologia SiO2 e Carnaúba Tipo 1.',
    lightMode: {
      modeTitle: '🟢 Pouco Sujo (Manutenção)',
      subtitle: 'Manutenção Rápida com Cera Líquida Spray',
      products: [
        {
          id: 'blend-spray',
          name: 'Blend Ceramic & Carnauba Spray Wax',
          imagePath: '/imagens/blend-spray-wax.png',
          phType: 'acabamento',
          phLabel: '⚪ Acabamento/Proteção',
          dilution: 'Pronto Uso (Cera líquida)',
          quickAction: 'Cera spray com brilho e proteção SiO2 (4 meses)',
          role: 'Cera híbrida de SiO2 e Carnaúba — brilho quente e forte repelência à água',
          whereToUse: 'Pintura limpa e seca',
          bottleStyle: { bodyColor: '#09090b', labelAccent: '#38bdf8', capColor: '#18181b', bottleShape: 'trigger' },
        },
        {
          id: 'native-spray',
          name: 'Native Spray Wax',
          imagePath: '/imagens/native-spray-wax.png',
          phType: 'acabamento',
          phLabel: '⚪ Acabamento/Proteção',
          dilution: 'Pronto Uso (Cera líquida)',
          quickAction: 'Cera líquida de carnaúba pura para brilho máximo',
          role: 'Cera líquida de Carnaúba brasileira pura — máximo brilho aveludado e toque macio',
          whereToUse: 'Pintura limpa e seca',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#d97706', capColor: '#18181b', bottleShape: 'trigger' },
        },
      ],
      equipments: [
        getEquipment('pano-microfibra', '2 panos de microfibra macios (espalhar e lustrar)'),
      ],
      steps: [
        'Certifique-se de que a lataria esteja totalmente limpa, seca e fria, preferencialmente na sombra.',
        'Borrife uma pequena quantidade de Blend Spray Wax ou Native Spray Wax na peça (trabalhe peça por peça).',
        'Espalhe uniformemente com o primeiro pano de microfibra macio.',
        'Vire ou utilize o segundo pano de microfibra seco imediatamente para dar o lustro final sem manchas.',
      ],
      criticalAlert: 'Não aplique em excesso nem deixe a cera líquida secar sozinha na peça sem dar o lustro imediato.',
    },
    heavyMode: {
      modeTitle: '🔴 Muito Sujo / Proteção Prolongada',
      subtitle: 'Selagem Hidrofóbica Ativada por Água ou Cera em Pasta',
      products: [
        {
          id: 'spell',
          name: 'Spell',
          imagePath: '/imagens/spell.png',
          phType: 'acabamento',
          phLabel: '⚪ Acabamento/Proteção',
          dilution: 'Pronto Uso',
          quickAction: 'Selante hidrofóbico rápido com carro molhado',
          role: 'Selante de sílica ativado pelo jato d’água que gera repelência instantânea',
          whereToUse: 'Pintura, vidros e rodas ainda molhados',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#06b6d4', capColor: '#06b6d4', bottleShape: 'trigger' },
        },
        {
          id: 'blend-pasta',
          name: 'Blend Pasta',
          imagePath: '/imagens/blend-pasta.png',
          phType: 'acabamento',
          phLabel: '⚪ Acabamento/Proteção',
          dilution: 'Pronto Uso (Cera híbrida)',
          quickAction: 'Cera híbrida em pasta de longa proteção (7 meses)',
          role: 'Cera híbrida em pasta SiO2 + Carnaúba para máxima durabilidade e brilho espelhado',
          whereToUse: 'Pintura limpa e seca',
          bottleStyle: { bodyColor: '#09090b', labelAccent: '#3b82f6', capColor: '#18181b', bottleShape: 'paste' },
        },
      ],
      equipments: [
        getEquipment('aplicador-espuma', 'Aplicador de espuma'),
        getEquipment('pano-microfibra', 'Panos de microfibra de lustro'),
        getEquipment('lavadora-alta-pressao', 'Lavadora alta pressão (para ativar Spell)'),
      ],
      steps: [
        'Para o Spell: com a lataria ainda molhada logo após lavar, borrife uma névoa leve sobre uma peça por vez.',
        'Bata imediatamente o jato d’água de alta pressão para ativar a repelência imediata e depois seque todo o carro.',
        'Para a Blend Pasta: com a pintura limpa e seca, aplique uma camada fina usando o aplicador de espuma.',
        'Aguarde de 5 a 10 minutos e remova/lustre com pano de microfibra macio até atingir brilho espelhado.',
      ],
      criticalAlert: 'Ao usar o Spell, nunca aplique na superfície seca nem deixe o produto escorrer antes de bater o jato d’água.',
    },
  },
  {
    id: 'motor-detalhamento',
    number: 4,
    title: 'Motor',
    category: 'Motor',
    areaKeywords: ['motor', 'cofre', 'cofre do motor', 'capô interno', 'mangueiras', 'cabeçote'],
    symptomKeywords: ['graxa', 'óleo', 'oleo', 'poeira no motor', 'vazamento', 'motor sujo', 'zinabre'],
    summary: 'Limpeza técnica segura do cofre do motor (a seco/névoa ou desengraxe pesado) e aplicação de película protetora.',
    lightMode: {
      modeTitle: '🟢 Pouco Sujo (Manutenção)',
      subtitle: 'Limpeza Segura de Manutenção & Proteção Antioxidante',
      products: [
        {
          id: 'vexus-motor',
          name: 'Vexus',
          imagePath: '/imagens/vexus.webp',
          phType: 'alcalino',
          phLabel: '🔵 pH Alcalino',
          dilution: 'Pronto Uso',
          quickAction: 'Limpa o motor sem oxidar metais ou borrachas',
          role: 'Alcalino seguro — limpa plásticos, borrachas, metais e fiações no cofre',
          whereToUse: 'Cofre do motor (plásticos, borrachas e metais)',
          bottleStyle: { bodyColor: '#1e293b', labelAccent: '#3b82f6', capColor: '#3b82f6', bottleShape: 'trigger' },
        },
        {
          id: 'verniz-motor',
          name: 'Verniz de Motor',
          imagePath: '/imagens/verniz-de-motor.png',
          phType: 'acabamento',
          phLabel: '⚪ Acabamento/Proteção',
          dilution: 'Pronto Uso',
          quickAction: 'Protege e renova o motor contra oxidação',
          role: 'Película protetora resistente a altas temperaturas que evita ferrugem e ressecamento',
          whereToUse: 'Cofre do motor após limpeza e secagem',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#f59e0b', capColor: '#ef4444', bottleShape: 'trigger' },
        },
      ],
      equipments: [
        getEquipment('pulverizador-borrifador', 'Pulverizador'),
        getEquipment('pincel-motor-quimicos', 'Pincéis de detalhamento (motor)'),
        getEquipment('pano-microfibra', 'Panos de microfibra'),
        getEquipment('fita-isolamento', 'Plástico e fita crepe para isolamento'),
      ],
      steps: [
        'Com o motor completamente frio, cubra e isole o módulo eletrônico (ECU), alternador, caixa de fusíveis, sensores e entrada de ar.',
        'Pulverize Vexus por partes nas superfícies plásticas, metálicas e borrachas do cofre.',
        'Agite com o pincel de detalhamento para soltar toda a sujidade.',
        'Enxágue com névoa fina de água sem pressão (ou remova com pano de microfibra úmido).',
        'Seque 100% do cofre e aplique o Verniz de Motor uniformemente para proteger e dar acabamento.',
      ],
      criticalAlert: 'Cobrir com plástico e fita crepe o módulo eletrônico (ECU), alternador, caixa de fusíveis, sensores expostos e entrada de ar antes de molhar. Fazer sempre com o motor frio.',
    },
    heavyMode: {
      modeTitle: '🔴 Muito Sujo (Pesada)',
      subtitle: 'Desengraxe Pesado de Óleo e Graxa Incrustada',
      products: [
        {
          id: 'impact-motor',
          name: 'Impact',
          imagePath: '/imagens/impact.png',
          phType: 'alcalino',
          phLabel: '🔵 pH Alcalino',
          dilution: '1:5 a 1:10',
          quickAction: 'Desengraxa crostas pesadas de óleo e graxa',
          role: 'Desengraxante alcalino universal de alta ação contra sujeiras de motor',
          whereToUse: 'Áreas engraxadas do cofre do motor',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#ef4444', capColor: '#ef4444', bottleShape: 'gallon' },
        },
        {
          id: 'moto-v',
          name: 'Moto-V',
          imagePath: '/imagens/moto-v.png',
          phType: 'alcalino',
          phLabel: '🔵 pH Alcalino',
          dilution: '1:5 a 1:10',
          quickAction: 'Remove graxa pesada e óleo de blocos metálicos',
          role: 'Alcalino concentrado de alta eficiência para remoção de graxa e lama pesada',
          whereToUse: 'Bloco do motor e peças metálicas engraxadas',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#22c55e', capColor: '#22c55e', bottleShape: 'cylindrical' },
        },
        {
          id: 'verniz-motor-heavy',
          name: 'Verniz de Motor',
          imagePath: '/imagens/verniz-de-motor.png',
          phType: 'acabamento',
          phLabel: '⚪ Acabamento/Proteção',
          dilution: 'Pronto Uso',
          quickAction: 'Protege e renova o motor contra oxidação',
          role: 'Proteção antioxidante contra altas temperaturas e acabamento de fábrica no cofre',
          whereToUse: 'Cofre do motor seco',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#f59e0b', capColor: '#ef4444', bottleShape: 'trigger' },
        },
      ],
      equipments: [
        getEquipment('pincel-motor-quimicos', 'Pincéis resistentes a químicos (motor)'),
        getEquipment('pulverizador-compressao', 'Pulverizador de compressão'),
        getEquipment('lavadora-alta-pressao', 'Lavadora com leque aberto (distante)'),
        getEquipment('fita-isolamento', 'Plástico e fita crepe para isolamento'),
      ],
      steps: [
        'Certifique-se de que o motor esteja frio e isole rigorosamente ECU, alternador, caixa de fusíveis, sensores expostos e entrada de ar.',
        'Aplique Impact (diluição 1:5 a 1:10) ou Moto-V diretamente nas áreas engraxadas e com acúmulo de óleo.',
        'Aguarde 2 minutos para a quebra química da graxa e esfregue com pincel resistente a químicos.',
        'Enxágue com leque bem aberto e sem jato forte, mantendo distância segura dos conectores.',
        'Seque completamente com ar comprimido/panos e finalize aplicando Verniz de Motor.',
      ],
      criticalAlert: 'Cobrir com plástico e fita crepe o módulo eletrônico (ECU), alternador, caixa de fusíveis, sensores expostos e entrada de ar antes de molhar. Fazer sempre com o motor frio.',
    },
  },
  {
    id: 'vidros-chuva-acida',
    number: 5,
    title: 'Vidros e Chuva Ácida',
    category: 'Vidros',
    areaKeywords: ['vidros', 'vidro', 'para-brisa', 'parabrisa', 'janelas', 'janela', 'vigia'],
    symptomKeywords: ['chuva ácida', 'chuva acida', 'marcas d\'água', 'marcas de água', 'calcificação', 'embaçamento', 'embaçado', 'gordura no vidro'],
    summary: 'Limpeza cristalina com ação antiembaçante interna e remoção química profissional de marcas de chuva ácida.',
    lightMode: {
      modeTitle: '🟢 Pouco Sujo (Manutenção)',
      subtitle: 'Limpeza Cristalina e Ação Antiembaçante',
      products: [
        {
          id: 'glazy',
          name: 'Glazy',
          imagePath: '/imagens/glazy.webp',
          phType: 'neutro',
          phLabel: '🟢 pH Neutro',
          dilution: 'Pronto Uso',
          quickAction: 'Limpa vidros, evita embaçar e suaviza palhetas',
          role: 'Limpa vidros condicionador 4 em 1 — limpa sem manchas e reduz atrito das palhetas',
          whereToUse: 'Vidros automotivos internos e externos',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#0ea5e9', capColor: '#0ea5e9', bottleShape: 'trigger' },
        },
      ],
      equipments: [
        getEquipment('pano-vidros', '2 panos de microfibra específicos para vidros (sem pelos)'),
      ],
      steps: [
        'Borrife Glazy diretamente no primeiro pano de microfibra específico para vidros.',
        'Limpe o vidro por dentro e por fora com movimentos horizontais e verticais cruzados.',
        'Vire para o segundo pano de microfibra totalmente seco e dê o lustro imediato.',
        'O condicionamento do Glazy evita embaçamento interno e reduz o atrito e trepidação das palhetas.',
      ],
      criticalAlert: 'Utilize panos de microfibra exclusivos para vidros para não transferir resíduos de cera ou silicone.',
    },
    heavyMode: {
      modeTitle: '🔴 Muito Sujo (Chuva Ácida)',
      subtitle: 'Descontaminação Química de Marcas d’Água Incrustadas',
      products: [
        {
          id: 'prizm',
          name: 'Prizm',
          imagePath: '/imagens/prizm.webp',
          phType: 'acido',
          phLabel: '🔴 pH Ácido',
          dilution: 'Pronto Uso (Uso Profissional)',
          quickAction: 'Remove chuva ácida e marcas d’água dos vidros',
          role: 'Removedor ácido potente de calcificação e marcas d’água incrustadas em vidros',
          whereToUse: 'Vidros automotivos externos frios',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#f43f5e', capColor: '#f43f5e', bottleShape: 'cylindrical' },
        },
      ],
      equipments: [
        getEquipment('luva-nitrilica', 'Luva nitrílica (obrigatório)'),
        getEquipment('aplicador-microfibra', 'Aplicador de microfibra'),
        getEquipment('lavadora-alta-pressao', 'Lavadora ou mangueira para enxágue imediato'),
      ],
      steps: [
        'Vista as luvas nitrílicas e garanta que o veículo esteja na sombra com o vidro 100% frio.',
        'Coloque algumas gotas de Prizm no aplicador de microfibra e trabalhe em pequenas áreas de no máximo 40x40cm.',
        'Esfregue levemente com o aplicador por 15 a 30 segundos sem deixar o produto secar nem escorrer para a pintura.',
        'Enxágue com água em abundância NA HORA antes de avançar para a próxima seção do vidro.',
      ],
      criticalAlert: 'NUNCA usar Prizm sob o sol, em vidro quente, espelhos retrovisores, pintura ou vidros blindados/com película. Uso obrigatório de luvas.',
    },
  },
  {
    id: 'interior-plasticos-ar',
    number: 6,
    title: 'Interior (Plásticos e Ar-Condicionado)',
    category: 'Interior & Ar',
    areaKeywords: ['interior', 'painel', 'plásticos', 'plasticos', 'portas', 'console', 'ar-condicionado', 'ar condicionado', 'cabine', 'dutos'],
    symptomKeywords: ['poeira interna', 'plástico esbranquiçado', 'plastico ressecado', 'fungos no ar', 'bactérias', 'encardido', 'oleosidade'],
    summary: 'Higienização bactericida de painéis e portas, restauração de plásticos internos com proteção UV e sanitização de ar-condicionado.',
    lightMode: {
      modeTitle: '🟢 Pouco Sujo (Manutenção)',
      subtitle: 'Limpeza Bactericida Rápida & Acabamento Acetinado Original',
      products: [
        {
          id: 'sintra-fast',
          name: 'Sintra Fast',
          imagePath: '/imagens/sintra-fast.png',
          phType: 'alcalino',
          phLabel: '🔵 pH Alcalino',
          dilution: 'Pronto Uso (Bactericida)',
          quickAction: 'Limpa painel e portas eliminando bactérias',
          role: 'Multilimpador flotador bactericida pronto para uso que remove sujeira e oleosidade',
          whereToUse: 'Painel, console e forros de portas',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#8b5cf6', capColor: '#8b5cf6', bottleShape: 'trigger' },
        },
        {
          id: 'intense',
          name: 'Intense',
          imagePath: '/imagens/intense.png',
          phType: 'acabamento',
          phLabel: '⚪ Acabamento/Proteção',
          dilution: 'Pronto Uso',
          quickAction: 'Renova plásticos internos com toque seco original',
          role: 'Renovador de plásticos internos — acabamento acetinado de fábrica e proteção UV',
          whereToUse: 'Painel, console e plásticos internos',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#3b82f6', capColor: '#e4e4e7', bottleShape: 'cylindrical' },
        },
      ],
      equipments: [
        getEquipment('pincel-detalhamento', 'Pincel macio de detalhamento'),
        getEquipment('aplicador-espuma', 'Aplicador de espuma'),
        getEquipment('pano-microfibra', 'Panos de microfibra'),
      ],
      steps: [
        'Borrife Sintra Fast no pincel macio ou pano de microfibra e limpe painéis, console e forros de portas.',
        'Passe um pano de microfibra limpo (levemente úmido e depois seco) para remover a sujeira flotada.',
        'Com o plástico seco, aplique uma camada uniforme de Intense com o aplicador de espuma.',
        'O Intense proporciona acabamento seco original de fábrica, sem aspecto gorduroso e com proteção UV.',
      ],
      criticalAlert: 'Evite borrifar líquidos diretamente sobre telas multimídia, botões elétricos ou velocímetro; aplique sempre no pincel ou pano.',
    },
    heavyMode: {
      modeTitle: '🔴 Muito Sujo (Pesada)',
      subtitle: 'Desencarde Profundo de Plásticos, Restauração & Sanitização de Ar',
      products: [
        {
          id: 'sintra-pro',
          name: 'Sintra Pro',
          imagePath: '/imagens/sintra-pro.png',
          phType: 'alcalino',
          phLabel: '🔵 pH Alcalino',
          dilution: '1:5 (Sujeira pesada)',
          quickAction: 'Desencarde plásticos internos muito sujos (bactericida)',
          role: 'Multilimpador bactericida concentrado para remoção de encardido severo',
          whereToUse: 'Plásticos encardidos, soleiras e portas',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#7c3aed', capColor: '#7c3aed', bottleShape: 'gallon' },
        },
        {
          id: 'restaurax',
          name: 'Restaurax',
          imagePath: '/imagens/restaurax.png',
          phType: 'acabamento',
          phLabel: '⚪ Acabamento/Proteção',
          dilution: 'Pronto Uso',
          quickAction: 'Restaura plásticos ressecados e esbranquiçados',
          role: 'Renovador intenso com polímeros para plásticos desbotados ou queimados de sol',
          whereToUse: 'Plásticos internos ressecados e externos',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#2563eb', capColor: '#e4e4e7', bottleShape: 'cylindrical' },
        },
        {
          id: 'bactran-ar',
          name: 'Sanitizante Finalizador / Bactran',
          imagePath: '/imagens/oxi-sanitizante.png',
          phType: 'acabamento',
          phLabel: '⚪ Acabamento/Proteção',
          dilution: 'Pronto Uso / 1:5',
          quickAction: 'Elimina fungos e maus odores do ar-condicionado',
          role: 'Higienização microbiológica de dutos de ar-condicionado e cabine',
          whereToUse: 'Dutos de ar-condicionado e interior',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#14b8a6', capColor: '#14b8a6', bottleShape: 'trigger' },
        },
      ],
      equipments: [
        getEquipment('pincel-detalhamento', 'Pincéis de detalhamento'),
        getEquipment('aplicador-espuma', 'Aplicador de espuma'),
        getEquipment('pano-microfibra', 'Panos de microfibra'),
        getEquipment('pulverizador-nebulizador', 'Pulverizador nebulizador'),
      ],
      steps: [
        'Dilua o Sintra Pro na proporção 1:5 e esfregue os plásticos encardidos em pequenas seções usando o pincel.',
        'Remova imediatamente a espuma suja com um pano de microfibra úmido antes que seque na peça.',
        'Hidrate e renove os plásticos com Restaurax usando o aplicador de espuma.',
        'Aplique o Sanitizante Finalizador (ou Bactran) nos dutos de ar-condicionado e realize a troca do filtro de cabine.',
      ],
      criticalAlert: 'Não deixe o Sintra Pro 1:5 secar sobre plásticos porosos; remova sempre na hora com pano úmido.',
    },
  },
  {
    id: 'bancos-de-couro',
    number: 7,
    title: 'Bancos de Couro',
    category: 'Bancos de Couro',
    areaKeywords: ['couro', 'bancos de couro', 'banco de couro', 'volante de couro', 'assentos', 'estofamento de couro'],
    symptomKeywords: ['couro brilhando', 'couro encardido', 'couro ressecado', 'rachaduras no couro', 'gordura no couro', 'suor'],
    summary: 'Desengorduramento seguro dos poros do couro sem agredir o verniz original e hidratação com lanolina de toque fosco.',
    lightMode: {
      modeTitle: '🟢 Pouco Sujo (Manutenção)',
      subtitle: 'Limpeza Neutra Suave & Hidratação Fosca Original',
      products: [
        {
          id: 'higicouro',
          name: 'Higicouro',
          imagePath: '/imagens/higicouro.webp',
          phType: 'neutro',
          phLabel: '🟢 pH Neutro',
          dilution: 'Pronto Uso',
          quickAction: 'Limpa bancos de couro sem ressecar',
          role: 'Limpador específico para couro — remove suor e gordura mantendo o verniz original',
          whereToUse: 'Bancos e volante em couro',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#d97706', capColor: '#d97706', bottleShape: 'trigger' },
        },
        {
          id: 'hidracouro',
          name: 'Hidracouro',
          imagePath: '/imagens/hidracouro.png',
          phType: 'acabamento',
          phLabel: '⚪ Acabamento/Proteção',
          dilution: 'Pronto Uso',
          quickAction: 'Hidrata e amacia o couro (evita rachaduras)',
          role: 'Condicionador à base de lanolina — devolve maciez, proteção UV e toque fosco',
          whereToUse: 'Bancos e acabamentos em couro',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#b45309', capColor: '#e4e4e7', bottleShape: 'cylindrical' },
        },
      ],
      equipments: [
        getEquipment('pano-microfibra', 'Pano de microfibra macio'),
        getEquipment('aplicador-espuma', 'Aplicador de espuma'),
      ],
      steps: [
        'Aspire as dobras e costuras do banco de couro para remover grãos sólidos.',
        'Faça uma limpeza leve borrifando Higicouro no pano de microfibra e passando suavemente sobre a superfície.',
        'Após a secagem, aplique uma camada fina e uniforme de Hidracouro com o aplicador de espuma.',
        'O Hidracouro devolve a maciez original, protege contra raios UV e mantém o acabamento nobre fosco.',
      ],
      criticalAlert: 'Nunca aplique silicone ou produtos gordurosos em bancos de couro para não obstruir os poros e deixá-los escorregadios.',
    },
    heavyMode: {
      modeTitle: '🔴 Muito Sujo (Pesada)',
      subtitle: 'Escovação com Crina de Cavalo para Couro Encardido/Brilhoso',
      products: [
        {
          id: 'higicouro-heavy',
          name: 'Higicouro',
          imagePath: '/imagens/higicouro.webp',
          phType: 'neutro',
          phLabel: '🟢 pH Neutro',
          dilution: 'Pronto Uso',
          quickAction: 'Limpa bancos de couro sem ressecar',
          role: 'Limpador neutro seguro para soltar oleosidade profunda e brilho artificial do couro',
          whereToUse: 'Bancos de couro natural ou sintético',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#d97706', capColor: '#d97706', bottleShape: 'trigger' },
        },
        {
          id: 'hidracouro-heavy',
          name: 'Hidracouro',
          imagePath: '/imagens/hidracouro.png',
          phType: 'acabamento',
          phLabel: '⚪ Acabamento/Proteção',
          dilution: 'Pronto Uso',
          quickAction: 'Hidrata e amacia o couro (evita rachaduras)',
          role: 'Hidratante essencial pós-limpeza para devolver elasticidade e evitar trincas',
          whereToUse: 'Bancos de couro secos após limpeza',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#b45309', capColor: '#e4e4e7', bottleShape: 'cylindrical' },
        },
      ],
      equipments: [
        getEquipment('escova-couro-macia', 'Escova de cerdas macias (crina de cavalo)'),
        getEquipment('pano-microfibra', '2 panos de microfibra macios'),
        getEquipment('aplicador-espuma', 'Aplicador de espuma'),
      ],
      steps: [
        'Borrife Higicouro diretamente nas cerdas da escova de crina de cavalo — nunca direto no couro perfurado.',
        'Trabalhe em pequenas áreas fazendo movimentos circulares suaves sem pressionar as cerdas.',
        'Remova a espuma suja NA HORA com um pano de microfibra levemente úmido antes que seque.',
        'Após secar completamente, hidrate toda a superfície com Hidracouro usando o aplicador de espuma.',
      ],
      criticalAlert: 'Nunca usar escovas duras ou produtos alcalinos fortes para não arrancar o verniz protetor do couro.',
    },
  },
  {
    id: 'vapor-e-extratora',
    number: 8,
    title: 'Vapor e Extratora (Estofados e Teto)',
    category: 'Vapor & Extratora',
    areaKeywords: ['vapor', 'extratora', 'estofados', 'estofado', 'bancos de tecido', 'banco de tecido', 'teto', 'forro de teto', 'carpete', 'carpetes', 'tapetes'],
    symptomKeywords: ['mancha no banco', 'banco manchado', 'teto sujo', 'cigarro', 'suor no banco', 'poeira no tecido'],
    summary: 'Higienização técnica a vapor para áreas sensíveis/dutos e extração profunda de bancos de tecido e carpetes.',
    lightMode: {
      modeTitle: '🟢 Pouco Sujo (Higienização a Vapor)',
      subtitle: 'Higienização a Vapor & Limpeza Segura de Teto',
      products: [
        {
          id: 'extractus-sensitive',
          name: 'Extractus Sensitive',
          imagePath: '/imagens/extractus-sensitive.png',
          phType: 'neutro',
          phLabel: '🟢 pH Neutro',
          dilution: '1:10 a 1:20 (Baixa espumação)',
          quickAction: 'Limpa teto e tecidos delicados (baixa espuma)',
          role: 'Limpador neutro de baixa espumação para teto, linho, suede e alcantara',
          whereToUse: 'Forro de teto (pano úmido) e tecidos delicados',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#10b981', capColor: '#10b981', bottleShape: 'cylindrical' },
        },
        {
          id: 'sintra-vapor',
          name: 'Sintra Pro',
          imagePath: '/imagens/sintra-pro.png',
          phType: 'alcalino',
          phLabel: '🔵 pH Alcalino',
          dilution: '1:10 a 1:20 (Baixa espumação)',
          quickAction: 'Higieniza trilhos, botões e volante com vapor',
          role: 'Flotador bactericida para limpeza auxiliar no pano da vaporizadora',
          whereToUse: 'Trilhos, botões, volante e teto (pano úmido)',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#7c3aed', capColor: '#7c3aed', bottleShape: 'gallon' },
        },
      ],
      equipments: [
        getEquipment('vaporizadora', 'Vaporizadora com pano acoplado ao bico'),
        getEquipment('pano-microfibra', 'Panos de microfibra limpos'),
      ],
      steps: [
        'Aplique o vapor nas saídas de ar-condicionado (o calor mata fungos e bactérias sem molhar os dutos).',
        'Com o pano de microfibra acoplado ao bico da vaporizadora e levemente umedecido com Sintra Pro ou Extractus Sensitive, higienize trilhos dos bancos, botões e volante.',
        'Para o forro de teto: use apenas um pano de microfibra umedecido com Extractus Sensitive ou Sintra, passando suavemente sem encharcar.',
      ],
      criticalAlert: 'NUNCA use shampoo comum na extratora (espuma queima o motor). NUNCA use extratora ou jogue água direto no teto para não descolar o tecido (limpe o teto apenas com pano úmido e Extractus Sensitive/Sintra).',
    },
    heavyMode: {
      modeTitle: '🔴 Muito Sujo (Extração Profunda)',
      subtitle: 'Extração Profunda de Bancos de Tecido e Carpetes',
      products: [
        {
          id: 'extractus',
          name: 'Extractus',
          imagePath: '/imagens/extractus.png',
          phType: 'alcalino',
          phLabel: '🔵 pH Alcalino',
          dilution: '1:10 a 1:30 (Baixa espumação)',
          quickAction: 'Limpa bancos de tecido e carpetes na extratora',
          role: 'Limpador de baixa espumação de alta performance próprio para extratoras',
          whereToUse: 'Bancos de tecido, carpetes e tapetes',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#3b82f6', capColor: '#3b82f6', bottleShape: 'gallon' },
        },
        {
          id: 'bactran-extratora',
          name: 'Bactran',
          imagePath: '/imagens/bactran.png',
          phType: 'neutro',
          phLabel: '🟢 pH Neutro',
          dilution: '1:5 a 1:20 (Enzimático)',
          quickAction: 'Elimina mofo, cigarro e odores orgânicos',
          role: 'Limpador enzimático e bactericida de baixa espumação para estofados contaminados',
          whereToUse: 'Estofados com mofo, nicotina e mau cheiro',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#14b8a6', capColor: '#14b8a6', bottleShape: 'gallon' },
        },
      ],
      equipments: [
        getEquipment('extratora', 'Extratora profissional'),
        getEquipment('escova-rotativa-estofado', 'Escova rotativa macia (estofados)'),
        getEquipment('escova-estofado-carpete', 'Escova manual macia (estofados/carpetes)'),
        getEquipment('pulverizador-compressao', 'Borrifador / Pulverizador de compressão'),
      ],
      steps: [
        'Aspire profundamente os bancos e carpetes a seco antes de aplicar qualquer líquido.',
        'Pulverize Extractus (ou Bactran em casos de mofo e odor) uniformemente nos bancos e carpetes e aguarde 5 minutos.',
        'Escove com a escova macia para soltar toda a sujeira impregnada nas fibras do tecido.',
        'Realize a extração injetando água limpa pela extratora e aspirando até o líquido retornar totalmente limpo.',
      ],
      criticalAlert: 'NUNCA use shampoo comum na extratora (espuma queima o motor). NUNCA use extratora ou jogue água direto no teto para não descolar o tecido (limpe o teto apenas com pano úmido e Extractus Sensitive/Sintra).',
    },
  },
  {
    id: 'sos-manchas-problemas',
    number: 9,
    title: 'SOS Manchas & Problemas Específicos',
    category: 'SOS Manchas',
    areaKeywords: ['manchas', 'mancha', 'adesivo', 'insulfilm', 'sos'],
    symptomKeywords: ['piche', 'cola', 'cola de adesivo', 'resina', 'mofo', 'odor', 'odores', 'mau cheiro', 'leite', 'vômito', 'vomito', 'urina', 'sangue'],
    summary: 'Soluções de emergência para derreter piche e cola de adesivos no verniz ou eliminar odores biológicos severos (leite, vômito e mofo).',
    lightMode: {
      modeTitle: '🟢 Pouco Sujo (Piche e Cola de Adesivo)',
      subtitle: 'Remoção Química de Piche, Asfalto e Cola de Adesivos',
      products: [
        {
          id: 'strike',
          name: 'Strike',
          imagePath: '/imagens/strike.webp',
          phType: 'acabamento',
          phLabel: '⚪ Acabamento/Proteção',
          dilution: 'Pronto Uso (Solvente seguro)',
          quickAction: 'Derrete piche de asfalto e cola de adesivos',
          role: 'Solvente biodegradável seguro para verniz — remove piche, etiquetas e cola sem manchar',
          whereToUse: 'Lataria, baixo de portas e vidros',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#f97316', capColor: '#f97316', bottleShape: 'trigger' },
        },
      ],
      equipments: [
        getEquipment('pano-microfibra', 'Pano de microfibra macio'),
      ],
      steps: [
        'Com a superfície limpa de terra solta e seca, borrife Strike diretamente sobre os pontos de piche ou cola de adesivo.',
        'Aguarde aproximadamente 1 minuto até observar o piche ou a cola derretendo.',
        'Remova suavemente com um pano de microfibra limpo, sem pressionar contra o verniz.',
        'Enxágue com água ou lave a região com V-Floc para neutralizar qualquer resíduo.',
      ],
      criticalAlert: 'Não esfregue com força e não deixe o Strike secar sob o sol ou em plásticos sem pintura.',
    },
    heavyMode: {
      modeTitle: '🔴 Muito Sujo (Odores, Leite, Vômito e Mofo)',
      subtitle: 'Tratamento Enzimático para Matéria Orgânica e Odores Severos',
      products: [
        {
          id: 'bactran-sos',
          name: 'Bactran',
          imagePath: '/imagens/bactran.png',
          phType: 'neutro',
          phLabel: '🟢 pH Neutro',
          dilution: 'Puro ou 1:5 (Enzimático)',
          quickAction: 'Elimina leite, vômito, mofo e odores na raiz',
          role: 'Limpador enzimático que quebra moléculas de leite, vômito, sangue, suor e mofo',
          whereToUse: 'Estofados, carpetes e espumas afetadas',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#14b8a6', capColor: '#14b8a6', bottleShape: 'gallon' },
        },
        {
          id: 'oxi-sanitizante',
          name: 'Oxi-Sanitizante',
          imagePath: '/imagens/oxi-sanitizante.png',
          phType: 'acabamento',
          phLabel: '⚪ Acabamento/Proteção',
          dilution: 'Pronto Uso',
          quickAction: 'Neutraliza maus odores e sanitiza a cabine',
          role: 'Finalizador oxidativo para eliminação definitiva de germes e odores residuais',
          whereToUse: 'Estofados, carpetes e cabine',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#06b6d4', capColor: '#06b6d4', bottleShape: 'trigger' },
        },
      ],
      equipments: [
        getEquipment('pulverizador-borrifador', 'Pulverizador'),
        getEquipment('escova-estofado-carpete', 'Escova macia para estofados'),
        getEquipment('extratora', 'Extratora ou pano de microfibra'),
      ],
      steps: [
        'Remova o excesso superficial da sujeira orgânica antes de iniciar.',
        'Aplique Bactran puro ou diluído em 1:5 diretamente na área afetada, garantindo que alcance a espuma interna.',
        'Aguarde 10 minutos para que as enzimas ativas quebrem completamente a matéria orgânica causadora do mau cheiro.',
        'Esfregue suavemente com a escova macia, realize a extração/enxágue com água limpa e finalize com Oxi-Sanitizante.',
      ],
      criticalAlert: 'Respeite o tempo mínimo de 10 minutos de ação do Bactran e não misture com cloro ou ácidos que destroem as enzimas.',
    },
  },
  {
    id: 'chassi-por-baixo',
    number: 10,
    title: 'Lavagem por Baixo (Chassi, Suspensão e Escapamento)',
    category: 'Chassi & Por Baixo',
    areaKeywords: [
      'por baixo',
      'lavagem por baixo',
      'baixo',
      'chassi',
      'chassis',
      'escapamento',
      'descarga',
      'ponteira',
      'suspensão',
      'suspensao',
      'assoalho',
      'cárter',
      'carter',
      'longarina',
      'diferencial',
    ],
    symptomKeywords: [
      'lama no chassi',
      'barro por baixo',
      'graxa na suspensão',
      'óleo no cárter',
      'escapamento sujo',
      'escapamento oxidado',
      'ponteira preta',
      'fuligem no escapamento',
    ],
    summary:
      'Desengraxe técnico da parte inferior do veículo (longarinas, suspensão, protetor de cárter, diferencial e escapamento) com proteção anticorrosiva.',
    lightMode: {
      modeTitle: '🟢 Pouco Sujo (Manutenção)',
      subtitle: 'Limpeza de Manutenção do Chassi, Suspensão e Ponteira',
      products: [
        {
          id: 'v-mol-chassi',
          name: 'V-Mol',
          imagePath: '/imagens/v-mol.webp',
          phType: 'alcalino',
          phLabel: '🔵 pH Alcalino',
          dilution: '1:10 a 1:20',
          quickAction: 'Solta barro leve e oleosidade de estrada por baixo',
          role: 'Desengraxante biodegradável seguro para longarinas, protetores plásticos e buchas de suspensão',
          whereToUse: 'Assoalho inferior, longarinas, braços de suspensão e cárter',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#3b82f6', capColor: '#3b82f6', bottleShape: 'gallon' },
        },
        {
          id: 'vexus-chassi',
          name: 'Vexus',
          imagePath: '/imagens/vexus.webp',
          phType: 'alcalino',
          phLabel: '🔵 pH Alcalino',
          dilution: 'Pronto Uso',
          quickAction: 'Limpa escapamento frio, ponteiras e peças metálicas sem oxidar',
          role: 'Limpador seguro para ponteiras cromadas/inox, escapamento frio e componentes de alumínio',
          whereToUse: 'Ponteira do escapamento (fria), suspensão e peças metálicas',
          bottleStyle: { bodyColor: '#1e293b', labelAccent: '#3b82f6', capColor: '#3b82f6', bottleShape: 'trigger' },
        },
        {
          id: 'verniz-chassi',
          name: 'Verniz de Motor',
          imagePath: '/imagens/verniz-de-motor.png',
          phType: 'acabamento',
          phLabel: '⚪ Acabamento/Proteção',
          dilution: 'Pronto Uso',
          quickAction: 'Cria película protetora seca contra umidade e barro',
          role: 'Protege chassi, mangueiras, bandejas e plásticos inferiores contra oxidação e ressecamento (NÃO aplicar no cano quente do escapamento)',
          whereToUse: 'Longarinas, protetor de cárter, plásticos e braços de suspensão secos',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#f59e0b', capColor: '#ef4444', bottleShape: 'trigger' },
        },
      ],
      equipments: [
        getEquipment('lavadora-alta-pressao', 'Lavadora de alta pressão (leque 25°/40° ou lança lava-chassi)'),
        getEquipment('escova-caixa-roda', 'Escova de cabo longo para chassi e suspensão'),
        getEquipment('pincel-motor-quimicos', 'Pincéis resistentes a químicos (escapamento/braços)'),
        getEquipment('pulverizador-compressao', 'Pulverizador de compressão prévia'),
      ],
      steps: [
        'Aguarde o escapamento, catalisador e cárter esfriarem 100% antes de jogar água ou qualquer produto químico.',
        'Faça um pré-enxágue forte por baixo com a lavadora (ou lança lava-chassi) para derrubar terra solta e pedriscos.',
        'Pulverize V-Mol (1:10 a 1:20) nas longarinas, protetor de cárter e suspensão; use Vexus na ponteira e escapamento frio.',
        'Esfregue os locais acessíveis com a escova de cabo longo e pincel resistente a químicos.',
        'Enxágue abundantemente por baixo até sair água limpa, aguarde secar e aplique Verniz de Motor ou EcoBlack nas partes plásticas e chassi (longe do escapamento).',
      ],
      criticalAlert:
        'NUNCA jogue água fria ou químicos com o escapamento ou catalisador quente (choque térmico trinca o metal e mancha a ponteira). Evite jato direto em conectores elétricos, sonda lambda e coifas de homocinética.',
    },
    heavyMode: {
      modeTitle: '🔴 Muito Sujo (Pesada)',
      subtitle: 'Desengraxe Pesado de Lama Seca, Graxa e Óleo no Chassi',
      products: [
        {
          id: 'removex-chassi',
          name: 'Removex',
          imagePath: '/imagens/removex.png',
          phType: 'alcalino',
          phLabel: '🔵 pH Alcalino',
          dilution: '1:5 a 1:10',
          quickAction: 'Remove barro encrostado, graxa e óleo grosso do chassi',
          role: 'Desengraxante alcalino pesado ideal para assoalho, cárter, longarinas e picapes de estrada de terra',
          whereToUse: 'Chassi, protetor de cárter, eixo traseiro e suspensão muito suja',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#ef4444', capColor: '#ef4444', bottleShape: 'gallon' },
        },
        {
          id: 'moto-v-chassi',
          name: 'Moto-V',
          imagePath: '/imagens/moto-v.png',
          phType: 'alcalino',
          phLabel: '🔵 pH Alcalino',
          dilution: '1:5 a 1:10',
          quickAction: 'Quebra crosta pesada de óleo queimado e graxa de suspensão',
          role: 'Alcalino técnico de alta força que remove óleo vazado no cárter, câmbio e agregado sem danificar alumínio quando enxaguado no tempo certo',
          whereToUse: 'Cárter, caixa de câmbio, agregado e escapamento frio com óleo/fuligem',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#22c55e', capColor: '#22c55e', bottleShape: 'cylindrical' },
        },
        {
          id: 'izer-escapamento',
          name: 'Izer',
          imagePath: '/imagens/izer.webp',
          phType: 'neutro',
          phLabel: '🟢 pH Neutro',
          dilution: 'Pronto Uso',
          quickAction: 'Solta fuligem ferrosa e oxidação em ponteiras de escapamento',
          role: 'Descontaminante ferroso pH neutro seguro para restaurar ponteiras inox/cromadas sem arranhar',
          whereToUse: 'Ponteira e saída do escapamento (100% frio)',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#a855f7', capColor: '#a855f7', bottleShape: 'trigger' },
        },
        {
          id: 'verniz-chassi-heavy',
          name: 'Verniz de Motor',
          imagePath: '/imagens/verniz-de-motor.png',
          phType: 'acabamento',
          phLabel: '⚪ Acabamento/Proteção',
          dilution: 'Pronto Uso',
          quickAction: 'Protege longarinas e suspensão contra ferrugem pós-lavagem',
          role: 'Cria película protetora seca de alta durabilidade no chassi e plásticos inferiores após a secagem total',
          whereToUse: 'Chassi, longarinas e suspensão secos (evite escapamento e discos de freio)',
          bottleStyle: { bodyColor: '#18181b', labelAccent: '#f59e0b', capColor: '#ef4444', bottleShape: 'trigger' },
        },
      ],
      equipments: [
        getEquipment('lavadora-alta-pressao', 'Lavadora de alta pressão (lança lava-chassi / bico 25°)'),
        getEquipment('pulverizador-compressao', 'Pulverizador de compressão prévia (resistente a alcalinos)'),
        getEquipment('escova-caixa-roda', 'Escova de cabo longo de cerdas firmes (chassi)'),
        getEquipment('pincel-motor-quimicos', 'Pincéis resistentes a químicos (escapamento e suspensão)'),
      ],
      steps: [
        'Com o veículo totalmente frio (escapamento e cárter frios), use luvas nitrílicas e óculos de proteção contra respingos por baixo.',
        'Remova o grosso da lama com jato de alta pressão sob o assoalho, longarinas e bandejas.',
        'Pulverize Removex (1:10) ou Moto-V (1:5 em óleo/graxa pesada) sob o chassi, cárter e suspensão; aguarde 2 minutos sem deixar secar.',
        'Na ponteira do escapamento fria, borrife Izer para soltar fuligem ferrosa e agite com pincel macio.',
        'Enxágue intensamente por baixo (longe de conectores elétricos e sonda lambda) até eliminar 100% da química.',
        'Com o chassi seco, aplique Verniz de Motor nas longarinas e plásticos inferiores (NUNCA borrife no escapamento nem nos discos de freio).',
      ],
      criticalAlert:
        'Use ÓCULOS e LUVAS ao lavar por baixo (respingos de alcalinos/ácidos podem cair nos olhos). Nunca aplique produtos em escapamento quente, nunca direcione jato forte em coifas, rolamentos ou sensores de escapamento, e nunca passe Verniz de Motor em discos de freio ou escapamento.',
    },
  },
];

export const VONIXX_SHEET_CSV_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vSsp1VhkFTvVO6mi0UdBTfOViZDaE67rEnvazLOj5RJm_kXqaMDFao3cdBgz8hyWJbXg_mf3inyKTBd/pubhtml';

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

function normalizePhType(rawPh: string): PhType {
  const value = rawPh.toLowerCase();
  if (value.includes('neutro')) return 'neutro';
  if (value.includes('alcalino')) return 'alcalino';
  if (value.includes('acido') || value.includes('ácido')) return 'acido';
  return 'acabamento';
}

function normalizeCategory(rawCat: string): Exclude<CategoryId, 'Todos'> {
  const match = CATEGORIES.find(
    (c): c is Exclude<CategoryId, 'Todos'> =>
      c !== 'Todos' && c.toLowerCase() === rawCat.toLowerCase()
  );
  return match ?? 'Lataria';
}

export async function fetchVonixxProductsFromCsv(
  csvUrl: string = VONIXX_SHEET_CSV_URL
): Promise<VonixxCatalogItem[]> {
  const response = await fetch(csvUrl, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Falha ao carregar CSV da planilha (${response.status})`);
  }

  const csvText = await response.text();
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length <= 1) return VONIXX_PRODUCTS_CATALOG;

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const colIndex = (name: string, fallback: number) => {
    const idx = headers.indexOf(name.toLowerCase());
    return idx >= 0 ? idx : fallback;
  };

  const idxId = colIndex('id', 0);
  const idxName = colIndex('name', 1);
  const idxImagePath = colIndex('imagepath', 2);
  const idxPhLabel = colIndex('phlabel', 3);
  const idxDilution = colIndex('dilution', 4);
  const idxQuickAction = colIndex('quickaction', 5);
  const idxRole = colIndex('role', 6);
  const idxWhereToUse = colIndex('wheretouse', 7);
  const idxCategory = colIndex('category', 8);

  return lines.slice(1).map((line, index) => {
    const cols = parseCsvLine(line);
    const existing = VONIXX_PRODUCTS_CATALOG.find(
      (p) =>
        p.id === (cols[idxId] || '') ||
        p.name.toLowerCase() === (cols[idxName] || '').toLowerCase()
    );

    const phLabel = cols[idxPhLabel] || existing?.phLabel || '🟢 pH Neutro';
    const relatedCategory = normalizeCategory(
      cols[idxCategory] || existing?.relatedCategory || 'Lataria'
    );

    return {
      id: cols[idxId] || existing?.id || `produto-${index + 1}`,
      name: cols[idxName] || existing?.name || 'Produto Vonixx',
      imagePath: cols[idxImagePath] || existing?.imagePath || '/imagens/v-floc.webp',
      phType: normalizePhType(phLabel),
      phLabel,
      dilution: cols[idxDilution] || existing?.dilution || 'Pronto Uso',
      quickAction: cols[idxQuickAction] || existing?.quickAction || '',
      role: cols[idxRole] || existing?.role || '',
      whereToUse: cols[idxWhereToUse] || existing?.whereToUse || '',
      relatedProcedureId: existing?.relatedProcedureId || 'lataria-lavagem',
      relatedCategory,
      bottleStyle: existing?.bottleStyle ?? {
        bodyColor: '#18181b',
        labelAccent: '#3b82f6',
        capColor: '#3b82f6',
        bottleShape: 'trigger',
      },
    };
  });
}
