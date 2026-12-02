import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  BROKER_CONTACT,
  calculatePreliminarySimulation,
  formatBRL,
} from '../data/properties';
import {
  formatAttributionNote,
  getStoredAttribution,
  trackFollowUpContact,
  trackLeadConversion,
  trackSimulatorInteraction,
} from '../utils/googleAds';

interface LeadSimulatorProps {
  contextNote: string;
}

type WizardStep = 1 | 2 | 3;

const INCOME_PRESETS = [3500, 5000, 7500, 10000];
const REGIONS = [
  'Zona Sul (São Paulo)',
  'Zona Leste (São Paulo)',
  'Zona Norte (São Paulo)',
  'Zona Oeste / Centro (São Paulo)',
  'Grande São Paulo / ABC',
];
const TYPOLOGIES = [
  '2 Dormitórios',
  '2 Dormitórios com Varanda',
  '1 Dormitório',
  'Studio',
];
const PRICE_TARGETS = [220000, 260000, 300000, 350000];

function formatPhoneBR(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function LeadSimulator({ contextNote }: LeadSimulatorProps) {
  const [step, setStep] = useState<WizardStep>(1);

  // Step 1: Financial profile
  const [monthlyIncome, setMonthlyIncome] = useState<number>(4600);
  const [hasFgts, setHasFgts] = useState<boolean>(true);
  const [fgtsBalance, setFgtsBalance] = useState<number>(15000);
  const [initialSavings, setInitialSavings] = useState<number>(5000);

  // Step 2: Region, typology & income composition
  const [targetRegion, setTargetRegion] = useState<string>(REGIONS[0]);
  const [typology, setTypology] = useState<string>(TYPOLOGIES[0]);
  const [targetPrice, setTargetPrice] = useState<number>(260000);
  const [buyingMode, setBuyingMode] = useState<'Individual' | 'Composição de renda'>(
    'Composição de renda'
  );

  // Step 3: Lead contact & conversion
  const [fullName, setFullName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [contactPreference, setContactPreference] = useState<
    'WhatsApp' | 'Ligação' | 'E-mail'
  >('WhatsApp');
  const [lgpdAccepted, setLgpdAccepted] = useState(true);
  const [errors, setErrors] = useState<{
    fullName?: string;
    whatsapp?: string;
    email?: string;
    lgpd?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const effectiveFgts = hasFgts ? fgtsBalance : 0;

  const simulation = calculatePreliminarySimulation(
    monthlyIncome,
    effectiveFgts,
    initialSavings,
    targetPrice
  );

  const handlePhoneChange = (value: string) => {
    setWhatsapp(formatPhoneBR(value));
    if (errors.whatsapp) {
      setErrors((prev) => ({ ...prev, whatsapp: undefined }));
    }
  };

  const attribution = getStoredAttribution();
  const attributionNote = formatAttributionNote(attribution);
  const summaryText = `Olá Peterson! Fiz uma simulação online:\n• Nome: ${fullName}\n• Modalidade: ${buyingMode}\n• Região desejada: ${targetRegion}\n• Tipologia: ${typology} (referência ${formatBRL(targetPrice)})\n• Renda familiar bruta: ${formatBRL(monthlyIncome)}\n• Saldo FGTS: ${formatBRL(effectiveFgts)}\n• Recurso inicial: ${formatBRL(initialSavings)}\n• Financiamento estimado: ${formatBRL(simulation.estimatedFinancing)}\n• Subsídio estimado: ${formatBRL(simulation.estimatedSubsidy)}\n• Parcela estimada: ${formatBRL(simulation.estimatedMonthlyInstallment)}/mês\n• Contato: ${whatsapp} · ${email}${contextNote ? `\n• Observação: ${contextNote}` : ''}${attributionNote ? `\n• Origem do anúncio: ${attributionNote}` : ''}`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};

    if (fullName.trim().length < 3) {
      nextErrors.fullName = 'Informe seu nome completo para liberar a simulação.';
    }

    const phoneDigits = whatsapp.replace(/\D/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 11) {
      nextErrors.whatsapp =
        'Digite um número de WhatsApp válido com DDD (ex: 11 99999-9999).';
    }

    if (!isValidEmail(email)) {
      nextErrors.email = 'Digite um endereço de e-mail válido.';
    }

    if (!lgpdAccepted) {
      nextErrors.lgpd =
        'Confirme a autorização para enviarmos o resultado da sua simulação.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    // Send lead automatically in background to Peterson's email
    const web3FormsKey = (import.meta.env.VITE_WEB3FORMS_KEY || '').trim();
    const formSubmitTarget = (
      import.meta.env.VITE_FORMSUBMIT_TOKEN || BROKER_CONTACT.email
    ).trim();

    const leadFields = {
      Nome: fullName.trim(),
      WhatsApp: whatsapp,
      Email: email.trim(),
      Preferencia_de_Contato: contactPreference,
      Modalidade: buyingMode,
      Regiao_Desejada: targetRegion,
      Tipologia: typology,
      Faixa_de_Valor: formatBRL(targetPrice),
      Renda_Familiar_Bruta: formatBRL(monthlyIncome),
      Saldo_FGTS: formatBRL(effectiveFgts),
      Reserva_Inicial: formatBRL(initialSavings),
      Financiamento_Estimado: formatBRL(simulation.estimatedFinancing),
      Subsidio_Estimado:
        simulation.estimatedSubsidy > 0
          ? formatBRL(simulation.estimatedSubsidy)
          : 'Sob consulta',
      Parcela_Estimada: `${formatBRL(simulation.estimatedMonthlyInstallment)}/mês`,
      Observacao: contextNote || 'Simulador padrão',
      Origem_Google_Ads: attributionNote || 'Acesso direto / orgânico',
    };

    const dispatchLeadEmail = async () => {
      const controller = new AbortController();
      // FormSubmit's free SMTP relay can take 15-40s; never abort at 6s
      const timeoutId = setTimeout(() => controller.abort(), 60000);

      try {
        if (web3FormsKey) {
          const response = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            signal: controller.signal,
            body: JSON.stringify({
              access_key: web3FormsKey,
              subject: `Novo Lead Simulador: ${fullName.trim()} (${whatsapp})`,
              from_name: 'Peterson Imóveis — Simulador',
              name: fullName.trim(),
              email: email.trim(),
              replyto: email.trim(),
              ...leadFields,
            }),
          });
          const data = (await response.json().catch(() => null)) as {
            success?: boolean;
            message?: string;
          } | null;
          if (!response.ok || data?.success === false) {
            console.warn('Web3Forms dispatch warning:', data?.message || response.status);
          }
        } else {
          const response = await fetch(`https://formsubmit.co/ajax/${formSubmitTarget}`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            signal: controller.signal,
            body: JSON.stringify({
              _subject: `Novo Lead Simulador: ${fullName.trim()} (${whatsapp})`,
              _replyto: email.trim(),
              _template: 'table',
              _captcha: 'false',
              name: fullName.trim(),
              email: email.trim(),
              ...leadFields,
            }),
          });
          const data = (await response.json().catch(() => null)) as {
            success?: boolean | string;
            message?: string;
          } | null;
          if (!response.ok || data?.success === false || data?.success === 'false') {
            console.warn(
              'FormSubmit dispatch warning:',
              data?.message || response.status
            );
          }
        }
      } catch (err) {
        console.warn('Lead email dispatch failed:', err);
      } finally {
        clearTimeout(timeoutId);
      }
    };

    const emailDispatchPromise = dispatchLeadEmail();

    // Wait briefly so fast providers (Web3Forms) finish before transitioning,
    // while slower relays (FormSubmit) continue running uninterrupted in background.
    await Promise.race([
      emailDispatchPromise,
      new Promise<void>((resolve) => setTimeout(resolve, 2500)),
    ]);

    await trackLeadConversion({
      email,
      phone: whatsapp,
      propertyId: `${targetRegion}-${typology}`,
      propertyName: `${typology} em ${targetRegion}`,
      estimatedFinancing: simulation.estimatedFinancing,
      monthlyIncome,
      lgpdConsent: lgpdAccepted,
    });

    setIsSubmitting(false);
    setSubmitted(true);
  };

  const whatsappHref = `https://wa.me/${BROKER_CONTACT.whatsapp}?text=${encodeURIComponent(
    summaryText
  )}`;

  const mailtoHref = `mailto:${BROKER_CONTACT.email}?subject=${encodeURIComponent(
    `Simulação Online — ${fullName || 'Novo Lead'}`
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
    setStep(1);
  };

  return (
    <section
      id="simulador"
      className="bg-[#0B2545] text-slate-100 border-b border-slate-800 py-16 lg:py-24"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-10">
          <p className="text-sm font-semibold text-orange-300 tracking-wide mb-2">
            Simulador Online em 3 Passos
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            Calcule seu financiamento e receba opções para o seu perfil
          </h2>
          <p className="mt-3 text-base text-slate-200 leading-relaxed tracking-wide">
            Siga as etapas ao lado para estimar financiamento, subsídio e fluxo de
            entrada em tempo real com atendimento consultivo gratuito.
          </p>
          {contextNote && (
            <p className="mt-3 text-sm font-semibold text-orange-300">
              Seleção aplicada: {contextNote}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Live Click-Style Simulation Summary */}
          <div className="lg:col-span-5 bg-[#081C36] border border-white/15 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="pb-4 border-b border-white/10">
              <p className="text-xs font-medium text-slate-300 mb-1">
                Prévia instantânea do seu poder de compra
              </p>
              <p className="font-display text-3xl font-bold text-white tabular-nums">
                {formatBRL(simulation.estimatedTotalPower)}
              </p>
              <p className="text-xs text-slate-300 mt-1">
                Soma estimada de financiamento + subsídio + recursos próprios
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
              <div className="bg-[#0B2545] border border-white/10 rounded-lg p-4 flex items-center justify-between gap-4">
                <span className="text-xs sm:text-sm text-slate-200">
                  Financiamento Caixa
                </span>
                <span className="font-display text-lg font-bold text-white tabular-nums">
                  {formatBRL(simulation.estimatedFinancing)}
                </span>
              </div>

              <div className="bg-[#0B2545] border border-white/10 rounded-lg p-4 flex items-center justify-between gap-4">
                <span className="text-xs sm:text-sm text-slate-200">
                  Subsídio estimado (MCMV)
                </span>
                <span className="font-display text-lg font-bold text-orange-300 tabular-nums">
                  {simulation.estimatedSubsidy > 0
                    ? formatBRL(simulation.estimatedSubsidy)
                    : 'Sob consulta'}
                </span>
              </div>

              <div className="bg-[#0B2545] border border-white/10 rounded-lg p-4 flex items-center justify-between gap-4">
                <span className="text-xs sm:text-sm text-slate-200">
                  Parcela máxima estimada
                </span>
                <span className="font-display text-lg font-bold text-white tabular-nums">
                  {formatBRL(simulation.estimatedMonthlyInstallment)}/mês
                </span>
              </div>

              <div className="bg-[#0B2545] border border-white/10 rounded-lg p-4 flex items-center justify-between gap-4">
                <span className="text-xs sm:text-sm text-slate-200">
                  Saldo para parcelar na obra
                </span>
                <span className="font-display text-lg font-bold text-white tabular-nums">
                  {simulation.downPaymentBalance === 0
                    ? 'Coberto'
                    : formatBRL(simulation.downPaymentBalance)}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 text-xs text-slate-300 leading-relaxed space-y-2">
              <p>
                Perfil buscado:{' '}
                <strong className="text-white">
                  {typology} · {targetRegion}
                </strong>{' '}
                (ref. {formatBRL(targetPrice)})
              </p>
              <p>
                Valores referenciais preliminares. A aprovação exata depende da
                análise documental junto à Caixa Econômica Federal.
              </p>
            </div>
          </div>

          {/* Right Column: 3-Step Guided Wizard */}
          <div className="lg:col-span-7 bg-white text-slate-900 rounded-xl p-6 sm:p-8 border border-slate-200">
            {!submitted ? (
              <div className="space-y-6">
                {/* Stepper Header */}
                <div className="space-y-3 pb-5 border-b border-slate-200">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-500">
                    <span>Passo {step} de 3</span>
                    <span className="text-[#0B2545]">
                      {step === 1 && 'Perfil financeiro'}
                      {step === 2 && 'Região e perfil do imóvel'}
                      {step === 3 && 'Dados para liberar resultado'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {([
                      { id: 1 as WizardStep, label: '01. Renda e FGTS' },
                      { id: 2 as WizardStep, label: '02. Região e Perfil' },
                      { id: 3 as WizardStep, label: '03. Receber Opções' },
                    ]).map((tab) => {
                      const isActive = step === tab.id;
                      const isCompleted = step > tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setStep(tab.id)}
                          className={`min-h-[40px] px-2.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap truncate cursor-pointer ${
                            isActive
                              ? 'bg-[#0B2545] text-white'
                              : isCompleted
                                ? 'bg-orange-50 text-[#C2410C] border border-orange-200'
                                : 'bg-slate-100 text-slate-600 hover:text-[#0B2545]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 1: Financial Profile */}
                {step === 1 && (
                  <div className="space-y-6">
                    <div>
                      <div className="flex items-center justify-between gap-4 mb-2">
                        <label
                          htmlFor="income-range"
                          className="text-sm font-semibold text-[#0B2545]"
                        >
                          Qual é a renda familiar bruta mensal?
                        </label>
                        <span className="font-mono text-base font-bold text-[#C2410C] tabular-nums">
                          {formatBRL(monthlyIncome)}
                        </span>
                      </div>

                      <input
                        id="income-range"
                        type="range"
                        min={2400}
                        max={15000}
                        step={200}
                        value={monthlyIncome}
                        onChange={(e) => {
                          trackSimulatorInteraction();
                          setMonthlyIncome(Number(e.target.value));
                        }}
                        className="w-full h-2 bg-slate-200 rounded-lg accent-[#C2410C] cursor-pointer"
                      />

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
                                ? 'bg-[#0B2545] text-white border-[#0B2545]'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            {formatBRL(preset)}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-sm font-semibold text-[#0B2545] mb-2">
                        Pretende usar saldo de FGTS na entrada?
                      </span>
                      <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg border border-slate-200 mb-4">
                        <button
                          type="button"
                          onClick={() => {
                            trackSimulatorInteraction();
                            setHasFgts(true);
                          }}
                          className={`min-h-[40px] px-3 py-1.5 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                            hasFgts
                              ? 'bg-white text-[#0B2545] shadow-sm border border-slate-200'
                              : 'text-slate-600'
                          }`}
                        >
                          Sim, possuo FGTS
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            trackSimulatorInteraction();
                            setHasFgts(false);
                          }}
                          className={`min-h-[40px] px-3 py-1.5 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                            !hasFgts
                              ? 'bg-white text-[#0B2545] shadow-sm border border-slate-200'
                              : 'text-slate-600'
                          }`}
                        >
                          Não vou usar FGTS
                        </button>
                      </div>

                      {hasFgts && (
                        <div>
                          <div className="flex items-center justify-between gap-4 mb-2">
                            <label
                              htmlFor="fgts-range"
                              className="text-sm font-medium text-slate-700"
                            >
                              Saldo aproximado de FGTS
                            </label>
                            <span className="font-mono text-sm font-bold text-[#0B2545] tabular-nums">
                              {formatBRL(fgtsBalance)}
                            </span>
                          </div>
                          <input
                            id="fgts-range"
                            type="range"
                            min={0}
                            max={80000}
                            step={1000}
                            value={fgtsBalance}
                            onChange={(e) => {
                              trackSimulatorInteraction();
                              setFgtsBalance(Number(e.target.value));
                            }}
                            className="w-full h-2 bg-slate-200 rounded-lg accent-[#C2410C] cursor-pointer"
                          />
                        </div>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-4 mb-2">
                        <label
                          htmlFor="savings-range"
                          className="text-sm font-semibold text-[#0B2545]"
                        >
                          Reserva inicial disponível (opcional)
                        </label>
                        <span className="font-mono text-sm font-bold text-[#0B2545] tabular-nums">
                          {formatBRL(initialSavings)}
                        </span>
                      </div>
                      <input
                        id="savings-range"
                        type="range"
                        min={0}
                        max={50000}
                        step={1000}
                        value={initialSavings}
                        onChange={(e) => {
                          trackSimulatorInteraction();
                          setInitialSavings(Number(e.target.value));
                        }}
                        className="w-full h-2 bg-slate-200 rounded-lg accent-[#C2410C] cursor-pointer"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 text-base font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-lg transition-colors cursor-pointer"
                    >
                      <span>Avançar para escolher região</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                )}

                {/* Step 2: Region, Typology & Composition */}
                {step === 2 && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="region-select"
                          className="block text-sm font-semibold text-[#0B2545] mb-2"
                        >
                          Região desejada
                        </label>
                        <select
                          id="region-select"
                          value={targetRegion}
                          onChange={(e) => setTargetRegion(e.target.value)}
                          className="w-full min-h-[44px] bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-[#0B2545] focus:border-[#C2410C]"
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
                          className="block text-sm font-semibold text-[#0B2545] mb-2"
                        >
                          Tipologia de interesse
                        </label>
                        <select
                          id="typology-select"
                          value={typology}
                          onChange={(e) => setTypology(e.target.value)}
                          className="w-full min-h-[44px] bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-[#0B2545] focus:border-[#C2410C]"
                        >
                          {TYPOLOGIES.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <span className="block text-sm font-semibold text-[#0B2545] mb-2">
                        Faixa aproximada do imóvel desejado
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {PRICE_TARGETS.map((price) => (
                          <button
                            key={price}
                            type="button"
                            onClick={() => setTargetPrice(price)}
                            className={`min-h-[40px] px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg border transition-colors tabular-nums cursor-pointer ${
                              targetPrice === price
                                ? 'bg-[#0B2545] text-white border-[#0B2545]'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            {formatBRL(price)}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-sm font-semibold text-[#0B2545] mb-2">
                        Como será feita a compra?
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {(['Individual', 'Composição de renda'] as const).map(
                          (mode) => (
                            <button
                              key={mode}
                              type="button"
                              onClick={() => setBuyingMode(mode)}
                              className={`min-h-[52px] px-4 py-3 text-left rounded-lg border transition-colors cursor-pointer ${
                                buyingMode === mode
                                  ? 'bg-[#0B2545] text-white border-[#0B2545]'
                                  : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              <p className="text-sm font-semibold">{mode}</p>
                              <p
                                className={`text-xs mt-0.5 ${
                                  buyingMode === mode
                                    ? 'text-slate-200'
                                    : 'text-slate-500'
                                }`}
                              >
                                {mode === 'Individual'
                                  ? 'Financiamento apenas no meu CPF'
                                  : 'Somando renda com até 3 pessoas'}
                              </p>
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 text-sm font-semibold text-[#0B2545] border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                        <span>Voltar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 text-base font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-lg transition-colors cursor-pointer"
                      >
                        <span>Continuar para liberar resultado</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 3: Contact Form */}
                {step === 3 && (
                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#0B2545]">
                        Onde você quer receber a simulação e opções personalizadas?
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">
                        O consultor Peterson envia o fluxo detalhado das parcelas e
                        as melhores opções na região escolhida.
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="lead-name"
                        className="block text-sm font-semibold text-[#0B2545] mb-1.5"
                      >
                        Nome completo
                      </label>
                      <input
                        id="lead-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (errors.fullName)
                            setErrors((p) => ({ ...p, fullName: undefined }));
                        }}
                        placeholder="Ex: Juliana Andrade Silva"
                        className="w-full min-h-[44px] px-3.5 py-2.5 text-sm text-slate-950 bg-white border border-slate-300 rounded-lg focus:border-[#C2410C]"
                      />
                      {errors.fullName && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.fullName}</span>
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="lead-whatsapp"
                          className="block text-sm font-semibold text-[#0B2545] mb-1.5"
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
                          className="w-full min-h-[44px] px-3.5 py-2.5 text-sm text-slate-950 bg-white border border-slate-300 rounded-lg tabular-nums focus:border-[#C2410C]"
                        />
                        {errors.whatsapp && (
                          <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{errors.whatsapp}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="lead-email"
                          className="block text-sm font-semibold text-[#0B2545] mb-1.5"
                        >
                          E-mail
                        </label>
                        <input
                          id="lead-email"
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email)
                              setErrors((p) => ({ ...p, email: undefined }));
                          }}
                          placeholder="voce@email.com"
                          className="w-full min-h-[44px] px-3.5 py-2.5 text-sm text-slate-950 bg-white border border-slate-300 rounded-lg focus:border-[#C2410C]"
                        />
                        {errors.email && (
                          <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{errors.email}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <span className="block text-sm font-semibold text-[#0B2545] mb-2">
                        Canal preferido de atendimento
                      </span>
                      <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-lg border border-slate-200">
                        {(['WhatsApp', 'Ligação', 'E-mail'] as const).map((option) => (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setContactPreference(option)}
                            className={`min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                              contactPreference === option
                                ? 'bg-white text-[#0B2545] shadow-sm border border-slate-200'
                                : 'text-slate-600 hover:text-[#0B2545]'
                            }`}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={lgpdAccepted}
                          onChange={(e) => {
                            setLgpdAccepted(e.target.checked);
                            if (errors.lgpd)
                              setErrors((p) => ({ ...p, lgpd: undefined }));
                          }}
                          className="mt-1 w-4 h-4 accent-[#0B2545] rounded cursor-pointer"
                        />
                        <span className="text-xs text-slate-600 leading-relaxed">
                          Seus dados estão protegidos conforme a LGPD. Autorizo o
                          contato do consultor Peterson ({BROKER_CONTACT.email})
                          para envio da simulação.
                        </span>
                      </label>
                      {errors.lgpd && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.lgpd}</span>
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 text-sm font-semibold text-[#0B2545] border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                        <span>Voltar</span>
                      </button>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 min-h-[48px] px-6 py-3 text-base font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-70 rounded-lg transition-colors duration-150 cursor-pointer"
                      >
                        {isSubmitting
                          ? 'Enviando simulação...'
                          : 'Ver resultado completo e opções'}
                      </button>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
                      <ShieldCheck className="w-4 h-4 text-[#0B2545] shrink-0" aria-hidden="true" />
                      <span>Simulação gratuita e sem compromisso de compra.</span>
                    </div>
                  </form>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="w-7 h-7 text-[#C2410C] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-display text-2xl font-bold text-[#0B2545]">
                      Simulação enviada com sucesso
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      Obrigado,{' '}
                      <span className="font-semibold text-[#0B2545]">
                        {fullName}
                      </span>
                      . Seus dados foram enviados ao consultor Peterson para
                      atendimento via{' '}
                      <span className="font-semibold text-[#0B2545]">
                        {contactPreference}
                      </span>
                      .
                    </p>
                  </div>
                </div>

                <div className="bg-[#F4F7FB] border border-slate-200 rounded-lg p-4 space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-600">Região e tipologia</span>
                    <span className="font-semibold text-[#0B2545] text-right">
                      {typology} · {targetRegion}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-600">Modalidade</span>
                    <span className="font-semibold text-[#0B2545]">
                      {buyingMode}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-600">Financiamento estimado</span>
                    <span className="font-semibold text-[#C2410C] tabular-nums">
                      {formatBRL(simulation.estimatedFinancing)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-600">Subsídio + FGTS somados</span>
                    <span className="font-semibold text-[#0B2545] tabular-nums">
                      {formatBRL(simulation.estimatedSubsidy + effectiveFgts)}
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
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 text-xs sm:text-sm font-semibold text-[#0B2545] bg-[#F4F7FB] border border-slate-200 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                      <span>Abrir por e-mail</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 text-xs sm:text-sm font-semibold text-[#0B2545] bg-[#F4F7FB] border border-slate-200 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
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
      </div>
    </section>
  );
}
