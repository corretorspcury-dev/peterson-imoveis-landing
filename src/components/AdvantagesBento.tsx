import { ArrowUpRight } from 'lucide-react';
import { IMAGES } from '../data/properties';
import { ResilientImage } from './ResilientImage';

interface AdvantagesBentoProps {
  onConsultAdvantage: (note: string) => void;
}

export function AdvantagesBento({ onConsultAdvantage }: AdvantagesBentoProps) {
  return (
    <section id="vantagens" className="bg-slate-50 border-b border-slate-200 py-16 lg:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-semibold text-emerald-800 mb-2">
            Vantagens Exclusivas
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950"
            style={{ textWrap: 'balance' }}
          >
            Condições desenhadas para viabilizar o seu primeiro imóvel
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Estruturamos a operação financeira antes da escolha do apartamento para
            eliminar surpresas na entrada, nas taxas e na aprovação bancária.
          </p>
        </div>

        {/* Asymmetric 3-Column Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 01: Col-span-2 Marquee Card with Interior Visual */}
          <article className="md:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 sm:grid-cols-12">
            <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-950 mb-3">
                  01. Subsídios Federal e Estadual Combinados
                </h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-5">
                  Além do desconto do Minha Casa Minha Vida de até R$ 55.000,
                  projetos selecionados em São Paulo permitem somar o bônus
                  habitacional do Casa Paulista para abater diretamente o valor
                  da entrada.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs sm:text-sm text-slate-500">
                  <span>Não precisa devolver</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>Análise por faixa de renda</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onConsultAdvantage('Verificar direito a subsídio MCMV + Casa Paulista')
                  }
                  className="inline-flex items-center gap-1.5 min-h-[40px] text-sm font-semibold text-emerald-800 hover:text-emerald-950 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Consultar meu subsídio</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="sm:col-span-5 min-h-[220px] sm:min-h-full bg-slate-100">
              <ResilientImage
                src={IMAGES.interiorLiving}
                alt="Sala de estar luminosa de apartamento 2 dormitórios com varanda em São Paulo"
                className="w-full h-full object-cover"
                fallbackTitle="Apartamentos de 1 e 2 dormitórios com varanda"
              />
            </div>
          </article>

          {/* Card 02: Col-span-1 */}
          <article className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-xl font-bold text-slate-950 mb-3">
                02. Entrada Parcelada Durante a Obra
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Não tem todo o valor da entrada à vista? Divida a diferença em
                parcelas mensais direto com a construtora em até 60 meses, com
                sinal inicial a partir de R$ 800.
              </p>
            </div>
            <div className="pt-5 mt-6 border-t border-slate-100 text-sm text-slate-700 font-medium tabular-nums">
              Fluxo mensal ajustado ao orçamento familiar
            </div>
          </article>

          {/* Card 03: Col-span-1 */}
          <article className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-xl font-bold text-slate-950 mb-3">
                03. Composição de Renda em Até 3 Pessoas
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Some sua renda com cônjuge, namorado(a), pais, irmãos ou amigos
                — mesmo sem vínculo matrimonial — para ampliar seu poder de
                financiamento e acessar localizações melhores.
              </p>
            </div>
            <div className="pt-5 mt-6 border-t border-slate-100 text-sm text-slate-700 font-medium">
              Aceita CLT, autônomos e MEI
            </div>
          </article>

          {/* Card 04: Col-span-2 */}
          <article className="md:col-span-2 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
              <div className="sm:col-span-7">
                <h3 className="font-display text-xl font-bold text-slate-950 mb-3">
                  04. Documentação Grátis e Assessoria Bancária Completa
                </h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Em empreendimentos selecionados, o ITBI e o registro em cartório
                  são custeados pela construtora — gerando economia média de
                  R$ 6.000 a R$ 11.000 na assinatura. Além disso, o Peterson cuida
                  de todo o processo na Caixa Econômica Federal sem cobrar taxa de
                  assessoria.
                </p>
              </div>
              <div className="sm:col-span-5 bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-3">
                <p className="text-xs font-semibold text-slate-500">
                  Economia estimada no fechamento
                </p>
                <p className="font-display text-2xl font-bold text-slate-950 tabular-nums">
                  R$ 6.000 a R$ 11.000
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Isenção promocional de ITBI + Registro em unidades participantes
                  de primeiro imóvel.
                </p>
              </div>
            </div>
            <div className="pt-5 mt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <span className="text-sm text-slate-600">
                Acompanhamento do simulado até a entrega das chaves
              </span>
              <button
                type="button"
                onClick={() =>
                  onConsultAdvantage('Quero saber quais lançamentos têm ITBI e registro grátis')
                }
                className="inline-flex items-center gap-1.5 min-h-[40px] text-sm font-semibold text-emerald-800 hover:text-emerald-950 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Ver unidades com documentação grátis</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
