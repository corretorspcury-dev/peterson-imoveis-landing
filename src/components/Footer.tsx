import { BROKER_CONTACT } from '../data/properties';

export function Footer() {
  return (
    <footer className="bg-slate-50 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
        <div className="space-y-1.5">
          <p className="font-display text-lg font-bold tracking-tight text-slate-950">
            {BROKER_CONTACT.brand}
          </p>
          <p className="text-sm text-slate-600">
            {BROKER_CONTACT.creciNotice}
          </p>
          <p className="text-xs text-slate-500">
            Atendimento:{' '}
            <a
              href={`mailto:${BROKER_CONTACT.email}`}
              className="font-medium text-slate-700 hover:text-emerald-800 underline underline-offset-2"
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
          <a href="#vantagens" className="hover:text-slate-950 transition-colors">
            Vantagens
          </a>
          <a href="#facilidades" className="hover:text-slate-950 transition-colors">
            Facilidades
          </a>
          <a href="#empreendimentos" className="hover:text-slate-950 transition-colors">
            Empreendimentos
          </a>
          <a href="#simulador" className="hover:text-slate-950 transition-colors">
            Simulador
          </a>
        </nav>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500">
        <p>
          © {new Date().getFullYear()} {BROKER_CONTACT.brand}. Simulações e condições
          sujeitas à aprovação bancária e disponibilidade das unidades.
        </p>
        <p>Privacidade em conformidade com a LGPD.</p>
      </div>
    </footer>
  );
}
