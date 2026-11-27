import { ArrowRight } from 'lucide-react';
import { IMAGES } from '../data/properties';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onStartSimulation: () => void;
}

const KEY_CONDITIONS = [
  {
    figure: 'Até R$ 55.000',
    label: 'Subsídio Minha Casa Minha Vida',
    detail: 'Desconto direto no valor financiado conforme renda familiar',
  },
  {
    figure: 'Entrada em 60x',
    label: 'Parcelamento direto na obra',
    detail: 'Sinal inicial a partir de R$ 800 sem precisar de reserva alta',
  },
  {
    figure: '100% do FGTS',
    label: 'Aceito na composição',
    detail: 'Use seu fundo de garantia para reduzir ou quitar a entrada',
  },
  {
    figure: 'Até 48 horas',
    label: 'Aprovação de crédito Caixa',
    detail: 'Análise documental completa e simulação gratuita sem compromisso',
  },
];

export function HeroSection({ onStartSimulation }: HeroSectionProps) {
  return (
    <section id="topo" className="bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-12 lg:pt-14 lg:pb-16">
        {/* 2-Column Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center py-2">
            {/* Clean unboxed metadata kicker */}
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-slate-500 mb-4">
              <span>São Paulo e Região</span>
              <span aria-hidden="true">·</span>
              <span>Apartamentos na Planta e Prontos</span>
              <span aria-hidden="true">·</span>
              <span>Consultoria Peterson</span>
            </div>

            <h1
              className="font-display font-bold tracking-tight text-slate-950 leading-[1.08] mb-5"
              style={{
                fontSize: 'clamp(2.25rem, 4vw, 3.5rem)',
                textWrap: 'balance',
              }}
            >
              Saia do aluguel com parcelas que cabem no seu orçamento.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
              Conquiste seu primeiro apartamento em São Paulo próximo ao metrô com
              subsídios habitacionais, uso integral do FGTS e entrada parcelada
              direto com a construtora.
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onStartSimulation}
                className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3 text-base font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Simular meu financiamento grátis</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <a
                href="#facilidades"
                className="inline-flex items-center min-h-[44px] px-2 text-sm font-semibold text-slate-700 hover:text-emerald-800 underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Ver facilidades de entrada
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] sm:min-h-[360px] lg:min-h-[440px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <ResilientImage
                src={IMAGES.heroCondo}
                alt="Condomínio residencial contemporâneo em São Paulo ao entardecer com varandas e áreas verdes"
                className="w-full h-full lg:h-full object-cover"
                fallbackTitle="Residenciais selecionados próximos ao metrô em São Paulo"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Conditions Strip Below Hero Split */}
        <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {KEY_CONDITIONS.map((item) => (
            <div key={item.label} className="space-y-1">
              <p className="font-display text-2xl font-bold tracking-tight text-slate-950 tabular-nums">
                {item.figure}
              </p>
              <p className="text-sm font-semibold text-slate-900">{item.label}</p>
              <p className="text-sm text-slate-600 leading-snug">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
