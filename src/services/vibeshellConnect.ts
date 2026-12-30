import type { ApiConnectionConfig } from './api';

export const VIBESHELL_APP_ID = 'koma';
export const VIBESHELL_DEFAULT_ORIGIN = 'https://vibeshell.ai';
export const VIBESHELL_BILLING_URL = 'https://vibeshell.ai/billing/?from=koma';
export const VIBESHELL_CONNECT_STATE_STORAGE = 'koma_vs_connect_v1';

export interface VibeShellBillingSnapshot {
  balance_usd: number;
  overdraft_usd?: number;
  subscription_available_usd?: number;
  total_available_usd: number;
  can_spend?: boolean;
  has_active_subscription?: boolean;
  plan_key?: string;
  topup_min_usd?: number;
  topup_max_usd?: number;
  topup_url?: string;
}

export interface VibeShellAccountInfo {
  user: { id: number; name: string };
  key?: { id?: number; name?: string; key_prefix?: string; app_id?: string | null };
  billing: VibeShellBillingSnapshot;
}

export type VibeShellConnectResult =
  | {
      status: 'connected';
      apiKey: string;
      keyPrefix: string;
      baseUrl: string;
      account: VibeShellAccountInfo;
    }
  | { status: 'cancelled' }
  | { status: 'error'; message: string };

interface StoredConnectState {
  state: string;
  redirectUri: string;
  origin: string;
  createdAt: number;
}

export function isVibeShellBaseUrl(baseUrl?: string | null): boolean {
  const raw = (baseUrl || '').trim();
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.toLowerCase();
    if (host === 'vibeshell.ai' || host === 'www.vibeshell.ai') return true;
    if ((host === '127.0.0.1' || host === 'localhost') && parsed.port === '5005') return true;
    return false;
  } catch {
    return false;
  }
}

export function resolveVibeShellOrigin(baseUrl?: string | null): string {
  if (baseUrl && isVibeShellBaseUrl(baseUrl)) {
    try {
      return new URL(baseUrl.trim()).origin;
    } catch {
      return VIBESHELL_DEFAULT_ORIGIN;
    }
  }
  return VIBESHELL_DEFAULT_ORIGIN;
}

function generateState(len = 32): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(len);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => chars[b % chars.length]).join('');
  }
  let out = '';
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function getCurrentCleanReturnUrl(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  return `${window.location.origin}${window.location.pathname}`;
}

export function buildVibeShellTopupUrl(opts?: {
  returnTo?: string;
  amount?: number;
  baseUrl?: string;
}): string {
  const origin = resolveVibeShellOrigin(opts?.baseUrl);
  const returnTo = opts?.returnTo ?? getCurrentCleanReturnUrl();
  const url = new URL(`${origin}/billing/`);
  url.searchParams.set('from', VIBESHELL_APP_ID);
  if (returnTo && /^https?:\/\//i.test(returnTo)) {
    url.searchParams.set('return_to', returnTo);
  }
  if (typeof opts?.amount === 'number' && Number.isFinite(opts.amount) && opts.amount > 0) {
    url.searchParams.set('amount', String(Math.ceil(opts.amount)));
  }
  return url.toString();
}

export function extractErrorTopupUrl(message?: string | null, baseUrl?: string): string {
  const text = message || '';
  let amount: number | undefined;
  const estMatch = text.match(/estimated\s+\$(\d+(?:\.\d+)?)/i);
  const availMatch = text.match(/available\s+\$(\d+(?:\.\d+)?)/i);
  if (estMatch && availMatch) {
    const shortfall = Number(estMatch[1]) - Number(availMatch[1]);
    if (Number.isFinite(shortfall) && shortfall > 0) {
      amount = Math.ceil(shortfall);
    }
  }
  return buildVibeShellTopupUrl({ amount, baseUrl });
}

export function startVibeShellConnect(baseUrl?: string): void {
  if (typeof window === 'undefined') return;
  const origin = resolveVibeShellOrigin(baseUrl);
  const redirectUri = `${window.location.origin}${window.location.pathname}`;
  const state = generateState(32);

  const stored: StoredConnectState = {
    state,
    redirectUri,
    origin,
    createdAt: Date.now(),
  };
  try {
    sessionStorage.setItem(VIBESHELL_CONNECT_STATE_STORAGE, JSON.stringify(stored));
  } catch {
    // ignore storage errors
  }

  const authUrl = new URL(`${origin}/connect/authorize`);
  authUrl.searchParams.set('app', VIBESHELL_APP_ID);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('state', state);
  window.location.href = authUrl.toString();
}

function scrubUrlParams(keys: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    let changed = false;
    for (const k of keys) {
      if (url.searchParams.has(k)) {
        url.searchParams.delete(k);
        changed = true;
      }
    }
    if (changed) {
      const next = `${url.pathname}${url.searchParams.toString() ? `?${url.searchParams.toString()}` : ''}${url.hash}`;
      window.history.replaceState(null, '', next);
    }
  } catch {
    // ignore history errors
  }
}

export function consumeTopupCancelledFlag(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('topup') === 'cancelled') {
      scrubUrlParams(['topup', 'session_id']);
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}

export async function consumeVibeShellConnectCallback(): Promise<VibeShellConnectResult | null> {
  if (typeof window === 'undefined') return null;
  const sp = new URLSearchParams(window.location.search);
  const code = sp.get('code');
  const returnedState = sp.get('state');
  const error = sp.get('error');

  if (!code && !error) return null;

  scrubUrlParams(['code', 'state', 'error']);

  let stored: StoredConnectState | null = null;
  try {
    const raw = sessionStorage.getItem(VIBESHELL_CONNECT_STATE_STORAGE);
    sessionStorage.removeItem(VIBESHELL_CONNECT_STATE_STORAGE);
    if (raw) stored = JSON.parse(raw) as StoredConnectState;
  } catch {
    stored = null;
  }

  if (error) {
    if (error === 'access_denied') return { status: 'cancelled' };
    return { status: 'error', message: error };
  }

  if (!code || !stored?.state || !returnedState || returnedState !== stored.state) {
    return {
      status: 'error',
      message: 'Invalid authorization state. Please try connecting again.',
    };
  }

  const origin = stored.origin || VIBESHELL_DEFAULT_ORIGIN;
  const redirectUri = stored.redirectUri || `${window.location.origin}${window.location.pathname}`;

  try {
    const res = await fetch(`${origin}/v1/connect/exchange`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        app: VIBESHELL_APP_ID,
        redirect_uri: redirectUri,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.api_key) {
      return { status: 'error', message: data?.error?.message || `HTTP ${res.status}` };
    }
    return {
      status: 'connected',
      apiKey: String(data.api_key),
      keyPrefix: String(data.key_prefix || ''),
      baseUrl: String(data.base_url || `${origin}/v1`),
      account: {
        user: data.user || { id: 0, name: '' },
        key: { key_prefix: data.key_prefix, app_id: VIBESHELL_APP_ID },
        billing: data.billing || { balance_usd: 0, total_available_usd: 0 },
      },
    };
  } catch (err: any) {
    return { status: 'error', message: err?.message || 'Network error during exchange.' };
  }
}

export async function fetchVibeShellAccount(
  cfg: Pick<ApiConnectionConfig, 'provider' | 'baseUrl' | 'apiKey'>,
  signal?: AbortSignal
): Promise<VibeShellAccountInfo | null> {
  if (cfg.provider !== 'relay' || !cfg.apiKey?.trim() || !isVibeShellBaseUrl(cfg.baseUrl)) {
    return null;
  }
  const cleanBase = cfg.baseUrl.trim().replace(/\/+$/, '');
  const url = cleanBase.endsWith('/v1') ? `${cleanBase}/account` : `${cleanBase}/v1/account`;
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${cfg.apiKey.trim()}`,
        'X-VibeShell-App': VIBESHELL_APP_ID,
      },
      signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.billing) return null;
    return data as VibeShellAccountInfo;
  } catch {
    return null;
  }
}
