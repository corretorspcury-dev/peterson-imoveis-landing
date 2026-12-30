/**
 * Entrega confiável de leads do simulador.
 *
 * Problema original: o envio por e-mail rodava em segundo plano, sem
 * retentativa, sem backup e sem erro visível. Se falhasse, o visitante
 * via "sucesso" e o lead sumia.
 *
 * Agora: tenta Web3Forms (se configurado) e depois FormSubmit, com
 * retentativa. Se tudo falhar, o lead fica numa fila local
 * (localStorage) e é reenviado automaticamente na próxima visita.
 *
 * Rebuild MCMV 2027: o e-mail do lead passou a ser OPCIONAL (o fluxo
 * novo pede só nome + WhatsApp depois do resultado). Quando não há
 * e-mail, o `replyto`/`_replyto` é omitido em vez de ir vazio.
 * Campos novos do fluxo 2027: nascimento, qualificação (mais de um
 * comprador, imóvel próprio, benefício anterior, carteira 3+ anos),
 * taxa aplicada, prazo, faixa e empreendimento recomendado.
 */

import { BROKER_CONTACT } from '../data/properties';

export interface LeadPayload {
  Nome: string;
  WhatsApp: string;
  Email?: string;
  Preferencia_de_Contato: string;
  Regiao_Desejada: string;
  Tipologia: string;
  Renda_Familiar_Bruta: string;
  Saldo_FGTS: string;
  Reserva_Inicial: string;
  Financiamento_Estimado: string;
  Subsidio_Estimado: string;
  Parcela_Estimada: string;
  Observacao: string;
  Origem_Google_Ads: string;
  Data_Nascimento_Comprador?: string;
  Mais_De_Um_Comprador_Ou_Dependente?: string;
  Possui_Imovel_Proprio?: string;
  Ja_Beneficiado_MCMV?: string;
  Carteira_Assinada_3_Anos?: string;
  Taxa_Aplicada?: string;
  Prazo_Meses?: string;
  Faixa_MCMV?: string;
  Empreendimento_Recomendado?: string;
}

export type DeliveryResult = 'sent' | 'queued';

const OUTBOX_KEY = 'peterson_imoveis_lead_outbox_v1';
const MAX_QUEUE_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 dias
const ATTEMPT_TIMEOUT_MS = 15000;
const RETRY_DELAY_MS = 1200;

// Chave pública do Web3Forms (formulário "Peterson - Contato"). É uma chave
// pública por desenho e o próprio Web3Forms diz que ela pode ir no código
// do site — com a variável de ambiente ela já iria para o pacote público
// da página de qualquer jeito. Fica aqui como reserva caso
// VITE_WEB3FORMS_KEY não esteja configurada no Vercel; a variável, quando
// existir, tem prioridade.
const FALLBACK_WEB3FORMS_KEY = '79e23225-dff1-4c9a-adad-b0f7b689682e';

interface QueuedLead {
  id: string;
  createdAt: number;
  attempts: number;
  lead: LeadPayload;
  subject: string;
}

function readOutbox(): QueuedLead[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(OUTBOX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as QueuedLead[];
    if (!Array.isArray(parsed)) return [];
    const now = Date.now();
    return parsed.filter((item) => now - item.createdAt < MAX_QUEUE_AGE_MS);
  } catch {
    return [];
  }
}

function writeOutbox(items: QueuedLead[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(OUTBOX_KEY, JSON.stringify(items));
  } catch {
    // Armazenamento indisponível (modo privado etc.): segue sem fila local.
  }
}

function enqueueLead(lead: LeadPayload, subject: string): void {
  const items = readOutbox();
  items.push({
    id: `lead_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: Date.now(),
    attempts: 0,
    lead,
    subject,
  });
  writeOutbox(items);
}

function removeFromOutbox(id: string): void {
  writeOutbox(readOutbox().filter((item) => item.id !== id));
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function postJson(
  url: string,
  body: unknown,
  timeoutMs: number
): Promise<{ ok: boolean; data: unknown }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify(body),
    });
    const data = (await response.json().catch(() => null)) as unknown;
    return { ok: response.ok, data };
  } finally {
    clearTimeout(timeoutId);
  }
}

function succeeded(data: unknown): boolean {
  if (data && typeof data === 'object') {
    const success = (data as { success?: boolean | string }).success;
    return success !== false && success !== 'false';
  }
  return true;
}

async function sendViaWeb3Forms(
  lead: LeadPayload,
  subject: string,
  accessKey: string
): Promise<boolean> {
  try {
    const { ok, data } = await postJson(
      'https://api.web3forms.com/submit',
      {
        access_key: accessKey,
        subject,
        from_name: 'Simulador Minha Casa Minha Vida',
        name: lead.Nome,
        email: lead.Email || '',
        ...(lead.Email?.trim() ? { replyto: lead.Email } : {}),
        ...lead,
      },
      ATTEMPT_TIMEOUT_MS
    );
    if (!ok || !succeeded(data)) {
      console.warn(
        'Web3Forms dispatch warning:',
        (data as { message?: string } | null)?.message || 'HTTP error'
      );
      return false;
    }
    return true;
  } catch (err) {
    console.warn('Web3Forms dispatch failed:', err);
    return false;
  }
}

async function sendViaFormSubmit(
  lead: LeadPayload,
  subject: string,
  target: string
): Promise<boolean> {
  try {
    const { ok, data } = await postJson(
      `https://formsubmit.co/ajax/${target}`,
      {
        _subject: subject,
        ...(lead.Email?.trim() ? { _replyto: lead.Email } : {}),
        _template: 'table',
        _captcha: 'false',
        name: lead.Nome,
        email: lead.Email || '',
        ...lead,
      },
      ATTEMPT_TIMEOUT_MS
    );
    if (!ok || !succeeded(data)) {
      console.warn(
        'FormSubmit dispatch warning:',
        (data as { message?: string } | null)?.message || 'HTTP error'
      );
      return false;
    }
    return true;
  } catch (err) {
    console.warn('FormSubmit dispatch failed:', err);
    return false;
  }
}

async function tryProviders(
  lead: LeadPayload,
  subject: string
): Promise<boolean> {
  const web3FormsKey = (
    import.meta.env.VITE_WEB3FORMS_KEY || FALLBACK_WEB3FORMS_KEY
  ).trim();
  const formSubmitTarget = (
    import.meta.env.VITE_FORMSUBMIT_TOKEN || BROKER_CONTACT.email
  ).trim();

  const attempts: Array<() => Promise<boolean>> = [];
  if (web3FormsKey) {
    attempts.push(() => sendViaWeb3Forms(lead, subject, web3FormsKey));
  }
  attempts.push(() => sendViaFormSubmit(lead, subject, formSubmitTarget));
  // Uma retentativa no provedor de reserva antes de desistir.
  attempts.push(() => sendViaFormSubmit(lead, subject, formSubmitTarget));

  for (const attempt of attempts) {
    if (await attempt()) return true;
    await wait(RETRY_DELAY_MS);
  }
  return false;
}

/**
 * Tenta entregar o lead. Retorna 'sent' se algum envio confirmou,
 * ou 'queued' se todos falharam (o lead fica na fila local para
 * retentativa automática na próxima visita).
 */
export async function deliverLead(
  lead: LeadPayload,
  subject: string
): Promise<DeliveryResult> {
  if (await tryProviders(lead, subject)) return 'sent';
  enqueueLead(lead, subject);
  return 'queued';
}

/**
 * Reenvia leads que ficaram na fila local. Roda na abertura da página.
 * Para no primeiro que continuar falhando, para não travar a visita.
 */
export async function flushOutbox(): Promise<void> {
  const items = readOutbox();
  for (const item of items) {
    if (await tryProviders(item.lead, item.subject)) {
      removeFromOutbox(item.id);
    } else {
      break;
    }
  }
}
