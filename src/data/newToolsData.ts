// Data catalog for Guided Flow, Inspection Light, Post-Service WhatsApp, Emergency Kit, Machines/Pads/Sanding, and Product Traps (Ciladas)

export interface GuidedStepItem {
  stepNumber: number;
  title: string;
  estimatedMinutes: number;
  timerSeconds: number;
  area: string;
  products: string[];
  dilution: string;
  equipment: string[];
  actions: string[];
  criticalAlert: string;
}

export interface GuidedServiceTrack {
  id: 'lavagem-detalhada' | 'higienizacao-interna' | 'manutencao-rapida';
  title: string;
  subtitle: string;
  totalMinutes: number;
  steps: GuidedStepItem[];
}

export const GUIDED_SERVICE_TRACKS: GuidedServiceTrack[] = [
  {
    id: 'lavagem-detalhada',
    title: 'Lavagem Detalhada Completa',
    subtitle: 'Sequência técnica sem retrabalho: do mais sujo ao acabamento protegido.',
    totalMinutes: 110,
    steps: [
      {
        stepNumber: 1,
        title: 'Inspeção Inicial & Resfriamento',
        estimatedMinutes: 5,
        timerSeconds: 300,
        area: 'Todo o Veículo',
        products: ['Água limpa (jato suave)', 'Check de temperatura no capô e freios'],
        dilution: 'Sem químico',
        equipment: ['Lanterna de inspeção', 'Luvas nitrílicas'],
        actions: [
          'Estacione 100% na sombra e toque nos discos de freio e capô para confirmar que estão frios.',
          'Verifique se há vidros entreabertos, capota ou sensores sensíveis antes de molhar.',
        ],
        criticalAlert: 'Nunca jogue água ou produto em freios, motor ou escapamento quentes (risco de empenamento e manchas irreversíveis).',
      },
      {
        stepNumber: 2,
        title: 'Rodas, Pneus & Caixas de Roda',
        estimatedMinutes: 20,
        timerSeconds: 1200,
        area: 'Rodas & Pneus',
        products: ['Delet (Pneus)', 'Vexus ou Izer (Rodas)', 'Impact / Removex (Caixas)'],
        dilution: 'Delet pronto uso · Vexus 1:5 · Impact 1:10',
        equipment: ['Balde exclusivo de rodas', 'Escova caixa de roda', 'Escova cerdas duras pneu', 'Pincel detalhamento'],
        actions: [
          'Faça sempre as rodas PRIMEIRO para não respingar sujeira pesada na lataria limpa.',
          'Aplique Delet no pneu seco/úmido, aguarde 45s e esfregue até a espuma sair branca.',
          'Pulverize Vexus ou Izer na roda fria, agite os raios com pincel macio e enxágue tudo antes de secar.',
        ],
        criticalAlert: 'Izer e Removex NUNCA podem secar sobre rodas diamantadas ou pinças de freio.',
      },
      {
        stepNumber: 3,
        title: 'Pré-Lavagem Química (Snow Foam)',
        estimatedMinutes: 12,
        timerSeconds: 180,
        area: 'Lataria & Emblemas',
        products: ['V-Mol (Vonixx)', 'ou Citron / Citrus (Desengraxante)'],
        dilution: '1:50 a 1:100 na Snow Foam (ou 1:20 em barro pesado)',
        equipment: ['Lavadora de alta pressão', 'Canhão Snow Foam', 'Bico 25° ou 40°'],
        actions: [
          'Aplique a espuma de V-Mol de baixo para cima sobre a lataria SECA para maior aderência química.',
          'Deixe agir de 2 a 3 minutos (use o timer!) para amolecer barro, insetos e película de trânsito.',
          'Bata o jato d’água de cima para baixo removendo 80% da sujeira antes de encostar a luva.',
        ],
        criticalAlert: 'Não deixe o V-Mol secar na pintura; se o clima estiver quente, trabalhe por metade do carro.',
      },
      {
        stepNumber: 4,
        title: 'Cantos, Emblemas, Grades & Borrachas',
        estimatedMinutes: 10,
        timerSeconds: 600,
        area: 'Frestas Externas',
        products: ['V-Floc ou Sintra Pro diluído'],
        dilution: 'V-Floc 1:100 · Sintra 1:10',
        equipment: ['Pincel de cerdas ultramacias (Black Piano / emblemas)'],
        actions: [
          'Com o carro ainda espumado, pincele grades, emblemas, tampa do tanque e canaletas de vidro.',
          'Enxágue imediatamente para arrastar a poeira acumulada nos frisos.',
        ],
        criticalAlert: 'Use APENAS cerdas ultramacias perto de colunas Black Piano e logotipos cromados.',
      },
      {
        stepNumber: 5,
        title: 'Lavagem Técnica (Método 2 Baldes)',
        estimatedMinutes: 18,
        timerSeconds: 1080,
        area: 'Lataria Completa',
        products: ['V-Floc (Shampoo pH Neutro super lubrificado)'],
        dilution: '1:400 no balde (10ml para 4L de água)',
        equipment: ['2 Baldes com separador de partículas', 'Luva de microfibra macia (parte alta)', 'Luva separada (caixa de ar)'],
        actions: [
          'Lave sempre de cima para baixo: teto -> vidros -> capô -> laterais superiores -> para-choques.',
          'A cada painel, enxágue a luva no balde de água limpa (com Grit Guard) antes de pegar mais espuma.',
          'Faça movimentos retos (nunca circulares) e enxágue toda a carroceria com água abundante.',
        ],
        criticalAlert: 'Jamais use a luva que passou na parte inferior/caixa de ar de volta no capô ou teto.',
      },
      {
        stepNumber: 6,
        title: 'Vidros & Descontaminação Pontual',
        estimatedMinutes: 15,
        timerSeconds: 900,
        area: 'Vidros',
        products: ['Glazy (Limpeza)', 'V-Cut (Chuva ácida segura) ou Prizm (Pesada)'],
        dilution: 'Pronto uso',
        equipment: ['2 Panos microfibra Waffle (técnica dos 2 panos)', 'Aplicador de espuma'],
        actions: [
          'Se houver marcas d’água, remova primeiro com V-Cut (seguro até em retrovisores) ou Prizm apenas nos vidros lisos.',
          'Finalize com Glazy usando 1 pano para limpar e um 2º pano 100% seco para lustrar sem manchas.',
        ],
        criticalAlert: 'Prizm NUNCA encosta em retrovisores e tem limite de 40 segundos antes do enxágue.',
      },
      {
        stepNumber: 7,
        title: 'Secagem Segura Sem Microrriscos',
        estimatedMinutes: 12,
        timerSeconds: 720,
        area: 'Pintura & Frestas',
        products: ['Opcional: Spell ou Blend Spray como auxiliar de secagem'],
        dilution: '1 a 2 borrifadas por peça',
        equipment: ['Toalha de secagem 500–800 GSM', 'Soprador de ar para retrovisores e grades'],
        actions: [
          'Pouse a toalha felpuda sobre a pintura e deslize sem apertar, começando pelo teto e vidros.',
          'Expulse água parada de retrovisores, maçanetas, emblemas e lanternas com soprador ou pano dedicado.',
        ],
        criticalAlert: 'Nunca arraste toalha suja ou que caiu no chão sobre o verniz.',
      },
      {
        stepNumber: 8,
        title: 'Proteção de Pintura, Pneus & Plásticos',
        estimatedMinutes: 18,
        timerSeconds: 1080,
        area: 'Acabamento Final',
        products: ['Blend Spray / Sinergy Paint (Pintura)', 'Shiny ou Dark (Pneus)', 'Restaurax / Rejuvex (Plásticos externos)'],
        dilution: 'Pronto uso',
        equipment: ['Aplicador de espuma', 'Microfibra 350 GSM de lustro', 'Aplicador anatômico de pneu'],
        actions: [
          'Aplique a cera/selante painel por painel na sombra e dê o lustre imediato com microfibra limpa.',
          'Condicione pneus secos com Shiny (brilho) ou Dark (acetinado) e revitalize plásticos externos.',
        ],
        criticalAlert: 'Retire o excesso do selante/pneu para não respingar na lataria ao rodar.',
      },
    ],
  },
  {
    id: 'higienizacao-interna',
    title: 'Higienização Interna Completa',
    subtitle: 'Fluxo de cabine: aspiração, teto sem descolar, painel, bancos e ar-condicionado.',
    totalMinutes: 95,
    steps: [
      {
        stepNumber: 1,
        title: 'Remoção de Objetos & Aspiração Profunda',
        estimatedMinutes: 15,
        timerSeconds: 900,
        area: 'Cabine & Porta-malas',
        products: ['Sem químico (aspiração seca)'],
        dilution: 'Seco',
        equipment: ['Aspirador profissional com bico fino', 'Pincel seco para saídas de ar', 'Escova tira-pelos'],
        actions: [
          'Retire tapetes, objetos pessoais e faça aspiração minuciosa dos trilhos dos bancos, console e carpetes.',
          'Use pincel seco nas saídas de ar e botões enquanto aproxima o bico do aspirador.',
        ],
        criticalAlert: 'Nunca jogue líquido antes de aspirar 100% — poeira molhada vira lama nos tecidos.',
      },
      {
        stepNumber: 2,
        title: 'Limpeza Segura do Forro de Teto',
        estimatedMinutes: 15,
        timerSeconds: 900,
        area: 'Teto',
        products: ['Sintra Fast ou Sintra Pro (1:10)'],
        dilution: '1:10 (espuma controlada)',
        equipment: ['2 Panos de microfibra limpos (cor exclusiva interior)', 'Escova ultramacia'],
        actions: [
          'Borrife o produto SEMPRE na microfibra ou aplicador, nunca direto no teto.',
          'Faça movimentos suaves em uma única direção sem encharcar e passe o segundo pano seco na sequência.',
        ],
        criticalAlert: 'Jamais use extratora ou encharque o forro de teto: a cola solta e o tecido despenca.',
      },
      {
        stepNumber: 3,
        title: 'Painel, Portas, Volante & Multimídia',
        estimatedMinutes: 20,
        timerSeconds: 1200,
        area: 'Plásticos & Comandos',
        products: ['Sintra Fast / Pro (Limpeza)', 'Glazy ou limpa-telas neutro (Multimídia)'],
        dilution: 'Sintra Pro 1:5 a 1:10',
        equipment: ['Pincel de cerdas macias', 'Microfibra 300 GSM'],
        actions: [
          'Borrife Sintra no pincel/pano e limpe volante, manopla, portas e console removendo oleosidade das mãos.',
          'Em telas multimídia e painel acrílico, use pano limpo levemente umedecido sem pressão.',
        ],
        criticalAlert: 'Nunca borrife APC direto em botões de vidro elétrico, multimídia ou sensores do volante.',
      },
      {
        stepNumber: 4,
        title: 'Bancos (Tecido com Extratora ou Couro)',
        estimatedMinutes: 25,
        timerSeconds: 1500,
        area: 'Bancos & Estofados',
        products: ['Tecido: Extractus + Bactran', 'Couro: Higicouro'],
        dilution: 'Extractus 1:10 a 1:20 · Higicouro pronto uso',
        equipment: ['Extratora (água limpa no tanque)', 'Escova macia para estofado/couro', 'Panos secos'],
        actions: [
          'Em tecido: pulverize Extractus, escove suavemente e faça a extração com água limpa até sair transparente.',
          'Em couro: aplique Higicouro com espuma, escove com cerdas macias em movimentos circulares e remova com microfibra.',
        ],
        criticalAlert: 'Jamais coloque shampoo comum no tanque da extratora e nunca use APC forte em bancos de couro.',
      },
      {
        stepNumber: 5,
        title: 'Ar-Condicionado & Eliminação de Odores',
        estimatedMinutes: 10,
        timerSeconds: 600,
        area: 'Dutos & Cabine',
        products: ['Sanitizante de Ar / Oxi-Sanitização / Bactran nos carpetes'],
        dilution: 'Conforme rótulo',
        equipment: ['Troca prévia do filtro de cabine (recomendado)'],
        actions: [
          'Ligue o ar no frio máximo com recirculação interna ativa e acione a higienização dos dutos.',
          'Ventile o carro com portas abertas por alguns minutos após o ciclo.',
        ],
        criticalAlert: 'Nunca permaneça dentro do carro fechado durante aplicação de sanitizante ou ozônio.',
      },
      {
        stepNumber: 6,
        title: 'Proteção Acetinada (Plásticos & Couro)',
        estimatedMinutes: 10,
        timerSeconds: 600,
        area: 'Acabamento Interno',
        products: ['Intense (Plásticos internos)', 'Hidracouro (Bancos de couro)'],
        dilution: 'Pronto uso',
        equipment: ['Aplicador de espuma macia', 'Microfibra de acabamento'],
        actions: [
          'Aplique camada fina de Intense no painel e portas para toque seco, proteção UV e aspecto original fosco.',
          'Hidrate o couro seco com Hidracouro e remova qualquer excesso para não ficar escorregadio.',
        ],
        criticalAlert: 'Nunca passe hidratante ou silicone em pedais, volante ou tapetes de borracha (risco de acidente).',
      },
    ],
  },
  {
    id: 'manutencao-rapida',
    title: 'Lavagem de Manutenção Rápida (45 min)',
    subtitle: 'Ideal para carros já vitrificados ou encerados com sujeira leve da semana.',
    totalMinutes: 45,
    steps: [
      {
        stepNumber: 1,
        title: 'Rodas & Pneus Leves',
        estimatedMinutes: 10,
        timerSeconds: 600,
        area: 'Rodas',
        products: ['Vexus (1:5) ou V-Floc'],
        dilution: '1:5',
        equipment: ['Pincel de rodas', 'Escova de pneu'],
        actions: [
          'Aplique Vexus nas rodas frias, agite rápido e enxágue antes de secar.',
        ],
        criticalAlert: 'Evite desengraxantes pesados para não remover o selante dos pneus/rodas.',
      },
      {
        stepNumber: 2,
        title: 'Pré-Lavagem Neutra & 2 Baldes',
        estimatedMinutes: 15,
        timerSeconds: 900,
        area: 'Lataria',
        products: ['V-Floc (pH Neutro)'],
        dilution: '1:20 na Snow Foam · 1:400 no balde',
        equipment: ['Snow Foam', 'Luva microfibra', '2 Baldes'],
        actions: [
          'Bata espuma neutra de V-Floc, enxágue e lave suavemente mantendo intacta a cera ou vitrificador.',
        ],
        criticalAlert: 'Não use V-Mol concentrado se quiser preservar cera natural de carnaúba.',
      },
      {
        stepNumber: 3,
        title: 'Secagem + Cera Spray (Manutenção de Brilho)',
        estimatedMinutes: 10,
        timerSeconds: 600,
        area: 'Pintura',
        products: ['Blend Spray ou Spell'],
        dilution: 'Pronto uso',
        equipment: ['Toalha 600 GSM', 'Microfibra lustro'],
        actions: [
          'Seque suavemente e reforce a hidrofobia com 1 borrifada de Blend Spray por peça.',
        ],
        criticalAlert: 'Aplique na sombra com a lataria fria.',
      },
      {
        stepNumber: 4,
        title: 'Vidros Rápidos (2 Panos)',
        estimatedMinutes: 5,
        timerSeconds: 300,
        area: 'Vidros',
        products: ['Glazy'],
        dilution: 'Pronto uso',
        equipment: ['2 Panos Waffle'],
        actions: [
          'Limpe com o primeiro pano umedecido em Glazy e dê acabamento imediato com o segundo pano seco.',
        ],
        criticalAlert: 'Nunca use pano que teve cera para limpar vidros.',
      },
      {
        stepNumber: 5,
        title: 'Pneus & Aspiração Expressa',
        estimatedMinutes: 5,
        timerSeconds: 300,
        area: 'Pneus & Cabine',
        products: ['Shiny / Dark', 'Sintra Fast no volante'],
        dilution: 'Pronto uso',
        equipment: ['Aplicador de pneu', 'Aspirador'],
        actions: [
          'Passe aplicador nos pneus secos e finalize com aspiração rápida dos tapetes dianteiros.',
        ],
        criticalAlert: 'Confira retrovisores e soleiras para não deixar escorridos de água.',
      },
    ],
  },
];

// Item 17: Inspection Light Presets
export interface InspectionLightPreset {
  id: '2700k' | '4500k' | '6500k';
  kelvin: string;
  title: string;
  idealFor: string;
  hexBg: string;
  tip: string;
}

export const INSPECTION_LIGHT_PRESETS: InspectionLightPreset[] = [
  {
    id: '2700k',
    kelvin: '2700K',
    title: 'Luz Quente',
    idealFor: 'Carros Claros (Branco, Prata, Cinza Claro, Champagne)',
    hexBg: '#ffd28a',
    tip: 'A temperatura amarelada cria alto contraste em vernizes claros, revelando swirls, hologramas e manchas de polimento que somem na luz branca.',
  },
  {
    id: '4500k',
    kelvin: '4500K',
    title: 'Luz Neutra (Solar)',
    idealFor: 'Cores Metálicas e Perolizadas (Vermelho, Azul, Cinza Médio)',
    hexBg: '#fff3dc',
    tip: 'Simula a luz do sol para checar fidelidade de cor, casca de laranja e acabamento de refino/lustro.',
  },
  {
    id: '6500k',
    kelvin: '6500K',
    title: 'Luz Fria',
    idealFor: 'Carros Escuros (Preto, Azul Marinho, Grafite, Verde Escuro)',
    hexBg: '#edf6ff',
    tip: 'A luz branca fria destaca instantaneamente teias de aranha (swirls), marcas de boina e manchas de cera em pinturas escuras.',
  },
];

// Item 19: Post-Service WhatsApp Services & Emergency Kit
export interface PostServiceOption {
  id: string;
  label: string;
  careLines: string[];
}

export const POST_SERVICE_OPTIONS: PostServiceOption[] = [
  {
    id: 'lavagem',
    label: 'Lavagem Detalhada',
    careLines: [
      '• Evite estacionar embaixo de árvores (seiva e fezes de pássaros são ácidas e mancham o verniz).',
      '• Na próxima lavagem, use apenas shampoo automotivo de pH neutro e nunca detergente ou esponja de cozinha.',
      '• Nunca passe pano seco sobre a poeira da lataria para evitar microrriscos (swirls).',
    ],
  },
  {
    id: 'cera-selante',
    label: 'Cera / Selante (SiO2)',
    careLines: [
      '• Evite lavar o veículo nas próximas 24 horas para cura completa da proteção na pintura.',
      '• Para manter a repelência à água por mais tempo, prefira lavagens com shampoo neutro (ex: V-Floc).',
    ],
  },
  {
    id: 'vitrificacao',
    label: 'Vitrificação 9H',
    careLines: [
      '• ATENÇÃO (Cura 72h): Evite chuva, sereno forte ou lavagem nas próximas 72 horas; se molhar, apenas pouse uma microfibra macia sem esfregar.',
      '• Não leve o carro em lava-rápido de rolos ou com produtos ácidos/solupan (isso degrada a camada cerâmica).',
      '• Recomenda-se revisão/manutenção do vitrificador a cada 6 meses.',
    ],
  },
  {
    id: 'higienizacao',
    label: 'Higienização Interna & Couro',
    careLines: [
      '• Mantenha o carro arejado (fresta nos vidros em local seguro) por algumas horas para secagem total dos tecidos.',
      '• Evite silicone líquido ou óleo no painel e no couro — use apenas pano de microfibra levemente úmido para tirar poeira.',
    ],
  },
  {
    id: 'motor',
    label: 'Limpeza & Verniz de Motor',
    careLines: [
      '• O verniz protetor aplicado no cofre cria uma película seca antiaderente que facilita futuras limpezas.',
      '• Nunca jogue água com o motor quente e evite jatos de alta pressão direto sobre módulos e conectores.',
    ],
  },
  {
    id: 'vidros',
    label: 'Remoção de Chuva Ácida & Cristalização',
    careLines: [
      '• Evite acionar o limpador com o vidro seco e cheio de areia para prolongar a cristalização.',
      '• Limpe as palhetas periodicamente com pano úmido e limpo.',
    ],
  },
];

export interface EmergencyPlaybook {
  id: string;
  title: string;
  urgency: 'Ação Imediata (< 5 min)' | 'Urgente (Mesmo Dia)';
  first60Seconds: string;
  productsNeeded: string[];
  neverDo: string;
}

export const EMERGENCY_PLAYBOOKS: EmergencyPlaybook[] = [
  {
    id: 'emerg-fezes',
    title: 'Fezes de Passarinho na Pintura (Ácido Úrico)',
    urgency: 'Ação Imediata (< 5 min)',
    first60Seconds: 'Umedeça um pano de microfibra ou papel macio com água limpa ou Quick Detailer (Spell / V-Floc diluído), deixe repousar 30s sobre a sujeira para amolecer e levante sem arrastar.',
    productsNeeded: ['Quick Detailer / Água limpa', 'Microfibra macia 350 GSM'],
    neverDo: 'NUNCA raspe a seco com unha ou guardanapo — contém areia que risca fundo e o ácido queima o verniz no sol.',
  },
  {
    id: 'emerg-respingo-quimico',
    title: 'Respingo de Ácido (Prizm) ou Alcalino em Peça Sensível / Pele',
    urgency: 'Ação Imediata (< 5 min)',
    first60Seconds: 'Jogue água corrente em abundância imediatamente por pelo menos 2 minutos na peça (ou 15 min se atingir olhos/pele) e neutralize com shampoo pH neutro (V-Floc) no veículo.',
    productsNeeded: ['Água limpa abundante', 'V-Floc (neutro) para neutralizar na peça'],
    neverDo: 'Nunca tente passar pano seco espalhando o ácido nem aplique outro químico forte por cima.',
  },
  {
    id: 'emerg-cafe-vomito',
    title: 'Café, Leite ou Vômito Derramado no Banco / Carpete',
    urgency: 'Ação Imediata (< 5 min)',
    first60Seconds: 'Remova o excesso com papel absorvente SEM esfregar para não empurrar para a espuma. Borrife Sintra Fast ou Extractus + Bactran e faça extração/secagem rápida.',
    productsNeeded: ['Sintra Fast / Extractus', 'Bactran (elimina bactérias e odor)', 'Extratora ou microfibras secas'],
    neverDo: 'Não jogue perfume ou água sanitária por cima: fixa a mancha orgânica e gera mau cheiro persistente.',
  },
  {
    id: 'emerg-seiva-piche',
    title: 'Piche Fresco ou Seiva de Árvore na Lataria',
    urgency: 'Urgente (Mesmo Dia)',
    first60Seconds: 'Aplique Strike (Vonixx) ou removedor de piche em uma microfibra dobrada, encoste sobre a mancha por 40s até dissolver e remova suavemente. Lave a região logo depois.',
    productsNeeded: ['Strike (Vonixx)', 'Microfibra de descarte/uso pesado', 'V-Floc para lavar depois'],
    neverDo: 'Nunca use gasolina, querosene ou thinner — ataca o verniz e derrete borrachas/plásticos.',
  },
  {
    id: 'emerg-protetor-couro',
    title: 'Mancha de Protetor Solar ou Maquiagem no Couro / Painel',
    urgency: 'Urgente (Mesmo Dia)',
    first60Seconds: 'Aplique Higicouro (couro) ou Sintra Fast (plásticos) em pincel de cerdas macias, agite em movimentos circulares suaves e retire o excesso com microfibra limpa.',
    productsNeeded: ['Higicouro', 'Sintra Fast', 'Pincel cerdas macias'],
    neverDo: 'Não use álcool em gel ou lenço umedecido perfumado: resseca e desbota o couro.',
  },
  {
    id: 'emerg-vidro-embaçado',
    title: 'Vidro Engordurado / Embaçando na Chuva à Noite',
    urgency: 'Urgente (Mesmo Dia)',
    first60Seconds: 'Limpe o lado interno do para-brisa com Glazy (ou álcool isopropílico diluído) usando a técnica dos 2 panos Waffle até zero névoa contra a luz.',
    productsNeeded: ['Glazy', '2 Panos Waffle limpos (sem amaciante)'],
    neverDo: 'Não passe a mão ou pano engordurado no vidro interno.',
  },
];

export const EMERGENCY_KIT_ESSENTIALS: { item: string; role: string }[] = [
  { item: '2 Panos de Microfibra 350 GSM limpos (em saco zip)', role: 'Remover fezes de pássaros e respingos sem riscar' },
  { item: 'Borrifador 250ml com Sintra Fast (Pronto Uso)', role: 'Salva bancos, painel, volante e manchas orgânicas no ato' },
  { item: 'Frasco pequeno de Glazy + 1 Pano Waffle', role: 'Limpeza rápida de para-brisa engordurado ou embaçado' },
  { item: 'Frasco de Strike (Removedor de Piche/Cola)', role: 'Remove piche de asfalto novo e seiva antes de endurecer' },
  { item: 'Luvas Nitrílicas reserva + Óculos de Proteção', role: 'Segurança imediata em qualquer intervenção química' },
  { item: 'Garrafa com 1L de Água Limpa / Desmineralizada', role: 'Enxágue de emergência em respingos ácidos ou sujeira fresca' },
];

// Item 14: Product Traps ("Ciladas para Evitar Comprar")
export interface ProductTrapItem {
  id: string;
  trapName: string;
  whyItIsATrap: string;
  damageCaused: string;
  smartAlternative: string;
}

export const PRODUCT_TRAPS_LIST: ProductTrapItem[] = [
  {
    id: 'trap-silicone-gel',
    trapName: 'Silicone Gel / Líquido de Posto em Painel e Pneus',
    whyItIsATrap: 'Dá brilho molhado barato na hora, mas é à base de óleo/derivados de petróleo que cozinham sob o sol.',
    damageCaused: 'Gruda poeira, deixa reflexo perigoso no para-brisa, resseca e racha o painel e deixa o pneu marrom.',
    smartAlternative: 'Use Intense (painel toque seco UV) e Shiny ou Dark (pneus à base d’água/polímeros).',
  },
  {
    id: 'trap-solupan-limpa-bau',
    trapName: 'Solupan / Limpa-Baú Ácido de Galão Sem Marca (Ativado)',
    whyItIsATrap: 'Custa muito barato e limpa rápido, mas tem pH extremo (ácido fluorídrico ou soda cáustica pura) sem inibidor de corrosão.',
    damageCaused: 'Queima rodas diamantadas, mancha cromados, resseca borrachas, oxida chicotes do motor e faz mal à saúde.',
    smartAlternative: 'Use V-Mol, Impact ou Moto-V (alcalinos balanceados) e Izer (pH neutro para ferroso).',
  },
  {
    id: 'trap-detergente-cozinha',
    trapName: 'Detergente de Louça ou Sabão em Pó na Lataria',
    whyItIsATrap: 'Foi formulado para arrancar gordura de panela, com zero lubrificação para o verniz automotivo.',
    damageCaused: 'Arranca toda a cera/selante, resseca borrachas e plásticos externos e facilita riscos na esfregação.',
    smartAlternative: 'Use V-Floc (Vonixx) ou shampoo automotivo pH neutro concentrado (rende mais e custa centavos por lavagem).',
  },
  {
    id: 'trap-esponja-cozinha',
    trapName: 'Esponja Amarela/Verde de Cozinha ou Escova de Roupa',
    whyItIsATrap: 'O lado verde é abrasivo industrial e a espuma comum retém grãos de areia na superfície.',
    damageCaused: 'Cria riscos profundos na pintura e marca vidros/faróis de forma que só sai com polimento pesado.',
    smartAlternative: 'Use luva de microfibra macia para lataria e pincel de cerdas macias para frestas.',
  },
  {
    id: 'trap-pretinho-acucar',
    trapName: '“Pretinho Caseiro” de Glicerina + Álcool + Açúcar/Groselha',
    whyItIsATrap: 'Receita antiga barata que melava o pneu por algumas horas.',
    damageCaused: 'Atrai formigas e poeira, respinga na pintura lateral e acelera o amarelamento/ressecamento da borracha.',
    smartAlternative: 'Use Delet para limpar a borracha antes e proteja com Shiny, Dark ou Revox.',
  },
  {
    id: 'trap-flanela-algodao',
    trapName: 'Flanela Laranja Comum ou Pano de Chão/Algodão',
    whyItIsATrap: 'Fibras curtas e rígidas que empurram a sujeira sobre o verniz em vez de encapsular.',
    damageCaused: 'Deixa o carro inteiro cheio de teias de aranha (swirls), principalmente em carros pretos e Black Piano.',
    smartAlternative: 'Invista em microfibras sem costura (300–600 GSM) separadas por código de cor.',
  },
];

// Item 16: Machines, Polishing Pads & Wet Sanding Guides
export interface MachineGuideItem {
  id: string;
  name: string;
  category: 'Lavagem' | 'Higienização' | 'Polimento';
  whatItDoes: string;
  bestUse: string;
  proTip: string;
}

export const DETAILING_MACHINES_GUIDE: MachineGuideItem[] = [
  {
    id: 'mac-snow-foam',
    name: 'Canhão Snow Foam (Shampoozeira)',
    category: 'Lavagem',
    whatItDoes: 'Acopla na lavadora de alta pressão e transforma shampoo diluído + ar em uma espuma densa (efeito neve).',
    bestUse: 'Pré-lavagem sem toque com V-Mol ou V-Floc para soltar barro e poeira antes de encostar a luva.',
    proTip: 'Regule o registro de ar no topo para espuma cremosa (não aguada demais) e sempre enxágue o canhão com água limpa no final para não entupir a telinha interna.',
  },
  {
    id: 'mac-extratora',
    name: 'Extratora Profissional (ex: IPC / WAP)',
    category: 'Higienização',
    whatItDoes: 'Injeta água limpa sob pressão no tecido e aspira simultaneamente a sujeira solta das camadas internas da espuma.',
    bestUse: 'Bancos de tecido, carpetes, tapetes e porta-malas após ação de Extractus ou Bactran.',
    proTip: 'Coloque APENAS água limpa no reservatório da extratora e borrife o químico direto no banco — isso evita espuma na turbina e deixa zero resíduo no tecido.',
  },
  {
    id: 'mac-roto-orbital',
    name: 'Politriz Roto-Orbital (Órbita 15mm ou 21mm)',
    category: 'Polimento',
    whatItDoes: 'Gira e oscila ao mesmo tempo em movimento orbital elíptico, dissipando calor com segurança.',
    bestUse: 'Ideal para iniciantes e profissionais no corte médio, refino, lustro espelhado e remoção de hologramas sem risco de queimar quinas.',
    proTip: 'Mantenha a boina 100% paralela à chapa (sem inclinar) para o prato não parar de girar; velocidade 3 a 5 com pressão moderada.',
  },
  {
    id: 'mac-rotativa',
    name: 'Politriz Rotativa (Eixo Direto)',
    category: 'Polimento',
    whatItDoes: 'Gira continuamente em torno de um único eixo central, gerando alto poder de corte e calor rápido.',
    bestUse: 'Remoção de marcas de lixa, riscos profundos em verniz duro e restauração pesada de faróis (uso técnico/avançado).',
    proTip: 'Exige muito controle em quinas e para-choques plásticos (esquentam muito rápido) e quase sempre pede finalização com Roto-Orbital para eliminar hologramas.',
  },
];

export interface PolishingPadGuide {
  id: string;
  stage: 'Corte Pesado' | 'Corte' | 'Refino' | 'Lustro / Super Lustro';
  material: string;
  colorHint: string;
  colorClass: string;
  pairWith: string;
  whenToUse: string;
  caution: string;
}

export const POLISHING_PADS_GUIDE: PolishingPadGuide[] = [
  {
    id: 'pad-la',
    stage: 'Corte Pesado',
    material: 'Boina de Lã (Natural ou Híbrida)',
    colorHint: 'Branca / Roxa / Amarela',
    colorClass: 'bg-purple-500',
    pairWith: 'V-Cut (Vonixx) ou Composto de Corte Pesado',
    whenToUse: 'Verniz muito duro, riscos profundos, casca de laranja severa ou marcas de lixa 1500/2000.',
    caution: 'Gera mais calor e marcas leves de boina — sempre siga com etapa de Refino e Lustro.',
  },
  {
    id: 'pad-microfibra',
    stage: 'Corte',
    material: 'Boina de Microfibra (Corte)',
    colorHint: 'Branca c/ interface azul/cinza',
    colorClass: 'bg-sky-500',
    pairWith: 'V-Cut ou V-20 em Politriz Roto-Orbital',
    whenToUse: 'Excelente poder de corte em Roto-Orbital com acabamento bem mais limpo que a lã.',
    caution: 'Limpe as fibras com ar comprimido ou escovinha a cada 2 peças para não empastar composto.',
  },
  {
    id: 'pad-espuma-corte',
    stage: 'Corte',
    material: 'Espuma Agressiva (Célula Firme)',
    colorHint: 'Roxa / Laranja / Azul Escuro (varia por marca)',
    colorClass: 'bg-orange-500',
    pairWith: 'V-Cut ou V-10 / V-20',
    whenToUse: 'Remoção de swirls moderados e oxidação em vernizes médios/macios sem agressividade excessiva.',
    caution: 'Verifique sempre a tabela de cores da marca da boina (Kers, Lincoln, Lake Country, Zacs variam).',
  },
  {
    id: 'pad-refino',
    stage: 'Refino',
    material: 'Espuma Média (Refino)',
    colorHint: 'Amarela / Verde / Laranja Média',
    colorClass: 'bg-amber-400',
    pairWith: 'V-20 ou V-30 (Vonixx)',
    whenToUse: 'Remove marcas deixadas pela etapa de corte e já entrega 85–90% do brilho em verniz médio (ótimo para polimento comercial 1 etapa).',
    caution: 'Não use excesso de composto (3 a 4 gotas tamanho ervilha após condicionar a boina).',
  },
  {
    id: 'pad-lustro',
    stage: 'Lustro / Super Lustro',
    material: 'Espuma Super Macia (Acabamento)',
    colorHint: 'Preta / Vermelha / Azul Macia',
    colorClass: 'bg-zinc-600',
    pairWith: 'V-40 (Vonixx) ou Selantes/Ceras em pasta',
    whenToUse: 'Etapa final para brilho espelhado profundo e eliminação de micro-hologramas em carros pretos e escuros.',
    caution: 'Trabalhe em velocidade baixa/média sem pressão para máximo reflexo.',
  },
];

export interface WetSandingGritGuide {
  grit: string;
  aggressiveness: 'Alta (Cuidado Extremo)' | 'Média' | 'Fina / Acabamento';
  idealUse: string;
  safetyRule: string;
}

export const WET_SANDING_GRITS: WetSandingGritGuide[] = [
  {
    grit: '1200',
    aggressiveness: 'Alta (Cuidado Extremo)',
    idealUse: 'Faróis muito amarelados/craquelados (etapa inicial) ou correção pesada de escorrido em repintura.',
    safetyRule: 'NUNCA use em pintura original de fábrica — risco altíssimo de atravessar o verniz.',
  },
  {
    grit: '1500',
    aggressiveness: 'Alta (Cuidado Extremo)',
    idealUse: 'Intermediária em restauração de faróis e nivelamento de repintura com bastante verniz.',
    safetyRule: 'Exige medidor de espessura na pintura e obrigatoriamente deve ser refinada com 2000/3000 antes de polir.',
  },
  {
    grit: '2000',
    aggressiveness: 'Média',
    idealUse: 'Remoção localizada de riscos fundos (sem chegar no primer), névoa de tinta e nivelamento moderado de casca de laranja.',
    safetyRule: 'Use sempre taco macio, água com gotas de shampoo neutro (lubrificação) e pare imediatamente se notar mudança de cor.',
  },
  {
    grit: '2500',
    aggressiveness: 'Fina / Acabamento',
    idealUse: 'Refino de marcas da lixa 2000 em pintura e preparação final de faróis antes do corte.',
    safetyRule: 'Mantenha movimentos retos e suaves, fugindo sempre de quinas e vincos.',
  },
  {
    grit: '3000',
    aggressiveness: 'Fina / Acabamento',
    idealUse: 'Acabamento ultrafino (Trizact / espuma) que deixa a superfície super fácil de puxar brilho já no corte leve/refino.',
    safetyRule: 'Reduz drasticamente o tempo de polimento e o aquecimento da chapa após lixamento.',
  },
];
