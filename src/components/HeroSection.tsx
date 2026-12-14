import { ArrowRight } from 'lucide-react';
import { IMAGES } from '../data/properties';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onStartSimulation: () => void;
}

const KEY_CONDITIONS = [
  {
    figure: '100% Online',
    label: 'Simulação e envio de documentos',
    detail: 'Consulte seu potencial de compra em minutos sem sair de casa',
  },
  {
    figure: 'Até R$ 55.000',
    label: 'Subsídio Minha Casa Minha Vida',
    detail: 'Desconto direto conforme faixa de renda familiar bruta',
  },
  {
    figure: '100% do FGTS',
    label: 'Na entrada ou amortização',
    detail: 'Use seu saldo acumulado para diminuir o valor parcelado',
  },
  {
    figure: 'Entrada em 60x',
    label: 'Fluxo facilitado na obra',
    detail: 'Sinal inicial a partir de R$ 800 e composição de até 3 rendas',
  },
];

export function HeroSection({ onStartSimulation }: HeroSectionProps) {
  return (
    <section id="topo" className="bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-12 lg:pt-14 lg:pb-16">
        {/* 2-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center py-2">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-slate-500 mb-4">
              <span>Compra 100% Digital</span>
              <span aria-hidden="true">·</span>
              <span>São Paulo e Região</span>
              <span aria-hidden="true">·</span>
              <span>Consultoria Especializada</span>
            </div>

            <h1
              className="font-display font-bold tracking-tight text-[#0B2545] leading-[1.08] mb-5"
              style={{
                fontSize: 'clamp(2.25rem, 4vw, 3.5rem)',
                textWrap: 'balance',
              }}
            >
              Simule, escolha e conquiste seu apê 100% online.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
              Descubra em poucos cliques quanto a Caixa libera para o seu perfil,
              calcule seu subsídio e monte o fluxo de entrada ideal em apartamentos
              próximos ao metrô em São Paulo.
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onStartSimulation}
                className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3 text-base font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Iniciar simulação gratuita</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <a
                href="#jornada"
                className="inline-flex items-center min-h-[44px] px-2 text-sm font-semibold text-[#0B2545] hover:text-[#C2410C] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Como funciona a compra online
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[290px] sm:min-h-[360px] lg:min-h-[440px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <ResilientImage
                src={IMAGES.heroCondo}
                alt="Condomínio residencial contemporâneo em São Paulo ao entardecer com varandas e áreas verdes"
                className="w-full h-full lg:h-full object-cover"
                fallbackTitle="Apartamentos em São Paulo com compra digital assistida"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B2545]/85 via-[#0B2545]/25 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7 text-white">
                <p className="text-xs font-medium text-slate-200 mb-1">
                  Financiamento Caixa · Programa Minha Casa Minha Vida
                </p>
                <p className="font-display text-lg sm:text-xl font-bold tracking-tight">
                  Análise de crédito gratuita em até 48h e documentação facilitada.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Proof & Conditions Strip */}
        <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {KEY_CONDITIONS.map((item) => (
            <div key={item.label} className="space-y-1">
              <p className="font-display text-2xl font-bold tracking-tight text-[#0B2545] tabular-nums">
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
