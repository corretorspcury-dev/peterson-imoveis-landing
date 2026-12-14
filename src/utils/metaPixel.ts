/**
 * Pixel da Meta (Facebook) para a campanha de leads.
 *
 * O ID vem da variável VITE_META_PIXEL_ID (Vercel → Environment
 * Variables). Sem o ID, não faz nada. Dispara PageView na abertura
 * e Lead quando uma simulação é concluída.
 *
 * Reserva: como o painel da Vercel está inacessível (o projeto vive
 * no time "peterson-imoveis", que a conta spimoveis.peterson@gmail.com
 * não enxerga), o ID do Pixel "Barba de pixel" (1044788514710963,
 * portfólio Shark Consultor Imobiliário) fica também no código como
 * reserva. O ID do Pixel é público por desenho — ele aparece no
 * código-fonte da página de qualquer site com Pixel instalado — então
 * isso não expõe nada a mais. A variável no Vercel, quando existir,
 * tem prioridade.
 *
 * Carregamento: usa o código-base OFICIAL da Meta (o snippet de
 * instalação do Pixel), sem adaptações. A versão anterior deste arquivo
 * usava um stub escrito à mão que não tinha o `callMethod`/`push` do
 * snippet oficial; com ele, o PageView chegava, mas o evento Lead
 * nunca chegava à Meta — nem pelo envio da simulação, nem por um
 * `fbq('track', 'Lead')` manual no console (testes de 14/12/2026).
 * Por isso o carregamento foi trocado pelo snippet oficial, mantendo
 * o mesmo ID e o mesmo `trackMetaLead`.
 */

type FbqFn = ((...args: unknown[]) => void) & {
  queue: unknown[][];
  loaded?: boolean;
  version?: string;
  callMethod?: (...args: unknown[]) => void;
  push?: FbqFn;
};

declare global {
  interface Window {
    fbq?: FbqFn;
    _fbq?: FbqFn;
  }
}

const FALLBACK_META_PIXEL_ID = '1044788514710963';

const META_PIXEL_ID = (
  import.meta.env.VITE_META_PIXEL_ID || FALLBACK_META_PIXEL_ID
).trim();

let pixelInitialized = false;

export function initMetaPixel(): void {
  if (typeof window === 'undefined' || pixelInitialized || !META_PIXEL_ID) {
    return;
  }
  pixelInitialized = true;

  // Código-base oficial da Meta, traduzido literalmente para TypeScript.
  // Não simplificar: o stub precisa do `callMethod` e do `push`, que o
  // fbevents.js usa para assumir as chamadas enfileiradas.
  if (!window.fbq) {
    const queue: unknown[][] = [];
    const fbq = ((...args: unknown[]) => {
      if (fbq.callMethod) {
        fbq.callMethod(...args);
      } else {
        queue.push(args);
      }
    }) as FbqFn;
    if (!window._fbq) window._fbq = fbq;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.queue = queue;
    window.fbq = fbq;
  }

  const doc = window.document;
  const script = doc.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  const firstScript = doc.getElementsByTagName('script')[0];
  if (firstScript && firstScript.parentNode) {
    firstScript.parentNode.insertBefore(script, firstScript);
  } else {
    doc.head.appendChild(script);
  }

  window.fbq('init', META_PIXEL_ID);
  window.fbq('track', 'PageView');
}

export function trackMetaLead(value?: number): void {
  if (typeof window === 'undefined' || !window.fbq) return;
  window.fbq('track', 'Lead', {
    content_name: 'Simulador de financiamento',
    ...(value ? { value, currency: 'BRL' } : {}),
  });
}
