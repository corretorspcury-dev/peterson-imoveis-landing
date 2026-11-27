import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import {
  PROPERTIES,
  formatBRL,
  type PropertyHighlight,
  type RegionFilter,
} from '../data/properties';
import { ResilientImage } from './ResilientImage';
import { trackPropertySelection } from '../utils/googleAds';

interface FeaturedPropertiesProps {
  onSelectProperty: (property: PropertyHighlight) => void;
}

const REGION_TABS: RegionFilter[] = [
  'Todas',
  'Zona Sul',
  'Zona Leste',
  'Zona Norte',
  'Centro / Oeste',
];

export function FeaturedProperties({ onSelectProperty }: FeaturedPropertiesProps) {
  const [selectedRegion, setSelectedRegion] = useState<RegionFilter>('Todas');

  const filteredProperties =
    selectedRegion === 'Todas'
      ? PROPERTIES
      : PROPERTIES.filter((item) => item.region === selectedRegion);

  return (
    <section
      id="empreendimentos"
      className="bg-slate-50 border-b border-slate-200 py-16 lg:py-24"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-emerald-800 mb-2">
              Oportunidades Selecionadas
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950"
              style={{ textWrap: 'balance' }}
            >
              Apartamentos próximos ao metrô em todas as regiões de São Paulo
            </h2>
          </div>

          {/* Interactive Region Filter Tabs */}
          <div
            role="group"
            aria-label="Filtrar imóveis por região de São Paulo"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-slate-200 rounded-xl self-start lg:self-auto"
          >
            {REGION_TABS.map((region) => {
              const isActive = selectedRegion === region;
              return (
                <button
                  key={region}
                  type="button"
                  onClick={() => setSelectedRegion(region)}
                  className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-slate-950 text-white'
                      : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                  }`}
                >
                  {region}
                </button>
              );
            })}
          </div>
        </div>

        {/* Property Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {filteredProperties.map((property) => (
            <article
              key={property.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/10] bg-slate-100 border-b border-slate-200 overflow-hidden">
                  <ResilientImage
                    src={property.image}
                    alt={property.imageAlt}
                    className="w-full h-full object-cover"
                    fallbackTitle={property.name}
                  />
                </div>

                <div className="p-6 sm:p-7">
                  {/* Unboxed clean metadata with typographic separators */}
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 mb-2">
                    <span>{property.neighborhood}</span>
                    <span aria-hidden="true">·</span>
                    <span>{property.typology}</span>
                    <span aria-hidden="true">·</span>
                    <span>{property.deliveryStatus}</span>
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-950 mb-1.5">
                    {property.name}
                  </h3>
                  <p className="text-sm text-slate-600 mb-5">{property.distanceNote}</p>

                  {/* Pricing & Income Specs with Tabular Numerals */}
                  <div className="grid grid-cols-3 gap-3 py-4 border-y border-slate-100 mb-5">
                    <div>
                      <p className="text-xs text-slate-500 mb-0.5">A partir de</p>
                      <p className="font-display text-base sm:text-lg font-bold text-slate-950 tabular-nums">
                        {formatBRL(property.startingPrice)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-0.5">Parcelas de</p>
                      <p className="font-display text-base sm:text-lg font-bold text-emerald-800 tabular-nums">
                        {formatBRL(property.monthlyInstallmentFrom)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-0.5">Renda sugerida</p>
                      <p className="font-display text-base sm:text-lg font-bold text-slate-950 tabular-nums">
                        {formatBRL(property.minIncome)}
                      </p>
                    </div>
                  </div>

                  <ul className="space-y-2 mb-6">
                    {property.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex items-start gap-2.5 text-sm text-slate-700"
                      >
                        <Check
                          className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="px-6 sm:px-7 pb-6 sm:pb-7 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    trackPropertySelection(
                      property.id,
                      property.name,
                      property.startingPrice
                    );
                    onSelectProperty(property);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer"
                >
                  <span>Receber tabela e plantas deste imóvel</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
