export type RegionFilter = 'Todas' | 'Zona Sul' | 'Zona Leste' | 'Zona Norte' | 'Centro / Oeste';

export interface PropertyHighlight {
  id: string;
  name: string;
  neighborhood: string;
  region: Exclude<RegionFilter, 'Todas'>;
  typology: string;
  distanceNote: string;
  startingPrice: number;
  minIncome: number;
  monthlyInstallmentFrom: number;
  deliveryStatus: string;
  highlights: string[];
  image: string;
  imageAlt: string;
}

export interface PurchaseFacility {
  id: 'fgts' | 'entrada' | 'subsidios';
  tabLabel: string;
  title: string;
  subtitle: string;
  summary: string;
  keyNumbers: { label: string; value: string }[];
  steps: string[];
  eligibilityNote: string;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  neighborhood: string;
  propertyType: string;
  before: string;
  outcome: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const IMAGES = {
  heroCondo: '/src/assets/images/hero_modern_sp_condo_1795735968879.jpg',
  interiorLiving: '/src/assets/images/interior_sunlit_apartment_1795735969298.jpg',
  leisurePool: '/src/assets/images/condo_lounge_pool_1795735969394.jpg',
  metroNeighborhood: '/src/assets/images/condo_metro_neighborhood_1795735969935.jpg',
} as const;

export const BROKER_CONTACT = {
  brand: 'Simulador Minha Casa Minha Vida',
  consultant: 'Peterson',
  email: 'spimoveis.peterson@gmail.com',
  whatsapp: '5511923536209',
  whatsappDisplay: '(11) 92353-6209',
  instagramUrl:
    'https://www.instagram.com/petersonimoveissp?utm_source=qr&avpt=MWQwOXllNWlna3U3eA==',
  instagramHandle: '@petersonimoveissp',
  city: 'São Paulo — SP',
  creciNotice: 'Consultoria Imobiliária Credenciada · Atendimento em toda a Grande São Paulo',
};

export const PROPERTIES: PropertyHighlight[] = [
  {
    id: 'vila-mariana-sul',
    name: 'Residencial Alameda das Flores',
    neighborhood: 'Saúde / Zona Sul',
    region: 'Zona Sul',
    typology: '2 Dorms · 38m² a 44m²',
    distanceNote: '450m da Estação Saúde (Linha Azul)',
    startingPrice: 249900,
    minIncome: 4200,
    monthlyInstallmentFrom: 1180,
    deliveryStatus: 'Lançamento · Obra acelerada',
    highlights: [
      'Entrada parcelada em até 48x durante a obra',
      'Aceita 100% do FGTS na composição da entrada',
      'Documentação e ITBI grátis para unidades selecionadas',
    ],
    image: IMAGES.heroCondo,
    imageAlt: 'Fachada contemporânea do Residencial Alameda das Flores com varandas e paisagismo em São Paulo',
  },
  {
    id: 'tatuape-leste',
    name: 'Reserva Urbana Vila Carrão',
    neighborhood: 'Vila Carrão / Zona Leste',
    region: 'Zona Leste',
    typology: '2 Dorms com Varanda · 36m² a 42m²',
    distanceNote: '6 min do Metrô Carrão e Radial Leste',
    startingPrice: 218000,
    minIncome: 3400,
    monthlyInstallmentFrom: 960,
    deliveryStatus: 'Em construção · Entrega prevista em 14 meses',
    highlights: [
      'Enquadrado no Minha Casa Minha Vida com subsídio de até R$ 55 mil',
      'Compatível com bônus estadual Casa Paulista',
      'Lazer completo com piscina, churrasqueira e coworking',
    ],
    image: IMAGES.leisurePool,
    imageAlt: 'Área de lazer com piscina e deck de madeira no condomínio Reserva Urbana Vila Carrão',
  },
  {
    id: 'santana-norte',
    name: 'Parque Jardim Santana',
    neighborhood: 'Tucuruvi / Zona Norte',
    region: 'Zona Norte',
    typology: '1 e 2 Dorms · 32m² a 41m²',
    distanceNote: '550m do Metrô Tucuruvi e Shopping',
    startingPrice: 229500,
    minIncome: 3700,
    monthlyInstallmentFrom: 1050,
    deliveryStatus: 'Pronto para morar · Últimas unidades',
    highlights: [
      'Mude imediatamente após a assinatura com a Caixa',
      'Composição de renda permitida para até 3 compradores',
      'Aprovação bancária acompanhada sem custo adicional',
    ],
    image: IMAGES.interiorLiving,
    imageAlt: 'Sala de estar iluminada com varanda no apartamento decorado do Parque Jardim Santana',
  },
  {
    id: 'barra-funda-oeste',
    name: 'Estação Barra Funda Living',
    neighborhood: 'Barra Funda / Centro-Oeste',
    region: 'Centro / Oeste',
    typology: 'Studio e 2 Dorms · 29m² a 40m²',
    distanceNote: '500m do Terminal Barra Funda (Metrô e CPTM)',
    startingPrice: 254000,
    minIncome: 4500,
    monthlyInstallmentFrom: 1240,
    deliveryStatus: 'Lançamento · Condição de pré-venda',
    highlights: [
      'Sinal facilitado a partir de R$ 800 na reserva',
      'Localização estratégica próxima à Av. Paulista e Marginal',
      'Lavanderia compartilhada, academia e rooftop panorâmico',
    ],
    image: IMAGES.metroNeighborhood,
    imageAlt: 'Edifício residencial moderno em rua arborizada próximo ao metrô na Barra Funda em São Paulo',
  },
];

export const PURCHASE_FACILITIES: PurchaseFacility[] = [
  {
    id: 'fgts',
    tabLabel: 'Uso do FGTS',
    title: 'Use o saldo do seu FGTS para reduzir ou zerar a entrada',
    subtitle: 'Trabalhou de carteira assinada? Seu fundo pode entrar hoje no negócio.',
    summary:
      'Se você possui 3 anos ou mais de contribuição sob o regime do FGTS (somando períodos consecutivos ou não), pode utilizar até 100% do saldo disponível para pagar parte da entrada ou amortizar o saldo financiado pela Caixa.',
    keyNumbers: [
      { label: 'Percentual liberado', value: 'Até 100% do saldo' },
      { label: 'Tempo mínimo de carteira', value: '36 meses somados' },
      { label: 'Custo da consulta', value: 'R$ 0 (Gratuito)' },
    ],
    steps: [
      'Consulte seu saldo atualizado diretamente pelo aplicativo oficial do FGTS.',
      'Envie os extratos básicos para análise prévia com o Peterson.',
      'Aplicamos o valor na composição da entrada antes de parcelar a diferença.',
    ],
    eligibilityNote:
      'Válido para compra do primeiro imóvel residencial urbano na Região Metropolitana de São Paulo dentro dos limites do SFH/MCMV.',
  },
  {
    id: 'entrada',
    tabLabel: 'Entrada Facilitada',
    title: 'Parcele a entrada direto com a construtora durante a obra',
    subtitle: 'Sem precisar ter R$ 40 mil guardados no banco para dar o primeiro passo.',
    summary:
      'Em empreendimentos na planta ou em construção, o valor não coberto pelo financiamento bancário é dividido em parcelas mensais ajustadas ao seu fluxo de caixa até a entrega das chaves, evitando comprometer o orçamento mensal.',
    keyNumbers: [
      { label: 'Sinal inicial na assinatura', value: 'A partir de R$ 800' },
      { label: 'Prazo de parcelamento', value: 'Até 60 meses' },
      { label: 'Composição de renda', value: 'Até 3 participantes' },
    ],
    steps: [
      'Aprovamos primeiro o seu limite de financiamento junto à Caixa Econômica.',
      'Subtraímos o subsídio aplicável e o seu saldo de FGTS do valor total.',
      'O saldo restante da entrada é parcelado diretamente em fluxo mensal acessível.',
    ],
    eligibilityNote:
      'Condição sujeita à aprovação de crédito e tabela vigente de cada empreendimento selecionado.',
  },
  {
    id: 'subsidios',
    tabLabel: 'Subsídios e Juros',
    title: 'Descontos habitacionais e taxas menores que o mercado tradicional',
    subtitle: 'Programas federal e estadual podem abater dezenas de milhares de reais do valor do apê.',
    summary:
      'Famílias com renda bruta mensal dentro das faixas do Minha Casa Minha Vida acessam juros anuais reduzidos e subsídios que não precisam ser devolvidos, além de poderem somar o incentivo estadual Casa Paulista em projetos participantes.',
    keyNumbers: [
      { label: 'Subsídio federal máximo', value: 'Até R$ 55.000' },
      { label: 'Taxa de juros anual', value: 'A partir de 4,25% a.a.' },
      { label: 'Prazo de financiamento', value: 'Até 420 meses (35 anos)' },
    ],
    steps: [
      'Calculamos sua faixa de renda bruta familiar (individual ou composta).',
      'Identificamos o valor exato de subsídio disponível para o seu perfil.',
      'Selecionamos apartamentos dentro do teto do programa próximos ao metrô.',
    ],
    eligibilityNote:
      'Valores de subsídio variam conforme renda familiar bruta, dependentes e região do imóvel.',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'mariana-carlos',
    clientName: 'Mariana Oliveira e Carlos Mendes',
    neighborhood: 'Vila Carrão · Zona Leste',
    propertyType: 'Apartamento 2 Dormitórios · 41m²',
    before: 'Pagavam R$ 1.750 de aluguel mensal e acreditavam que precisariam de R$ 45.000 à vista para financiar.',
    outcome: 'Comporam renda conjunta de R$ 5.400, usaram R$ 18.200 de FGTS, receberam subsídio e aprovaram na Caixa em 3 dias com parcelas de R$ 1.190.',
  },
  {
    id: 'rodrigo-ferreira',
    clientName: 'Rodrigo Ferreira Santos',
    neighborhood: 'Tucuruvi · Zona Norte',
    propertyType: 'Apartamento 2 Dormitórios · 38m²',
    before: 'Autônomo com movimentação em conta, havia recebido recusa em tentativas anteriores por falta de organização documental.',
    outcome: 'Com orientação contábil e comprovação correta de renda junto ao Peterson, obteve carta de crédito aprovada e parcelou a entrada em 36 meses.',
  },
  {
    id: 'patricia-lima',
    clientName: 'Patrícia Lima Nogueira',
    neighborhood: 'Saúde · Zona Sul',
    propertyType: 'Apartamento 2 Dormitórios · 40m²',
    before: 'Buscava imóvel próximo ao Metrô Linha Azul para reduzir 2 horas diárias de deslocamento até o trabalho.',
    outcome: 'Aproveitou isenção promocional de ITBI e registro no lançamento e fechou unidade a 5 minutos da estação com parcela menor que o aluguel anterior.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'renda-minima',
    question: 'Qual a renda familiar mínima necessária para comprar um apartamento em São Paulo?',
    answer:
      'É possível iniciar simulações com renda familiar bruta a partir de R$ 2.800 a R$ 3.400 mensais, dependendo da região escolhida. Caso a renda individual não atinja o valor desejado, você pode compor renda com cônjuge, namorado(a), familiares ou amigos.',
  },
  {
    id: 'custo-consultoria',
    question: 'A simulação e a consultoria do corretor Peterson têm algum custo?',
    answer:
      'Não. Todo o atendimento consultivo — desde a simulação de crédito, orientação sobre documentos, envio para aprovação na Caixa Econômica Federal até a visita aos decorados — é 100% gratuito para o comprador.',
  },
  {
    id: 'fgts-na-planta',
    question: 'Posso usar meu FGTS mesmo comprando um apartamento na planta?',
    answer:
      'Sim. Nos empreendimentos com financiamento associativo na planta pela Caixa, o saldo do FGTS é liberado já na etapa de assinatura do contrato bancário para compor parte do valor do imóvel e diminuir o valor financiado.',
  },
  {
    id: 'autonomo',
    question: 'Sou autônomo ou MEI. Consigo aprovar financiamento habitacional?',
    answer:
      'Sim. Profissionais liberais, autônomos e MEIs podem comprovar renda por meio de Declaração de Imposto de Renda, extratos bancários e pró-labore. Na consultoria, analisamos seus comprovantes antes de enviar ao banco para maximizar a chance de aprovação.',
  },
  {
    id: 'documentacao-gratis',
    question: 'Como funciona o benefício de ITBI e registro grátis?',
    answer:
      'Em lançamentos e campanhas específicas das construtoras parceiras, o comprador do primeiro imóvel ganha o pagamento do ITBI (Imposto de Transmissão) e da taxa de registro em cartório — uma economia média entre R$ 6.000 e R$ 11.000 no fechamento.',
  },
];

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
}

export interface SimulationResult {
  estimatedFinancing: number;
  estimatedSubsidy: number;
  estimatedTotalPower: number;
  estimatedMonthlyInstallment: number;
  downPaymentBalance: number;
}

export function calculatePreliminarySimulation(
  monthlyIncome: number,
  fgtsBalance: number,
  initialSavings: number,
  targetPropertyPrice: number
): SimulationResult {
  const safeIncome = Math.max(2000, monthlyIncome);
  const maxInstallment = Math.round(safeIncome * 0.29);

  let estimatedSubsidy = 0;
  if (safeIncome <= 2850) {
    estimatedSubsidy = 55000;
  } else if (safeIncome <= 4700) {
    const ratio = (4700 - safeIncome) / (4700 - 2850);
    estimatedSubsidy = Math.round((8000 + ratio * 37000) / 500) * 500;
  } else if (safeIncome <= 8000) {
    estimatedSubsidy = 0;
  }

  // Approximate financing capacity over 420 months with MCMV rates (4.75% - 8.16% p.a.)
  const annualRate = safeIncome <= 4700 ? 0.0525 : safeIncome <= 8000 ? 0.0766 : 0.0899;
  const monthlyRate = annualRate / 12;
  const months = 420;
  const presentValueFactor =
    (1 - Math.pow(1 + monthlyRate, -months)) / monthlyRate;

  const estimatedFinancing = Math.round((maxInstallment * presentValueFactor) / 1000) * 1000;
  const estimatedTotalPower =
    estimatedFinancing + estimatedSubsidy + fgtsBalance + initialSavings;

  const referencePrice = Math.max(targetPropertyPrice, 218000);
  const coveredByCreditAndResources =
    estimatedFinancing + estimatedSubsidy + fgtsBalance + initialSavings;
  const downPaymentBalance = Math.max(0, referencePrice - coveredByCreditAndResources);

  return {
    estimatedFinancing,
    estimatedSubsidy,
    estimatedTotalPower,
    estimatedMonthlyInstallment: maxInstallment,
    downPaymentBalance,
  };
}
