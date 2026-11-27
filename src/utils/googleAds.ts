export interface AdAttribution {
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  gad_source?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  landing_page?: string;
}

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

const ATTRIBUTION_STORAGE_KEY = 'peterson_imoveis_ads_attribution';

const EMBEDDED_GOOGLE_ADS_ID = 'AW-18467882550';
const GOOGLE_ADS_ID = (
  import.meta.env.VITE_GOOGLE_ADS_ID || EMBEDDED_GOOGLE_ADS_ID
).trim();
const CONVERSION_LABEL = (
  import.meta.env.VITE_GOOGLE_ADS_CONVERSION_LABEL || '9RdrCKySncAdELaMluZE'
).trim();
const GTM_ID = (import.meta.env.VITE_GTM_ID || '').trim();

let initialized = false;
let simulatorInteracted = false;

function ensureGtagStub(): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer.push(args);
    };
  }
}

export function captureAdAttribution(): AdAttribution {
  if (typeof window === 'undefined') return {};

  const params = new URLSearchParams(window.location.search);
  const trackedKeys: (keyof AdAttribution)[] = [
    'gclid',
    'gbraid',
    'wbraid',
    'gad_source',
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_term',
    'utm_content',
  ];

  let stored: AdAttribution = {};
  try {
    const raw = window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (raw) {
      stored = JSON.parse(raw) as AdAttribution;
    }
  } catch {
    stored = {};
  }

  let hasFreshParams = false;
  const fresh: AdAttribution = {};
  for (const key of trackedKeys) {
    const value = params.get(key);
    if (value) {
      fresh[key] = value;
      hasFreshParams = true;
    }
  }

  const merged: AdAttribution = hasFreshParams
    ? {
        ...stored,
        ...fresh,
        landing_page: window.location.pathname + window.location.search,
      }
    : stored;

  if (hasFreshParams) {
    try {
      window.sessionStorage.setItem(
        ATTRIBUTION_STORAGE_KEY,
        JSON.stringify(merged)
      );
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }

  return merged;
}

export function getStoredAttribution(): AdAttribution {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AdAttribution) : {};
  } catch {
    return {};
  }
}

export function initGoogleAds(): void {
  if (typeof window === 'undefined' || initialized) return;
  initialized = true;

  const attribution = captureAdAttribution();
  ensureGtagStub();

  if (Object.keys(attribution).length > 0) {
    window.dataLayer.push({
      event: 'ads_attribution_loaded',
      ...attribution,
    });
  }

  if (GOOGLE_ADS_ID && GOOGLE_ADS_ID !== EMBEDDED_GOOGLE_ADS_ID) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
      GOOGLE_ADS_ID
    )}`;
    document.head.appendChild(script);

    window.gtag('js', new Date());
    window.gtag('config', GOOGLE_ADS_ID, {
      allow_enhanced_conversions: true,
      send_page_view: true,
      ...(attribution.utm_campaign ? { campaign_name: attribution.utm_campaign } : {}),
    });
  }

  if (GTM_ID) {
    window.dataLayer.push({
      'gtm.start': new Date().getTime(),
      event: 'gtm.js',
      ...attribution,
    });
    const gtmScript = document.createElement('script');
    gtmScript.async = true;
    gtmScript.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(
      GTM_ID
    )}`;
    document.head.appendChild(gtmScript);
  }
}

async function sha256Hex(value: string): Promise<string> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    return '';
  }
  const normalized = value.trim().toLowerCase();
  const data = new TextEncoder().encode(normalized);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function normalizePhoneE164BR(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('55') && digits.length >= 12) {
    return `+${digits}`;
  }
  return `+55${digits}`;
}

export function trackPropertySelection(propertyId: string, propertyName: string, price: number): void {
  ensureGtagStub();
  window.gtag('event', 'select_content', {
    content_type: 'property',
    item_id: propertyId,
    item_name: propertyName,
    value: price,
    currency: 'BRL',
  });
  window.dataLayer.push({
    event: 'property_selected',
    property_id: propertyId,
    property_name: propertyName,
    property_price: price,
  });
}

export function trackSimulatorInteraction(): void {
  if (simulatorInteracted) return;
  simulatorInteracted = true;
  ensureGtagStub();
  window.gtag('event', 'simulator_engaged', {
    event_category: 'lead_funnel',
  });
  window.dataLayer.push({
    event: 'simulator_engaged',
  });
}

export interface LeadConversionPayload {
  email: string;
  phone: string;
  propertyId: string;
  propertyName: string;
  estimatedFinancing: number;
  monthlyIncome: number;
  lgpdConsent: boolean;
}

export async function trackLeadConversion(payload: LeadConversionPayload): Promise<string> {
  ensureGtagStub();
  const transactionId = `lead_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const attribution = getStoredAttribution();

  if (payload.lgpdConsent) {
    window.gtag('consent', 'update', {
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      analytics_storage: 'granted',
    });
  }

  // Enhanced Conversions (SHA-256 hashed PII)
  const normalizedPhone = normalizePhoneE164BR(payload.phone);
  const [hashedEmail, hashedPhone] = await Promise.all([
    sha256Hex(payload.email),
    normalizedPhone ? sha256Hex(normalizedPhone) : Promise.resolve(''),
  ]);

  if (GOOGLE_ADS_ID && (hashedEmail || hashedPhone)) {
    window.gtag('set', 'user_data', {
      ...(hashedEmail ? { sha256_email_address: hashedEmail } : {}),
      ...(hashedPhone ? { sha256_phone_number: hashedPhone } : {}),
    });
  }

  // Standard GA4 / Google Ads Lead Event
  window.gtag('event', 'generate_lead', {
    currency: 'BRL',
    value: payload.estimatedFinancing,
    transaction_id: transactionId,
    item_id: payload.propertyId,
    item_name: payload.propertyName,
    ...attribution,
  });

  // Dedicated Google Ads Conversion Event (Enviar formulário de lead)
  if (GOOGLE_ADS_ID && CONVERSION_LABEL) {
    window.gtag('event', 'conversion', {
      send_to: `${GOOGLE_ADS_ID}/${CONVERSION_LABEL}`,
      value: 1.0,
      currency: 'BRL',
      transaction_id: transactionId,
    });
  }

  // Push structured event for Google Tag Manager triggers
  window.dataLayer.push({
    event: 'lead_form_submitted',
    transaction_id: transactionId,
    property_id: payload.propertyId,
    property_name: payload.propertyName,
    estimated_financing: payload.estimatedFinancing,
    monthly_income: payload.monthlyIncome,
    ...attribution,
  });

  return transactionId;
}

export function trackFollowUpContact(
  method: 'whatsapp' | 'email' | 'copy_summary' | 'instagram'
): void {
  ensureGtagStub();
  window.gtag('event', 'contact', {
    method,
  });
  window.dataLayer.push({
    event: 'lead_followup_action',
    method,
  });
}

export function formatAttributionNote(attribution: AdAttribution): string {
  const parts: string[] = [];
  if (attribution.utm_campaign) parts.push(`Campanha: ${attribution.utm_campaign}`);
  if (attribution.utm_term) parts.push(`Palavra-chave: ${attribution.utm_term}`);
  if (attribution.utm_source) parts.push(`Origem: ${attribution.utm_source}`);
  if (attribution.gclid) parts.push(`GCLID: ${attribution.gclid}`);
  return parts.join(' | ');
}
