import { SoilLevel } from './vonixxDatabase';

// 1. MAPA INTERATIVO DO CARRO
export interface CarMapZone {
  id: string;
  label: string;
  shortLabel: string;
  procedureId: string;
  defaultSoilLevel: SoilLevel;
  x: number; // percentage 0..100 fallback
  y: number; // percentage 0..100 fallback
  pos3d: [number, number, number]; // 3D world position on sports coupe
  cameraPos3d: [number, number, number]; // Ideal studio camera angle when focused
  careSummary: string;
  keyWarning: string;
}

export const CAR_MAP_ZONES: CarMapZone[] = [
  {
    id: 'motor',
    label: 'Capô e Cofre do Motor',
    shortLabel: 'Motor',
    procedureId: 'motor-detalhamento',
    defaultSoilLevel: 'light',
    x: 50,
    y: 17,
    pos3d: [0, 0.9, 1.56],
    cameraPos3d: [3.35, 1.85, 4.35],
    careSummary: 'Desengraxe seguro com Vexus ou Moto-V e proteção térmica com Verniz de Motor.',
    keyWarning: 'Trabalhe SEMPRE com motor frio e isole alternador, bateria e módulo eletrônico.',
  },
  {
    id: 'rodas-frente',
    label: 'Rodas, Pneus e Caixa de Roda',
    shortLabel: 'Caixa de Roda / Rodas',
    procedureId: 'rodas-caixa-chassi',
    defaultSoilLevel: 'heavy',
    x: 16,
    y: 25,
    pos3d: [1.08, 0.42, 1.36],
    cameraPos3d: [4.2, 1.35, 3.15],
    careSummary: 'Rodas com Vexus/Izer, pneus com Delet e caixas de roda com V-Mol; finalização separada por superfície.',
    keyWarning: 'Nunca deixe Izer ou Removex secarem no sol ou em rodas diamantadas sem verniz.',
  },
  {
    id: 'vidros',
    label: 'Para-brisa e Vidros',
    shortLabel: 'Vidros',
    procedureId: 'vidros-chuva-acida',
    defaultSoilLevel: 'heavy',
    x: 50,
    y: 34,
    pos3d: [0, 1.2, 0.72],
    cameraPos3d: [3.4, 2.15, 3.6],
    careSummary: 'Limpeza cristalina com Glazy e remoção de chuva ácida mineral com Prizm.',
    keyWarning: 'Prizm NUNCA pode ser aplicado em retrovisores, sob o sol ou secar no vidro (máx. 40s).',
  },
  {
    id: 'lataria',
    label: 'Lataria e Pintura',
    shortLabel: 'Lataria',
    procedureId: 'lataria-lavagem',
    defaultSoilLevel: 'light',
    x: 84,
    y: 44,
    pos3d: [0.98, 0.7, -0.05],
    cameraPos3d: [4.8, 1.65, 2.25],
    careSummary: 'Pouco sujo: V-Floc. Muito sujo: V-Mol e Citron na pré-lavagem, seguidos de V-Floc após o enxágue.',
    keyWarning: 'Nunca esfregue barro seco direto na pintura para não criar microrriscos (swirls).',
  },
  {
    id: 'interior-painel',
    label: 'Painel, Portas e Ar-Condicionado',
    shortLabel: 'Interior',
    procedureId: 'interior-plasticos-ar',
    defaultSoilLevel: 'light',
    x: 36,
    y: 48,
    pos3d: [-0.88, 1.06, 0.2],
    cameraPos3d: [-4.1, 1.95, 2.9],
    careSummary: 'Bactericida Sintra Fast/Pro para limpeza segura e Intense para acabamento acetinado.',
    keyWarning: 'Borrife sempre na microfibra ou pincel perto de telas multimídia e comandos elétricos.',
  },
  {
    id: 'bancos-couro',
    label: 'Bancos de Couro',
    shortLabel: 'Bancos',
    procedureId: 'bancos-de-couro',
    defaultSoilLevel: 'light',
    x: 64,
    y: 54,
    pos3d: [0.76, 1.05, -0.58],
    cameraPos3d: [4.1, 2.05, -2.5],
    careSummary: 'Limpeza de oleosidade com Higicouro e hidratação fosca com Hidracouro.',
    keyWarning: 'Nunca use APC forte ou escova dura no couro — resseca e arranca a tinta original.',
  },
  {
    id: 'teto-estofado',
    label: 'Teto e Estofados (Extratora)',
    shortLabel: 'Teto',
    procedureId: 'vapor-e-extratora',
    defaultSoilLevel: 'light',
    x: 50,
    y: 66,
    pos3d: [0, 1.44, -0.25],
    cameraPos3d: [3.6, 2.95, 2.2],
    careSummary: 'Teto a seco/úmido com Sintra; bancos de tecido com Extractus + Bactran na extratora.',
    keyWarning: 'Jamais encharque o forro de teto ou use shampoo espumante comum na extratora.',
  },
  {
    id: 'protecao-traseira',
    label: 'Proteção, Ceras e Brilho',
    shortLabel: 'Proteção',
    procedureId: 'protecao-brilho',
    defaultSoilLevel: 'light',
    x: 50,
    y: 84,
    pos3d: [0, 0.96, -1.96],
    cameraPos3d: [-3.4, 1.85, -4.15],
    careSummary: 'Selagem hidrofóbica com Blend Spray/Pasta, Native, Spell, Sinergy Paint ou V-Paint.',
    keyWarning: 'Aplique na sombra com a lataria fria para evitar manchas de secagem rápida.',
  },
  {
    id: 'chassi-por-baixo',
    label: 'Lavagem por Baixo (Chassi e Escapamento)',
    shortLabel: 'Por Baixo / Chassi',
    procedureId: 'chassi-por-baixo',
    defaultSoilLevel: 'heavy',
    x: 82,
    y: 80,
    pos3d: [0.68, 0.16, -1.78],
    cameraPos3d: [3.15, 0.72, -3.95],
    careSummary: 'Desengraxe de chassi, suspensão, cárter e escapamento com V-Mol, Removex, Moto-V, Izer e proteção com Verniz de Motor.',
    keyWarning: 'Faça SEMPRE com escapamento e motor 100% frios, use óculos/luvas e nunca aplique Verniz de Motor no escapamento ou freios.',
  },
];

// 3. CRONÔMETRO QUÍMICO & MISTURAS PERIGOSAS
export interface ChemicalTimerPreset {
  id: string;
  productName: string;
  seconds: number;
  phLabel: string;
  riskLevel: 'critical' | 'high' | 'medium';
  instruction: string;
}

export const CHEMICAL_TIMER_PRESETS: ChemicalTimerPreset[] = [
  {
    id: 'prizm',
    productName: 'Prizm (Chuva Ácida)',
    seconds: 40,
    phLabel: '🔴 pH Ácido',
    riskLevel: 'critical',
    instruction: 'Trabalhe em pequenas áreas (40x40cm) e enxágue imediatamente antes de 40s. Nunca em retrovisores.',
  },
  {
    id: 'delet',
    productName: 'Delet (Pneus / Borrachas)',
    seconds: 60,
    phLabel: '🔵 pH Alcalino',
    riskLevel: 'high',
    instruction: 'Aguarde 30–60s para soltar a sujeira marrom da borracha, esfregue com cerdas duras e enxágue bem.',
  },
  {
    id: 'strike',
    productName: 'Strike (Piche e Cola)',
    seconds: 60,
    phLabel: '🟢 Solvente Neutro',
    riskLevel: 'high',
    instruction: 'Deixe agir até 1 minuto para amolecer o piche/cola, remova com microfibra macia e lave a área.',
  },
  {
    id: 'removex',
    productName: 'Removex / Impact (Chassi)',
    seconds: 90,
    phLabel: '🔵 Alcalino Forte',
    riskLevel: 'high',
    instruction: 'Ação desengraxante rápida na sombra. Enxágue antes de secar para não manchar alumínio ou plásticos.',
  },
  {
    id: 'izer',
    productName: 'Izer (Descontaminante Ferroso)',
    seconds: 120,
    phLabel: '🟢 pH Neutro',
    riskLevel: 'high',
    instruction: 'Aguarde reagir e ficar roxo (até 2 min) na roda fria e à sombra. Enxágue 100% antes de secar.',
  },
  {
    id: 'vmol',
    productName: 'V-Mol (Pré-Lavagem Snow Foam)',
    seconds: 180,
    phLabel: '🔵 Alcalino Leve',
    riskLevel: 'medium',
    instruction: 'Deixe a espuma agir por 2–3 min para soltar barro e insetos sem secar na lataria, depois bata jato d’água.',
  },
];

export interface DangerousMixAlert {
  id: string;
  mixTitle: string;
  risk: string;
  safeAlternative: string;
}

export const DANGEROUS_MIX_ALERTS: DangerousMixAlert[] = [
  {
    id: 'mix-acid-alkali',
    mixTitle: 'Ácido (Prizm / Alumax) + Alcalino (V-Mol / Removex / Delet)',
    risk: 'Reação exotérmica imediata com liberação de vapores irritantes, neutralização mútua do efeito limpador e alto risco de queima de verniz/vidros.',
    safeAlternative: 'Enxágue 100% o primeiro produto com água em abundância antes de aplicar qualquer químico de pH oposto.',
  },
  {
    id: 'mix-bleach-acid',
    mixTitle: 'Água Sanitária / Cloro + Produtos Ácidos ou Descontaminantes',
    risk: 'Libera gás cloro tóxico (perigo respiratório grave em garagem fechada) e destrói fibras de tecidos, carpetes e borrachas.',
    safeAlternative: 'Use exclusivamente Bactran (alcalino bactericida) ou Sintra Pro para higienização e eliminação de fungos.',
  },
  {
    id: 'mix-shampoo-extractor',
    mixTitle: 'V-Floc / Shampoo Comum dentro do tanque da Extratora',
    risk: 'Gera excesso de espuma que ultrapassa o filtro interno, entra na turbina e queima o motor de sucção da máquina.',
    safeAlternative: 'Use apenas Extractus (baixa espumação controlada) borrifado no tecido e água limpa no reservatório da extratora.',
  },
  {
    id: 'mix-solvent-plastic',
    mixTitle: 'Solvente (Strike) ou Querosene + Plásticos Sem Pintura / Faróis',
    risk: 'Pode ressecar, esbranquiçar ou craquelar policarbonato de faróis e peças plásticas porosas.',
    safeAlternative: 'Aplique Strike de forma pontual na microfibra, teste antes e enxágue/lave imediatamente após remover o piche.',
  },
];

// 4. GUIA DE DIAGNÓSTICO DE MANCHAS ("QUAL PRODUTO USAR?")
export interface StainDiagnosisItem {
  id: string;
  symptom: string;
  area: string;
  keywords: string[];
  primaryProduct: string;
  secondaryProduct?: string;
  phLabel: string;
  dilution: string;
  imagePath: string;
  quickSolution: string;
  avoidNote: string;
  relatedProcedureId: string;
  recommendedSoil: SoilLevel;
}

export const STAIN_DIAGNOSIS_LIST: StainDiagnosisItem[] = [
  {
    id: 'chuva-acida',
    symptom: 'Chuva ácida / manchas d’água calcificadas nos vidros',
    area: 'Vidros',
    keywords: ['chuva acida', 'vidro manchado', 'calcario', 'gota seca', 'para-brisa', 'prizm'],
    primaryProduct: 'Prizm',
    secondaryProduct: 'Glazy (finalização)',
    phLabel: '🔴 pH Ácido',
    dilution: 'Pronto uso',
    imagePath: '/imagens/prizm.webp',
    quickSolution: 'Com o vidro frio e na sombra, aplique Prizm em área de 40x40cm com aplicador de espuma por até 40s e enxágue com água abundante.',
    avoidNote: 'NUNCA aplique em retrovisores, vidros quentes ou deixe secar no para-brisa.',
    relatedProcedureId: 'vidros-chuva-acida',
    recommendedSoil: 'heavy',
  },
  {
    id: 'piche-cola',
    symptom: 'Piche de asfalto, cola de adesivo ou resina na pintura',
    area: 'Lataria / SOS Manchas',
    keywords: ['piche', 'asfalto', 'cola', 'adesivo', 'resina', 'grude', 'strike'],
    primaryProduct: 'Strike',
    secondaryProduct: 'V-Floc (lavagem pós-remoção)',
    phLabel: '🟢 pH Neutro (Solvente)',
    dilution: 'Pronto uso',
    imagePath: '/imagens/strike.webp',
    quickSolution: 'Pulverize Strike sobre o piche ou cola seca, aguarde 1 minuto e remova suavemente com microfibra limpa. Lave o local em seguida.',
    avoidNote: 'Não esfregue com força para não arrastar areia presa no piche e riscar o verniz.',
    relatedProcedureId: 'sos-manchas-problemas',
    recommendedSoil: 'light',
  },
  {
    id: 'pneu-marrom',
    symptom: 'Pneu marrom / encardido com excesso de pretinho velho',
    area: 'Rodas & Pneus',
    keywords: ['pneu marrom', 'pneu sujo', 'borracha', 'encardido', 'delet', 'pretinho'],
    primaryProduct: 'Delet',
    secondaryProduct: 'Shiny (acabamento)',
    phLabel: '🔵 pH Alcalino',
    dilution: 'Pronto uso ou 1:2',
    imagePath: '/imagens/delet.png',
    quickSolution: 'Pulverize Delet no pneu seco, aguarde 40–60s até a espuma sair marrom, esfregue com escova de cerdas duras e enxágue bem.',
    avoidNote: 'Evite escorrer Delet em rodas diamantadas sem verniz ou peças aquecidas.',
    relatedProcedureId: 'rodas-caixa-chassi',
    recommendedSoil: 'heavy',
  },
  {
    id: 'couro-engordurado',
    symptom: 'Bancos de couro engordurados, brilhando ou encardidos',
    area: 'Bancos de Couro',
    keywords: ['couro engordurado', 'couro brilhando', 'suor', 'banco sujo', 'higicouro', 'hidracouro'],
    primaryProduct: 'Higicouro',
    secondaryProduct: 'Hidracouro (hidratação)',
    phLabel: '🟢 pH Neutro',
    dilution: 'Pronto uso',
    imagePath: '/imagens/higicouro.webp',
    quickSolution: 'Borrife Higicouro no banco ou na escova de crina de cavalo, esfregue suavemente em círculos, remova o excesso com microfibra e hidrate com Hidracouro.',
    avoidNote: 'Nunca use escova de cerdas duras ou desengraxante alcalino forte no couro.',
    relatedProcedureId: 'bancos-de-couro',
    recommendedSoil: 'light',
  },
  {
    id: 'fuligem-ferro',
    symptom: 'Fuligem de pastilha de freio / pontos de ferrugem (descontaminação)',
    area: 'Rodas & Lataria',
    keywords: ['fuligem', 'freio', 'ferrugem', 'roda amarelada', 'ferroso', 'izer'],
    primaryProduct: 'Izer',
    secondaryProduct: 'Vexus (limpeza geral)',
    phLabel: '🟢 pH Neutro (Ferroso)',
    dilution: 'Pronto uso',
    imagePath: '/imagens/izer.webp',
    quickSolution: 'Pulverize Izer na roda fria e seca, aguarde 1–2 minutos até reagir e ficar roxo, agite com pincel macio e enxágue abundantemente.',
    avoidNote: 'Jamais deixe Izer secar sob o sol ou sobre pinças quentes.',
    relatedProcedureId: 'rodas-caixa-chassi',
    recommendedSoil: 'heavy',
  },
  {
    id: 'mofo-vomito',
    symptom: 'Mofo, fungos, leite derramado, vômito ou mau odor orgânico',
    area: 'Estofados / SOS Manchas',
    keywords: ['mofo', 'fungo', 'vomito', 'leite', 'cheiro ruim', 'bactran', 'odor'],
    primaryProduct: 'Bactran',
    secondaryProduct: 'Extractus + Sanitizante',
    phLabel: '🔵 pH Alcalino (Bactericida)',
    dilution: '1:5 a 1:10',
    imagePath: '/imagens/bactran.png',
    quickSolution: 'Aplique Bactran diluído, escove com cerdas macias para neutralizar bactérias/fungos, faça extração com Extractus e finalize o ambiente com Sanitizante.',
    avoidNote: 'Não mascare odores apenas com perfume antes de eliminar a fonte biológica.',
    relatedProcedureId: 'sos-manchas-problemas',
    recommendedSoil: 'heavy',
  },
  {
    id: 'cheiro-cigarro',
    symptom: 'Odor forte de cigarro no teto, dutos de ar e bancos',
    area: 'Interior & Ar',
    keywords: ['cigarro', 'fumaça', 'ar condicionado', 'cheiro', 'sanitize', 'sintra'],
    primaryProduct: 'Sanitizante Finalizador',
    secondaryProduct: 'Sintra Pro (superfícies)',
    phLabel: '⚪ Higienizador de Ar / Tecidos',
    dilution: '1:10 ou Pronto uso',
    imagePath: '/imagens/sanitize.png',
    quickSolution: 'Limpe painel, vidros e teto com Sintra Pro (pano úmido) e pulverize o Sanitizante Finalizador nos tecidos e dutos para eliminar bactérias e odor de cigarro.',
    avoidNote: 'Troque o filtro de cabine antes de sanitizar para evitar retorno do odor.',
    relatedProcedureId: 'interior-plasticos-ar',
    recommendedSoil: 'heavy',
  },
  {
    id: 'estofado-encardido',
    symptom: 'Manchas de café, refrigerante ou suor em bancos de tecido e carpetes',
    area: 'Vapor & Extratora',
    keywords: ['cafe', 'refrigerante', 'estofado', 'tecido', 'carpete', 'extratora', 'extractus'],
    primaryProduct: 'Extractus',
    secondaryProduct: 'Bactran (pré-tratamento orgânico)',
    phLabel: '🔵 Alcalino (Baixa Espuma)',
    dilution: '1:10 (pesada) a 1:20 (leve)',
    imagePath: '/imagens/extractus.png',
    quickSolution: 'Pulverize Extractus sobre o tecido, agite com escova macia/rotativa e faça a extração enxaguando apenas com água limpa no tanque da extratora.',
    avoidNote: 'Nunca coloque shampoo espumante comum dentro da extratora.',
    relatedProcedureId: 'vapor-e-extratora',
    recommendedSoil: 'heavy',
  },
  {
    id: 'insetos-barro',
    symptom: 'Insetos grudados no para-choque ou barro pesado na caixa de roda',
    area: 'Lataria / Pré-lavagem',
    keywords: ['insetos', 'mosquito', 'barro', 'lama', 'pre-lavagem', 'v-mol', 'impact'],
    primaryProduct: 'V-Mol',
    secondaryProduct: 'Impact (barro/graxa extrema)',
    phLabel: '🔵 pH Alcalino',
    dilution: '1:10 a 1:50',
    imagePath: '/imagens/v-mol.webp',
    quickSolution: 'Bata V-Mol na Snow Foam sobre o carro seco e frio, aguarde 2–3 minutos para amolecer insetos e barro, enxágue bem e só então esfregue com V-Floc.',
    avoidNote: 'Nunca passe luva de microfibra antes do enxágue de pré-lavagem.',
    relatedProcedureId: 'lataria-lavagem',
    recommendedSoil: 'heavy',
  },
  {
    id: 'teto-manchado',
    symptom: 'Manchas de mão, gordura ou poeira no forro de teto',
    area: 'Teto / Interior',
    keywords: ['teto', 'forro', 'descolar', 'mancha teto', 'sintra fast', 'sintra pro'],
    primaryProduct: 'Sintra Pro',
    secondaryProduct: 'Sintra Fast (manutenção)',
    phLabel: '🔵 Alcalino Suave',
    dilution: '1:10 (Sintra Pro)',
    imagePath: '/imagens/sintra-pro.png',
    quickSolution: 'Borrife Sintra na microfibra limpa (ou pulverização ultra fina), passe suavemente em um único sentido e seque com pano seco logo atrás.',
    avoidNote: 'NUNCA encharque o forro do teto nem use jato da extratora — a cola solta e o teto cai.',
    relatedProcedureId: 'vapor-e-extratora',
    recommendedSoil: 'light',
  },
  {
    id: 'motor-graxa',
    symptom: 'Óleo seco, graxa e poeira incrustada no cofre do motor',
    area: 'Motor',
    keywords: ['graxa', 'oleo', 'motor sujo', 'cofre', 'moto-v', 'verniz de motor'],
    primaryProduct: 'Moto-V',
    secondaryProduct: 'Verniz de Motor (acabamento)',
    phLabel: '🔵 Alcalino Desengraxante',
    dilution: '1:1 a 1:5',
    imagePath: '/imagens/moto-v.png',
    quickSolution: 'Com motor frio e módulos isolados, aplique Moto-V, agite com pincéis de cerdas médias/longas, enxágue com névoa suave, seque e proteja com Verniz de Motor.',
    avoidNote: 'Jamais direcione jato forte de alta pressão no alternador, chicotes ou módulos.',
    relatedProcedureId: 'motor-detalhamento',
    recommendedSoil: 'heavy',
  },
];

// 6. GUIA DE BICOS, PINCÉIS E MICROFIBRAS
export interface MicrofiberColorRule {
  id: string;
  colorName: string;
  swatchClass: string;
  zone: string;
  recommendedGsm: string;
  weaveType: string;
  rule: string;
}

export const MICROFIBER_COLOR_RULES: MicrofiberColorRule[] = [
  {
    id: 'mf-blue',
    colorName: 'Azul / Cinza Claro',
    swatchClass: 'bg-blue-500',
    zone: 'Vidros e Espelhos',
    recommendedGsm: '250–320 GSM',
    weaveType: 'Trama Lisa / Waffle (Zero Fiapo)',
    rule: 'Exclusivo para Glazy e acabamento de vidros. Nunca usar com cera ou silicone para não engordurar o para-brisa.',
  },
  {
    id: 'mf-green',
    colorName: 'Verde / Amarelo',
    swatchClass: 'bg-emerald-500',
    zone: 'Lataria, Secagem e Lustro de Ceras',
    recommendedGsm: '380–600+ GSM',
    weaveType: 'Felpuda Sem Costura (Corte a Laser)',
    rule: 'Super macia para contato com verniz. Lavar separadamente com sabão neutro e nunca usar amaciante.',
  },
  {
    id: 'mf-purple',
    colorName: 'Roxo / Laranja',
    swatchClass: 'bg-purple-500',
    zone: 'Interior, Painel, Couro e Teto',
    recommendedGsm: '300–380 GSM',
    weaveType: 'Pelo Curto / Médio',
    rule: 'Ideal para remover excesso de Sintra, Higicouro e Intense sem soltar fiapos no painel e telas.',
  },
  {
    id: 'mf-black',
    colorName: 'Preto / Vermelho',
    swatchClass: 'bg-zinc-700 border border-red-500/70',
    zone: 'Rodas, Motor, Dobradiças e Escapamento',
    recommendedGsm: '250–320 GSM',
    weaveType: 'Uso Pesado / Descontaminado Separado',
    rule: 'Área de graxa, fuligem ferrosa e areia. Jamais misturar na lavagem com panos de pintura.',
  },
];

export interface BrushBristleGuide {
  id: string;
  type: string;
  softness: string;
  whereToUse: string;
  avoid: string;
  accentClass: string;
}

export const BRUSH_BRISTLE_GUIDES: BrushBristleGuide[] = [
  {
    id: 'bristle-ultrasoft',
    type: 'Cerdas Ultramacias (Sintéticas Finas)',
    softness: 'Nível 1 · Delicada',
    whereToUse: 'Black Piano, emblemas, telas multimídia, saídas de ar e colunas externas em verniz.',
    avoid: 'Graxa pesada ou pneus (estraga rapidamente as pontas finas).',
    accentClass: 'text-emerald-400',
  },
  {
    id: 'bristle-horsehair',
    type: 'Crina de Cavalo / Cerdas Naturais',
    softness: 'Nível 2 · Macia Estruturada',
    whereToUse: 'Bancos de couro (com Higicouro), costuras, volantes e alcântara com toque leve.',
    avoid: 'Produtos ácidos fortes ou imersão prolongada em desengraxantes alcalinos.',
    accentClass: 'text-blue-400',
  },
  {
    id: 'bristle-medium',
    type: 'Nylon / Cerdas Médias (Uso Externo)',
    softness: 'Nível 3 · Intermediária',
    whereToUse: 'Cofre do motor, grades frontais, dobradiças de porta, parafusos de roda e cantos de placa.',
    avoid: 'Pintura lisa, Black Piano e telas internas (causa microrriscos).',
    accentClass: 'text-amber-400',
  },
  {
    id: 'bristle-stiff',
    type: 'Polipropileno / Cerdas Duras',
    softness: 'Nível 4 · Pesada',
    whereToUse: 'Lateral de pneus (com Delet), caixas de roda plásticas, tapetes de borracha e chassi.',
    avoid: 'Lataria, rodas pintadas/diamantadas, tecidos delicados e couro.',
    accentClass: 'text-red-400',
  },
];

export interface NozzleDegreeGuide {
  degree: string;
  colorName: string;
  swatchClass: string;
  safety: 'Proibido' | 'Cuidado' | 'Ideal' | 'Suave' | 'Espuma';
  bestUse: string;
  distanceTip: string;
}

export const NOZZLE_DEGREE_GUIDES: NozzleDegreeGuide[] = [
  {
    degree: '0°',
    colorName: 'Vermelho (Jato Concentrado)',
    swatchClass: 'bg-red-600',
    safety: 'Proibido',
    bestUse: 'NUNCA usar em veículos! Arranca verniz, corta borrachas de pneu e danifica vedações.',
    distanceTip: 'Uso exclusivo para pisos de concreto na garagem.',
  },
  {
    degree: '15°',
    colorName: 'Amarelo (Corte Focado)',
    swatchClass: 'bg-amber-400',
    safety: 'Cuidado',
    bestUse: 'Apenas para barro incrustado em caixa de roda, chassi metálico e pneus grossos.',
    distanceTip: 'Manter no mínimo 40–50 cm de distância. Evitar pintura.',
  },
  {
    degree: '25°',
    colorName: 'Verde (Padrão Ouro Automotivo)',
    swatchClass: 'bg-emerald-500',
    safety: 'Ideal',
    bestUse: 'Bico principal para pré-lavagem, enxágue seguro da lataria, rodas e remoção de espuma.',
    distanceTip: 'Trabalhe a 30–40 cm da superfície com movimentos contínuos.',
  },
  {
    degree: '40°',
    colorName: 'Branco (Leque Aberto Suave)',
    swatchClass: 'bg-zinc-200',
    safety: 'Suave',
    bestUse: 'Pinturas sensíveis/vitrificadas, enxágue suave no motor, vidros, capotas e acabamento final.',
    distanceTip: 'Segurança máxima a 25–35 cm sem agredir borrachas ou emblemas.',
  },
  {
    degree: '65°',
    colorName: 'Preto (Baixa Pressão / Sabão)',
    swatchClass: 'bg-zinc-800 border border-zinc-500',
    safety: 'Espuma',
    bestUse: 'Aplicação de pré-lavagem de baixa pressão ou enxágue ultra suave sem névoa agressiva.',
    distanceTip: 'Ideal para molhar áreas delicadas antes da agitação.',
  },
];

// 7. SELETOR DE PROTEÇÃO E DURABILIDADE
export type ProtectionCategory = 'Todos' | 'Cera' | 'Selante' | 'Vitrificador';

export interface ProtectionOption {
  id: string;
  name: string;
  category: Exclude<ProtectionCategory, 'Todos'>;
  baseChemistry: string;
  durabilityLabel: string;
  durabilityMonths: number;
  glossScore: number; // 1..100
  hydrophobicityScore: number; // 1..100
  easeOfUseScore: number; // 1..100
  cureTime: string;
  imagePath: string;
  bestFor: string;
  maintenanceTip: string;
}

export const PROTECTION_OPTIONS: ProtectionOption[] = [
  {
    id: 'native-spray',
    name: 'Native Spray Wax',
    category: 'Cera',
    baseChemistry: 'Carnaúba Cearense Tipo 1',
    durabilityLabel: 'Até 30 dias',
    durabilityMonths: 1,
    glossScore: 88,
    hydrophobicityScore: 72,
    easeOfUseScore: 98,
    cureTime: 'Imediata (lustro na hora)',
    imagePath: '/imagens/native-spray-wax.png',
    bestFor: 'Brilho quente instantâneo pós-lavagem de manutenção rápida.',
    maintenanceTip: 'Lavar com V-Floc (pH neutro) para preservar a camada.',
  },
  {
    id: 'spell',
    name: 'Spell (Selante Rápido)',
    category: 'Selante',
    baseChemistry: 'Polímeros Hidrofóbicos / SiO2',
    durabilityLabel: '45 a 60 dias',
    durabilityMonths: 2,
    glossScore: 84,
    hydrophobicityScore: 86,
    easeOfUseScore: 96,
    cureTime: 'Ativa com o jato de água',
    imagePath: '/imagens/spell.png',
    bestFor: 'Proteção ultra rápida com o carro ainda molhado (borrifou, bateu água, protegeu).',
    maintenanceTip: 'Excelente para lavagens rápidas com alto volume de carros.',
  },
  {
    id: 'blend-spray',
    name: 'Blend Ceramic & Carnauba Spray',
    category: 'Cera',
    baseChemistry: 'Híbrida SiO2 + Carnaúba',
    durabilityLabel: 'Até 4 meses',
    durabilityMonths: 4,
    glossScore: 91,
    hydrophobicityScore: 88,
    easeOfUseScore: 94,
    cureTime: 'Toque imediato / cura total 4h',
    imagePath: '/imagens/blend-spray-wax.png',
    bestFor: 'Equilíbrio perfeito entre brilho quente, toque aveludado e facilidade de aplicação.',
    maintenanceTip: 'Também atua como manutenção periódica de vitrificadores.',
  },
  {
    id: 'blend-pasta',
    name: 'Blend Ceramic & Carnauba Pasta',
    category: 'Cera',
    baseChemistry: 'Híbrida SiO2 + Carnaúba Pasta',
    durabilityLabel: 'Até 7 meses',
    durabilityMonths: 7,
    glossScore: 95,
    hydrophobicityScore: 91,
    easeOfUseScore: 80,
    cureTime: '5–10 min para lustro',
    imagePath: '/imagens/blend-pasta.png',
    bestFor: 'Quem busca brilho profundo de vitrine com resistência superior a lavagens.',
    maintenanceTip: 'Aplicar camada ultra fina com aplicador de espuma na sombra.',
  },
  {
    id: 'synergy-paint',
    name: 'Sinergy Paint (Spray Coating)',
    category: 'Selante',
    baseChemistry: 'Carbosiloxy + SiO2 (Nanotecnologia)',
    durabilityLabel: 'Até 12 meses',
    durabilityMonths: 12,
    glossScore: 94,
    hydrophobicityScore: 95,
    easeOfUseScore: 86,
    cureTime: 'Cura parcial 1h / total 24h',
    imagePath: '/imagens/synergy-paint.png',
    bestFor: 'Proteção semi-cerâmica em spray com altíssima repelência e resistência química.',
    maintenanceTip: 'Descontaminar e limpar com IPA antes de aplicar para máxima ancoragem.',
  },
  {
    id: 'v-paint',
    name: 'V-Paint (Vitrificador SiO2)',
    category: 'Vitrificador',
    baseChemistry: 'Revestimento Cerâmico SiO2 Puro',
    durabilityLabel: 'Até 3 anos',
    durabilityMonths: 36,
    glossScore: 98,
    hydrophobicityScore: 99,
    easeOfUseScore: 55,
    cureTime: 'Cura parcial 6h / total 72h',
    imagePath: '/imagens/v-paint.png',
    bestFor: 'Blindagem estética definitiva contra UV, seiva, fezes de pássaros e lavagens.',
    maintenanceTip: 'Exige descontaminação completa, polimento prévio e ambiente controlado sem poeira.',
  },
];

// 8. SIMULADOR DE COMBOS DE LAVAGEM
export interface WashComboTier {
  id: 'simples' | 'detalhada-motor' | 'higienizacao-interna';
  name: string;
  tagline: string;
  baseMinutes: number;
  suvMultiplier: number;
  soilPreset: SoilLevel;
  procedureIds: string[];
  includedSteps: string[];
  vonixxProducts: string[];
  keyEquipments: string[];
  dilutionNote: string;
}

export const WASH_COMBOS: WashComboTier[] = [
  {
    id: 'simples',
    name: 'Lavagem Simples (Manutenção)',
    tagline: 'Ideal para carros com sujeira leve semanal — foco em brilho rápido e zero risco.',
    baseMinutes: 55,
    suvMultiplier: 1.25,
    soilPreset: 'light',
    procedureIds: ['rodas-caixa-chassi', 'lataria-lavagem', 'vidros-chuva-acida', 'protecao-brilho'],
    includedSteps: [
      'Limpeza leve das rodas e pneus com Vexus',
      'Pré-lavagem e esfregação 2 baldes com V-Floc (pH neutro)',
      'Secagem com toalha de microfibra de alta gramatura',
      'Limpeza externa de vidros com Glazy',
      'Proteção rápida com Blend Spray Wax ou Native + Shiny nos pneus',
    ],
    vonixxProducts: ['Vexus', 'V-Floc', 'Glazy', 'Blend Spray Wax', 'Shiny'],
    keyEquipments: ['Snow Foam', '2 baldes com separador', 'Luva de microfibra', 'Toalha de secagem', 'Pincel de detalhamento'],
    dilutionNote: '1 L de Snow Foam com V-Floc (1:20 = 50 ml produto + 950 ml água) atende um hatch/sedan completo.',
  },
  {
    id: 'detalhada-motor',
    name: 'Lavagem Detalhada com Motor',
    tagline: 'Protocolo técnico completo: cofre do motor, descontaminação ferrosa/piche e proteção prolongada.',
    baseMinutes: 165,
    suvMultiplier: 1.3,
    soilPreset: 'heavy',
    procedureIds: ['motor-detalhamento', 'rodas-caixa-chassi', 'lataria-lavagem', 'vidros-chuva-acida', 'protecao-brilho', 'sos-manchas-problemas'],
    includedSteps: [
      'Isolamento elétrico e limpeza técnica do motor (Moto-V + Verniz de Motor)',
      'Limpeza pesada de caixa de roda (Impact), pneus (Delet) e fuligem ferrosa (Izer)',
      'Pré-lavagem alcalina com V-Mol na Snow Foam sobre carro seco',
      'Esfregação segura com V-Floc + remoção de piche com Strike',
      'Remoção de chuva ácida dos vidros com Prizm (se necessário) + Glazy',
      'Selagem de longa duração com Blend Pasta ou Spell + Ecoblack e Shiny',
    ],
    vonixxProducts: ['Moto-V', 'Verniz de Motor', 'Impact', 'Delet', 'Izer', 'V-Mol', 'V-Floc', 'Strike', 'Blend Pasta', 'Ecoblack', 'Shiny'],
    keyEquipments: ['Lavadora alta pressão (bico 25°/40°)', 'Snow Foam', 'Escova caixa de roda cabo longo', 'Escova cerdas duras pneus', 'Pincéis cerdas médias e ultramacias'],
    dilutionNote: 'Separe 1 L de V-Mol (1:20), 1 L de Impact (1:10) para caixas/motor e 500 ml de Moto-V (1:3).',
  },
  {
    id: 'higienizacao-interna',
    name: 'Higienização Interna Completa',
    tagline: 'Restauração do habitáculo: teto seguro, extração de bancos, tratamento de couro e ar-condicionado.',
    baseMinutes: 210,
    suvMultiplier: 1.35,
    soilPreset: 'heavy',
    procedureIds: ['interior-plasticos-ar', 'bancos-de-couro', 'vapor-e-extratora', 'vidros-chuva-acida'],
    includedSteps: [
      'Aspiração detalhada de carpetes, trilhos de banco e porta-malas',
      'Limpeza controlada do forro de teto com Sintra Pro em microfibra úmida (sem encharcar)',
      'Higienização de painel, consoles e plásticos com Sintra Pro + acabamento fosco Intense',
      'Bancos de tecido: pré-tratamento Bactran + Extractus + extratora (ou Couro: Higicouro + Hidracouro)',
      'Desinfecção dos dutos e remoção de odores com Sanitize no ar-condicionado',
      'Limpeza interna de vidros com Glazy (microfibra azul exclusiva)',
    ],
    vonixxProducts: ['Sintra Pro', 'Intense', 'Extractus', 'Bactran', 'Higicouro', 'Hidracouro', 'Sanitize', 'Glazy'],
    keyEquipments: ['Extratora profissional', 'Escova rotativa macia', 'Escova crina de cavalo', 'Pincel cerdas ultramacias', 'Microfibras roxas e azuis'],
    dilutionNote: 'Prepare 1 L de Sintra Pro (1:10 = 100 ml + 900 ml água) e 1 L de Extractus (1:10 ou 1:20).',
  },
];

// 9. GLOSSÁRIO RÁPIDO DA ESTÉTICA AUTOMOTIVA
export type GlossaryCategory = 'Todos' | 'Química & pH' | 'Lavagem' | 'Proteção' | 'Defeitos & Técnicas';

export interface GlossaryTerm {
  id: string;
  term: string;
  category: Exclude<GlossaryCategory, 'Todos'>;
  shortDef: string;
  practicalTip: string;
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'snow-foam',
    term: 'Snow Foam (Canhão de Espuma)',
    category: 'Lavagem',
    shortDef: 'Acessório acoplado à lavadora de alta pressão que mistura shampoo e ar, criando espuma densa (efeito neve) que encapsula e amolece a sujeira sem toque mecânico.',
    practicalTip: 'Use com V-Mol na pré-lavagem (sujeira pesada) ou V-Floc (1:20) na manutenção.',
  },
  {
    id: 'apc',
    term: 'APC (All Purpose Cleaner)',
    category: 'Química & pH',
    shortDef: 'Limpador multiuso concentrado capaz de limpar diferentes superfícies conforme a diluição escolhida (painéis, plásticos, motores, tecidos).',
    practicalTip: 'Na linha Vonixx, Sintra Pro é o APC bactericida interno e Impact é o flotador multiuso pesado.',
  },
  {
    id: 'clay-bar',
    term: 'Clay Bar (Barra Descontaminante)',
    category: 'Lavagem',
    shortDef: 'Massa sintética que desliza sobre a pintura lubrificada para arrancar contaminantes ásperos presos no verniz (névoa de tinta, seiva, poluição industrial).',
    practicalTip: 'Sempre use com lubrificante (ex: V-Lub ou V-Floc bem diluído) para não gerar marcas (marring).',
  },
  {
    id: 'ph',
    term: 'Escala de pH (Neutro, Alcalino e Ácido)',
    category: 'Química & pH',
    shortDef: 'Mede de 0 a 14 o poder químico: Ácido (0–6) remove minerais/chuva ácida; Neutro (7) limpa preservando ceras/couro; Alcalino (8–14) quebra gorduras, barro e insetos.',
    practicalTip: 'Nunca use pH ácido ou alcalino forte sem necessidade — comece sempre pelo mais seguro.',
  },
  {
    id: 'sio2',
    term: 'SiO2 (Dióxido de Silício)',
    category: 'Proteção',
    shortDef: 'Composto cerâmico presente em ceras híbridas (Blend), selantes (Synergy) e vitrificadores (V-Paint) que cria barreira química, brilho vítreo e forte repelência à água.',
    practicalTip: 'Quanto maior a concentração de SiO2, maior a durabilidade e mais rigoroso o preparo prévio.',
  },
  {
    id: 'swirls',
    term: 'Swirls (Teia de Aranha)',
    category: 'Defeitos & Técnicas',
    shortDef: 'Centenas de microrriscos circulares no verniz visíveis sob o sol ou luz de inspeção, causados por lavagens com esponja áspera, pano sujo ou esfregar barro seco.',
    practicalTip: 'Previna fazendo pré-lavagem com Snow Foam + método dos 2 baldes + luva de microfibra.',
  },
  {
    id: 'descontaminacao-ferrosa',
    term: 'Descontaminação Ferrosa',
    category: 'Lavagem',
    shortDef: 'Processo químico (com Izer) que dissolve partículas microscópicas de ferro das pastilhas de freio cravadas nas rodas e lataria, reagindo em cor roxa.',
    practicalTip: 'Faça sempre na sombra com as rodas frias e enxágue antes do produto secar.',
  },
  {
    id: 'hidrofobia',
    term: 'Hidrofobia (Beading e Sheeting)',
    category: 'Proteção',
    shortDef: 'Capacidade da superfície protegida de repelir água em gotas redondas (beading) ou escorrer em lençol contínuo (sheeting), facilitando a secagem e evitando sujeira.',
    practicalTip: 'Quando a água para de formar gotas, é sinal de que a cera/selante precisa de reaplicação.',
  },
  {
    id: 'dois-baldes',
    term: 'Método dos Dois Baldes (Grit Guard)',
    category: 'Lavagem',
    shortDef: 'Técnica de usar um balde com água + shampoo (V-Floc) e outro só com água limpa e grade separadora no fundo para enxaguar a luva antes de voltar à pintura.',
    practicalTip: 'Reduz em mais de 80% o risco de arrastar grãos de areia pela lataria.',
  },
  {
    id: 'gsm',
    term: 'GSM (Gramatura da Microfibra)',
    category: 'Lavagem',
    shortDef: 'Indica gramas por metro quadrado do pano. GSM baixo (250–320) serve para vidros e remoção de excessos; GSM alto (400–600+) serve para secagem e lustro seguro na pintura.',
    practicalTip: 'Nunca lave microfibras com amaciante — ele entope as fibras e tira o poder de absorção.',
  },
  {
    id: 'flash-time',
    term: 'Tempo de Cura / Flash Time',
    category: 'Proteção',
    shortDef: 'Intervalo necessário entre aplicar uma cera/vitrificador e o momento exato de remover o excesso com microfibra, além das horas até poder molhar o veículo.',
    practicalTip: 'Respeitar o tempo de cura evita manchas opacas e garante a durabilidade prometida.',
  },
  {
    id: 'black-piano',
    term: 'Black Piano (Acabamento Alto Brilho)',
    category: 'Defeitos & Técnicas',
    shortDef: 'Plástico acrílico preto brilhante encontrado em colunas de porta e consoles centrais. Risca com extrema facilidade ao toque de pincéis duros ou panos secos.',
    practicalTip: 'Use exclusivamente pincel de cerdas ultramacias e microfibra nova com lubrificação.',
  },
  {
    id: 'extratora',
    term: 'Extração (Extratora de Estofados)',
    category: 'Lavagem',
    shortDef: 'Máquina que injeta água limpa sob pressão controlada no tecido e aspira simultaneamente a sujeira solta pelo detergente de baixa espumação (Extractus).',
    practicalTip: 'Faça passadas finais apenas aspirando (sem injetar água) para acelerar a secagem do banco.',
  },
  {
    id: 'chuva-acida',
    term: 'Chuva Ácida / Water Spot',
    category: 'Defeitos & Técnicas',
    shortDef: 'Manchas esbranquiçadas de minerais e poluentes que secam sob o sol nos vidros e verniz, não saindo com lavagem comum.',
    practicalTip: 'Nos vidros, remova com Prizm respeitando o limite de 40s e nunca nos retrovisores.',
  },
];

// 10. INSPEÇÃO DE ENTRADA (MAPA DE AVARIAS)
export type DamageTypeId = 'risco' | 'amassado' | 'trinca' | 'mancha' | 'falta';

export interface DamageTypeMeta {
  id: DamageTypeId;
  label: string;
  shortCode: string;
  colorHex: string;
  badgeClass: string;
}

export const DAMAGE_TYPES: DamageTypeMeta[] = [
  { id: 'risco', label: 'Risco / Arranhão', shortCode: 'R', colorHex: '#ef4444', badgeClass: 'bg-red-500 text-white' },
  { id: 'amassado', label: 'Amassado / Mossas', shortCode: 'A', colorHex: '#f59e0b', badgeClass: 'bg-amber-500 text-zinc-950' },
  { id: 'trinca', label: 'Trinca / Vidro', shortCode: 'T', colorHex: '#3b82f6', badgeClass: 'bg-blue-500 text-white' },
  { id: 'mancha', label: 'Mancha / Verniz Queimado', shortCode: 'M', colorHex: '#a855f7', badgeClass: 'bg-purple-500 text-white' },
  { id: 'falta', label: 'Peça Solta / Faltando', shortCode: 'P', colorHex: '#ec4899', badgeClass: 'bg-pink-500 text-white' },
];

export interface DamagePin {
  id: string;
  number: number;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  zoneLabel: string;
  type: DamageTypeId;
  note: string;
}

export interface InspectionMeta {
  vehicleModel: string;
  plate: string;
  clientName: string;
}

// 11. GUIA DE EPIs E PRIMEIROS SOCORROS
export interface EpiRule {
  id: string;
  category: string;
  products: string;
  gloves: 'Obrigatório' | 'Recomendado';
  goggles: 'Obrigatório' | 'Recomendado';
  mask: 'Obrigatório' | 'Recomendado' | 'Opcional';
  reason: string;
}

export const EPI_RULES: EpiRule[] = [
  {
    id: 'epi-acidos',
    category: 'Produtos Ácidos (Chuva Ácida / Desincrustantes)',
    products: 'Prizm, Alumax',
    gloves: 'Obrigatório',
    goggles: 'Obrigatório',
    mask: 'Obrigatório',
    reason: 'Químicos corrosivos causam queimadura química rápida na pele e lesão ocular severa em respingos.',
  },
  {
    id: 'epi-alcalinos-fortes',
    category: 'Alcalinos Fortes / Desengraxantes Pesados',
    products: 'Removex, Impact, Delet, Moto-V, V-Mol (concentrado)',
    gloves: 'Obrigatório',
    goggles: 'Obrigatório',
    mask: 'Recomendado',
    reason: 'Alcalinidade alta remove a proteção natural da pele e provoca ardência intensa nos olhos e vias aéreas.',
  },
  {
    id: 'epi-solventes-ferroso',
    category: 'Solventes, Descontaminante Ferroso e Vitrificadores',
    products: 'Strike, Izer, V-Paint, Synergy',
    gloves: 'Obrigatório',
    goggles: 'Recomendado',
    mask: 'Obrigatório',
    reason: 'Emitem vapores orgânicos/enxofre que causam dor de cabeça ou irritação se inalados em ambiente fechado.',
  },
  {
    id: 'epi-internos',
    category: 'Higienizadores Internos & Bactericidas',
    products: 'Sintra Pro, Extractus, Bactran, Sanitize',
    gloves: 'Obrigatório',
    goggles: 'Recomendado',
    mask: 'Recomendado',
    reason: 'Pulverização dentro do habitáculo fechado aumenta a inalação de névoa química e contato prolongado.',
  },
  {
    id: 'epi-neutros',
    category: 'Shampoos Neutros, Ceras e Condicionadores',
    products: 'V-Floc, Glazy, Higicouro, Hidracouro, Blend, Native, Shiny',
    gloves: 'Recomendado',
    goggles: 'Recomendado',
    mask: 'Opcional',
    reason: 'Baixo risco químico, mas luva nitrílica protege as mãos do ressecamento diário e evita contaminar a pintura com suor/oleosidade.',
  },
];

export interface FirstAidProtocol {
  id: string;
  emergency: string;
  urgency: 'Crítico' | 'Imediato';
  steps: string[];
  neverDo: string;
}

export const FIRST_AID_PROTOCOLS: FirstAidProtocol[] = [
  {
    id: 'aid-eyes',
    emergency: 'Respingo nos Olhos',
    urgency: 'Crítico',
    steps: [
      'Lave imediatamente em água corrente limpa por pelo menos 15 minutos mantendo as pálpebras abertas.',
      'Remova lentes de contato se for fácil e continue enxaguando.',
      'Procure atendimento médico oftalmológico levando o rótulo ou foto da FISPQ do produto.',
    ],
    neverDo: 'NUNCA esfregue os olhos nem pingue colírios caseiros ou leite.',
  },
  {
    id: 'aid-skin',
    emergency: 'Contato Prolongado ou Queimadura na Pele',
    urgency: 'Imediato',
    steps: [
      'Retire imediatamente luvas, relógios ou roupas atingidas pelo produto.',
      'Lave a região abundantemente com água corrente fria e sabão neutro por 10–15 minutos.',
      'Se houver vermelhidão persistente, bolhas ou ardor (especialmente após Prizm), procure avaliação médica.',
    ],
    neverDo: 'NUNCA aplique alcalino sobre ácido (ou vice-versa) na pele para tentar "neutralizar".',
  },
  {
    id: 'aid-inhalation',
    emergency: 'Inalação de Vapores / Névoa Química',
    urgency: 'Imediato',
    steps: [
      'Retire a pessoa imediatamente do box/interior do veículo para local aberto e ventilado.',
      'Afrouxe roupas apertadas e mantenha em repouso sentado.',
      'Se houver falta de ar, tontura ou tosse persistente, encaminhe ao pronto-socorro.',
    ],
    neverDo: 'NUNCA continue trabalhando em garagem sem ventilação ao aplicar Prizm, Strike ou Vitrificadores.',
  },
  {
    id: 'aid-ingestion',
    emergency: 'Ingestão Acidental',
    urgency: 'Crítico',
    steps: [
      'Enxágue a boca com água (sem engolir) se a pessoa estiver consciente.',
      'Ligue imediatamente para o SAMU (192) ou Disque-Intoxicação ANVISA / CEATOX (0800 722 6001).',
      'Tenha o frasco do produto em mãos para informar a composição exata ao médico.',
    ],
    neverDo: 'NUNCA provoque vômito — ácidos, alcalinos e solventes queimam o esôfago duas vezes.',
  },
];

// 12. TABELA DE COMPATIBILIDADE DE SUPERFÍCIES ("PODE / NÃO PODE")
export type CompatibilityStatus = 'pode' | 'cuidado' | 'proibido';

export interface SurfaceCompatibilityCell {
  status: CompatibilityStatus;
  note: string;
}

export interface SurfaceColumn {
  id: string;
  label: string;
}

export interface ProductCompatibilityRow {
  productId: string;
  productName: string;
  phLabel: string;
  cells: Record<string, SurfaceCompatibilityCell>;
}

export const COMPATIBILITY_SURFACES: SurfaceColumn[] = [
  { id: 'black-piano', label: 'Black Piano' },
  { id: 'telas', label: 'Telas / Multimídia' },
  { id: 'cromados', label: 'Cromados / Alumínio' },
  { id: 'alcantara', label: 'Alcântara' },
  { id: 'rodas-diamantadas', label: 'Roda Diamantada s/ Verniz' },
  { id: 'couro', label: 'Couro' },
  { id: 'retrovisores', label: 'Retrovisores' },
];

export const COMPATIBILITY_MATRIX: ProductCompatibilityRow[] = [
  {
    productId: 'v-floc',
    productName: 'V-Floc',
    phLabel: '🟢 Neutro',
    cells: {
      'black-piano': { status: 'pode', note: 'Seguro com luva de microfibra ou pincel ultramacio.' },
      telas: { status: 'proibido', note: 'Não é produto para telas internas; use microfibra seca ou limpa-telas.' },
      cromados: { status: 'pode', note: 'pH neutro preserva totalmente o brilho dos cromados.' },
      alcantara: { status: 'proibido', note: 'Uso externo; não aplicar em tecidos internos.' },
      'rodas-diamantadas': { status: 'pode', note: 'Totalmente seguro na limpeza de manutenção.' },
      couro: { status: 'proibido', note: 'Shampoo externo; use Higicouro no couro.' },
      retrovisores: { status: 'pode', note: 'Seguro durante a lavagem externa.' },
    },
  },
  {
    productId: 'prizm',
    productName: 'Prizm',
    phLabel: '🔴 Ácido',
    cells: {
      'black-piano': { status: 'proibido', note: 'Ácido queima e deixa o Black Piano esbranquiçado permanentemente.' },
      telas: { status: 'proibido', note: 'Destrói instantaneamente a camada antirreflexo da tela.' },
      cromados: { status: 'proibido', note: 'Mancha e oxida frisos cromados e alumínio.' },
      alcantara: { status: 'proibido', note: 'Corrosivo para tecidos e fibras.' },
      'rodas-diamantadas': { status: 'proibido', note: 'Mancha imediatamente alumínio exposto.' },
      couro: { status: 'proibido', note: 'Queima o revestimento do couro.' },
      retrovisores: { status: 'proibido', note: 'PROIBIDO em espelhos retrovisores — ataca a película espelhada!' },
    },
  },
  {
    productId: 'removex',
    productName: 'Removex / Impact',
    phLabel: '🔵 Alcalino Forte',
    cells: {
      'black-piano': { status: 'proibido', note: 'Alcalino forte pode opacar e manchar o Black Piano.' },
      telas: { status: 'proibido', note: 'Risco grave de dano à película da tela multimídia.' },
      cromados: { status: 'cuidado', note: 'Apenas bem diluído (1:20+), frio e enxágue imediato na sombra.' },
      alcantara: { status: 'proibido', note: 'Agressivo demais para fibra de alcântara.' },
      'rodas-diamantadas': { status: 'proibido', note: 'Mancha rodas diamantadas sem verniz ou quentes.' },
      couro: { status: 'proibido', note: 'Resseca e remove a pigmentação do couro.' },
      retrovisores: { status: 'cuidado', note: 'Evitar escorrer; enxaguar imediatamente se atingir a carcaça.' },
    },
  },
  {
    productId: 'izer',
    productName: 'Izer',
    phLabel: '🟢 Neutro Ferroso',
    cells: {
      'black-piano': { status: 'cuidado', note: 'Apenas se necessário na sombra sem secar e enxágue imediato.' },
      telas: { status: 'proibido', note: 'Uso estritamente externo.' },
      cromados: { status: 'cuidado', note: 'Seguro em verniz bom, mas testar antes em alumínio bruto sem verniz.' },
      alcantara: { status: 'proibido', note: 'Uso estritamente externo.' },
      'rodas-diamantadas': { status: 'cuidado', note: 'Somente fria, na sombra, sem deixar secar e testar ponto discreto se sem verniz.' },
      couro: { status: 'proibido', note: 'Uso estritamente externo.' },
      retrovisores: { status: 'proibido', note: 'Não aplicar sobre espelhos.' },
    },
  },
  {
    productId: 'delet',
    productName: 'Delet',
    phLabel: '🔵 Alcalino',
    cells: {
      'black-piano': { status: 'proibido', note: 'Fórmula para borrachas e pneus; mancha plásticos pintados.' },
      telas: { status: 'proibido', note: 'Uso exclusivo em pneus e borrachas.' },
      cromados: { status: 'cuidado', note: 'Se respingar na roda cromada, enxaguar rapidamente.' },
      alcantara: { status: 'proibido', note: 'Uso exclusivo em borrachas.' },
      'rodas-diamantadas': { status: 'proibido', note: 'Pode manchar rodas sem verniz se escorrer e secar.' },
      couro: { status: 'proibido', note: 'Danifica o couro; use Higicouro.' },
      retrovisores: { status: 'proibido', note: 'Não usar em espelhos.' },
    },
  },
  {
    productId: 'sintra-pro',
    productName: 'Sintra Pro / Fast',
    phLabel: '🔵 Alcalino Suave',
    cells: {
      'black-piano': { status: 'cuidado', note: 'Diluído (1:10 ou Fast), borrifado na microfibra ultramacia, nunca seco.' },
      telas: { status: 'cuidado', note: 'Sintra Fast levemente umedecido na microfibra (NUNCA borrifar direto na tela).' },
      cromados: { status: 'pode', note: 'Seguro em frisos internos diluído 1:10.' },
      alcantara: { status: 'cuidado', note: 'Diluído 1:20 na microfibra úmida com toque ultra leve sem encharcar.' },
      'rodas-diamantadas': { status: 'pode', note: 'Seguro, embora seja um limpador interno.' },
      couro: { status: 'cuidado', note: 'Apenas em sujeira pesada bem diluído (1:10) seguido de Hidracouro; prefira Higicouro.' },
      retrovisores: { status: 'pode', note: 'Seguro diluído, finalizar com pano seco ou Glazy.' },
    },
  },
  {
    productId: 'higicouro',
    productName: 'Higicouro',
    phLabel: '🟢 Neutro',
    cells: {
      'black-piano': { status: 'cuidado', note: 'Não agride, mas deixe exclusivo para couro e limpe excesso.' },
      telas: { status: 'proibido', note: 'Formulado para couro, não para telas eletrônicas.' },
      cromados: { status: 'pode', note: 'Seguro se tocar em frisos do banco.' },
      alcantara: { status: 'proibido', note: 'Para alcântara use limpador específico ou Sintra ultra diluído a úmido.' },
      'rodas-diamantadas': { status: 'proibido', note: 'Uso interno em couro.' },
      couro: { status: 'pode', note: 'Produto ideal! Limpa gordura mantendo a maciez original.' },
      retrovisores: { status: 'proibido', note: 'Uso em couro.' },
    },
  },
  {
    productId: 'strike',
    productName: 'Strike',
    phLabel: '🟢 Solvente Neutro',
    cells: {
      'black-piano': { status: 'cuidado', note: 'Apenas pontual na microfibra para tirar cola; não esfregar forte.' },
      telas: { status: 'proibido', note: 'Solvente pode danificar o revestimento da tela.' },
      cromados: { status: 'pode', note: 'Remove piche e cola de cromados com segurança; lavar após.' },
      alcantara: { status: 'proibido', note: 'Pode manchar e soltar a cola do tecido.' },
      'rodas-diamantadas': { status: 'pode', note: 'Seguro para tirar cola de chumbo/balanceamento.' },
      couro: { status: 'proibido', note: 'Solvente remove a tinta do couro.' },
      retrovisores: { status: 'cuidado', note: 'Apenas pontual no pano para cola de adesivo, sem encharcar bordas.' },
    },
  },
  {
    productId: 'glazy',
    productName: 'Glazy',
    phLabel: '🟢 Neutro',
    cells: {
      'black-piano': { status: 'pode', note: 'Excelente lubrificação e zero manchas com microfibra macia.' },
      telas: { status: 'pode', note: 'Seguro se borrifado na microfibra limpa (sem encharcar bordas).' },
      cromados: { status: 'pode', note: 'Deixa brilho limpo sem agredir.' },
      alcantara: { status: 'proibido', note: 'Produto para vidros e superfícies lisas.' },
      'rodas-diamantadas': { status: 'pode', note: 'Seguro para limpeza leve de pó.' },
      couro: { status: 'proibido', note: 'Use Higicouro no couro.' },
      retrovisores: { status: 'pode', note: 'Produto ideal para espelhos e vidros.' },
    },
  },
];

// 13. MODO QUIZ / TREINAMENTO RÁPIDO
export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topic: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'Segurança em Vidros',
    question: 'Qual cuidado é OBRIGATÓRIO ao usar o Vonixx Prizm para remover chuva ácida?',
    options: [
      'Aplicar sob o sol quente para acelerar a reação ácida',
      'Passar também nos espelhos retrovisores para ficarem cristalinos',
      'Aplicar na sombra, vidro frio, máximo 40 segundos e NUNCA nos retrovisores',
      'Deixar secar completamente antes de enxaguar',
    ],
    correctIndex: 2,
    explanation: 'O Prizm tem pH ácido forte: se secar, for usado no sol ou encostar no retrovisor, pode queimar o vidro e manchar permanentemente a película do espelho.',
  },
  {
    id: 'q2',
    topic: 'Extratora & Estofados',
    question: 'Por que NUNCA devemos usar shampoo automotivo comum (como V-Floc) dentro da extratora?',
    options: [
      'Porque o cheiro fica forte demais dentro do carro',
      'Porque o excesso de espuma invade a turbina e pode queimar o motor da extratora',
      'Porque o pH neutro não limpa nada em tecido',
      'Porque mancha o plástico do reservatório',
    ],
    correctIndex: 1,
    explanation: 'Extratoras exigem produtos de baixa espumação controlada como o Extractus. Espuma em excesso sobe pelo filtro e queima o motor de aspiração.',
  },
  {
    id: 'q3',
    topic: 'Ordem de Lavagem',
    question: 'Na sequência profissional de lavagem, o que deve ser limpo PRIMEIRO?',
    options: [
      'Lataria com cera líquida, depois rodas',
      'Vidros internos e painel, depois motor',
      'Motor (se incluído) e Rodas/Caixas de Roda, antes de lavar a lataria',
      'Secagem com toalha, depois pré-lavagem',
    ],
    correctIndex: 2,
    explanation: 'Limpar motor e rodas primeiro evita que respingos de graxa, barro e fuligem ferrosa contaminem a lataria já lavada e limpa.',
  },
  {
    id: 'q4',
    topic: 'Diluição Prática',
    question: 'Para preparar 1.000 ml (1 litro) de solução na diluição 1:10, quanto de produto e água você coloca?',
    options: [
      '10 ml de produto + 990 ml de água',
      '100 ml de produto + 900 ml de água',
      '200 ml de produto + 800 ml de água',
      '50 ml de produto + 950 ml de água',
    ],
    correctIndex: 1,
    explanation: 'Na diluição 1:10, divide-se o volume total (1.000 ml) por 10 = 100 ml de produto concentrado + 900 ml de água limpa.',
  },
  {
    id: 'q5',
    topic: 'Teto Automotivo',
    question: 'Qual é o maior erro ao higienizar o forro de teto de um veículo?',
    options: [
      'Usar microfibra limpa levemente umedecida com Sintra diluído',
      'Encharcar o teto com água ou jato da extratora, soltando a cola do forro',
      'Fazer movimentos suaves em um único sentido',
      'Secar com uma segunda microfibra limpa logo em seguida',
    ],
    correctIndex: 1,
    explanation: 'O excesso de umidade dissolve a cola que segura o tecido do forro na espuma do teto, causando o descolamento irreversível ("teto caído").',
  },
  {
    id: 'q6',
    topic: 'Pneus & Rodas',
    question: 'Qual produto Vonixx foi desenvolvido especificamente para remover o aspecto marrom/encardido de pneus e borrachas?',
    options: [
      'V-Floc',
      'Delet',
      'Glazy',
      'Native Spray Wax',
    ],
    correctIndex: 1,
    explanation: 'O Delet é um limpador alcalino específico para borrachas e pneus que remove sujeira pesada e resíduos antigos de pretinho, deixando o pneu pronto para o Shiny.',
  },
  {
    id: 'q7',
    topic: 'Descontaminação',
    question: 'Qual produto usar para remover respingos de piche de asfalto e cola de adesivo sem agredir o verniz?',
    options: [
      'Prizm',
      'Removex puro',
      'Strike',
      'Hidracouro',
    ],
    correctIndex: 2,
    explanation: 'O Strike é um removedor de piche e cola balanceado que dissolve o resíduo em cerca de 1 minuto sem precisar esfregar forte nem danificar a pintura.',
  },
  {
    id: 'q8',
    topic: 'Couro Automotivo',
    question: 'Qual a dupla correta para limpar e hidratar bancos de couro deixando acabamento fosco original?',
    options: [
      'Impact + Shiny',
      'Higicouro + Hidracouro',
      'Removex + Restaurax',
      'Delet + Intense',
    ],
    correctIndex: 1,
    explanation: 'O Higicouro limpa a gordura sem ressecar e o Hidracouro nutre o couro mantendo o toque macio e aspecto fosco de fábrica (sem deixar escorregadio).',
  },
  {
    id: 'q9',
    topic: 'Lavadora de Alta Pressão',
    question: 'Qual grau de bico da lavadora de alta pressão é o PADRÃO SEGURO para enxaguar a lataria do carro?',
    options: [
      '0° (Vermelho)',
      '15° (Amarelo) colado na pintura',
      '25° (Verde) ou 40° (Branco) a 30–40 cm',
      'Qualquer bico bem encostado no verniz',
    ],
    correctIndex: 2,
    explanation: 'Os bicos de 25° (verde) e 40° (branco) oferecem leque uniforme seguro para a pintura e borrachas. O bico 0° vermelho pode arrancar verniz e cortar vedações.',
  },
  {
    id: 'q10',
    topic: 'Proteção de Pintura',
    question: 'Qual a principal diferença entre a Native Spray Wax e o Synergy Paint?',
    options: [
      'Native é à base de carnaúba para brilho rápido (~30 dias); Synergy é selante spray SiO2/Carbosil de até 12 meses',
      'Synergy só pode ser usado em pneus',
      'Native dura 3 anos e Synergy dura 1 semana',
      'Ambos são shampoos de pré-lavagem',
    ],
    correctIndex: 0,
    explanation: 'A Native entrega brilho quente imediato de carnaúba por ~30 dias, enquanto o Synergy Paint forma proteção cerâmica spray de longa duração (até 12 meses).',
  },
];

// 14. CONTROLE DE ESTOQUE
export type StockStatus = 'cheio' | 'metade' | 'acabando';

// 15. TÉCNICAS & MACETES PRO (SEGREDOS DE DETAILER COM LINHA VONIXX)
export type ProTechniqueCategory =
  | 'Todos'
  | 'Vidros'
  | 'Lataria'
  | 'Rodas & Borrachas'
  | 'Interior & Couro'
  | 'Proteção & Polimento'
  | 'Manchas & SOS';

export const PRO_TECHNIQUE_CATEGORIES: ProTechniqueCategory[] = [
  'Todos',
  'Vidros',
  'Lataria',
  'Rodas & Borrachas',
  'Interior & Couro',
  'Proteção & Polimento',
  'Manchas & SOS',
];

export interface ProTechniqueItem {
  id: string;
  title: string;
  category: Exclude<ProTechniqueCategory, 'Todos'>;
  level: 'Essencial' | 'Intermediário' | 'Avançado';
  heroProduct: string;
  secondaryProduct?: string;
  imagePath: string;
  dilutionOrDose: string;
  secretHook: string;
  whyItWorks: string;
  steps: string[];
  equipments: string[];
  caution: string;
  relatedProcedureId: string;
  keywords: string[];
}

export const PRO_TECHNIQUES_LIST: ProTechniqueItem[] = [
  {
    id: 'tech-vcut-chuva-acida',
    title: 'V-Cut para Remover Chuva Ácida em Vidros e Retrovisores',
    category: 'Vidros',
    level: 'Essencial',
    heroProduct: 'V-Cut (Polidor Corte & Refino)',
    secondaryProduct: 'Glazy / Revelax',
    imagePath: '/imagens/v-cut.png',
    dilutionOrDose: '3 a 4 gotas por área de 40×40 cm',
    secretHook:
      'O V-Cut não serve só para pintura — ele remove chuva ácida e marcas d’água de vidros e, principalmente, de espelhos retrovisores sem risco de queimar!',
    whyItWorks:
      'Os abrasivos micro-estruturados do V-Cut fazem remoção mecânica controlada dos depósitos minerais calcificados sobre o vidro, substituindo ácidos agressivos em áreas proibidas como espelhos retrovisores ou quando o cliente tem medo de manchar frisos.',
    steps: [
      'Lave e seque completamente o vidro ou espelho retrovisor na sombra (peça 100% fria).',
      'Aplique 3 a 4 gotas de V-Cut em uma boina de feltro/espuma média (politriz) ou em um aplicador de microfibra/espuma firme (manual).',
      'Trabalhe em movimentos cruzados firmes (horizontal e vertical) em quadrantes de 40×40 cm até o filme ficar transparente.',
      'Remova o resíduo com microfibra limpa e finalize desengordurando com Revelax ou dando acabamento hidrofóbico com Glazy.',
    ],
    equipments: [
      'Aplicador de espuma firme ou boina de feltro/espuma',
      '2 panos de microfibra limpos (remoção e lustro)',
    ],
    caution:
      'Remove chuva ácida leve/média e calcificação com segurança, mas não remove riscos fundos no vidro. Em chuva ácida extrema no para-brisa, pode usar Prizm antes (NUNCA no retrovisor) e dar o refinamento com V-Cut.',
    relatedProcedureId: 'vidros-chuva-acida',
    keywords: ['v-cut', 'vcut', 'chuva acida', 'vidro', 'retrovisor', 'espelho', 'marca dagua', 'polimento de vidro'],
  },
  {
    id: 'tech-izer-lataria',
    title: 'Izer na Lataria Branca ou Prata (Descontaminação Ferrosa)',
    category: 'Lataria',
    level: 'Essencial',
    heroProduct: 'Izer',
    secondaryProduct: 'V-Floc',
    imagePath: '/imagens/izer.webp',
    dilutionOrDose: 'Pronto Uso (pH Neutro)',
    secretHook:
      'O Izer não é só para rodas! Borrifado em latarias brancas, prata ou cinza, ele dissolve pontinhos alaranjados de poeira de freio sem esfregar.',
    whyItWorks:
      'A poeira metálica das pastilhas de freio se crava no verniz das portas e tampa traseira e oxida virando pontinhos cor de ferrugem. O Izer reage quimicamente (fica roxo) e solta o ferro sem arranhar a pintura.',
    steps: [
      'Faça a lavagem normal do veículo com V-Floc e deixe a lataria fria na sombra.',
      'Pulverize Izer nas laterais inferiores, para-choque traseiro e tampa do porta-malas.',
      'Aguarde de 2 a 3 minutos (acompanhe no cronômetro) até os pontos reagirem ficando roxos.',
      'Enxágue abundantemente com lavadora de alta pressão antes de qualquer sinal de secagem.',
    ],
    equipments: [
      'Lavadora de alta pressão',
      'Luva nitrílica e máscara (odor forte característico)',
    ],
    caution:
      'NUNCA aplique sob o sol ou com a lataria quente, e não deixe o Izer secar na pintura.',
    relatedProcedureId: 'rodas-caixa-chassi',
    keywords: ['izer', 'lataria branca', 'ferrugem', 'pontinhos amarelos', 'descontaminacao ferrosa', 'pintura'],
  },
  {
    id: 'tech-vfloc-clay-lube',
    title: 'V-Floc Diluído como Lubrificante de Clay Bar',
    category: 'Lataria',
    level: 'Essencial',
    heroProduct: 'V-Floc',
    imagePath: '/imagens/v-floc.webp',
    dilutionOrDose: '1:25 (40 ml de V-Floc para 1 L de água)',
    secretHook:
      'Em vez de gastar caro com lubrificante pronto, o V-Floc diluído 1:25 vira um lubrificante ultra deslizante para descontaminação com Clay Bar.',
    whyItWorks:
      'O V-Floc possui altíssimo poder de lubrificação com pH neutro, criando um filme escorregadio que impede a barra descontaminadora de grudar e gerar micro-riscos (marring) no verniz.',
    steps: [
      'Misture 40 ml de V-Floc em um borrifador de 1 litro com água limpa (1:25).',
      'Com o carro recém-lavado e ainda molhado na sombra, borrife generosamente sobre uma peça de cada vez.',
      'Deslize a Clay Bar sem fazer força, em movimentos retos, até sentir a pintura lisa como vidro.',
      'Enxágue completamente a peça e seque com toalha de microfibra antes de encerar ou polir.',
    ],
    equipments: [
      'Borrifador spray de 500 ml ou 1 L',
      'Barra descontaminadora (Clay Bar)',
      'Toalha de secagem',
    ],
    caution:
      'Dobre a Clay Bar sempre que sujar. Se a Clay Bar cair no chão, jogue fora imediatamente — um único grão de areia risca o carro inteiro.',
    relatedProcedureId: 'lataria-lavagem',
    keywords: ['v-floc', 'vfloc', 'clay bar', 'lubrificante', 'descontaminacao', 'pintura aspera', 'nevoa de tinta'],
  },
  {
    id: 'tech-strike-cola-insulfilm',
    title: 'Strike para Cola de Insulfilm, Adesivos e Seiva de Árvore',
    category: 'Manchas & SOS',
    level: 'Essencial',
    heroProduct: 'Strike',
    secondaryProduct: 'Glazy / V-Floc',
    imagePath: '/imagens/strike.webp',
    dilutionOrDose: 'Pronto Uso (tempo de ação: 1 min)',
    secretHook:
      'Tirou insulfilm velho ou adesivo de concessionária e ficou aquela cola grudenta? O Strike derrete sem lâmina e sem riscar o vidro ou verniz.',
    whyItWorks:
      'Solvente cítrico balanceado e seguro para verniz automotivo que quebra instantaneamente a aderência de colas, piche de asfalto e resinas vegetais.',
    steps: [
      'Borrife Strike diretamente sobre o piche, resina ou cola de adesivo/insulfilm.',
      'Aguarde cerca de 1 minuto sem esfregar — deixe a química amolecer o resíduo.',
      'Passe uma microfibra limpa em movimentos suaves para puxar a cola derretida.',
      'Neutralize a área lavando com V-Floc (na lataria) ou Glazy (nos vidros).',
    ],
    equipments: [
      'Pano de microfibra exclusivo para descontaminação',
      'Luva nitrílica',
    ],
    caution:
      'Evite contato prolongado com plásticos pretos sem pintura, borrachas ressecadas ou acrílicos; nunca deixe secar no sol.',
    relatedProcedureId: 'sos-manchas-problemas',
    keywords: ['strike', 'cola', 'insulfilm', 'adesivo', 'piche', 'seiva', 'resina', 'arvore'],
  },
  {
    id: 'tech-delet-borrachas-tapetes',
    title: 'Delet em Borrachas de Porta, Frisos e Tapetes de Borracha',
    category: 'Rodas & Borrachas',
    level: 'Essencial',
    heroProduct: 'Delet',
    secondaryProduct: 'Intense / Restaurax',
    imagePath: '/imagens/delet.png',
    dilutionOrDose: 'Pronto Uso (ou 1:1 em tapetes leves)',
    secretHook:
      'Além de desencardir pneus marrons, o Delet faz milagre em tapetes de borracha encardidos e borrachas de vedação das portas, voltando ao preto fosco de fábrica.',
    whyItWorks:
      'Fórmula de alta performance criada especificamente para extrair sujeira impregnada, silicone velho e oxidação de compostos de borracha sem deixar esbranquiçado.',
    steps: [
      'Aplique Delet sobre a borracha seca (tapetes fora do carro ou pincel umedecido nas borrachas das portas).',
      'Esfregue com escova de cerdas firmes (nos tapetes) ou pincel de detalhamento (nas guarnições) até a espuma deixar de sair marrom.',
      'Enxágue bem os tapetes ou remova todo o resíduo das portas com pano de microfibra úmido.',
      'Seque totalmente e proteja as borrachas externas com Restaurax (nunca passe silicone escorregadio nos pedais ou tapetes!).',
    ],
    equipments: [
      'Escova para pneus/tapetes',
      'Pincel resistente a químicos',
      'Pano de microfibra úmido',
    ],
    caution:
      'NUNCA aplique condicionador brilhante (como Shiny) em tapetes de borracha ou pedais, pois ficam perigosamente escorregadios ao dirigir.',
    relatedProcedureId: 'rodas-caixa-chassi',
    keywords: ['delet', 'tapete', 'borracha', 'friso', 'pneu marrom', 'guarnicao'],
  },
  {
    id: 'tech-revelax-vidro-engordurado',
    title: 'Revelax para Vidro Interno Engordurado e Pré-Vitrificação',
    category: 'Vidros',
    level: 'Intermediário',
    heroProduct: 'Revelax (Revelador de Hologramas)',
    secondaryProduct: 'Glazy',
    imagePath: '/imagens/revelax.png',
    dilutionOrDose: 'Pronto Uso (2 panos: limpa + seca)',
    secretHook:
      'Sabe aquele para-brisa interno cheio de névoa branca de gordura/fumaça que só borra quando passa pano? O Revelax desengordura na primeira passada.',
    whyItWorks:
      'Remove óleos, silicones voláteis liberados pelo painel ao sol e resíduos de compostos polidores sem deixar filme oleoso, servindo também como preparo obrigatório antes de aplicar Sinergy Paint ou V-Paint.',
    steps: [
      'Borrife Revelax diretamente em um pano de microfibra limpa (tipo Waffle ou pelo curto).',
      'Passe em movimentos horizontais/verticais firmes no vidro interno para quebrar a película de gordura.',
      'Com um segundo pano de microfibra 100% seco, faça o lustro imediato antes de evaporar.',
      'Para vitrificação de pintura: borrife Revelax na peça polida e remova suavemente com microfibra macia para zerar qualquer óleo antes do V-Paint.',
    ],
    equipments: [
      '2 panos de microfibra específicos para vidros (Waffle / pelo curto)',
    ],
    caution:
      'Não borrife diretamente sobre o painel ou telas multimídia — sempre aplique no pano primeiro.',
    relatedProcedureId: 'vidros-chuva-acida',
    keywords: ['revelax', 'vidro engordurado', 'nevoa', 'embaçado', 'ipa', 'pre vitrificacao', 'holograma'],
  },
  {
    id: 'tech-vmol-pre-lavagem-seco',
    title: 'Pré-Lavagem Sem Toque com V-Mol no Carro Seco',
    category: 'Lataria',
    level: 'Intermediário',
    heroProduct: 'V-Mol',
    secondaryProduct: 'V-Floc',
    imagePath: '/imagens/v-mol.webp',
    dilutionOrDose: '1:10 a 1:20 (Snow Foam) / 1:50 (Manutenção)',
    secretHook:
      'Aplicar V-Mol na Snow Foam com o carro AINDA SECO (antes de bater água) aumenta em muito o poder de descolar barro e insetos sem encostar a luva!',
    whyItWorks:
      'Quando o carro está seco, a espuma alcalina não se dilui imediatamente na água parada sobre o verniz, mantendo aderência por 2–3 minutos para amolecer barro e insetos antes do enxágue.',
    steps: [
      'Garanta que a lataria esteja 100% fria e na sombra.',
      'Aplique a espuma de V-Mol de baixo para cima (as partes baixas são mais sujas e ficam mais tempo em ação).',
      'Aguarde de 2 a 3 minutos sem deixar secar e enxágue de baixo para cima ou em faixas organizadas com alta pressão.',
      'Agora sim entre com o shampoo neutro V-Floc e a luva de microfibra para a lavagem de contato segura.',
    ],
    equipments: [
      'Canhão Snow Foam',
      'Lavadora de alta pressão (bico 25° ou 40°)',
    ],
    caution:
      'Jamais deixe o V-Mol secar na pintura ou sob o sol. Em carros com cera natural recém-aplicada, use diluição mais leve (1:50).',
    relatedProcedureId: 'lataria-lavagem',
    keywords: ['v-mol', 'vmol', 'pre lavagem', 'snow foam', 'barro', 'insetos', 'sem toque'],
  },
  {
    id: 'tech-blend-layering',
    title: 'Camada Dupla (Layering): Blend Pasta + Blend Spray Wax',
    category: 'Proteção & Polimento',
    level: 'Intermediário',
    heroProduct: 'Blend Ceramic & Carnauba Spray Wax',
    secondaryProduct: 'Blend Pasta',
    imagePath: '/imagens/blend-spray-wax.png',
    dilutionOrDose: '1 a 2 borrifadas por peça (camada ultrafina)',
    secretHook:
      'Combinar uma base de Blend Pasta com manutenção mensal de Blend Spray Wax multiplica a repelência de água e o brilho espelhado por até 7+ meses.',
    whyItWorks:
      'A Blend Pasta cria uma ancoragem densa de carnaúba Tipo 1 + SiO2, enquanto a Blend Spray Wax recarrega a camada hidrofóbica superficial após lavagens com V-Floc.',
    steps: [
      'Com a pintura limpa, seca e fria, aplique uma camada quase invisível de Blend Pasta com aplicador de espuma.',
      'Aguarde de 5 a 10 minutos e remova dando lustro com microfibra sem costura.',
      'Após 1 hora de cura (ou nas próximas lavagens de manutenção), borrife 1 a 2 jatos de Blend Spray Wax por peça.',
      'Espalhe com uma microfibra macia e dê o acabamento imediato com um segundo pano seco.',
    ],
    equipments: [
      'Aplicador de espuma',
      '2 panos de microfibra corte a laser (sem costura)',
    ],
    caution:
      'Excesso de produto gera manchas oleosas (haze), especialmente em carros pretos ou escuros. Use sempre pouquíssimo produto.',
    relatedProcedureId: 'protecao-brilho',
    keywords: ['blend', 'layering', 'camada dupla', 'cera', 'brilho', 'hidrofobia', 'sio2'],
  },
  {
    id: 'tech-sintra-couro-fosco',
    title: 'Sintra Pro no Espumador para Couro Brilhante Voltar ao Fosco',
    category: 'Interior & Couro',
    level: 'Avançado',
    heroProduct: 'Sintra Pro',
    secondaryProduct: 'Hidracouro',
    imagePath: '/imagens/sintra-pro.png',
    dilutionOrDose: '1:10 no frasco espumador (espuma seca)',
    secretHook:
      'Volante e banco de couro brilhando igual plástico? Isso é gordura acumulada! Sintra Pro 1:10 em espuma seca devolve o aspecto 100% fosco original.',
    whyItWorks:
      'A espuma reduz o excesso de água sobre a costura e permite que a ação flotadora leve do Sintra Pro extraia o sebo humano e protetores de silicone antigos que o limpador neutro leve não removeu.',
    steps: [
      'Dilua Sintra Pro em 1:10 dentro de um frasco espumador (foamer).',
      'Aplique a espuma sobre uma escova de cerdas bem macias e trabalhe por partes pequenas em movimentos suaves.',
      'Remova imediatamente toda a espuma suja com uma microfibra limpa levemente úmida e depois outra seca.',
      'Após secar completamente, nutra e proteja o couro aplicando uma fina camada de Hidracouro.',
    ],
    equipments: [
      'Frasco espumador (Foamer)',
      'Escova macia para couro',
      '2 panos de microfibra limpos',
      'Aplicador de espuma (para Hidracouro)',
    ],
    caution:
      'Para manutenção regular, prefira sempre o Higicouro (pH neutro). Reserve o Sintra Pro 1:10 apenas para couro muito engordurado e NUNCA pule a hidratação com Hidracouro depois.',
    relatedProcedureId: 'bancos-de-couro',
    keywords: ['sintra', 'couro brilhando', 'volante', 'couro fosco', 'espumador', 'gordura', 'hidracouro'],
  },
  {
    id: 'tech-teto-sem-descolar',
    title: 'Limpeza de Teto por Transferência (Zero Risco de Descolar)',
    category: 'Interior & Couro',
    level: 'Essencial',
    heroProduct: 'Extractus Sensitive',
    secondaryProduct: 'Sintra Fast',
    imagePath: '/imagens/extractus-sensitive.png',
    dilutionOrDose: '1:15 a 1:20 (aplicado no pano, nunca no teto)',
    secretHook:
      'Quer limpar teto encardido sem correr o risco de descolar o tecido e tomar prejuízo? Nunca borrife no teto — limpe por transferência na microfibra!',
    whyItWorks:
      'A cola que segura o tecido do teto na espuma se dissolve com excesso de água, calor excessivo ou sucção de extratora. O Extractus Sensitive tem pH neutro e baixa espumação, puxando a sujeira apenas na superfície das fibras.',
    steps: [
      'Dilua Extractus Sensitive 1:15 em um borrifador e borrife SOMENTE no pano de microfibra (ou no pano preso ao bico da vaporizadora em modo seco).',
      'Passe o pano levemente umedecido sobre o forro de teto em linhas retas suaves, sem esfregar com força para não levantar bolinhas.',
      'Vire o pano constantemente para lados limpos conforme a sujeira transfere para a microfibra.',
      'Finalize passando uma microfibra 100% seca para absorver qualquer vestígio de umidade.',
    ],
    equipments: [
      'Panos de microfibra macios (cor clara para ver a sujeira saindo)',
      'Borrifador ou vaporizadora com pano acoplado',
    ],
    caution:
      'NUNCA use extratora com sucção nem jogue água ou produto direto no forro de teto. Respeite essa regra para evitar o descolamento do tecido.',
    relatedProcedureId: 'vapor-e-extratora',
    keywords: ['teto', 'forro de teto', 'descolar', 'extractus sensitive', 'transferencia', 'vapor'],
  },
  {
    id: 'tech-izer-substituicao-acido',
    title: 'Usar Izer (pH Neutro) no Lugar de Ácido em Rodas e Ferrugem',
    category: 'Rodas & Borrachas',
    level: 'Essencial',
    heroProduct: 'Izer (Descontaminante Ferroso)',
    secondaryProduct: 'Vexus',
    imagePath: '/imagens/izer.webp',
    dilutionOrDose: 'Pronto Uso (ou 1:1 para manutenção leve de rodas)',
    secretHook:
      'Substitua limpa-rodas ácidos perigosos (que queimam rodas diamantadas, pinças pintadas e parafusos) pelo Izer de pH neutro com reação roxa segura!',
    whyItWorks:
      'O Izer reage quimicamente apenas com partículas de ferro/pó de pastilha (ficando roxo ao oxidar o metal), sem agredir verniz diamantado, alumínio polido, cromados ou borrachas.',
    steps: [
      'Trabalhe sempre com as rodas, discos e pinças 100% frios e à sombra.',
      'Pulverize Izer sobre a face e o interior da roda e aguarde 2 a 3 minutos (acompanhe no cronômetro).',
      'Agite suavemente com pincel de cerdas macias e escova de caixa/tala quando a reação ficar bem roxa.',
      'Enxágue abundantemente com alta pressão antes que o produto comece a secar.',
    ],
    equipments: [
      'Pincel de detalhamento macio',
      'Escova para tala interna de roda',
      'Luva nitrílica e máscara',
    ],
    caution:
      'Nunca deixe o Izer secar na roda nem aplique com o disco de freio quente após rodar com o carro.',
    relatedProcedureId: 'rodas-caixa-chassi',
    keywords: ['izer', 'substituicao', 'acido', 'roda diamantada', 'ferrugem', 'ph neutro', 'pinca'],
  },
  {
    id: 'tech-dois-panos-vidro',
    title: 'Técnica dos 2 Panos no Vidro (Zero Riscos e Zero Manchas)',
    category: 'Vidros',
    level: 'Essencial',
    heroProduct: 'Glazy',
    secondaryProduct: 'Revelax',
    imagePath: '/imagens/glazy.webp',
    dilutionOrDose: 'Pronto Uso (2 a 3 borrifadas por vidro)',
    secretHook:
      'Vidro continua embaçado ou marcado quando bate o sol de frente? O segredo não é mais produto — é usar sempre 2 panos Waffle separados (1 limpa, 1 lustra seco)!',
    whyItWorks:
      'O primeiro pano absorve a gordura, nicotina e sujeira com Glazy; se você tentar secar com o mesmo pano já úmido/sujo, ele apenas espalha um filme transparente que brilha contra o farol à noite.',
    steps: [
      'Dobre duas microfibras exclusivas de vidro (Waffle ou pelo curto) em 4 partes.',
      'Borrife Glazy no Pano 1 (ou no vidro externo) e faça movimentos retos horizontais por fora e verticais por dentro (assim você sabe de que lado está qualquer mancha).',
      'Imediatamente passe o Pano 2 100% seco para puxar o brilho cristalino antes de evaporar.',
      'Se o vidro interno estiver muito engordurado, faça uma pré-passada com Revelax antes do Glazy.',
    ],
    equipments: [
      '2 Panos de microfibra Waffle / pelo curto (cor exclusiva para vidros)',
    ],
    caution:
      'Nunca lave panos de vidro com amaciante e jamais misture com panos que tiveram cera ou silicone de painel.',
    relatedProcedureId: 'vidros-chuva-acida',
    keywords: ['glazy', 'dois panos', '2 panos', 'vidro', 'embaçado', 'mancha', 'waffle', 'parabrisa'],
  },
  {
    id: 'tech-fezes-passaro-compressa',
    title: 'Compressa Úmida para Cocô de Passarinho e Insetos Secos (Sem Riscar)',
    category: 'Manchas & SOS',
    level: 'Essencial',
    heroProduct: 'V-Floc',
    secondaryProduct: 'V-Mol',
    imagePath: '/imagens/v-floc.webp',
    dilutionOrDose: 'V-Floc 1:20 ou V-Mol 1:50 em borrifador',
    secretHook:
      'Nunca tente raspar ou esfregar cocô de passarinho seco com o pano! Ele contém ácido úrico e pedrinhas que riscam fundo — o segredo pro é a compressa úmida por 4 minutos.',
    whyItWorks:
      'A umidade presa na microfibra ou papel-toalha reidrata e neutraliza a acidez sem evaporar rápido, soltando sementes e cascas de insetos para você levantar a sujeira em vez de arrastar no verniz.',
    steps: [
      'Coloque o carro na sombra e espere a lataria esfriar totalmente.',
      'Encharque um pedaço de papel-toalha macio ou microfibra dobrada com solução de V-Floc (ou V-Mol leve 1:50) e pouse em cima da mancha.',
      'Aguarde de 3 a 5 minutos para o resíduo amolecer por completo.',
      'Puxe a compressa fechando para cima (como uma pinça, sem esfregar de lado), enxágue bem e reaplique proteção (Blend Spray) no local.',
    ],
    equipments: [
      'Borrifador spray',
      'Papel-toalha macio ou microfibra limpa',
    ],
    caution:
      'Se o cocô ficou dias no sol e já deixou marca funda/esbranquiçada no verniz, a compressa remove o resíduo com segurança, mas a marca exigirá refino/polimento com V-Cut.',
    relatedProcedureId: 'sos-manchas-problemas',
    keywords: ['passarinho', 'coco', 'fezes', 'inseto', 'mosquito', 'compressa', 'verniz queimado', 'v-floc'],
  },
  {
    id: 'tech-cera-esbranquicada-plastico',
    title: 'Remover Cera ou Polidor Esbranquiçado em Plásticos e Borrachas',
    category: 'Manchas & SOS',
    level: 'Essencial',
    heroProduct: 'Delet',
    secondaryProduct: 'Restaurax',
    imagePath: '/imagens/delet.png',
    dilutionOrDose: 'Delet Pronto Uso + pincel de cerdas médias',
    secretHook:
      'Chegou carro com frisos e para-choques texturizados cheios de manchas brancas de cera velha? Delet no pincel (e borracha escolar branca nos cantos teimosos) limpa os poros na hora!',
    whyItWorks:
      'Ceras em pasta e massas de polir entram na textura porosa do plástico preto e secam virando pó branco. O Delet quebra o óleo/parafina que prende esse resíduo nos poros sem agredir o plástico.',
    steps: [
      'Proteja a pintura ao redor se necessário ou trabalhe com precisão usando pincel de cerdas médias.',
      'Borrife Delet diretamente no pincel e faça movimentos circulares firmes sobre o plástico esbranquiçado por 30 a 40 segundos.',
      'Remova a espuma com microfibra úmida e enxágue; se algum cantinho muito antigo resistir, passe uma borracha escolar branca macia seca sobre o ponto.',
      'Com o plástico 100% limpo e seco, sele os poros aplicando Restaurax em camada fina.',
    ],
    equipments: [
      'Pincel de detalhamento cerdas médias',
      'Microfibra limpa',
      'Borracha escolar branca macia (apoio para cantos antigos)',
      'Aplicador de espuma para Restaurax',
    ],
    caution:
      'Nunca passe apenas revitalizador por cima da cera branca sem limpar antes — o brilho some na primeira chuva e a mancha branca volta igual.',
    relatedProcedureId: 'sos-manchas-problemas',
    keywords: ['cera branca', 'plastico esbranquicado', 'mancha de cera', 'polidor no plastico', 'delet', 'restaurax', 'borracha escolar'],
  },
  {
    id: 'tech-agua-escorrendo-frestas',
    title: 'Fim da Água Escorrendo de Retrovisores, Maçanetas e Placa Depois de Seco',
    category: 'Lataria',
    level: 'Essencial',
    heroProduct: 'Spell (Selante Rápido)',
    secondaryProduct: 'Blend Spray Wax',
    imagePath: '/imagens/spell.png',
    dilutionOrDose: '1 borrifada por peça como auxílio de secagem',
    secretHook:
      'Secou o carro todo e 5 minutos depois escorre um fio d’água do retrovisor e da placa manchando a porta? O macete pro é soprar as frestas ANTES da secagem final e usar pano-armadilha.',
    whyItWorks:
      'Retrovisores, emblemas, lanternas e borrachas acumulam bolsas de água que só descem quando o carro vibra ou seca. Expulsar essa água antes do lustro final elimina 100% das marcas de escorrido.',
    steps: [
      'Logo após o enxágue final, passe soprador automotivo (ou ar comprimido com bico limpo) nos retrovisores, maçanetas, emblemas, lanternas, frisos e atrás da placa.',
      'Se não tiver soprador, dê leves batidinhas com a ponta de uma microfibra seca dentro da fresta do retrovisor e deixe um paninho dobrado apoiado embaixo por 1 minuto.',
      'Use 1 borrifada leve de Spell ou Blend Spray na toalha de secagem (drying aid) para deslizar mais fácil e aumentar a repelência.',
      'Abra portas, porta-malas e tampa do tanque para secar as canaletas — é de lá que sai a água suja na entrega do carro.',
    ],
    equipments: [
      'Soprador automotivo ou bico de ar comprimido',
      'Toalha de secagem alta gramatura',
      'Microfibra dedicada para batentes e frestas',
    ],
    caution:
      'Nunca use a mesma toalha da lataria para secar os batentes de porta ou a parte de baixo da placa — ali sempre fica areia e graxa escondida.',
    relatedProcedureId: 'lataria-lavagem',
    keywords: ['agua escorrendo', 'retrovisor', 'escorrido', 'secagem', 'soprador', 'drying aid', 'emblema', 'placa', 'spell'],
  },
  {
    id: 'tech-aureola-banco-tecido',
    title: 'Como Evitar "Auréola" (Mancha de Borda) em Bancos de Tecido Claro',
    category: 'Interior & Couro',
    level: 'Intermediário',
    heroProduct: 'Extractus',
    secondaryProduct: 'Bactran',
    imagePath: '/imagens/extractus.png',
    dilutionOrDose: '1:15 a 1:20 (sempre no gomo inteiro do banco)',
    secretHook:
      'Limpou só a manchinha de café no banco cinza e, depois que secou, ficou uma borda amarelada em volta ("mapa")? Regra de ouro de estúdio: limpe SEMPRE de costura a costura!',
    whyItWorks:
      'A poeira fina escondida na espuma sobe por capilaridade junto com a água conforme o tecido seca e se acumula exatamente na linha onde a área molhada encontra a seca, criando a auréola.',
    steps: [
      'Aspire o banco inteiro a seco com muita paciência antes de molhar (tirar poeira seca evita lama interna).',
      'Mesmo que a mancha seja pequena, pulverize Extractus de maneira uniforme em TODO o gomo do banco (de uma costura até a outra).',
      'Faça escovação macia uniforme e extraia sobrepondo as passadas em 50% para não deixar faixas.',
      'Finalize fazendo 2 passadas extras APENAS aspirando (sem apertar o gatilho de água) e coloque ventilação para secar rápido e por igual.',
    ],
    equipments: [
      'Aspirador de pó',
      'Extratora profissional',
      'Escova macia para tecidos',
      'Ventilador ou soprador térmico frio para secagem uniforme',
    ],
    caution:
      'Evite encharcar demais a espuma interna do assento — além de causar auréola, demora dias para secar e pode gerar cheiro de mofo.',
    relatedProcedureId: 'vapor-e-extratora',
    keywords: ['aureola', 'mancha de borda', 'mapa no banco', 'banco claro', 'extratora', 'extractus', 'tecido', 'estofado'],
  },
  {
    id: 'tech-cinto-seguranca-prendedor',
    title: 'Limpeza de Cinto de Segurança Encardido (Truque do Prendedor)',
    category: 'Interior & Couro',
    level: 'Essencial',
    heroProduct: 'Sintra Pro',
    secondaryProduct: 'Extractus',
    imagePath: '/imagens/sintra-pro.png',
    dilutionOrDose: 'Sintra Pro 1:5 a 1:10',
    secretHook:
      'Cinto claro marrom de suor ou cinto preto duro que nem volta sozinho? Puxe tudo, trave com um prendedor no alto e só solte depois de 100% seco para não mofar o carretel!',
    whyItWorks:
      'A gordura das mãos e suor endurece a trama do cinto e trava o recolhedor. O Sintra Pro desengordura e devolve a maciez da fita, enquanto o prendedor impede a umidade de entrar no mecanismo interno.',
    steps: [
      'Puxe o cinto de segurança até o limite máximo e prenda um prendedor plástico firme (ou grampo sem dentes afiados) bem junto à coluna superior.',
      'Borrife Sintra Pro 1:5 sobre a fita esticada (protegendo o banco com uma toalha atrás) e aguarde 1 minuto.',
      'Esfregue no sentido do comprimento do cinto com escova macia ou microfibra úmida até sair toda a gordura.',
      'Seque bem apertando o cinto entre duas microfibras secas (ou extraia com a extratora) e DEIXE ESTICADO até secar 100% antes de tirar o prendedor.',
    ],
    equipments: [
      'Prendedor de plástico firme',
      'Escova de cerdas macias',
      '2 panos de microfibra secos',
    ],
    caution:
      'JAMAIS solte o cinto úmido para dentro da coluna — além de mofar o rolo interno, a umidade enferruja a mola retrátil e trava o sistema de segurança.',
    relatedProcedureId: 'interior-plasticos-ar',
    keywords: ['cinto', 'cinto de seguranca', 'prendedor', 'encardido', 'sintra', 'nao recolhe', 'gordura'],
  },
  {
    id: 'tech-shiny-sem-respingar',
    title: 'Aplicar Shiny no Pneu Sem Respingar na Lataria (Zero Sling)',
    category: 'Rodas & Borrachas',
    level: 'Essencial',
    heroProduct: 'Shiny',
    secondaryProduct: 'Delet',
    imagePath: '/imagens/shiny.png',
    dilutionOrDose: 'Camada fina controlada + nivelamento após 5 min',
    secretHook:
      'Lavou carro branco e, quando o cliente saiu, o pneu espirrou pontinhos pretos na porta inteira? O segredo para zero respingo é descontaminar com Delet + tirar excesso dos sulcos!',
    whyItWorks:
      'O "sling" (respingo centrífugo) acontece quando o condicionador fica acumulado sobre sujeira velha ou empoçado nas letras e frisos laterais do pneu sem aderir à borracha limpa.',
    steps: [
      'Limpe o pneu antes com Delet até a espuma sair branca e espere a borracha secar 100% (aplicar no pneu molhado impede a ancoragem).',
      'Coloque uma pequena quantidade de Shiny no aplicador de espuma e espalhe uniformemente em toda a lateral, entrando nas letras com pincel seco se necessário.',
      'Aguarde de 5 a 10 minutos para o produto curar e ancorar nos poros da borracha.',
      'Passe uma microfibra seca (dedicada para pneus) com toque bem leve sobre as letras e bordas para remover qualquer excesso acumulado antes do carro rodar.',
    ],
    equipments: [
      'Aplicador de espuma para pneus',
      'Microfibra preta/escura dedicada para nivelamento',
    ],
    caution:
      'Nunca aplique Shiny na banda de rodagem do pneu (parte que encosta no asfalto) nem em motos — risco grave de derrapagem.',
    relatedProcedureId: 'rodas-caixa-chassi',
    keywords: ['shiny', 'pretinho', 'respingar', 'sling', 'pneu', 'porta suja', 'carro branco', 'delet'],
  },
  {
    id: 'tech-pelo-pet-luva-borracha',
    title: 'Remover Pelo de Cachorro Cravado no Carpete (Truque da Luva de Borracha)',
    category: 'Interior & Couro',
    level: 'Essencial',
    heroProduct: 'Bactran',
    secondaryProduct: 'Sanitize',
    imagePath: '/imagens/bactran.png',
    dilutionOrDose: 'Luva seca / escova de borracha + Bactran 1:10 no final',
    secretHook:
      'Pelo curto de cachorro cravado no carpete não sai nem com o aspirador mais forte! Antes de molhar qualquer coisa, passe luva nitrílica ou escova de borracha seca puxando em sentido único.',
    whyItWorks:
      'O atrito da borracha seca sobre o carpete gera eletricidade estática e agarra os pelos espetados na fibra, juntando tudo em "rolinhos" fáceis de aspirar em minutos.',
    steps: [
      'Comece com o carpete e porta-malas 100% SECOS (se molhar antes, o pelo gruda pior ainda na fibra).',
      'Vista uma luva nitrílica/borracha (ou use escova/rodo de borracha para pets) e arraste sempre na mesma direção formando montes de pelos.',
      'Vá aspirando os rolinhos acumulados com o bico fino do aspirador.',
      'Depois que o carpete estiver sem pelos, higienize com Bactran 1:10 e finalize com Sanitize para eliminar 100% do odor de cachorro.',
    ],
    equipments: [
      'Luva de borracha/nitrílica ou escova de borracha para pelos',
      'Aspirador de pó com bico fenda',
      'Borrifador com Bactran / Sanitize',
    ],
    caution:
      'Em carpetes felpudos ou tecidos delicados, faça pressão moderada para não desfiar a trama; evite lâminas ou pedras abrasivas perto de plásticos e couros.',
    relatedProcedureId: 'vapor-e-extratora',
    keywords: ['pelo', 'cachorro', 'pet', 'gato', 'carpete', 'luva de borracha', 'estatica', 'odor pet', 'bactran'],
  },
  {
    id: 'tech-black-piano-zero-risco',
    title: 'Limpar e Proteger Colunas e Console Black Piano Sem Riscar',
    category: 'Proteção & Polimento',
    level: 'Intermediário',
    heroProduct: 'Blend Ceramic & Carnauba Spray Wax',
    secondaryProduct: 'Sintra Fast',
    imagePath: '/imagens/blend-spray-wax.png',
    dilutionOrDose: 'Lubrificação leve + 1 borrifada de Blend no pano',
    secretHook:
      'Black Piano (colunas externas e console do câmbio) risca só de passar pano seco! Nunca tire poeira a seco: sempre lubrifique com spray, use pincel ultramacio e sele com Blend.',
    whyItWorks:
      'O plástico acrílico Black Piano é muito mais mole que o verniz automotivo. Criar uma camada lubrificante impede que a poeira risque a peça, e o SiO2 do Blend reduz o atrito nas limpezas futuras.',
    steps: [
      'No exterior, dê jato de água (bico 40°) e espuma de V-Floc antes de encostar qualquer pincel ou luva nas colunas Black Piano.',
      'No console interno, dê 1 borrifada fina de Sintra Fast em um pincel de cerdas ULTRAMACIAS para soltar a poeira dos cantos sem arranhar.',
      'Remova o excesso com uma microfibra nova de corte a laser (sem costura) fazendo peso mínimo da mão.',
      'Aplique 1 borrifada de Blend Spray Wax em uma microfibra limpa e dê lustro suave — deixa a superfície escorregadia e muito menos sujeita a marcas de dedo.',
    ],
    equipments: [
      'Pincel de cerdas ultramacias (dedicado)',
      'Microfibra nova corte a laser (sem costura)',
    ],
    caution:
      'NUNCA use álcool puro, Prizm, Removex ou pincel de cerdas médias em Black Piano — riscam e opacam a peça imediatamente.',
    relatedProcedureId: 'protecao-brilho',
    keywords: ['black piano', 'coluna', 'console', 'riscar', 'pincel ultramacio', 'blend', 'sintra fast', 'marca de dedo'],
  },
  {
    id: 'tech-haze-cera-carro-preto',
    title: 'Corrigir Manchas Oleosas de Cera / "Haze" em Pintura Preta',
    category: 'Proteção & Polimento',
    level: 'Intermediário',
    heroProduct: 'Revelax (Revelador de Hologramas)',
    secondaryProduct: 'Blend Spray Wax',
    imagePath: '/imagens/revelax.png',
    dilutionOrDose: '1 borrifada fina no pano seco (técnica de nivelamento)',
    secretHook:
      'Passou cera ou selante em carro preto/escuro e ficaram manchas embaçadas que só mudam de lugar quando você passa o pano? Não force o pano seco — use a regra de ouro do nivelamento!',
    whyItWorks:
      'O "haze" acontece por excesso de produto, alta umidade do ar ou pintura morna. Esfregar pano seco apenas arrasta a gordura e pode riscar o verniz; reativar com névoa mínima ou limpar com Revelax resolve em segundos.',
    steps: [
      'Confira a peça contra a luz de inspeção (ou lanterna) para localizar exatamente onde ficou o excesso oleoso.',
      'Para cera/selante recém-aplicado: dê 1 borrifada bem leve de água filtrada (ou do próprio Blend Spray) numa microfibra limpa, passe suavemente sobre a mancha e lustre na hora com um segundo pano 100% seco.',
      'Se a mancha persistir por excesso pesado de produto antigo, borrife Revelax na microfibra limpa, passe na área para nivelar o excesso de óleo e reaplique uma camada ultrafina de cera na sombra.',
      'Vire sempre o lado da microfibra a cada peça — pano saturado de cera é a causa nº 1 de manchas em carro preto.',
    ],
    equipments: [
      '2 panos de microfibra limpos e secos (sem costura)',
      'Luz de inspeção ou lanterna',
    ],
    caution:
      'Nunca aplique cera em lataria quente nem exagere na quantidade — quanto mais fina a camada, maior o brilho e zero manchas.',
    relatedProcedureId: 'protecao-brilho',
    keywords: ['haze', 'mancha de cera', 'carro preto', 'oleoso', 'embacado', 'revelax', 'nivelamento', 'blend'],
  },
  {
    id: 'tech-leite-vomito-protocolo-real',
    title: 'Protocolo Real para Cheiro de Leite Derramado, Vômito ou Urina',
    category: 'Manchas & SOS',
    level: 'Avançado',
    heroProduct: 'Oxi-Sanitizante',
    secondaryProduct: 'Bactran + Extractus',
    imagePath: '/imagens/oxi-sanitizante.png',
    dilutionOrDose: 'Bactran 1:5 (10 min de ação) + Extractus 1:10 + Oxi-Sanitizante',
    secretHook:
      'Derramou leite ou vômito no carro? NUNCA comece jogando água quente ou só perfume — a água quente cozinha a proteína na espuma e o cheiro volta pior no sol! Mate a bactéria primeiro.',
    whyItWorks:
      'O odor insuportável de leite azedo, vômito ou urina vem de bactérias se alimentando de matéria orgânica dentro da espuma do banco ou sob o carpete. Só bactericida + extração profunda + oxidação elimina na raiz.',
    steps: [
      'Remova o excesso sólido/líquido a seco com papel-toalha ou aspirador de líquidos sem espalhar para os lados (use água FRIA se precisar enxaguar).',
      'Aplique Bactran diluído 1:5 na área afetada, escove suavemente e deixe agir por 8 a 10 minutos para quebrar gordura orgânica e bactérias.',
      'Faça extração profunda com Extractus (1:10) repetindo até a água aspirada sair limpa e sem cheiro.',
      'Com o local quase seco, aplique Oxi-Sanitizante (ou Sanitize) seguindo o rótulo, faça a secagem completa com ventilação e, se escorreu para baixo do carpete, levante a borda para limpar o feltro.',
    ],
    equipments: [
      'Luva nitrílica e máscara',
      'Extratora profissional',
      'Escova macia',
      'Ventilador para secagem total',
    ],
    caution:
      'Se o líquido atravessou o carpete e atingiu o feltro antirruído embaixo, limpar só por cima não resolve — é preciso levantar o carpete para neutralizar o feltro.',
    relatedProcedureId: 'sos-manchas-problemas',
    keywords: ['leite', 'vomito', 'urina', 'xixi', 'cheiro forte', 'azedo', 'bactran', 'oxi-sanitizante', 'odor organico'],
  },
];

