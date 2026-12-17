import { BROKER_CONTACT } from '../data/properties';

export function Footer() {
  return (
    <footer className="bg-[#F4F7FB] py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
        <div className="space-y-1.5">
          <p className="font-display text-lg font-bold tracking-tight text-[#0B2545]">
            {BROKER_CONTACT.brand}
          </p>
          <p className="text-sm text-slate-600">
            {BROKER_CONTACT.creciNotice}
          </p>
          <p className="text-xs text-slate-500">
            Atendimento:{' '}
            <a
              href={`https://wa.me/${BROKER_CONTACT.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#0B2545] hover:text-[#C2410C] underline underline-offset-2 tabular-nums"
            >
              WhatsApp {BROKER_CONTACT.whatsappDisplay}
            </a>{' '}
            ·{' '}
            <a
              href={BROKER_CONTACT.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#0B2545] hover:text-[#C2410C] underline underline-offset-2"
            >
              Instagram {BROKER_CONTACT.instagramHandle}
            </a>{' '}
            ·{' '}
            <a
              href={`mailto:${BROKER_CONTACT.email}`}
              className="font-medium text-[#0B2545] hover:text-[#C2410C] underline underline-offset-2"
            >
              {BROKER_CONTACT.email}
            </a>{' '}
            · {BROKER_CONTACT.city}
          </p>
        </div>

        <nav
          aria-label="Links do rodapé"
          className="flex flex-wrap items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a href="#jornada" className="hover:text-[#0B2545] transition-colors">
            Como Funciona
          </a>
          <a href="#vantagens" className="hover:text-[#0B2545] transition-colors">
            Vantagens
          </a>
          <a href="#simulador" className="hover:text-[#0B2545] transition-colors">
            Simulador
          </a>
          <a href="#depoimentos" className="hover:text-[#0B2545] transition-colors">
            Dúvidas
          </a>
          <a href="/privacidade.html" className="hover:text-[#0B2545] transition-colors">
            Privacidade
          </a>
        </nav>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500">
        <p>
          © {new Date().getFullYear()} {BROKER_CONTACT.brand}. Simulações e condições
          sujeitas à aprovação bancária e disponibilidade das unidades.
        </p>
        <p>Seus dados estão protegidos em conformidade com a LGPD.</p>
      </div>
    </footer>
  );
}
