import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BROKER_CONTACT } from '../data/properties';

const GOOGLE_REVIEW_URL =
  'https://search.google.com/local/writereview?placeid=ChIJ0aYvLzNZzpQRlNXGaK-QFao';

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

        {/* Zone 3: 1 primary action — botão de avaliação no Google.
            Texto longo: quebra em 2 linhas (text-xs, max-w 330px).
            Visível em sm (nav oculta) e lg+; escondido em md, onde
            wordmark + 4 links + botão não cabem — nessa faixa o botão
            fica no menu mobile. */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={GOOGLE_REVIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex md:hidden lg:inline-flex items-center justify-center min-h-[44px] max-w-[330px] px-4 py-2 text-xs font-semibold leading-snug text-center text-white bg-[#FF8A16] hover:bg-[#E67A00] rounded-lg transition-colors duration-150 cursor-pointer"
          >
            Gostou? Me avalie no Google. Sua ajuda é muito valiosa e leva
            apenas alguns segundos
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
              className="w-full min-h-[44px] px-5 py-2.5 text-sm font-semibold leading-snug text-center text-white bg-[#FF8A16] hover:bg-[#E67A00] rounded-lg transition-colors cursor-pointer inline-flex items-center justify-center"
            >
              Gostou? Me avalie no Google. Sua ajuda é muito valiosa e leva
              apenas alguns segundos
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
