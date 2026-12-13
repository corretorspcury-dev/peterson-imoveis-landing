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
 */

type FbqFn = ((...args: unknown[]) => void) & {
  queue: unknown[][];
  loaded?: boolean;
  version?: string;
};

declare global {
  interface Window {
    fbq?: FbqFn;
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

  if (!window.fbq) {
    const queue: unknown[][] = [];
    const fbq = ((...args: unknown[]) => {
      queue.push(args);
    }) as FbqFn;
    fbq.queue = queue;
    fbq.loaded = true;
    fbq.version = '2.0';
    window.fbq = fbq;
  }

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(script);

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
