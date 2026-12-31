import type {
  AvatarLandmarks,
  CharacterPersona,
  DecomposeProgressEvent,
  PartRole,
  RectNorm,
  RigPart,
} from '../types/rig';

export {
  VIBESHELL_APP_ID,
  VIBESHELL_BILLING_URL,
  type VibeShellAccountInfo,
  type VibeShellBillingSnapshot,
  type VibeShellConnectResult,
  buildVibeShellTopupUrl,
  consumeTopupCancelledFlag,
  consumeVibeShellConnectCallback,
  extractErrorTopupUrl,
  fetchVibeShellAccount,
  isVibeShellBaseUrl,
  startVibeShellConnect,
} from './vibeshellConnect';

export type ApiProviderMode = 'relay' | 'google';

export interface ApiConnectionConfig {
  provider: ApiProviderMode;
  apiKey: string;
  baseUrl: string;
  imageModel: string;
  layerModel: string;
  visionModel: string;
  chatModel: string;
}

export interface RelayProfile {
  apiKey: string;
  baseUrl: string;
  imageModel: string;
  layerModel: string;
  visionModel: string;
  chatModel: string;
}

export interface GoogleProfile {
  apiKey: string;
  imageModel: string;
  visionModel: string;
  chatModel: string;
}

export interface StoredApiProfiles {
  activeProvider: ApiProviderMode;
  relay: RelayProfile;
  google: GoogleProfile;
}

const LEGACY_KEY_STORAGE = 'nano_live2d_gemini_api_key';
const LEGACY_CONFIG_V3 = 'nano_live2d_api_config_v3';
const PROFILES_STORAGE = 'nano_live2d_api_profiles_v4';

export const RELAY_CHAT_MODEL_PRESETS = [
  'deepseek/deepseek-v4.1-flash-1017',
  'deepseek/deepseek-chat',
  'google/gemini-2.5-flash',
  'anthropic/claude-sonnet-4',
  'openai/gpt-4o-mini',
];

export const GOOGLE_CHAT_MODEL_PRESETS = [
  'gemini-3.8-flash',
  'gemini-2.5-flash',
  'gemini-2.5-pro',
];

export const RELAY_PRESETS = [
  {
    label: 'VibeShell（默认）',
    baseUrl: 'https://vibeshell.ai/v1',
    layerModel: 'google/nano-banana-3-layer-decomposition',
    imageModel: 'google/gemini-nano-banana-3',
    visionModel: 'deepseek/deepseek-v4.1-flash-1017',
    chatModel: 'deepseek/deepseek-v4.1-flash-1017',
  },
];

export const PROVIDER_DEFAULTS: Record<
  ApiProviderMode,
  {
    label: string;
    shortLabel: string;
    baseUrl: string;
    layerModel: string;
    imageModel: string;
    visionModel: string;
    chatModel: string;
    keyUrl: string;
    keyUrlLabel: string;
    keyPlaceholder: string;
    baseUrlPlaceholder: string;
    desc: string;
  }
> = {
  relay: {
    label: 'VibeShell / 兼容中转站',
    shortLabel: 'VibeShell中转',
    baseUrl: 'https://vibeshell.ai/v1',
    layerModel: 'google/nano-banana-3-layer-decomposition',
    imageModel: 'google/gemini-nano-banana-3',
    visionModel: 'deepseek/deepseek-v4.1-flash-1017',
    chatModel: 'deepseek/deepseek-v4.1-flash-1017',
    keyUrl: 'https://vibeshell.ai/relay/',
    keyUrlLabel: '前往 VibeShell 管理 Key',
    keyPlaceholder: 'sk-vs-...',
    baseUrlPlaceholder: 'https://vibeshell.ai/v1',
    desc: '默认接入 VibeShell 统一算力底座（https://vibeshell.ai/v1，支持一键授权与共享余额），使用 Gemini 4 + google/nano-banana-3-layer-decomposition 进行动态递归多图层拆解，配合 google/gemini-nano-banana-3 生成立绘与闭眼/张嘴差分。',
  },
  google: {
    label: 'Google 官方 Gemini API',
    shortLabel: 'Google官方',
    baseUrl: 'https://generativelanguage.googleapis.com',
    layerModel: '',
    imageModel: 'gemini-nano-banana-3',
    visionModel: 'gemini-3.8-flash',
    chatModel: 'gemini-3.8-flash',
    keyUrl: 'https://aistudio.google.com/apikey',
    keyUrlLabel: '前往 Google AI Studio 获取 Key',
    keyPlaceholder: 'AIzaSy...',
    baseUrlPlaceholder: 'https://generativelanguage.googleapis.com',
    desc: '直连 Google Gemini 官方接口，通过 Interactions API 原生支持 Nano Banana 3 透明 PNG 与图层拆解。',
  },
};

export function getDefaultProfiles(): StoredApiProfiles {
  return {
    activeProvider: 'relay',
    relay: {
      apiKey: '',
      baseUrl: PROVIDER_DEFAULTS.relay.baseUrl,
      layerModel: PROVIDER_DEFAULTS.relay.layerModel,
      imageModel: PROVIDER_DEFAULTS.relay.imageModel,
      visionModel: PROVIDER_DEFAULTS.relay.visionModel,
      chatModel: PROVIDER_DEFAULTS.relay.chatModel,
    },
    google: {
      apiKey: '',
      imageModel: PROVIDER_DEFAULTS.google.imageModel,
      visionModel: PROVIDER_DEFAULTS.google.visionModel,
      chatModel: PROVIDER_DEFAULTS.google.chatModel,
    },
  };
}

export function getStoredApiProfiles(): StoredApiProfiles {
  const defaults = getDefaultProfiles();
  try {
    const raw = localStorage.getItem(PROFILES_STORAGE);
    if (raw) {
      const parsed = JSON.parse(raw);
      const relayBaseUrl =
        typeof parsed?.relay?.baseUrl === 'string' && parsed.relay.baseUrl.trim()
          ? parsed.relay.baseUrl
          : defaults.relay.baseUrl;
      const relayLayerModel =
        typeof parsed?.relay?.layerModel === 'string'
          ? parsed.relay.layerModel
          : relayBaseUrl.includes('vibeshell.ai')
          ? defaults.relay.layerModel
          : '';
      return {
        activeProvider: parsed?.activeProvider === 'google' ? 'google' : 'relay',
        relay: {
          apiKey: typeof parsed?.relay?.apiKey === 'string' ? parsed.relay.apiKey : '',
          baseUrl: relayBaseUrl,
          layerModel: relayLayerModel,
          imageModel:
            typeof parsed?.relay?.imageModel === 'string' && parsed.relay.imageModel.trim()
              ? parsed.relay.imageModel
              : defaults.relay.imageModel,
          visionModel:
            typeof parsed?.relay?.visionModel === 'string' && parsed.relay.visionModel.trim()
              ? parsed.relay.visionModel
              : defaults.relay.visionModel,
          chatModel:
            typeof parsed?.relay?.chatModel === 'string' && parsed.relay.chatModel.trim()
              ? parsed.relay.chatModel
              : defaults.relay.chatModel,
        },
        google: {
          apiKey: typeof parsed?.google?.apiKey === 'string' ? parsed.google.apiKey : '',
          imageModel:
            typeof parsed?.google?.imageModel === 'string' && parsed.google.imageModel.trim()
              ? parsed.google.imageModel
              : defaults.google.imageModel,
          visionModel:
            typeof parsed?.google?.visionModel === 'string' && parsed.google.visionModel.trim()
              ? parsed.google.visionModel
              : defaults.google.visionModel,
          chatModel:
            typeof parsed?.google?.chatModel === 'string' && parsed.google.chatModel.trim()
              ? parsed.google.chatModel
              : defaults.google.chatModel,
        },
      };
    }

    // One-time migration from v3 or legacy single-key storage (strictly separated by key type)
    const v3Raw = localStorage.getItem(LEGACY_CONFIG_V3);
    if (v3Raw) {
      const p = JSON.parse(v3Raw);
      const isGoogle = p?.provider === 'google';
      const key = typeof p?.apiKey === 'string' ? p.apiKey.trim() : '';
      return {
        activeProvider: isGoogle ? 'google' : 'relay',
        relay: {
          ...defaults.relay,
          apiKey: isGoogle ? '' : key,
          baseUrl: !isGoogle && p?.baseUrl ? p.baseUrl : defaults.relay.baseUrl,
          imageModel: !isGoogle && p?.imageModel ? p.imageModel : defaults.relay.imageModel,
          visionModel: !isGoogle && p?.visionModel ? p.visionModel : defaults.relay.visionModel,
        },
        google: {
          ...defaults.google,
          apiKey: isGoogle ? key : '',
          imageModel: isGoogle && p?.imageModel ? p.imageModel : defaults.google.imageModel,
          visionModel: isGoogle && p?.visionModel ? p.visionModel : defaults.google.visionModel,
        },
      };
    }

    const legacyKey = (localStorage.getItem(LEGACY_KEY_STORAGE) || '').trim();
    if (legacyKey) {
      if (legacyKey.startsWith('AIza')) {
        return { ...defaults, activeProvider: 'google', google: { ...defaults.google, apiKey: legacyKey } };
      }
      return { ...defaults, activeProvider: 'relay', relay: { ...defaults.relay, apiKey: legacyKey } };
    }
  } catch {
    // ignore storage errors
  }
  return defaults;
}

export function setStoredApiProfiles(profiles: StoredApiProfiles): void {
  try {
    const defaults = getDefaultProfiles();
    const cleaned: StoredApiProfiles = {
      activeProvider: profiles.activeProvider === 'google' ? 'google' : 'relay',
      relay: {
        apiKey: profiles.relay.apiKey.trim(),
        baseUrl: profiles.relay.baseUrl.trim() || defaults.relay.baseUrl,
        layerModel: (profiles.relay.layerModel ?? '').trim(),
        imageModel: profiles.relay.imageModel.trim() || defaults.relay.imageModel,
        visionModel: profiles.relay.visionModel.trim() || defaults.relay.visionModel,
        chatModel: profiles.relay.chatModel.trim() || defaults.relay.chatModel,
      },
      google: {
        apiKey: profiles.google.apiKey.trim(),
        imageModel: profiles.google.imageModel.trim() || defaults.google.imageModel,
        visionModel: profiles.google.visionModel.trim() || defaults.google.visionModel,
        chatModel: profiles.google.chatModel.trim() || defaults.google.chatModel,
      },
    };
    localStorage.setItem(PROFILES_STORAGE, JSON.stringify(cleaned));
  } catch {
    // ignore storage errors
  }
}

export function getActiveApiConfig(profiles?: StoredApiProfiles): ApiConnectionConfig {
  const p = profiles || getStoredApiProfiles();
  if (p.activeProvider === 'google') {
    return {
      provider: 'google',
      apiKey: p.google.apiKey,
      baseUrl: PROVIDER_DEFAULTS.google.baseUrl,
      layerModel: '',
      imageModel: p.google.imageModel,
      visionModel: p.google.visionModel,
      chatModel: p.google.chatModel,
    };
  }
  return {
    provider: 'relay',
    apiKey: p.relay.apiKey,
    baseUrl: p.relay.baseUrl,
    layerModel: p.relay.layerModel ?? '',
    imageModel: p.relay.imageModel,
    visionModel: p.relay.visionModel,
    chatModel: p.relay.chatModel,
  };
}

export function getStoredApiConfig(): ApiConnectionConfig {
  return getActiveApiConfig();
}

function buildHeaders(override?: ApiConnectionConfig): HeadersInit {
  const cfg = override || getStoredApiConfig();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-api-provider': cfg.provider,
  };
  if (cfg.apiKey.trim()) headers['x-api-key'] = cfg.apiKey.trim();
  if (cfg.baseUrl.trim()) headers['x-api-base-url'] = cfg.baseUrl.trim();
  if (cfg.layerModel?.trim()) headers['x-layer-model'] = cfg.layerModel.trim();
  if (cfg.imageModel.trim()) headers['x-image-model'] = cfg.imageModel.trim();
  if (cfg.visionModel.trim()) headers['x-vision-model'] = cfg.visionModel.trim();
  if (cfg.chatModel?.trim()) headers['x-chat-model'] = cfg.chatModel.trim();
  return headers;
}

export interface HealthResponse {
  ok: boolean;
  provider: ApiProviderMode;
  model: string;
  layerModel?: string | null;
  visionModel: string;
  chatModel?: string;
  hasServerKey: boolean;
  hasKey: boolean;
}

export async function checkApiHealth(): Promise<HealthResponse> {
  const res = await fetch('/api/health', { headers: buildHeaders() });
  if (!res.ok) throw new Error('API 服务不可用');
  return res.json();
}

export async function testConnectionApi(cfg: ApiConnectionConfig): Promise<{
  ok: boolean;
  provider: ApiProviderMode;
  imageModel: string;
  layerModel?: string | null;
  visionModel: string;
  latencyMs: number;
  message: string;
}> {
  const res = await fetch('/api/test-connection', {
    method: 'POST',
    headers: buildHeaders(cfg),
    body: JSON.stringify({ _overrideConfig: cfg }),
  });
  const data = await res.json();
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || '连接测试失败');
  }
  return data;
}

export async function generateCharacterApi(params: {
  prompt: string;
  aspectRatio?: '3:4' | '1:1' | '2:3';
  imageSize?: '1K' | '2K';
}): Promise<{ imageUrl: string; text?: string; model: string }> {
  const res = await fetch('/api/generate-character', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || '生成角色立绘失败');
  }
  return data;
}

async function ensureImageDataUrl(url: string): Promise<string> {
  if (!url || url.startsWith('data:')) return url;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`无法读取源图片 (${res.status})`);
  const blob = await res.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('无法编码源图片'));
    reader.readAsDataURL(blob);
  });
}

export async function removeBackgroundApi(
  payload: {
    imageUrl: string;
    imageSize?: '1K' | '2K';
  },
  signal?: AbortSignal
): Promise<{ imageUrl: string }> {
  const encodedImageUrl = await ensureImageDataUrl(payload.imageUrl);
  const res = await fetch('/api/remove-background', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify({ ...payload, imageUrl: encodedImageUrl }),
    signal,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || '透明抠图失败');
  }
  return data;
}

export async function detectLandmarksApi(
  payload: { imageUrl: string },
  signal?: AbortSignal
): Promise<{
  landmarks: AvatarLandmarks;
  hasTwinTails: boolean;
  hasLongBackHair: boolean;
  isFallback?: boolean;
}> {
  const encodedImageUrl = await ensureImageDataUrl(payload.imageUrl);
  const res = await fetch('/api/detect-landmarks', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify({ imageUrl: encodedImageUrl }),
    signal,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || '锚点检测失败');
  }
  return data;
}

export async function decomposeCharacterStreamApi(
  payload: {
    imageUrl: string;
    mode: 'native-layered' | 'full-parts';
    imageSize?: '1K' | '2K';
    removeBgFirst?: boolean;
    aspectRatio?: string;
    precomputedLandmarks?: AvatarLandmarks;
    precomputedHasTwinTails?: boolean;
    headRoi?: {
      imageUrl: string;
      box: RectNorm;
      landmarks?: AvatarLandmarks;
    };
  },
  onEvent: (
    ev: DecomposeProgressEvent & {
      parts?: RigPart[];
      cleanSourceUrl?: string;
      roiBox?: RectNorm;
      partRoiBoxes?: Record<string, RectNorm>;
    }
  ) => void,
  signal?: AbortSignal
): Promise<{
  parts: RigPart[];
  landmarks: AvatarLandmarks;
  cleanSourceUrl: string;
  partRoiBoxes?: Record<string, RectNorm>;
}> {
  const encodedImageUrl = await ensureImageDataUrl(payload.imageUrl);
  const res = await fetch('/api/decompose', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify({ ...payload, imageUrl: encodedImageUrl }),
    signal,
  });

  if (!res.ok) {
    let errMsg = '拆件请求失败';
    try {
      const json = await res.json();
      if (json?.error) errMsg = json.error;
    } catch {
      // ignore
    }
    throw new Error(errMsg);
  }

  const reader = res.body?.getReader();
  if (!reader) throw new Error('无法读取服务端流式响应');

  const decoder = new TextDecoder();
  let buffer = '';
  let finalResult: {
    parts: RigPart[];
    landmarks: AvatarLandmarks;
    cleanSourceUrl: string;
    partRoiBoxes?: Record<string, RectNorm>;
  } | null = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const chunks = buffer.split('\n\n');
    buffer = chunks.pop() || '';

    for (const chunk of chunks) {
      const line = chunk.trim();
      if (!line.startsWith('data:')) continue;
      const jsonStr = line.slice(5).trim();
      if (!jsonStr) continue;
      const ev = JSON.parse(jsonStr);
      onEvent(ev);

      if (ev.stage === 'error' || ev.error) {
        throw new Error(ev.error || 'Nano Banana 3 拆件出错');
      }
      if (ev.stage === 'complete' && ev.parts && ev.landmarks) {
        finalResult = {
          parts: ev.parts,
          landmarks: ev.landmarks,
          cleanSourceUrl: ev.cleanSourceUrl || payload.imageUrl,
          partRoiBoxes: ev.partRoiBoxes,
        };
      }
    }
  }

  if (!finalResult) {
    throw new Error('拆件流提前结束，未收到完整部件结果。');
  }
  return finalResult;
}

export async function regeneratePartApi(
  payload: {
    sourceImageUrl: string;
    role: PartRole;
    landmarks: AvatarLandmarks;
    customInstruction?: string;
    imageSize?: '1K' | '2K';
    aspectRatio?: string;
  },
  signal?: AbortSignal
): Promise<{ part: RigPart }> {
  const encodedSourceUrl = await ensureImageDataUrl(payload.sourceImageUrl);
  const res = await fetch('/api/regenerate-part', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify({ ...payload, sourceImageUrl: encodedSourceUrl }),
    signal,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || '单部件重绘失败');
  }
  return data;
}

export interface ChatModelOption {
  id: string;
  ownedBy?: string;
}

export async function fetchChatModelsApi(
  cfg?: ApiConnectionConfig
): Promise<{ models: ChatModelOption[]; defaultModel: string }> {
  const res = await fetch('/api/chat-models', {
    method: 'POST',
    headers: buildHeaders(cfg),
    body: JSON.stringify(cfg ? { _overrideConfig: cfg } : {}),
  });
  const data = await res.json();
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || '获取可用对话模型列表失败');
  }
  return {
    models: Array.isArray(data.models) ? data.models : [],
    defaultModel: data.defaultModel || '',
  };
}

export async function generatePersonaApi(
  payload: {
    imageUrl: string;
    modelName?: string;
    locale?: 'zh' | 'en' | 'ja';
    extraPrompt?: string;
  },
  signal?: AbortSignal
): Promise<{ persona: Omit<CharacterPersona, 'modelId' | 'updatedAt'>; model: string }> {
  const encodedImageUrl = await ensureImageDataUrl(payload.imageUrl);
  const res = await fetch('/api/generate-persona', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify({ ...payload, imageUrl: encodedImageUrl }),
    signal,
  });
  const data = await res.json();
  if (!res.ok || !data?.persona) {
    throw new Error(data?.error || 'AI 生成角色人设失败');
  }
  return data;
}

export async function streamCharacterChatApi(
  payload: {
    persona: CharacterPersona;
    messages: Array<{ role: 'user' | 'assistant'; content: string }>;
    locale?: 'zh' | 'en' | 'ja';
  },
  onDelta: (chunk: string) => void,
  signal?: AbortSignal
): Promise<{ model?: string }> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify(payload),
    signal,
  });

  if (!res.ok) {
    let errMsg = '对话请求失败';
    try {
      const json = await res.json();
      if (json?.error) errMsg = json.error;
    } catch {
      // ignore
    }
    throw new Error(errMsg);
  }

  const reader = res.body?.getReader();
  if (!reader) throw new Error('无法读取对话流式响应');

  const decoder = new TextDecoder();
  let buffer = '';
  let usedModel: string | undefined;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const chunks = buffer.split('\n\n');
    buffer = chunks.pop() || '';

    for (const chunk of chunks) {
      const line = chunk.trim();
      if (!line.startsWith('data:')) continue;
      const jsonStr = line.slice(5).trim();
      if (!jsonStr) continue;
      let ev: any = null;
      try {
        ev = JSON.parse(jsonStr);
      } catch {
        continue;
      }
      if (ev?.type === 'error' || ev?.error) {
        throw new Error(ev.error || '对话生成出错');
      }
      if (ev?.type === 'delta' && typeof ev.text === 'string') {
        onDelta(ev.text);
      }
      if (ev?.type === 'done' && typeof ev.model === 'string') {
        usedModel = ev.model;
      }
    }
  }

  // Handle trailing SSE frame without terminating \n\n
  const trailing = buffer.trim();
  if (trailing.startsWith('data:')) {
    try {
      const ev = JSON.parse(trailing.slice(5).trim());
      if (ev?.type === 'error' || ev?.error) {
        throw new Error(ev.error || '对话生成出错');
      }
      if (ev?.type === 'delta' && typeof ev.text === 'string') {
        onDelta(ev.text);
      }
      if (ev?.type === 'done' && typeof ev.model === 'string') {
        usedModel = ev.model;
      }
    } catch (err) {
      if (err instanceof Error && err.message && !/JSON/i.test(err.message)) {
        throw err;
      }
    }
  }

  return { model: usedModel };
}
