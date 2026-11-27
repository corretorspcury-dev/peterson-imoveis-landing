import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { PURCHASE_FACILITIES, type PurchaseFacility } from '../data/properties';

interface PurchaseFacilitiesProps {
  onSelectFacilityForSimulation: (facilityTitle: string) => void;
}

export function PurchaseFacilities({
  onSelectFacilityForSimulation,
}: PurchaseFacilitiesProps) {
  const [activeTab, setActiveTab] = useState<PurchaseFacility['id']>('fgts');

  const current =
    PURCHASE_FACILITIES.find((item) => item.id === activeTab) ||
    PURCHASE_FACILITIES[0];

  return (
    <section id="facilidades" className="bg-white border-b border-slate-200 py-16 lg:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-emerald-800 mb-2">
              Facilidades de Compra
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950"
              style={{ textWrap: 'balance' }}
            >
              Entenda como cada recurso reduz o custo da sua conquista
            </h2>
          </div>

          {/* Interactive Segmented Control */}
          <div
            role="tablist"
            aria-label="Modalidades de facilidade de compra"
            className="inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1.5 bg-slate-100 rounded-xl border border-slate-200 self-start lg:self-auto"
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
                      ? 'bg-white text-slate-950 shadow-sm border border-slate-200'
                      : 'text-slate-600 hover:text-slate-950 border border-transparent'
                  }`}
                >
                  {facility.tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Facility Content Panel */}
        <div
          role="tabpanel"
          aria-label={current.tabLabel}
          className="border border-slate-200 rounded-xl bg-slate-50/70 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10"
        >
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 mb-2">
                {current.title}
              </h3>
              <p className="text-base font-medium text-emerald-800 mb-4">
                {current.subtitle}
              </p>
              <p className="text-base text-slate-600 leading-relaxed">
                {current.summary}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200">
              {current.keyNumbers.map((metric) => (
                <div key={metric.label} className="bg-white border border-slate-200 rounded-lg p-4">
                  <p className="text-xs font-medium text-slate-500 mb-1">
                    {metric.label}
                  </p>
                  <p className="font-display text-lg font-bold text-slate-950 tabular-nums">
                    {metric.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-7 flex flex-col justify-between space-y-6">
            <div>
              <h4 className="font-display text-base font-bold text-slate-950 mb-4">
                Como funciona na prática
              </h4>
              <ol className="space-y-4">
                {current.steps.map((step, index) => (
                  <li key={step} className="flex items-start gap-3">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-emerald-50 text-emerald-800 font-mono text-xs font-semibold shrink-0 mt-0.5 tabular-nums">
                      0{index + 1}
                    </span>
                    <span className="text-sm text-slate-700 leading-relaxed">
                      {step}
                    </span>
                  </li>
                ))}
              </ol>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-start gap-2.5 text-xs text-slate-500 leading-relaxed">
                <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{current.eligibilityNote}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectFacilityForSimulation(current.tabLabel)}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 text-sm font-semibold text-white bg-slate-950 hover:bg-emerald-800 rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer"
            >
              <span>Aplicar {current.tabLabel.toLowerCase()} na minha simulação</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
