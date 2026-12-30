import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BROKER_CONTACT } from '../data/properties';
import { GOOGLE_REVIEW_BADGE_DATA_URI } from '../data/googleReviewBadge';

const GOOGLE_REVIEW_URL =
  'https://search.google.com/local/writereview?placeid=ChIJ0aYvLzNZzpQRlNXGaK-QFao';

// Texto completo do convite — vai no aria-label/title do link (o selo é
// a parte visual); a versão em 3 linhas aparece ao lado do selo no
// desktop largo e abaixo dele no menu mobile.
const REVIEW_ASK =
  'Gostou? Me avalie no Google. Sua ajuda é muito valiosa e leva apenas 15 segundos';

const NAV_LINKS = [
  { label: 'Como Funciona', href: '#jornada' },
  { label: 'Vantagens', href: '#vantagens' },
  { label: 'Simulador', href: '#simulador' },
  { label: 'Dúvidas', href: '#depoimentos' },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#topo"
          className="font-display text-sm sm:text-lg font-extrabold tracking-tight text-[#0B2545] whitespace-nowrap shrink-0"
        >
          {BROKER_CONTACT.brand}
        </a>

        {/* Zone 2: 4 clean single-line text navigation links */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#0B2545] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-2"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action — selo "Avaliações Verificadas" do
            Google como botão clicável para a página de avaliação.
            O selo (674x246, usado como está, com as 5 estrelas) é o
            elemento de atenção; o texto em 3 linhas ("GOSTOU? / ME
            AVALIE NO GOOGLE / (leva apenas 15 segundos)", conforme o
            mockup dele) aparece ao lado do selo só em xl, onde cabe
            sem apertar wordmark + 4 links + selo. Visível em sm
            (nav oculta) e lg+; escondido em md, onde wordmark + 4 links
            + selo não cabem — nessa faixa o botão fica no menu mobile.
            O texto completo do convite vai no aria-label/title. */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={GOOGLE_REVIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={REVIEW_ASK}
            title={REVIEW_ASK}
            className="hidden sm:inline-flex md:hidden lg:inline-flex items-center gap-2 min-h-[44px] transition-transform duration-150 hover:scale-[1.03] cursor-pointer"
          >
            <img
              src={GOOGLE_REVIEW_BADGE_DATA_URI}
              alt=""
              className="h-12 lg:h-14 w-auto"
            />
            <span className="hidden xl:block text-center leading-tight text-[#0B2545]">
              <span className="block text-base font-extrabold tracking-tight">
                GOSTOU?
              </span>
              <span className="block text-sm font-bold tracking-tight">
                ME AVALIE NO GOOGLE
              </span>
              <span className="block text-[11px] font-normal text-slate-500">
                (leva apenas 15 segundos)
              </span>
            </span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            className="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-[#0B2545] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          <nav aria-label="Navegação mobile" className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] flex items-center px-3 text-base font-medium text-slate-700 hover:text-[#0B2545] hover:bg-slate-50 rounded-lg transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="pt-2 border-t border-slate-100">
            <a
              href={GOOGLE_REVIEW_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              aria-label={REVIEW_ASK}
              title={REVIEW_ASK}
              className="block w-fit mx-auto transition-transform duration-150 hover:scale-[1.03] cursor-pointer"
            >
              <img
                src={GOOGLE_REVIEW_BADGE_DATA_URI}
                alt=""
                className="h-16 w-auto"
              />
            </a>
            <p className="mt-2 text-center leading-tight text-[#0B2545]">
              <span className="block text-base font-extrabold tracking-tight">
                GOSTOU?
              </span>
              <span className="block text-sm font-bold tracking-tight">
                ME AVALIE NO GOOGLE
              </span>
              <span className="block text-xs font-normal text-slate-500">
                (leva apenas 15 segundos)
              </span>
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
