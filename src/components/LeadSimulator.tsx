import { useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Copy,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { BROKER_CONTACT, formatBRL } from '../data/properties';
import {
  calculateSimulation2027,
  formatRatePercent,
  recommendDevelopment,
  resultSummaryText,
  type RecommendedDevelopment,
  type Simulation2027Result,
} from '../data/mcmv2027';
import { MCMV_LOGO_DATA_URI } from '../data/mcmvLogo';
import {
  formatAttributionNote,
  getStoredAttribution,
  trackFollowUpContact,
  trackLeadConversion,
  trackSimulatorInteraction,
} from '../utils/googleAds';
import { deliverLead, type LeadPayload } from '../utils/leadDelivery';
import { trackMetaLead } from '../utils/metaPixel';

interface LeadSimulatorProps {
  contextNote: string;
}

const INCOME_PRESETS = [3500, 5000, 7500, 10000];
const REGIONS = [
  'Zona Oeste (São Paulo)',
  'Centro (São Paulo)',
  'Zona Leste (São Paulo)',
  'Zona Norte (São Paulo)',
  'Zona Sul (São Paulo)',
  'Grande ABC',
  'Grande São Paulo',
];
const TYPOLOGIES = ['1 dormitório', '2 dormitórios'] as const;

function formatPhoneBR(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function maskBirthDate(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function parseBirthDate(raw: string): Date | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw.trim());
  if (!m) return null;
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  if (year < 1920 || year > 2010 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

function parseBRLDigits(raw: string): number {
  const digits = raw.replace(/\D/g, '');
  return digits ? parseInt(digits, 10) : 0;
}

function formatBRLPlain(value: number): string {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 }).format(value);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function YesNo({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
  hint?: string;
}) {
  return (
    <div>
      <span className="block text-sm font-semibold text-[#001FBB] mb-2">{label}</span>
      <div
        className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg border border-slate-200"
        role="group"
        aria-label={label}
      >
        {([true, false] as const).map((option) => (
          <button
            key={option ? 'sim' : 'nao'}
            type="button"
            onClick={() => {
              trackSimulatorInteraction();
              onChange(option);
            }}
            aria-pressed={value === option}
            className={`min-h-[44px] px-3 py-1.5 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
              value === option
                ? 'bg-white text-[#001FBB] shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-[#001FBB]'
            }`}
          >
            {option ? 'Sim' : 'Não'}
          </button>
        ))}
      </div>
      {hint && <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">{hint}</p>}
    </div>
  );
}

export function LeadSimulator({ contextNote }: LeadSimulatorProps) {
  // --- Form fields (single page, in order) ---
  const [birthDate, setBirthDate] = useState('');
  const [monthlyIncome, setMonthlyIncome] = useState<number>(6000);
  const [multiBuyer, setMultiBuyer] = useState(false);
  const [ownsProperty, setOwnsProperty] = useState(false);
  const [benefitedBefore, setBenefitedBefore] = useState(false);
  const [carteira3Plus, setCarteira3Plus] = useState(false);
  const [fgtsBalance, setFgtsBalance] = useState<number>(0);
  const [initialSavings, setInitialSavings] = useState<number>(0);
  const [targetRegion, setTargetRegion] = useState<string>(REGIONS[0]);
  const [typology, setTypology] =
    useState<(typeof TYPOLOGIES)[number]>('2 dormitórios');

  // --- Result ---
  const [result, setResult] = useState<Simulation2027Result | null>(null);
  const [recommendation, setRecommendation] =
    useState<RecommendedDevelopment | null>(null);
  const [formErrors, setFormErrors] = useState<{ birthDate?: string; income?: string }>({});
  const resultRef = useRef<HTMLDivElement>(null);

  // --- Contact (only after the result) ---
  const [fullName, setFullName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [lgpdAccepted, setLgpdAccepted] = useState(false);
  const [contactErrors, setContactErrors] = useState<{
    fullName?: string;
    whatsapp?: string;
    email?: string;
    lgpd?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>(
    'idle'
  );

  const effectiveFgts = carteira3Plus ? fgtsBalance : 0;
  // Cotista = tem conta no FGTS: saldo informado ou 3+ anos de carteira.
  const isCotista = effectiveFgts > 0 || carteira3Plus;

  const attribution = getStoredAttribution();
  const attributionNote = formatAttributionNote(attribution);

  const summaryText =
    result && recommendation
      ? `${resultSummaryText(
          fullName,
          targetRegion,
          typology,
          monthlyIncome,
          effectiveFgts,
          initialSavings,
          result,
          recommendation
        )}${contextNote ? `\n• Observação: ${contextNote}` : ''}${
          attributionNote ? `\n• Origem do anúncio: ${attributionNote}` : ''
        }`
      : '';

  const handleSimulate = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof formErrors = {};
    const parsedBirth = parseBirthDate(birthDate);
    if (!parsedBirth) {
      nextErrors.birthDate =
        'Informe uma data válida no formato DD/MM/AAAA (ex: 15/05/1990).';
    } else {
      const age =
        new Date().getFullYear() - parsedBirth.getFullYear();
      if (age < 18 || age > 100) {
        nextErrors.birthDate = 'A idade do comprador deve estar entre 18 e 100 anos.';
      }
    }
    if (!monthlyIncome || monthlyIncome < 1000) {
      nextErrors.income = 'Informe uma renda familiar bruta a partir de R$ 1.000.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }
    setFormErrors({});

    const rec = recommendDevelopment(typology);
    const sim = calculateSimulation2027({
      monthlyIncome,
      fgtsBalance: effectiveFgts,
      initialSavings,
      targetPropertyPrice: rec.startingPrice,
      isCotista,
      birthDate: parsedBirth,
    });
    setRecommendation(rec);
    setResult(sim);
    trackSimulatorInteraction();
    // O resultado aparece logo abaixo do formulário, na mesma página.
    window.setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handlePhoneChange = (value: string) => {
    setWhatsapp(formatPhoneBR(value));
    if (contactErrors.whatsapp) {
      setContactErrors((prev) => ({ ...prev, whatsapp: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!result || !recommendation) return;
    const nextErrors: typeof contactErrors = {};

    if (fullName.trim().length < 3) {
      nextErrors.fullName = 'Informe seu nome completo para receber a simulação.';
    }
    const phoneDigits = whatsapp.replace(/\D/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 11) {
      nextErrors.whatsapp =
        'Digite um número de WhatsApp válido com DDD (ex: 11 99999-9999).';
    }
    if (email.trim() && !isValidEmail(email)) {
      nextErrors.email = 'Digite um endereço de e-mail válido ou deixe em branco.';
    }
    if (!lgpdAccepted) {
      nextErrors.lgpd =
        'Confirme a autorização para enviarmos a sua simulação e entrarmos em contato.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setContactErrors(nextErrors);
      return;
    }
    setContactErrors({});
    setIsSubmitting(true);

    const leadFields: LeadPayload = {
      Nome: fullName.trim(),
      WhatsApp: whatsapp,
      ...(email.trim() ? { Email: email.trim() } : {}),
      Preferencia_de_Contato: 'WhatsApp',
      Regiao_Desejada: targetRegion,
      Tipologia: typology,
      Renda_Familiar_Bruta: formatBRL(monthlyIncome),
      Saldo_FGTS: formatBRL(effectiveFgts),
      Reserva_Inicial: formatBRL(initialSavings),
      Financiamento_Estimado: formatBRL(result.estimatedFinancing),
      Subsidio_Estimado:
        result.estimatedSubsidy > 0
          ? formatBRL(result.estimatedSubsidy)
          : 'Sob consulta',
      Parcela_Estimada: `${formatBRL(result.estimatedMonthlyInstallment)}/mês`,
      Observacao: contextNote || 'Simulador 2027 — fluxo novo',
      Origem_Google_Ads: attributionNote || 'Acesso direto / orgânico',
      Data_Nascimento_Comprador: birthDate,
      Mais_De_Um_Comprador_Ou_Dependente: multiBuyer ? 'Sim' : 'Não',
      Possui_Imovel_Proprio: ownsProperty ? 'Sim' : 'Não',
      Ja_Beneficiado_MCMV: benefitedBefore ? 'Sim' : 'Não',
      Carteira_Assinada_3_Anos: carteira3Plus ? 'Sim' : 'Não',
      Taxa_Aplicada: `${formatRatePercent(result.annualRate)} ao ano (2027, ${
        isCotista ? 'cotista' : 'não cotista'
      })`,
      Prazo_Meses: `${result.months} meses`,
      Faixa_MCMV: result.faixaLabel,
      Empreendimento_Recomendado: `${recommendation.name} (${recommendation.typology}) — a partir de ${formatBRL(recommendation.startingPrice)}`,
    };

    setEmailStatus('sending');
    const subject = `Novo Lead Simulador 2027: ${fullName.trim()} (${whatsapp})`;
    void deliverLead(leadFields, subject).then((delivery) => {
      setEmailStatus(delivery === 'sent' ? 'sent' : 'failed');
    });

    // Mantém a transição rápida: o envio continua em segundo plano.
    await new Promise<void>((resolve) => setTimeout(resolve, 2500));

    await trackLeadConversion({
      email: email.trim(),
      phone: whatsapp,
      propertyId: `${targetRegion}-${typology}`,
      propertyName: `${typology} em ${targetRegion}`,
      estimatedFinancing: result.estimatedFinancing,
      monthlyIncome,
      lgpdConsent: lgpdAccepted,
    });
    trackMetaLead(result.estimatedFinancing);

    setIsSubmitting(false);
    setSubmitted(true);
  };

  const whatsappHref = `https://wa.me/${BROKER_CONTACT.whatsapp}?text=${encodeURIComponent(
    summaryText
  )}`;

  const mailtoHref = `mailto:${BROKER_CONTACT.email}?subject=${encodeURIComponent(
    `Simulação Online 2027 — ${fullName || 'Novo Lead'}`
  )}&body=${encodeURIComponent(summaryText)}`;

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      trackFollowUpContact('copy_summary');
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      setCopiedSummary(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setCopiedSummary(false);
    setEmailStatus('idle');
    setResult(null);
    setRecommendation(null);
  };

  const shortfall =
    result && recommendation
      ? recommendation.startingPrice - result.estimatedTotalPower
      : 0;

  return (
    <section
      id="simulador"
      className="bg-[#001FBB] text-white border-b border-[#001A9E] py-12 lg:py-16"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <div className="mb-5 flex justify-center">
            <div className="rounded-xl bg-white px-5 py-3 shadow-sm">
              <img
                src={MCMV_LOGO_DATA_URI}
                alt="Minha Casa Minha Vida"
                className="h-14 w-auto sm:h-16"
              />
            </div>
          </div>
          <p className="mb-3 text-4xl font-bold leading-tight text-[#FF8A16] tracking-wide sm:text-5xl">
            SIMULADOR ONLINE · NOVAS TAXAS 2027
          </p>
          <h1
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            Descubra quanto você pode financiar
          </h1>
          <p className="mt-3 text-base text-blue-100 leading-relaxed">
            Responda em menos de 1 minuto e veja na hora quanto o programa libera
            para o seu perfil — com as taxas novas do Minha Casa Minha Vida,
            válidas a partir de 04/01/2027.
          </p>
          {contextNote && (
            <p className="mt-3 text-sm font-semibold text-[#FF8A16]">
              Seleção aplicada: {contextNote}
            </p>
          )}
        </div>

        {/* ---- Single-page form ---- */}
        <form
          onSubmit={handleSimulate}
          noValidate
          className="bg-white text-slate-900 rounded-xl p-6 sm:p-8 border border-slate-200 space-y-6"
        >
          <div>
            <label
              htmlFor="birth-date"
              className="block text-sm font-semibold text-[#001FBB] mb-1.5"
            >
              Nascimento do comprador mais velho
            </label>
            <input
              id="birth-date"
              type="text"
              inputMode="numeric"
              autoComplete="bday"
              value={birthDate}
              onChange={(e) => {
                setBirthDate(maskBirthDate(e.target.value));
                if (formErrors.birthDate)
                  setFormErrors((p) => ({ ...p, birthDate: undefined }));
              }}
              placeholder="DD/MM/AAAA"
              className="w-full min-h-[48px] px-3.5 py-2.5 text-base text-slate-950 bg-white border border-slate-300 rounded-lg tabular-nums focus:border-[#FF8A16]"
            />
            {formErrors.birthDate && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{formErrors.birthDate}</span>
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="income"
              className="block text-sm font-semibold text-[#001FBB] mb-1.5"
            >
              Renda familiar bruta
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                R$
              </span>
              <input
                id="income"
                type="text"
                inputMode="numeric"
                value={formatBRLPlain(monthlyIncome)}
                onChange={(e) => {
                  trackSimulatorInteraction();
                  setMonthlyIncome(parseBRLDigits(e.target.value));
                  if (formErrors.income)
                    setFormErrors((p) => ({ ...p, income: undefined }));
                }}
                placeholder="6.000"
                className="w-full min-h-[48px] pl-10 pr-3.5 py-2.5 text-base font-bold text-slate-950 bg-white border border-slate-300 rounded-lg tabular-nums focus:border-[#FF8A16]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-3">
              {INCOME_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    trackSimulatorInteraction();
                    setMonthlyIncome(preset);
                  }}
                  className={`min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors tabular-nums cursor-pointer ${
                    monthlyIncome === preset
                      ? 'bg-[#001FBB] text-white border-[#001FBB]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {formatBRL(preset)}
                </button>
              ))}
            </div>
            {formErrors.income && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{formErrors.income}</span>
              </p>
            )}
          </div>

          <YesNo
            label="Há mais de um comprador ou dependente?"
            value={multiBuyer}
            onChange={setMultiBuyer}
          />

          <YesNo
            label="Possui algum apartamento ou casa em seu nome?"
            value={ownsProperty}
            onChange={setOwnsProperty}
            hint="O programa é para a compra do primeiro imóvel."
          />

          <YesNo
            label="Já foi beneficiado pelo Minha Casa, Minha Vida?"
            value={benefitedBefore}
            onChange={setBenefitedBefore}
            hint="Quem já usou o benefício não pode usar de novo."
          />

          <YesNo
            label="Tem ou já teve 3 anos ou mais de carteira assinada, somando os períodos?"
            value={carteira3Plus}
            onChange={(v) => {
              setCarteira3Plus(v);
              if (!v) setFgtsBalance(0);
            }}
            hint="Com 3 anos ou mais de contribuição você pode usar o saldo do FGTS na entrada."
          />

          <div>
            <label
              htmlFor="fgts"
              className="block text-sm font-semibold text-[#001FBB] mb-1.5"
            >
              Valor aproximado do FGTS
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                R$
              </span>
              <input
                id="fgts"
                type="text"
                inputMode="numeric"
                value={formatBRLPlain(fgtsBalance)}
                disabled={!carteira3Plus}
                onChange={(e) => {
                  trackSimulatorInteraction();
                  setFgtsBalance(parseBRLDigits(e.target.value));
                }}
                placeholder="0"
                className="w-full min-h-[48px] pl-10 pr-3.5 py-2.5 text-base font-bold text-slate-950 bg-white border border-slate-300 rounded-lg tabular-nums focus:border-[#FF8A16] disabled:bg-slate-100 disabled:text-slate-400"
              />
            </div>
            {!carteira3Plus && (
              <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                Para usar o FGTS na entrada é preciso ter 3 anos ou mais de
                carteira assinada. Responda “Sim” acima para informar o valor.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="savings"
              className="block text-sm font-semibold text-[#001FBB] mb-1.5"
            >
              Reserva inicial disponível (opcional)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                R$
              </span>
              <input
                id="savings"
                type="text"
                inputMode="numeric"
                value={formatBRLPlain(initialSavings)}
                onChange={(e) => {
                  trackSimulatorInteraction();
                  setInitialSavings(parseBRLDigits(e.target.value));
                }}
                placeholder="0"
                className="w-full min-h-[48px] pl-10 pr-3.5 py-2.5 text-base font-bold text-slate-950 bg-white border border-slate-300 rounded-lg tabular-nums focus:border-[#FF8A16]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="region-select"
                className="block text-sm font-semibold text-[#001FBB] mb-1.5"
              >
                Onde você quer morar?
              </label>
              <select
                id="region-select"
                value={targetRegion}
                onChange={(e) => setTargetRegion(e.target.value)}
                className="w-full min-h-[48px] bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-[#001FBB] focus:border-[#FF8A16]"
              >
                {REGIONS.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="typology-select"
                className="block text-sm font-semibold text-[#001FBB] mb-1.5"
              >
                Quantos dormitórios?
              </label>
              <select
                id="typology-select"
                value={typology}
                onChange={(e) =>
                  setTypology(e.target.value as (typeof TYPOLOGIES)[number])
                }
                className="w-full min-h-[48px] bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-[#001FBB] focus:border-[#FF8A16]"
              >
                {TYPOLOGIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 min-h-[52px] px-6 py-3 text-base font-bold text-white bg-[#FF8A16] hover:bg-[#E67A0A] rounded-lg transition-colors cursor-pointer"
          >
            <span>Simular agora</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <p className="text-xs text-slate-500 leading-relaxed">
            Simulação gratuita e sem compromisso de compra. Seus dados estão
            protegidos conforme a LGPD.
          </p>
        </form>

        {/* ---- Result (inline, below the form) ---- */}
        {result && recommendation && (
          <div ref={resultRef} className="mt-8 scroll-mt-6">
            <div className="bg-white text-slate-900 rounded-xl p-6 sm:p-8 border border-slate-200 space-y-6">
              <div>
                <p className="inline-block text-xs font-bold text-white bg-[#001FBB] rounded-full px-3 py-1 mb-3">
                  NOVAS TAXAS 2027 · VÁLIDAS A PARTIR DE 04/01/2027
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#001FBB]">
                  Sua simulação está pronta.
                </h2>
                <p className="mt-3 font-display text-3xl font-bold text-slate-950 tabular-nums">
                  Você pode financiar até {formatBRL(result.estimatedFinancing)}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Minha Casa Minha Vida, {result.faixaLabel}. Estimativa sujeita
                  à análise de crédito.
                </p>
              </div>

              {(ownsProperty || benefitedBefore) && (
                <div className="flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-900">
                  <AlertCircle
                    className="w-5 h-5 shrink-0 text-amber-600"
                    aria-hidden="true"
                  />
                  <span>
                    {ownsProperty &&
                      'Você informou que já tem imóvel no nome: o programa é para a compra do primeiro imóvel. '}
                    {benefitedBefore &&
                      'Você informou que já foi beneficiado pelo Minha Casa Minha Vida: o programa não permite um segundo benefício. '}
                    O consultor confirma as opções para o seu caso.
                  </span>
                </div>
              )}

              <div className="bg-[#F4F7FB] border border-slate-200 rounded-lg p-4 space-y-2.5 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-slate-600">Parcela do financiamento</span>
                  <span className="font-bold text-[#001FBB] tabular-nums">
                    {formatBRL(result.estimatedMonthlyInstallment)}/mês
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-600">Taxa e prazo</span>
                  <span className="font-semibold text-slate-900 text-right tabular-nums">
                    {formatRatePercent(result.annualRate)} ao ano · {result.months}{' '}
                    meses · Price
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-600">Subsídio estimado (MCMV)</span>
                  <span className="font-semibold text-[#001FBB] tabular-nums">
                    {result.estimatedSubsidy > 0
                      ? formatBRL(result.estimatedSubsidy)
                      : 'Sob consulta'}
                  </span>
                </div>
                {effectiveFgts > 0 && (
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-600">FGTS aplicado na entrada</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {formatBRL(effectiveFgts)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between gap-4">
                  <span className="text-slate-600">Teto do imóvel para a sua faixa</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {result.propertyCap
                      ? formatBRL(result.propertyCap)
                      : 'Sob consulta'}
                  </span>
                </div>
                <p className="pt-1 text-xs text-slate-500 leading-relaxed">
                  A parcela do financiamento só começa após a entrega das chaves.
                </p>
              </div>

              <div className="border border-slate-200 rounded-lg p-4">
                <p className="text-xs font-semibold text-slate-500 mb-1">
                  EMPREENDIMENTO SUGERIDO PARA VOCÊ
                </p>
                <p className="font-display text-xl font-bold text-[#001FBB]">
                  {recommendation.name}
                </p>
                <p className="text-sm text-slate-600">
                  {recommendation.neighborhood} · {recommendation.typology}
                </p>
                <p className="mt-2 text-sm">
                  A partir de{' '}
                  <span className="font-bold text-slate-950 tabular-nums">
                    {formatBRL(recommendation.startingPrice)}
                  </span>
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Preço a partir de, conforme tabela oficial do folder.
                </p>
                {shortfall > 0 && (
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                    O valor estimado ainda não cobre o preço do apê — o consultor
                    monta o fluxo de entrada para fechar a diferença.
                  </p>
                )}
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">
                Os procedimentos do banco para as taxas novas ainda estão sendo
                ajustados — a simulação com a taxa nova no banco pode levar
                alguns dias depois do dia 4.
              </p>

              {/* ---- Contact capture (only after the result) ---- */}
              {!submitted ? (
                <form onSubmit={handleSubmit} noValidate className="space-y-4 pt-2 border-t border-slate-200">
                  <h3 className="font-display text-xl font-bold text-[#001FBB] pt-4">
                    Em qual WhatsApp posso enviar a simulação e o book do
                    apartamento?
                  </h3>

                  <div>
                    <label
                      htmlFor="lead-name"
                      className="block text-sm font-semibold text-[#001FBB] mb-1.5"
                    >
                      Nome completo
                    </label>
                    <input
                      id="lead-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (contactErrors.fullName)
                          setContactErrors((p) => ({ ...p, fullName: undefined }));
                      }}
                      placeholder="Ex: Juliana Andrade Silva"
                      className="w-full min-h-[48px] px-3.5 py-2.5 text-base text-slate-950 bg-white border border-slate-300 rounded-lg focus:border-[#FF8A16]"
                    />
                    {contactErrors.fullName && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{contactErrors.fullName}</span>
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="lead-whatsapp"
                        className="block text-sm font-semibold text-[#001FBB] mb-1.5"
                      >
                        WhatsApp com DDD
                      </label>
                      <input
                        id="lead-whatsapp"
                        type="tel"
                        inputMode="numeric"
                        value={whatsapp}
                        onChange={(e) => handlePhoneChange(e.target.value)}
                        placeholder="(11) 99999-9999"
                        className="w-full min-h-[48px] px-3.5 py-2.5 text-base text-slate-950 bg-white border border-slate-300 rounded-lg tabular-nums focus:border-[#FF8A16]"
                      />
                      {contactErrors.whatsapp && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{contactErrors.whatsapp}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="lead-email"
                        className="block text-sm font-semibold text-[#001FBB] mb-1.5"
                      >
                        E-mail <span className="font-normal text-slate-500">(opcional)</span>
                      </label>
                      <input
                        id="lead-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (contactErrors.email)
                            setContactErrors((p) => ({ ...p, email: undefined }));
                        }}
                        placeholder="voce@email.com"
                        className="w-full min-h-[48px] px-3.5 py-2.5 text-base text-slate-950 bg-white border border-slate-300 rounded-lg focus:border-[#FF8A16]"
                      />
                      {contactErrors.email && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{contactErrors.email}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={lgpdAccepted}
                        onChange={(e) => {
                          setLgpdAccepted(e.target.checked);
                          if (contactErrors.lgpd)
                            setContactErrors((p) => ({ ...p, lgpd: undefined }));
                        }}
                        className="mt-1 w-4 h-4 accent-[#001FBB] rounded cursor-pointer"
                      />
                      <span className="text-xs text-slate-600 leading-relaxed">
                        Autorizo o uso dos meus dados para enviar a simulação e
                        entrar em contato comigo pelo WhatsApp.
                      </span>
                    </label>
                    {contactErrors.lgpd && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{contactErrors.lgpd}</span>
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full min-h-[52px] px-6 py-3 text-base font-bold text-white bg-[#FF8A16] hover:bg-[#E67A0A] disabled:opacity-70 rounded-lg transition-colors duration-150 cursor-pointer"
                  >
                    {isSubmitting
                      ? 'Enviando simulação...'
                      : 'Receber simulação e book'}
                  </button>

                  <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
                    <ShieldCheck className="w-4 h-4 text-[#001FBB] shrink-0" aria-hidden="true" />
                    <span>
                      Seu WhatsApp e o resumo da simulação são registrados e
                      recebidos pelo atendente. Seus dados são usados só para
                      enviar a simulação e entrar em contato — sem venda ou
                      compartilhamento.
                    </span>
                  </div>
                </form>
              ) : (
                <div className="space-y-6 pt-2 border-t border-slate-200">
                  <div className="flex items-start gap-3 pt-4">
                    <CheckCircle2
                      className="w-7 h-7 text-[#FF8A16] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="font-display text-2xl font-bold text-[#001FBB]">
                        {emailStatus === 'failed'
                          ? 'Simulação registrada'
                          : 'Simulação enviada com sucesso'}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                        Obrigado,{' '}
                        <span className="font-semibold text-[#001FBB]">{fullName}</span>
                        .{' '}
                        {emailStatus === 'failed'
                          ? 'O envio automático por e-mail falhou, mas seus dados ficaram salvos e vamos tentar de novo. Para garantir seu atendimento agora, chama no WhatsApp abaixo, o resumo já está pronto.'
                          : 'Seus dados foram enviados ao consultor para atendimento via WhatsApp.'}
                      </p>
                      {emailStatus === 'failed' && (
                        <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-900">
                          <AlertCircle
                            className="w-5 h-5 shrink-0 text-amber-600"
                            aria-hidden="true"
                          />
                          <span>
                            Não conseguimos enviar sua simulação por e-mail agora.
                            Não perca seu atendimento: chama no WhatsApp abaixo
                            com o resumo pronto.
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="bg-[#F4F7FB] border border-slate-200 rounded-lg p-4 space-y-2 text-sm">
                    <div className="flex justify-between gap-4">
                      <span className="text-slate-600">Região e tipologia</span>
                      <span className="font-semibold text-[#001FBB] text-right">
                        {typology} · {targetRegion}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-slate-600">Financiamento estimado</span>
                      <span className="font-semibold text-[#FF8A16] tabular-nums">
                        {formatBRL(result.estimatedFinancing)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-slate-600">Subsídio + FGTS somados</span>
                      <span className="font-semibold text-[#001FBB] tabular-nums">
                        {formatBRL(result.estimatedSubsidy + effectiveFgts)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackFollowUpContact('whatsapp')}
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 text-sm sm:text-base font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors"
                    >
                      <MessageSquare className="w-4 h-4" aria-hidden="true" />
                      <span>
                        Conversar agora no WhatsApp {BROKER_CONTACT.whatsappDisplay}
                      </span>
                    </a>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <a
                        href={mailtoHref}
                        onClick={() => trackFollowUpContact('email')}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 text-xs sm:text-sm font-semibold text-[#001FBB] bg-[#F4F7FB] border border-slate-200 hover:bg-slate-200 rounded-lg transition-colors"
                      >
                        <span>Abrir por e-mail</span>
                      </a>

                      <button
                        type="button"
                        onClick={handleCopySummary}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 text-xs sm:text-sm font-semibold text-[#001FBB] bg-[#F4F7FB] border border-slate-200 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{copiedSummary ? 'Copiado' : 'Copiar resumo'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Nova simulação</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <p className="mt-8 text-xs text-blue-200 leading-relaxed">
          Estimativa apenas, sem valor de proposta ou de aprovação de crédito. A
          elegibilidade depende da análise do banco. Ferramenta do atendente —
          não é página oficial da construtora nem do banco.
        </p>
      </div>
    </section>
  );
}
