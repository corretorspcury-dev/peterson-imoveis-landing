import { useState } from 'react';
import { ArrowUpRight, ChevronDown, Instagram } from 'lucide-react';
import { BROKER_CONTACT, FAQ_ITEMS, TESTIMONIALS } from '../data/properties';
import { trackFollowUpContact } from '../utils/googleAds';

export function ProofAndFaq() {
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0].id);

  return (
    <section
      id="depoimentos"
      className="bg-white border-b border-slate-200 py-16 lg:py-24"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-20">
        {/* Attributable Buyer Outcomes */}
        <div>
          <div className="max-w-2xl mb-10">
            <p className="text-sm font-semibold text-[#C2410C] mb-2">
              Histórias de Aprovação
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B2545]"
              style={{ textWrap: 'balance' }}
            >
              Quem trocou o aluguel pelo apartamento próprio em São Paulo
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <article
                key={item.id}
                className="bg-[#F4F7FB] border border-slate-200 rounded-xl p-6 sm:p-7 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1">
                      Cenário inicial
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {item.before}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200">
                    <p className="text-xs font-semibold text-[#C2410C] mb-1">
                      Resultado alcançado
                    </p>
                    <p className="text-sm text-[#0B2545] font-medium leading-relaxed">
                      {item.outcome}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200">
                  <p className="font-display text-sm font-bold text-[#0B2545]">
                    {item.clientName}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {item.neighborhood} · {item.propertyType}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Instagram Authority & Proof Callout */}
          <div className="mt-8 bg-[#0B2545] text-white border border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-orange-300">
                <Instagram className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Bastidores, Entregas e Visitas Reais</span>
                <span aria-hidden="true">·</span>
                <span>{BROKER_CONTACT.instagramHandle}</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                Acompanhe aprovações reais e tours por apartamentos no Instagram
              </h3>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                Veja entregas de chaves, visitas a decorados em São Paulo e dicas
                práticas de aprovação de crédito diretamente no perfil oficial do
                consultor Peterson.
              </p>
            </div>

            <a
              href={BROKER_CONTACT.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackFollowUpContact('instagram')}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 text-sm sm:text-base font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 self-start lg:self-auto"
            >
              <span>Visitar {BROKER_CONTACT.instagramHandle}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* FAQ Accordion */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-12 border-t border-slate-200">
          <div className="lg:col-span-4">
            <p className="text-sm font-semibold text-[#C2410C] mb-2">
              Dúvidas Frequentes
            </p>
            <h3
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B2545]"
              style={{ textWrap: 'balance' }}
            >
              Respostas diretas antes da sua simulação
            </h3>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Esclareça os pontos mais comuns sobre renda, FGTS, autônomos e
              custos de cartório.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-slate-200 border-y border-slate-200">
            {FAQ_ITEMS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    className="w-full min-h-[56px] py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="font-display text-base sm:text-lg font-semibold text-[#0B2545] group-hover:text-[#C2410C] transition-colors">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-[#C2410C]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-5 pr-8 text-sm sm:text-base text-slate-600 leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
