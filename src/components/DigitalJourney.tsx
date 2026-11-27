import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { PURCHASE_FACILITIES, type PurchaseFacility } from '../data/properties';

interface DigitalJourneyProps {
  onStartGuidedSimulation: (note: string) => void;
}

const DIGITAL_STEPS = [
  {
    step: '01',
    title: 'Simule seu crédito online',
    summary:
      'Informe sua renda familiar bruta e saldo de FGTS para descobrir o valor liberado, subsídios e estimativa de parcelas.',
  },
  {
    step: '02',
    title: 'Escolha região e unidade',
    summary:
      'Compare apartamentos de 1 e 2 dormitórios próximos ao metrô em São Paulo dentro da faixa do seu orçamento.',
  },
  {
    step: '03',
    title: 'Personalize a entrada',
    summary:
      'Use o FGTS, some até 3 rendas e divida o restante da entrada diretamente com a construtora durante a obra.',
  },
  {
    step: '04',
    title: 'Aprove e assine sem filas',
    summary:
      'Envie os documentos de forma digital com acompanhamento gratuito do Peterson até a aprovação na Caixa e assinatura.',
  },
];

export function DigitalJourney({ onStartGuidedSimulation }: DigitalJourneyProps) {
  const [activeTab, setActiveTab] = useState<PurchaseFacility['id']>('fgts');
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);

  const currentFacility =
    PURCHASE_FACILITIES.find((item) => item.id === activeTab) ||
    PURCHASE_FACILITIES[0];

  return (
    <section
      id="jornada"
      className="bg-[#F4F7FB] border-b border-slate-200 py-16 lg:py-24"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-16">
        {/* 4-Step Digital Buying Journey */}
        <div>
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#C2410C] mb-2">
                Jornada Digital em 4 Etapas
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B2545]"
                style={{ textWrap: 'balance' }}
              >
                Da simulação às chaves com transparência em cada passo
              </h2>
            </div>

            <button
              type="button"
              onClick={() =>
                onStartGuidedSimulation('Jornada digital em 4 etapas')
              }
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#133866] rounded-lg transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto cursor-pointer"
            >
              <span>Começar pelo passo 1</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {DIGITAL_STEPS.map((item, idx) => {
              const isSelected = activeStepIndex === idx;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveStepIndex(idx)}
                  className={`text-left rounded-xl p-6 border transition-colors duration-150 flex flex-col justify-between cursor-pointer ${
                    isSelected
                      ? 'bg-[#0B2545] text-white border-[#0B2545]'
                      : 'bg-white text-slate-900 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        isSelected ? 'text-orange-300' : 'text-[#C2410C]'
                      }`}
                    >
                      Etapa {item.step}
                    </span>
                    <h3
                      className={`font-display text-lg font-bold mt-2 mb-2.5 ${
                        isSelected ? 'text-white' : 'text-[#0B2545]'
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p
                      className={`text-sm leading-relaxed ${
                        isSelected ? 'text-slate-200' : 'text-slate-600'
                      }`}
                    >
                      {item.summary}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Facility Explorer */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 pb-8 border-b border-slate-200">
            <div className="max-w-xl">
              <p className="text-sm font-semibold text-[#C2410C] mb-1.5">
                Facilidades de Pagamento
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B2545]">
                {currentFacility.title}
              </h3>
            </div>

            <div
              role="tablist"
              aria-label="Modalidades de pagamento facilitado"
              className="inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1.5 bg-[#F4F7FB] rounded-xl border border-slate-200 self-start lg:self-auto"
            >
              {PURCHASE_FACILITIES.map((facility) => {
                const isSelected = facility.id === activeTab;
                return (
                  <button
                    key={facility.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveTab(facility.id)}
                    className={`min-h-[40px] px-4 py-2 text-sm font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-[#0B2545] text-white'
                        : 'text-slate-600 hover:text-[#0B2545]'
                    }`}
                  >
                    {facility.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            role="tabpanel"
            aria-label={currentFacility.tabLabel}
            className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            <div className="lg:col-span-7 space-y-6">
              <p className="text-base font-semibold text-[#0B2545]">
                {currentFacility.subtitle}
              </p>
              <p className="text-base text-slate-600 leading-relaxed">
                {currentFacility.summary}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                {currentFacility.keyNumbers.map((metric) => (
                  <div
                    key={metric.label}
                    className="bg-[#F4F7FB] border border-slate-200 rounded-lg p-4"
                  >
                    <p className="text-xs font-medium text-slate-500 mb-1">
                      {metric.label}
                    </p>
                    <p className="font-display text-lg font-bold text-[#0B2545] tabular-nums">
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#F4F7FB] border border-slate-200 rounded-xl p-6 space-y-5">
              <h4 className="font-display text-base font-bold text-[#0B2545]">
                Como aplicamos na sua proposta
              </h4>
              <ol className="space-y-3.5">
                {currentFacility.steps.map((step, index) => (
                  <li key={step} className="flex items-start gap-3">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#0B2545] text-white font-mono text-xs font-semibold shrink-0 mt-0.5 tabular-nums">
                      0{index + 1}
                    </span>
                    <span className="text-sm text-slate-700 leading-relaxed">
                      {step}
                    </span>
                  </li>
                ))}
              </ol>

              <div className="pt-4 border-t border-slate-200 flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
                <Check
                  className="w-4 h-4 text-[#C2410C] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{currentFacility.eligibilityNote}</span>
              </div>

              <button
                type="button"
                onClick={() =>
                  onStartGuidedSimulation(
                    `Simulação com foco em ${currentFacility.tabLabel}`
                  )
                }
                className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 text-sm font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer"
              >
                <span>Aplicar {currentFacility.tabLabel.toLowerCase()} agora</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
