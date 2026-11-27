import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Copy, AlertCircle, MessageSquare, RotateCcw } from 'lucide-react';
import {
  BROKER_CONTACT,
  PROPERTIES,
  calculatePreliminarySimulation,
  formatBRL,
  type PropertyHighlight,
} from '../data/properties';
import {
  formatAttributionNote,
  getStoredAttribution,
  trackFollowUpContact,
  trackLeadConversion,
  trackSimulatorInteraction,
} from '../utils/googleAds';

interface LeadSimulatorProps {
  selectedProperty: PropertyHighlight | null;
  contextNote: string;
}

function formatPhoneBR(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function LeadSimulator({ selectedProperty, contextNote }: LeadSimulatorProps) {
  const [monthlyIncome, setMonthlyIncome] = useState<number>(4500);
  const [fgtsBalance, setFgtsBalance] = useState<number>(15000);
  const [initialSavings, setInitialSavings] = useState<number>(5000);
  const [targetRegion, setTargetRegion] = useState<string>('Zona Sul / Saúde');
  const [propertyId, setPropertyId] = useState<string>(PROPERTIES[0].id);

  // Lead form fields
  const [fullName, setFullName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [contactPreference, setContactPreference] = useState<'WhatsApp' | 'Ligação' | 'E-mail'>('WhatsApp');
  const [lgpdAccepted, setLgpdAccepted] = useState(true);
  const [errors, setErrors] = useState<{
    fullName?: string;
    whatsapp?: string;
    email?: string;
    lgpd?: string;
  }>({});
  const [submitted, setSubmitted] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    if (selectedProperty) {
      setPropertyId(selectedProperty.id);
      setTargetRegion(selectedProperty.neighborhood);
      if (monthlyIncome < selectedProperty.minIncome) {
        setMonthlyIncome(selectedProperty.minIncome);
      }
    }
  }, [selectedProperty]);

  const activeProperty =
    PROPERTIES.find((p) => p.id === propertyId) || PROPERTIES[0];

  const simulation = calculatePreliminarySimulation(
    monthlyIncome,
    fgtsBalance,
    initialSavings,
    activeProperty.startingPrice
  );

  const handlePhoneChange = (value: string) => {
    setWhatsapp(formatPhoneBR(value));
    if (errors.whatsapp) {
      setErrors((prev) => ({ ...prev, whatsapp: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};

    if (fullName.trim().length < 3) {
      nextErrors.fullName = 'Informe seu nome completo para prepararmos a simulação.';
    }

    const phoneDigits = whatsapp.replace(/\D/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 11) {
      nextErrors.whatsapp = 'Digite um número de WhatsApp válido com DDD (ex: 11 99999-9999).';
    }

    if (!isValidEmail(email)) {
      nextErrors.email = 'Digite um endereço de e-mail válido.';
    }

    if (!lgpdAccepted) {
      nextErrors.lgpd = 'Confirme a autorização para enviarmos o resultado da sua simulação.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    await trackLeadConversion({
      email,
      phone: whatsapp,
      propertyId: activeProperty.id,
      propertyName: activeProperty.name,
      estimatedFinancing: simulation.estimatedFinancing,
      monthlyIncome,
      lgpdConsent: lgpdAccepted,
    });
    setSubmitted(true);
  };

  const attributionNote = formatAttributionNote(getStoredAttribution());
  const summaryText = `Olá Peterson! Fiz uma simulação pelo site:\n• Nome: ${fullName}\n• Interesse: ${activeProperty.name} (${targetRegion})\n• Renda familiar bruta: ${formatBRL(monthlyIncome)}\n• Saldo FGTS: ${formatBRL(fgtsBalance)}\n• Recurso inicial: ${formatBRL(initialSavings)}\n• Financiamento estimado: ${formatBRL(simulation.estimatedFinancing)}\n• Subsídio estimado: ${formatBRL(simulation.estimatedSubsidy)}\n• Parcela estimada: ${formatBRL(simulation.estimatedMonthlyInstallment)}/mês\n• Contato: ${whatsapp} · ${email}${contextNote ? `\n• Observação: ${contextNote}` : ''}${attributionNote ? `\n• Origem do anúncio: ${attributionNote}` : ''}`;

  const mailtoHref = `mailto:${BROKER_CONTACT.email}?subject=${encodeURIComponent(
    `Simulação de Financiamento — ${fullName || 'Novo Lead'}`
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
  };

  return (
    <section
      id="simulador"
      className="bg-slate-950 text-slate-100 border-b border-slate-800 py-16 lg:py-24"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-semibold text-emerald-400 tracking-wide mb-2">
            Simulador de Poder de Compra
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            Calcule sua faixa de crédito e receba a tabela oficial
          </h2>
          <p className="mt-3 text-base text-slate-300 leading-relaxed tracking-wide">
            Ajuste sua renda familiar bruta e recursos disponíveis para visualizar
            uma estimativa imediata. Em seguida, envie seus dados para receber a
            aprovação formal sem custo.
          </p>
          {contextNote && (
            <p className="mt-3 text-sm font-medium text-emerald-300">
              Foco selecionado: {contextNote}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Real-Time Estimator */}
          <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-6 sm:p-8 space-y-6">
            <div>
              <label
                htmlFor="property-select"
                className="block text-sm font-medium text-slate-200 mb-2"
              >
                Empreendimento de referência
              </label>
              <select
                id="property-select"
                value={propertyId}
                onChange={(e) => {
                  const chosen = PROPERTIES.find((p) => p.id === e.target.value);
                  setPropertyId(e.target.value);
                  if (chosen) setTargetRegion(chosen.neighborhood);
                }}
                className="w-full min-h-[44px] bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white focus:border-emerald-500"
              >
                {PROPERTIES.map((prop) => (
                  <option key={prop.id} value={prop.id}>
                    {prop.name} — {prop.neighborhood} ({formatBRL(prop.startingPrice)})
                  </option>
                ))}
              </select>
            </div>

            {/* Slider 1: Renda Familiar */}
            <div>
              <div className="flex items-center justify-between gap-4 mb-2">
                <label
                  htmlFor="income-range"
                  className="text-sm font-medium text-slate-200"
                >
                  Renda familiar bruta mensal
                </label>
                <span className="font-mono text-base font-semibold text-emerald-400 tabular-nums">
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
                className="w-full h-2 bg-slate-800 rounded-lg accent-emerald-500 cursor-pointer"
              />
              <div className="flex justify-between text-xs text-slate-400 mt-1 tabular-nums">
                <span>R$ 2.400</span>
                <span>Pode somar até 3 pessoas</span>
                <span>R$ 15.000+</span>
              </div>
            </div>

            {/* Slider 2: Saldo de FGTS */}
            <div>
              <div className="flex items-center justify-between gap-4 mb-2">
                <label
                  htmlFor="fgts-range"
                  className="text-sm font-medium text-slate-200"
                >
                  Saldo estimado de FGTS
                </label>
                <span className="font-mono text-base font-semibold text-white tabular-nums">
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
                className="w-full h-2 bg-slate-800 rounded-lg accent-emerald-500 cursor-pointer"
              />
              <div className="flex justify-between text-xs text-slate-400 mt-1 tabular-nums">
                <span>R$ 0</span>
                <span>R$ 80.000+</span>
              </div>
            </div>

            {/* Slider 3: Recursos Próprios para Entrada */}
            <div>
              <div className="flex items-center justify-between gap-4 mb-2">
                <label
                  htmlFor="savings-range"
                  className="text-sm font-medium text-slate-200"
                >
                  Reserva inicial disponível (opcional)
                </label>
                <span className="font-mono text-base font-semibold text-white tabular-nums">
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
                className="w-full h-2 bg-slate-800 rounded-lg accent-emerald-500 cursor-pointer"
              />
              <div className="flex justify-between text-xs text-slate-400 mt-1 tabular-nums">
                <span>R$ 0 (Entrada parcelada)</span>
                <span>R$ 50.000</span>
              </div>
            </div>

            {/* Live Preliminary Output */}
            <div className="pt-5 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
                <p className="text-xs text-slate-400 mb-1">
                  Potencial de financiamento
                </p>
                <p className="font-display text-xl font-bold text-white tabular-nums">
                  {formatBRL(simulation.estimatedFinancing)}
                </p>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
                <p className="text-xs text-slate-400 mb-1">
                  Subsídio estimado (MCMV)
                </p>
                <p className="font-display text-xl font-bold text-emerald-400 tabular-nums">
                  {simulation.estimatedSubsidy > 0
                    ? formatBRL(simulation.estimatedSubsidy)
                    : 'Faixa sem subsídio'}
                </p>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
                <p className="text-xs text-slate-400 mb-1">
                  Parcela máxima estimada
                </p>
                <p className="font-display text-xl font-bold text-white tabular-nums">
                  {formatBRL(simulation.estimatedMonthlyInstallment)}/mês
                </p>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
                <p className="text-xs text-slate-400 mb-1">
                  Saldo para parcelar na obra
                </p>
                <p className="font-display text-xl font-bold text-white tabular-nums">
                  {simulation.downPaymentBalance === 0
                    ? 'Coberto pelos recursos'
                    : formatBRL(simulation.downPaymentBalance)}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Valores referenciais preliminares baseados nas faixas habitacionais
              vigentes. A aprovação exata depende de análise de crédito junto à Caixa
              Econômica Federal e tabela atualizada do empreendimento.
            </p>
          </div>

          {/* Right Column: Validated Lead Capture Form or Confirmation State */}
          <div className="lg:col-span-6 bg-white text-slate-900 rounded-xl p-6 sm:p-8 border border-slate-200">
            {!submitted ? (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div>
                  <h3 className="font-display text-2xl font-bold text-slate-950">
                    Receber simulação oficial e tabela de preços
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    O consultor Peterson envia o comparativo completo das parcelas e
                    plantas disponíveis para o seu perfil.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="lead-name"
                    className="block text-sm font-semibold text-slate-900 mb-1.5"
                  >
                    Nome completo
                  </label>
                  <input
                    id="lead-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                    }}
                    placeholder="Ex: Juliana Andrade Silva"
                    className="w-full min-h-[44px] px-3.5 py-2.5 text-sm text-slate-950 bg-white border border-slate-300 rounded-lg focus:border-emerald-700"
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
                      className="block text-sm font-semibold text-slate-900 mb-1.5"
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
                      className="w-full min-h-[44px] px-3.5 py-2.5 text-sm text-slate-950 bg-white border border-slate-300 rounded-lg tabular-nums focus:border-emerald-700"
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
                      className="block text-sm font-semibold text-slate-900 mb-1.5"
                    >
                      E-mail
                    </label>
                    <input
                      id="lead-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                      }}
                      placeholder="voce@email.com"
                      className="w-full min-h-[44px] px-3.5 py-2.5 text-sm text-slate-950 bg-white border border-slate-300 rounded-lg focus:border-emerald-700"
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
                  <span className="block text-sm font-semibold text-slate-900 mb-2">
                    Como prefere receber o retorno?
                  </span>
                  <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-lg border border-slate-200">
                    {(['WhatsApp', 'Ligação', 'E-mail'] as const).map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setContactPreference(option)}
                        className={`min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          contactPreference === option
                            ? 'bg-white text-slate-950 shadow-sm border border-slate-200'
                            : 'text-slate-600 hover:text-slate-950'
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
                        if (errors.lgpd) setErrors((p) => ({ ...p, lgpd: undefined }));
                      }}
                      className="mt-1 w-4 h-4 accent-emerald-700 rounded cursor-pointer"
                    />
                    <span className="text-xs text-slate-600 leading-relaxed">
                      Autorizo o contato do consultor Peterson ({BROKER_CONTACT.email})
                      para envio da simulação de crédito e opções de imóveis conforme
                      a LGPD.
                    </span>
                  </label>
                  {errors.lgpd && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.lgpd}</span>
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[48px] px-6 py-3.5 text-base font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors duration-150 cursor-pointer"
                >
                  Receber Simulação Personalizada
                </button>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="w-7 h-7 text-emerald-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-display text-2xl font-bold text-slate-950">
                      Simulação registrada com sucesso
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      Obrigado, <span className="font-semibold text-slate-900">{fullName}</span>.
                      Seus parâmetros foram consolidados para atendimento via{' '}
                      <span className="font-semibold text-slate-900">{contactPreference}</span>.
                    </p>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-600">Imóvel de referência</span>
                    <span className="font-semibold text-slate-950 text-right">
                      {activeProperty.name}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-600">Renda familiar informada</span>
                    <span className="font-semibold text-slate-950 tabular-nums">
                      {formatBRL(monthlyIncome)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-600">Financiamento estimado</span>
                    <span className="font-semibold text-emerald-800 tabular-nums">
                      {formatBRL(simulation.estimatedFinancing)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-600">Subsídio + FGTS somados</span>
                    <span className="font-semibold text-slate-950 tabular-nums">
                      {formatBRL(simulation.estimatedSubsidy + fgtsBalance)}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <a
                    href={mailtoHref}
                    onClick={() => trackFollowUpContact('email')}
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" aria-hidden="true" />
                    <span>Enviar resumo direto para {BROKER_CONTACT.email}</span>
                  </a>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                    >
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {copiedSummary ? 'Resumo copiado' : 'Copiar resumo'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-sm font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      <span>Fazer outra simulação</span>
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
