/**
 * Regras do Minha Casa Minha Vida 2027 (Resolução CCFGTS nº 1.171,
 * de 17/12/2026, publicada no DOU em 24/12/2026, em vigor em 04/01/2027).
 *
 * Fontes: texto da resolução no DOU (in.gov.br) + notas oficiais dos
 * ministérios de 17/12/2026.
 *
 * O QUE MUDOU EM 2027 (só isto foi alterado em relação à tabela antiga):
 * - Faixa 3, renda de R$ 5.000,01 a R$ 7.600: 7% a.a. (cotista do FGTS)
 *   e 7,5% a.a. (não cotista). Antes: 7,66% / 8,16%.
 * - Classe Média, renda de R$ 9.600,01 a R$ 11.600: até 9% a.a.
 *   (antes 10%). Renda de R$ 11.600,01 a R$ 13.000 segue 10%.
 * - Faixas 1 e 2: teto do imóvel sobe para R$ 290.000 em São Paulo
 *   (antes R$ 275.000).
 *
 * O QUE NÃO MUDOU (valores herdados do cálculo atual, sem alteração):
 * - Faixas 1 e 2 (renda até R$ 4.700): 5,25% a.a.
 * - Faixa 3 fora da subfaixa 2027 (R$ 4.700,01–R$ 5.000 e
 *   R$ 7.600,01–R$ 8.000): 7,66% a.a.
 * - Classe Média (renda acima de R$ 8.000): 8,99% a.a. — já está no
 *   teto novo de 9% a.a., por isso não foi alterado.
 * - Subsídio: mesma tabela do cálculo atual (até R$ 55.000).
 * - Tetos: Faixa 3 R$ 400.000; Classe Média renda R$ 13.000 e
 *   imóvel R$ 600.000.
 *
 * ATENÇÃO — o texto da resolução fixa 5,34% a.a. como a taxa do
 * empréstimo do FGTS AO BANCO nessa subfaixa. NÃO é a taxa do
 * comprador. As taxas finais ao comprador (7% / 7,5%) vêm das notas
 * oficiais dos ministérios. Nunca exibir 5,34% como taxa do cliente.
 *
 * PREMISSAS (assumidas aqui, confirmar com o correspondente):
 * - "Cotista" = o comprador tem conta no FGTS. O simulador considera
 *   cotista quem informa saldo de FGTS maior que zero OU 3+ anos de
 *   carteira assinada (trabalho formal gera conta no FGTS).
 * - Prazo máximo: idade do comprador mais velho + prazo <= 80 anos e
 *   6 meses (regra do banco), limitado a 420 meses.
 * - Faixas de renda (tabela padrão do programa): Faixa 1 até
 *   R$ 2.850; Faixa 2 até R$ 4.700; Faixa 3 até R$ 8.000; Classe Média
 *   até R$ 13.000.
 */

import { formatBRL, type SimulationResult } from './properties';

export interface Simulation2027Input {
  monthlyIncome: number;
  fgtsBalance: number;
  initialSavings: number;
  targetPropertyPrice: number;
  /** true quando o comprador tem conta no FGTS. */
  isCotista: boolean;
  /** Nascimento do comprador mais velho; null quando não informado. */
  birthDate: Date | null;
}

export interface Simulation2027Result extends SimulationResult {
  annualRate: number;
  months: number;
  faixaLabel: string;
  propertyCap: number | null;
}

/** Regra do banco: idade + prazo do financiamento <= 80 anos e 6 meses. */
export const MAX_AGE_PLUS_TERM_YEARS = 80.5;

export function annualRate2027(monthlyIncome: number, isCotista: boolean): number {
  const income = Math.max(2000, monthlyIncome);
  if (income <= 4700) return 0.0525;
  if (income <= 5000) return 0.0766;
  if (income <= 7600) return isCotista ? 0.07 : 0.075;
  if (income <= 8000) return 0.0766;
  return 0.0899;
}

export function faixaLabelForIncome(monthlyIncome: number): string {
  if (monthlyIncome <= 2850) return 'Faixa 1';
  if (monthlyIncome <= 4700) return 'Faixa 2';
  if (monthlyIncome <= 8000) return 'Faixa 3';
  if (monthlyIncome <= 13000) return 'Classe Média';
  return 'Acima dos tetos do programa';
}

export function propertyCapForIncome(monthlyIncome: number): number | null {
  if (monthlyIncome <= 5000) return 290000;
  if (monthlyIncome <= 8000) return 400000;
  if (monthlyIncome <= 13000) return 600000;
  return null;
}

function ageInYears(birthDate: Date, ref: Date): number {
  let age = ref.getFullYear() - birthDate.getFullYear();
  const m = ref.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && ref.getDate() < birthDate.getDate())) age -= 1;
  return age;
}

export function financingMonthsForBirthDate(
  birthDate: Date | null,
  ref: Date = new Date()
): number {
  if (!birthDate || Number.isNaN(birthDate.getTime())) return 420;
  const age = ageInYears(birthDate, ref);
  const maxByAge = Math.floor((MAX_AGE_PLUS_TERM_YEARS - age) * 12);
  return Math.min(420, Math.max(0, maxByAge));
}

export function calculateSimulation2027(
  input: Simulation2027Input
): Simulation2027Result {
  const safeIncome = Math.max(2000, input.monthlyIncome);
  const maxInstallment = Math.round(safeIncome * 0.29);

  // Subsídio — mesma tabela do cálculo atual (sem mudança em 2027).
  let estimatedSubsidy = 0;
  if (safeIncome <= 2850) {
    estimatedSubsidy = 55000;
  } else if (safeIncome <= 4700) {
    const ratio = (4700 - safeIncome) / (4700 - 2850);
    estimatedSubsidy = Math.round((8000 + ratio * 37000) / 500) * 500;
  }

  const annualRate = annualRate2027(safeIncome, input.isCotista);
  const months = financingMonthsForBirthDate(input.birthDate);
  const monthlyRate = annualRate / 12;
  const presentValueFactor =
    months > 0 ? (1 - Math.pow(1 + monthlyRate, -months)) / monthlyRate : 0;
  const estimatedFinancing = Math.round(
    (maxInstallment * presentValueFactor) / 1000
  ) * 1000;
  const estimatedTotalPower =
    estimatedFinancing + estimatedSubsidy + input.fgtsBalance + input.initialSavings;

  const referencePrice = Math.max(input.targetPropertyPrice, 218000);
  const downPaymentBalance = Math.max(0, referencePrice - estimatedTotalPower);

  return {
    estimatedFinancing,
    estimatedSubsidy,
    estimatedTotalPower,
    estimatedMonthlyInstallment: maxInstallment,
    downPaymentBalance,
    annualRate,
    months,
    faixaLabel: faixaLabelForIncome(safeIncome),
    propertyCap: propertyCapForIncome(safeIncome),
  };
}

export interface RecommendedDevelopment {
  id: string;
  name: string;
  neighborhood: string;
  typology: string;
  startingPrice: number;
}

/**
 * Empreendimentos recomendados — SÓ preços da tabela oficial do folder.
 * Os preços da planilha "Base Plano&Plano" (Butantã R$ 227.761 /
 * Essência R$ 217.531) são guia interno e NUNCA aparecem aqui.
 */
export const RECOMMENDED_DEVELOPMENTS: RecommendedDevelopment[] = [
  {
    id: 'plano-mais-butanta-1dorm',
    name: 'Plano&Mais Butantã',
    neighborhood: 'Butantã · Zona Oeste',
    typology: '1 dormitório',
    startingPrice: 227329,
  },
  {
    id: 'plano-essencia-life-2dorm',
    name: 'Plano&Essência Life',
    neighborhood: 'Rio Pequeno · Zona Oeste',
    typology: '2 dormitórios',
    startingPrice: 214878,
  },
  {
    id: 'plano-mais-butanta-2dorm',
    name: 'Plano&Mais Butantã',
    neighborhood: 'Butantã · Zona Oeste',
    typology: '2 dormitórios com sacada',
    startingPrice: 326500,
  },
];

export function recommendDevelopment(
  typology: '1 dormitório' | '2 dormitórios'
): RecommendedDevelopment {
  // 1 dorm: só o Butantã tem 1 dorm. 2 dorms: Essência é o 2 dorms
  // mais barato (fallback oficial do Peterson).
  return typology === '1 dormitório'
    ? RECOMMENDED_DEVELOPMENTS[0]
    : RECOMMENDED_DEVELOPMENTS[1];
}

export function formatRatePercent(annualRate: number): string {
  return `${(annualRate * 100).toLocaleString('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}%`;
}

export function resultSummaryText(
  fullName: string,
  region: string,
  typology: string,
  income: number,
  fgts: number,
  savings: number,
  sim: Simulation2027Result,
  rec: RecommendedDevelopment
): string {
  return (
    `Olá Peterson! Fiz uma simulação online (taxas 2027):\n` +
    `• Nome: ${fullName}\n` +
    `• Região desejada: ${region}\n` +
    `• Tipologia: ${typology}\n` +
    `• Renda familiar bruta: ${formatBRL(income)}\n` +
    `• Saldo FGTS: ${formatBRL(fgts)}\n` +
    `• Reserva inicial: ${formatBRL(savings)}\n` +
    `• Faixa: ${sim.faixaLabel}\n` +
    `• Taxa aplicada: ${formatRatePercent(sim.annualRate)} ao ano, ${sim.months} meses\n` +
    `• Financiamento estimado: ${formatBRL(sim.estimatedFinancing)}\n` +
    `• Subsídio estimado: ${sim.estimatedSubsidy > 0 ? formatBRL(sim.estimatedSubsidy) : 'Sob consulta'}\n` +
    `• Parcela estimada: ${formatBRL(sim.estimatedMonthlyInstallment)}/mês\n` +
    `• Empreendimento sugerido: ${rec.name} (${rec.typology}) — a partir de ${formatBRL(rec.startingPrice)}`
  );
}
