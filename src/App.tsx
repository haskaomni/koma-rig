import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  Download,
  Upload,
  History,
  KeyRound,
  Crosshair,
  Circle,
  Square,
  RotateCcw,
  Loader2,
  ImagePlus,
  MousePointer2,
  Eye,
  Wind,
  Activity,
  Grid3X3,
  Globe,
  Check,
  Layers,
  Sliders,
  SlidersHorizontal,
  X,
  Mic,
  MicOff,
  Music,
  Tv,
  Copy,
  ChevronDown,
  FileSpreadsheet,
  MessageSquareHeart,
  Wrench,
  Box,
  ExternalLink,
} from 'lucide-react';
import type {
  AppMode,
  AvatarLandmarks,
  AvatarModel,
  CharacterPersona,
  ChatMessage,
  ExpressionId,
  GazeTarget,
  HistoryRecordMeta,
  MotionId,
  PerformanceBeat,
  RigParams,
  RigPart,
  SpeechDriveState,
  SpeechTone,
  StageBackground,
  UploadDraftRecord,
  ViewerSettings,
} from './types/rig';
import {
  DEFAULT_RIG_PARAMS,
  EXPRESSION_PRESETS,
  MOTION_PRESETS,
} from './engine/presets';
import {
  DEFAULT_PRESET_MODEL,
  getBuiltinPresetById,
  isBuiltinPresetId,
} from './engine/defaultPreset';
import {
  formatPersonaProfileText,
  getDefaultPersonaForModel,
} from './engine/defaultPersonas';
import { Live2DStage, type Live2DStageHandle } from './components/Live2DStage';
import { PartsLayerRail } from './components/PartsLayerRail';
import { ParamSidebar } from './components/ParamSidebar';
import { PersonaEditorPanel } from './components/PersonaEditorPanel';
import { GalgameChatOverlay } from './components/GalgameChatOverlay';
import { CreatorModal } from './components/CreatorModal';
import { ApiSettingsModal } from './components/ApiSettingsModal';
import { HistoryDrawer } from './components/HistoryDrawer';
import {
  type ApiProviderMode,
  type VibeShellAccountInfo,
  checkApiHealth,
  consumeTopupCancelledFlag,
  consumeVibeShellConnectCallback,
  fetchVibeShellAccount,
  generatePersonaApi,
  getStoredApiConfig,
  getStoredApiProfiles,
  regeneratePartApi,
  setStoredApiProfiles,
  streamCharacterChatApi,
} from './services/api';
import { useI18n } from './i18n/I18nContext';
import { LOCALE_OPTIONS } from './i18n/translations';
import {
  exportRigBundleZip,
  exportHistoryBackupZip,
  importRigFromFile,
} from './utils/rigArchive';
import {
  buildFallbackChoices,
  parseChatStreamDirectives,
} from './utils/chatDirectiveParser';
import { analyzeSpeechChar, getToneMouthProfile } from './utils/speechChoreographer';
import { exportRigPsd } from './utils/psdExport';
import { AudioLipSyncEngine, type LipSyncSource } from './utils/audioLipSync';
import { triggerVideoDownload } from './utils/stageRecorder';
import {
  buildHeadRoiCrop,
  buildRegistrationRetryInstruction,
  compositeRoiPartToFullCanvas,
  computeNearestAspectRatio,
  isHeadRoiRole,
  mapFullLandmarksToRoi,
  shouldUseHeadRoi,
  validatePartRegistration,
} from './utils/partRegistration';
import {
  clearAllHistory,
  clearChatSession,
  deleteHistoryModel,
  deletePersona,
  deleteUploadDraft,
  getActiveModelId,
  listHistoryMeta,
  listUploadDrafts,
  loadAllHistoryModels,
  loadChatSession,
  loadHistoryModel,
  loadPersona,
  renameHistoryModel,
  saveChatSession,
  saveHistoryModel,
  savePersona,
  saveUploadDraft,
  setActiveModelId,
} from './services/historyStorage';

const STAGE_SWATCHES: Array<{ id: StageBackground; color: string; ring: string }> = [
  { id: 'paper', color: '#F3F0E8', ring: '#CFC8BC' },
  { id: 'grid', color: '#E2DDD2', ring: '#BFB8AA' },
  { id: 'chroma', color: '#00D62B', ring: '#059669' },
  { id: 'ink', color: '#181C26', ring: '#334155' },
  { id: 'transparent', color: 'transparent', ring: '#94A3B8' },
];

const VALID_STAGE_BGS = new Set<StageBackground>(['paper', 'grid', 'chroma', 'ink', 'transparent']);

function parseInitialUrlOptions(): {
  obsMode: boolean;
  bg?: StageBackground;
  idle?: boolean;
  presetParam?: string;
} {
  if (typeof window === 'undefined') return { obsMode: false };
  const sp = new URLSearchParams(window.location.search);
  const obsMode = sp.get('obs') === '1' || sp.get('obs') === 'true' || sp.get('clean') === '1';
  const rawBg = sp.get('bg') as StageBackground | null;
  const bg = rawBg && VALID_STAGE_BGS.has(rawBg) ? rawBg : obsMode ? 'transparent' : undefined;
  const idleRaw = sp.get('idle');
  const idle = idleRaw === '0' || idleRaw === 'false' ? false : idleRaw === '1' || idleRaw === 'true' ? true : undefined;
  const presetParam = sp.get('preset')?.trim() || undefined;
  return { obsMode, bg, idle, presetParam };
}

function resolvePresetByQueryParam(param: string): AvatarModel | null {
  const exact = getBuiltinPresetById(param);
  if (exact) return exact;
  const lower = param.toLowerCase();
  if (lower === 'rose') return getBuiltinPresetById('preset-rose-gothic-01') ?? null;
  if (lower === 'gothic') return getBuiltinPresetById('preset-gothic-twintail-01') ?? null;
  if (lower === 'cyber') return getBuiltinPresetById('preset-cyber-silver-01') ?? null;
  return null;
}

export default function App() {
  const {
    locale,
    setLocale,
    t,
    getExprLabel,
    getMotionLabel,
    getStageBgLabel,
    getPartDisplayName,
    getPresetDisplayName,
  } = useI18n();
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!moreMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreMenuOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [moreMenuOpen]);

  const [initialUrlOpts] = useState(() => parseInitialUrlOptions());
  const [obsMode, setObsMode] = useState<boolean>(initialUrlOpts.obsMode);
  const [isExportingPsd, setIsExportingPsd] = useState(false);

  const lipSyncEngineRef = useRef<AudioLipSyncEngine | null>(null);
  if (!lipSyncEngineRef.current) {
    lipSyncEngineRef.current = new AudioLipSyncEngine();
  }
  const [lipSyncSource, setLipSyncSource] = useState<LipSyncSource>('none');
  const [lipSyncFileName, setLipSyncFileName] = useState<string | null>(null);
  const [lipSyncLevel, setLipSyncLevel] = useState<number>(0);
  const audioFileInputRef = useRef<HTMLInputElement>(null);

  const [model, setModel] = useState<AvatarModel>(
    () => (initialUrlOpts.presetParam && resolvePresetByQueryParam(initialUrlOpts.presetParam)) || DEFAULT_PRESET_MODEL
  );
  const [params, setParams] = useState<RigParams>({ ...DEFAULT_RIG_PARAMS });
  const [liveParams, setLiveParams] = useState<RigParams>({ ...DEFAULT_RIG_PARAMS });
  const [activeExpression, setActiveExpression] = useState<ExpressionId>('normal');
  const [activeMotions, setActiveMotions] = useState<
    Array<{ id: MotionId; startedAt: number; loop?: boolean }>
  >([]);
  const [fps, setFps] = useState<number>(60);
  const [highlightedPartId, setHighlightedPartId] = useState<string | null>(null);
  const [resetCameraTrigger, setResetCameraTrigger] = useState(0);

  const [settings, setSettings] = useState<ViewerSettings>({
    autoIdle: initialUrlOpts.idle ?? true,
    dragFollow: !initialUrlOpts.obsMode,
    autoBlink: true,
    autoBreath: true,
    physicsEnabled: true,
    showMesh: false,
    editLandmarks: false,
    background: initialUrlOpts.bg ?? 'paper',
  });
  const [idleActCombo, setIdleActCombo] = useState<{ expr: ExpressionId; motion: MotionId } | null>(
    null
  );
  const [isRecording, setIsRecording] = useState(false);
  const [recordElapsedSec, setRecordElapsedSec] = useState(0);
  const [recordMeta, setRecordMeta] = useState<{
    width: number;
    height: number;
    ext: string;
  } | null>(null);

  const stageRef = useRef<Live2DStageHandle>(null);
  const isRecordingRef = useRef(false);
  isRecordingRef.current = isRecording;
  const recordStartedAtRef = useRef<number>(0);

  const [creatorOpen, setCreatorOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [mobileSheet, setMobileSheet] = useState<'none' | 'parts' | 'params' | 'stage'>('none');
  const [appMode, setAppMode] = useState<AppMode>('studio');
  const [rightRailTab, setRightRailTab] = useState<'params' | 'persona'>('params');
  const [persona, setPersona] = useState<CharacterPersona>(() =>
    getDefaultPersonaForModel(
      (initialUrlOpts.presetParam && resolvePresetByQueryParam(initialUrlOpts.presetParam)) ||
        DEFAULT_PRESET_MODEL,
      locale
    )
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatStreaming, setIsChatStreaming] = useState(false);
  const [isChatTyping, setIsChatTyping] = useState(false);
  const [typedDisplayText, setTypedDisplayText] = useState<string | null>(null);
  const [activeChatMotion, setActiveChatMotion] = useState<MotionId | null>(null);
  const [chatError, setChatError] = useState<string | null>(null);
  const [isGeneratingPersona, setIsGeneratingPersona] = useState(false);
  const [personaSaved, setPersonaSaved] = useState(false);
  const [chatPersonaDrawerOpen, setChatPersonaDrawerOpen] = useState(false);
  const personaSaveTimerRef = useRef<number | null>(null);
  const chatAbortRef = useRef<AbortController | null>(null);
  const speechDriveRef = useRef<SpeechDriveState>({
    active: false,
    targetMouth: 0,
    tone: 'normal',
    gaze: 'center',
    energy: 0,
  });
  const typewriterRef = useRef<{
    token: number;
    timerId: number | null;
    cursor: number;
    targetText: string;
    beats: PerformanceBeat[];
    firedBeats: Set<number>;
    streamDone: boolean;
    actionDepth: number;
    inAsterisk: boolean;
    mouthCloseTimer: number | null;
  }>({
    token: 0,
    timerId: null,
    cursor: 0,
    targetText: '',
    beats: [],
    firedBeats: new Set(),
    streamDone: true,
    actionDepth: 0,
    inAsterisk: false,
    mouthCloseTimer: null,
  });
  const motionBadgeTimerRef = useRef<number | null>(null);
  const [historyRecords, setHistoryRecords] = useState<HistoryRecordMeta[]>([]);
  const [uploadDrafts, setUploadDrafts] = useState<UploadDraftRecord[]>([]);
  const [selectedDraftForCreator, setSelectedDraftForCreator] = useState<UploadDraftRecord | null>(null);
  const [loadingRecordId, setLoadingRecordId] = useState<string | null>(null);
  const [exportingRecordId, setExportingRecordId] = useState<string | null>(null);
  const [hasServerKey, setHasServerKey] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(() => Boolean(getStoredApiConfig().apiKey.trim()));
  const [vibeShellAccount, setVibeShellAccount] = useState<VibeShellAccountInfo | null>(null);
  const [activeProvider, setActiveProvider] = useState<ApiProviderMode>(
    () => getStoredApiConfig().provider
  );
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingAll, setIsExportingAll] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isStageDragOver, setIsStageDragOver] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const importInputRef = useRef<HTMLInputElement>(null);
  const autoSaveTimerRef = useRef<number | null>(null);
  const dragDepthRef = useRef(0);
  const lastUserActivityAtRef = useRef<number>(0);
  const lastPointerXYRef = useRef({ x: -9999, y: -9999 });
  const autoSelectedExprRef = useRef<boolean>(false);
  const lastAutoComboRef = useRef<{ expr: ExpressionId | null; motion: MotionId | null }>({
    expr: null,
    motion: null,
  });

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3400);
  }, []);

  const refreshHistoryLists = useCallback(async () => {
    const [records, drafts] = await Promise.all([listHistoryMeta(), listUploadDrafts()]);
    setHistoryRecords(records);
    setUploadDrafts(drafts);
    return records;
  }, []);

  // Restore saved history & last active avatar on page load / refresh
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const records = await refreshHistoryLists();
      if (cancelled) return;
      if (initialUrlOpts.presetParam) return;
      const savedActiveId = getActiveModelId();
      if (savedActiveId) {
        const builtin = getBuiltinPresetById(savedActiveId);
        if (builtin) {
          if (builtin.id !== DEFAULT_PRESET_MODEL.id) {
            setModel(builtin);
          }
          return;
        }
        const loaded = await loadHistoryModel(savedActiveId);
        if (cancelled) return;
        if (loaded) {
          setModel(loaded);
          showToast(t('toast.restoredModel', { name: loaded.name }));
        } else if (records.length > 0) {
          setActiveModelId(null);
        }
      }
    })();
    return () => {
      cancelled = true;
      if (autoSaveTimerRef.current) {
        window.clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [refreshHistoryLists, showToast]);

  const schedulePersistModelEdit = useCallback(
    (updatedModel: AvatarModel) => {
      if (isBuiltinPresetId(updatedModel.id)) return;
      if (autoSaveTimerRef.current) {
        window.clearTimeout(autoSaveTimerRef.current);
      }
      autoSaveTimerRef.current = window.setTimeout(async () => {
        try {
          await saveHistoryModel(updatedModel);
          await refreshHistoryLists();
        } catch {
          // ignore background auto-save failure
        }
      }, 450);
    },
    [refreshHistoryLists]
  );

  const refreshVibeShellAccount = useCallback(async () => {
    const localCfg = getStoredApiConfig();
    const info = await fetchVibeShellAccount(localCfg);
    setVibeShellAccount(info);
    return info;
  }, []);

  const refreshHealth = useCallback(async () => {
    const localCfg = getStoredApiConfig();
    const hasLocalKey = Boolean(localCfg.apiKey.trim());
    setActiveProvider(localCfg.provider);
    setHasApiKey(hasLocalKey);
    fetchVibeShellAccount(localCfg).then((info) => setVibeShellAccount(info));
    try {
      const h = await checkApiHealth();
      setHasServerKey(h.hasServerKey);
      setHasApiKey(Boolean(h.hasKey || hasLocalKey));
      if (h.provider) setActiveProvider(h.provider);
    } catch {
      // Keep locally saved API key status if backend health endpoint is temporarily unreachable
    }
  }, []);

  useEffect(() => {
    refreshHealth();
    const onFocus = () => {
      refreshVibeShellAccount();
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [refreshHealth, refreshVibeShellAccount]);

  useEffect(() => {
    if (consumeTopupCancelledFlag()) {
      showToast(t('api.topupCancelled'));
    }
    let cancelled = false;
    consumeVibeShellConnectCallback().then((result) => {
      if (cancelled || !result) return;
      if (result.status === 'connected') {
        const profiles = getStoredApiProfiles();
        setStoredApiProfiles({
          ...profiles,
          activeProvider: 'relay',
          relay: {
            ...profiles.relay,
            baseUrl: result.baseUrl,
            apiKey: result.apiKey,
          },
        });
        setVibeShellAccount(result.account);
        const bal = Number(result.account.billing.total_available_usd ?? 0).toFixed(2);
        const name = result.account.user.name || `#${result.account.user.id}`;
        showToast(t('api.connectSuccess', { name, balance: bal }));
        refreshHealth();
      } else if (result.status === 'cancelled') {
        showToast(t('api.connectCancelled'));
      } else {
        showToast(t('api.connectFailed', { msg: result.message }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [refreshHealth, showToast, t]);

  const applyExpressionPreset = useCallback((exprId: ExpressionId, isAuto = false) => {
    autoSelectedExprRef.current = isAuto;
    setActiveExpression(exprId);
    const preset = EXPRESSION_PRESETS.find((e) => e.id === exprId);
    if (!preset) return;
    setParams((prev) => ({
      ...prev,
      angleX: 0,
      angleY: 0,
      angleZ: 0,
      eyeBallX: 0,
      eyeBallY: 0,
      ...preset.overrides,
    }));
  }, []);

  const handleParamChange = useCallback(<K extends keyof RigParams>(key: K, value: RigParams[K]) => {
    lastUserActivityAtRef.current = performance.now() + 3000;
    autoSelectedExprRef.current = false;
    setIdleActCombo(null);
    setParams((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleExpressionClick = useCallback(
    (exprId: ExpressionId) => {
      lastUserActivityAtRef.current = performance.now() + 2500;
      setIdleActCombo(null);
      applyExpressionPreset(exprId, false);
    },
    [applyExpressionPreset]
  );

  const handleMotionClick = useCallback((motionId: MotionId) => {
    lastUserActivityAtRef.current = performance.now() + 2000;
    setIdleActCombo(null);
    setActiveMotions((curr) => {
      const existsLoop = curr.some((m) => m.id === motionId && m.loop);
      if (existsLoop) {
        return curr.filter((m) => !(m.id === motionId && m.loop));
      }
      // Multi-select: keep existing manually looped motions, drop one-shot auto motions, add newly selected motion
      return [...curr.filter((m) => m.loop), { id: motionId, startedAt: performance.now(), loop: true }];
    });
  }, []);

  const handleResetParams = useCallback(() => {
    lastUserActivityAtRef.current = performance.now() + 2000;
    autoSelectedExprRef.current = false;
    setIdleActCombo(null);
    setActiveExpression('normal');
    setActiveMotions([]);
    setParams({ ...DEFAULT_RIG_PARAMS });
    showToast(t('toast.paramsReset'));
  }, [showToast, t]);

  const toggleSetting = useCallback(
    (
      key:
        | 'autoIdle'
        | 'dragFollow'
        | 'autoBlink'
        | 'autoBreath'
        | 'physicsEnabled'
        | 'showMesh'
        | 'editLandmarks'
    ) => {
      setSettings((s) => {
        const nextVal = !s[key];
        if (key === 'autoIdle' && !nextVal) {
          setIdleActCombo(null);
          if (autoSelectedExprRef.current) {
            autoSelectedExprRef.current = false;
            setActiveExpression('normal');
            setActiveMotions((curr) => curr.filter((m) => m.loop));
            setParams({ ...DEFAULT_RIG_PARAMS });
          } else {
            setActiveMotions((curr) => curr.filter((m) => m.loop));
          }
        }
        return { ...s, [key]: nextVal };
      });
    },
    []
  );

  const handleToggleRecording = useCallback(async () => {
    if (isRecordingRef.current) {
      isRecordingRef.current = false;
      setIsRecording(false);
      setRecordMeta(null);
      try {
        const res = await stageRef.current?.stopRecording();
        if (!res || res.blob.size === 0) {
          showToast(t('toast.recTooShort'));
          return;
        }
        triggerVideoDownload(res.blob, model.name, res.ext);
        const sec = (res.durationMs / 1000).toFixed(1);
        showToast(
          t('toast.recDone', {
            sec,
            w: res.width,
            h: res.height,
            ext: res.ext.toUpperCase(),
          })
        );
      } catch (err: any) {
        showToast(err?.message || t('toast.recStopFailed'));
      }
      return;
    }

    // Start tight-framed HD recording & immediately launch continuous Expression × Motion showcase loop
    try {
      if (settings.editLandmarks) {
        setSettings((s) => ({ ...s, editLandmarks: false }));
      }
      const info = stageRef.current?.startRecording();
      if (!info) {
        showToast(t('toast.stageNotReady'));
        return;
      }
      // Start tight-framed HD recording under full manual control (keep user's looped motions, drop one-shot auto motions)
      isRecordingRef.current = true;
      recordStartedAtRef.current = performance.now();
      setRecordElapsedSec(0);
      setRecordMeta({ width: info.width, height: info.height, ext: info.ext });
      setIdleActCombo(null);
      setActiveMotions((curr) => curr.filter((m) => m.loop));
      setToast(null);
      setIsRecording(true);
    } catch (err: any) {
      showToast(err?.message || t('toast.recUnsupported'));
    }
  }, [model.name, settings.editLandmarks, showToast, t]);

  // Live recording elapsed timer
  useEffect(() => {
    if (!isRecording) return;
    const id = window.setInterval(() => {
      setRecordElapsedSec(Math.floor((performance.now() - recordStartedAtRef.current) / 1000));
    }, 250);
    return () => window.clearInterval(id);
  }, [isRecording]);

  // Track global pointer/keyboard activity so random Expression × Motion rotation runs
  // whenever the user's mouse has been still for a moment, and yields immediately when they move!
  useEffect(() => {
    const onUserMove = (e: PointerEvent) => {
      const dist = Math.hypot(
        e.clientX - lastPointerXYRef.current.x,
        e.clientY - lastPointerXYRef.current.y
      );
      if (dist < 3) return;
      lastPointerXYRef.current = { x: e.clientX, y: e.clientY };
      lastUserActivityAtRef.current = performance.now();
      if (autoSelectedExprRef.current) {
        applyExpressionPreset('normal', false);
        setIdleActCombo(null);
      }
    };
    const onUserAction = () => {
      lastUserActivityAtRef.current = performance.now();
    };
    window.addEventListener('pointermove', onUserMove, { passive: true });
    window.addEventListener('pointerdown', onUserAction, { passive: true });
    window.addEventListener('wheel', onUserAction, { passive: true });
    window.addEventListener('keydown', onUserAction, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onUserMove);
      window.removeEventListener('pointerdown', onUserAction);
      window.removeEventListener('wheel', onUserAction);
      window.removeEventListener('keydown', onUserAction);
    };
  }, [applyExpressionPreset]);

  // Random Dock Expression × Motion Auto-Rotator:
  // Only runs during idle browsing in Studio mode when `settings.autoIdle` is ON and NOT recording
  useEffect(() => {
    const canAutoPlay =
      appMode === 'studio' &&
      !isRecording &&
      !isChatStreaming &&
      settings.autoIdle &&
      !settings.editLandmarks &&
      !creatorOpen &&
      !settingsOpen &&
      !historyOpen;

    if (!canAutoPlay) {
      setIdleActCombo(null);
      return;
    }

    // Wait until any currently playing motion finishes before scheduling the next random combo
    if (activeMotions.length > 0) return;

    let timerId: number | null = null;
    let cancelled = false;

    const MOUSE_IDLE_THRESHOLD_MS = 1800;

    const triggerRandomCombo = () => {
      const prevMotion = lastAutoComboRef.current.motion;
      const prevExpr = lastAutoComboRef.current.expr;

      const exprPool = EXPRESSION_PRESETS.filter((e) => e.id !== prevExpr);
      const pickedExpr =
        exprPool[Math.floor(Math.random() * exprPool.length)] || EXPRESSION_PRESETS[0];

      // Avoid awkward combos like sleeping while jumping/talking
      const allowedMotions = MOTION_PRESETS.filter((m) => {
        if (m.id === prevMotion) return false;
        if (pickedExpr.id === 'sleepy' && (m.id === 'bounce' || m.id === 'talk')) return false;
        return true;
      });
      const pickedMotion =
        allowedMotions[Math.floor(Math.random() * allowedMotions.length)] ||
        MOTION_PRESETS[0];

      lastAutoComboRef.current = { expr: pickedExpr.id, motion: pickedMotion.id };
      applyExpressionPreset(pickedExpr.id, true);
      setActiveMotions([{ id: pickedMotion.id, startedAt: performance.now(), loop: false }]);
      setIdleActCombo({ expr: pickedExpr.id, motion: pickedMotion.id });
    };

    const scheduleNext = (delayMs: number) => {
      if (cancelled) return;
      timerId = window.setTimeout(() => {
        if (cancelled) return;
        const now = performance.now();
        const idleFor =
          lastUserActivityAtRef.current === 0
            ? MOUSE_IDLE_THRESHOLD_MS
            : now - lastUserActivityAtRef.current;

        if (idleFor < MOUSE_IDLE_THRESHOLD_MS) {
          scheduleNext(Math.max(300, MOUSE_IDLE_THRESHOLD_MS - idleFor + 150));
          return;
        }
        triggerRandomCombo();
      }, delayMs);
    };

    const randomGapMs = Math.round(800 + Math.random() * 1200);
    const now = performance.now();
    const waitForMouseIdle =
      lastUserActivityAtRef.current === 0
        ? 0
        : Math.max(0, MOUSE_IDLE_THRESHOLD_MS - (now - lastUserActivityAtRef.current));
    scheduleNext(waitForMouseIdle + randomGapMs);

    return () => {
      cancelled = true;
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, [
    appMode,
    isRecording,
    isChatStreaming,
    settings.autoIdle,
    settings.editLandmarks,
    creatorOpen,
    settingsOpen,
    historyOpen,
    activeMotions.length,
    applyExpressionPreset,
  ]);

  const stopTypewriter = useCallback((resetDrive = true) => {
    const tw = typewriterRef.current;
    tw.token += 1;
    if (tw.timerId !== null) {
      window.clearTimeout(tw.timerId);
      tw.timerId = null;
    }
    if (tw.mouthCloseTimer !== null) {
      window.clearTimeout(tw.mouthCloseTimer);
      tw.mouthCloseTimer = null;
    }
    tw.streamDone = true;
    setIsChatTyping(false);
    if (resetDrive) {
      speechDriveRef.current.active = false;
      speechDriveRef.current.targetMouth = 0;
      speechDriveRef.current.energy = 0;
    }
  }, []);

  const triggerPerformanceBeat = useCallback(
    (beat: PerformanceBeat) => {
      if (beat.expression) {
        applyExpressionPreset(beat.expression, false);
      }
      if (beat.tone) {
        speechDriveRef.current.tone = beat.tone;
      }
      if (beat.gaze) {
        speechDriveRef.current.gaze = beat.gaze;
      }
      if (beat.motion) {
        setActiveChatMotion(beat.motion);
        if (motionBadgeTimerRef.current) window.clearTimeout(motionBadgeTimerRef.current);
        motionBadgeTimerRef.current = window.setTimeout(() => {
          setActiveChatMotion((curr) => (curr === beat.motion ? null : curr));
        }, 1800);
        setActiveMotions((curr) => [
          ...curr.filter((m) => m.loop),
          { id: beat.motion!, startedAt: performance.now(), loop: false },
        ]);
        if (beat.motion === 'bounce') {
          stageRef.current?.triggerBounce(1.1);
        }
      }
    },
    [applyExpressionPreset]
  );

  const scheduleTypewriterTick = useCallback(
    (token: number) => {
      const tw = typewriterRef.current;
      if (tw.token !== token || tw.timerId !== null) return;

      const step = () => {
        tw.timerId = null;
        if (tw.token !== token) return;

        // Fire any choreography beats anchored at or before current cursor
        for (let i = 0; i < tw.beats.length; i++) {
          if (tw.firedBeats.has(i)) continue;
          const b = tw.beats[i];
          if (b.charIndex <= tw.cursor) {
            tw.firedBeats.add(i);
            triggerPerformanceBeat(b);
          }
        }

        if (tw.cursor < tw.targetText.length) {
          const ch = tw.targetText[tw.cursor];
          const analysis = analyzeSpeechChar(ch, tw.actionDepth, tw.inAsterisk);
          tw.actionDepth = analysis.nextActionDepth;
          tw.inAsterisk = analysis.nextInAsterisk;
          tw.cursor += 1;

          setTypedDisplayText(tw.targetText.slice(0, tw.cursor));

          const profile = getToneMouthProfile(speechDriveRef.current.tone);
          if (analysis.isSilent) {
            speechDriveRef.current.targetMouth = analysis.openness * profile.mouthScale;
            speechDriveRef.current.energy = analysis.isPause ? 0.08 : 0.0;
          } else {
            speechDriveRef.current.active = true;
            speechDriveRef.current.targetMouth = Math.min(
              0.96,
              analysis.openness * profile.mouthScale
            );
            speechDriveRef.current.energy = Math.min(1, 0.55 + analysis.openness * 0.45);
          }

          // Gently close mouth right after last spoken char if waiting for next chunk
          if (tw.mouthCloseTimer !== null) {
            window.clearTimeout(tw.mouthCloseTimer);
            tw.mouthCloseTimer = null;
          }

          const backlog = tw.targetText.length - tw.cursor;
          const catchupFactor = backlog > 40 ? 0.45 : backlog > 18 ? 0.72 : 1.0;
          const delay = Math.max(
            14,
            Math.round((profile.charIntervalMs + analysis.pauseMs) * catchupFactor)
          );
          tw.timerId = window.setTimeout(step, delay);
          return;
        }

        // Cursor reached current end of text
        speechDriveRef.current.targetMouth = 0;
        speechDriveRef.current.energy = 0;
        if (tw.streamDone) {
          // Fire any trailing beats whose charIndex equals end of text
          for (let i = 0; i < tw.beats.length; i++) {
            if (!tw.firedBeats.has(i)) {
              tw.firedBeats.add(i);
              triggerPerformanceBeat(tw.beats[i]);
            }
          }
          speechDriveRef.current.active = false;
          setIsChatTyping(false);
          setTypedDisplayText(null);
        } else {
          // Waiting for next SSE delta chunk — close mouth briefly without ending typing
          tw.mouthCloseTimer = window.setTimeout(() => {
            if (tw.token === token) {
              speechDriveRef.current.targetMouth = 0;
              speechDriveRef.current.energy = 0;
            }
          }, 120);
        }
      };

      tw.timerId = window.setTimeout(step, 0);
    },
    [triggerPerformanceBeat]
  );

  const startTypewriterPlayback = useCallback(
    (initialText: string, initialBeats: PerformanceBeat[], streamDone: boolean) => {
      stopTypewriter(false);
      const tw = typewriterRef.current;
      tw.cursor = 0;
      tw.targetText = initialText;
      tw.beats = initialBeats;
      tw.firedBeats = new Set();
      tw.streamDone = streamDone;
      tw.actionDepth = 0;
      tw.inAsterisk = false;
      speechDriveRef.current = {
        active: true,
        targetMouth: 0,
        tone: initialBeats[0]?.tone || 'normal',
        gaze: initialBeats[0]?.gaze || 'center',
        energy: 0,
      };
      setIsChatTyping(true);
      setTypedDisplayText('');
      scheduleTypewriterTick(tw.token);
    },
    [scheduleTypewriterTick, stopTypewriter]
  );

  const handleSkipTypewriter = useCallback(() => {
    const tw = typewriterRef.current;
    if (!isChatTyping) return;
    // Apply final known expression & gaze cleanly
    let finalBeat: Partial<PerformanceBeat> = {};
    for (const b of tw.beats) {
      if (b.expression) finalBeat.expression = b.expression;
      if (b.tone) finalBeat.tone = b.tone;
      if (b.gaze) finalBeat.gaze = b.gaze;
    }
    if (finalBeat.expression) applyExpressionPreset(finalBeat.expression, false);
    if (finalBeat.gaze) speechDriveRef.current.gaze = finalBeat.gaze;
    if (finalBeat.tone) speechDriveRef.current.tone = finalBeat.tone;
    tw.firedBeats = new Set(tw.beats.map((_, idx) => idx));
    tw.cursor = tw.targetText.length;
    speechDriveRef.current.targetMouth = 0;
    speechDriveRef.current.energy = 0;
    if (tw.streamDone) {
      stopTypewriter(true);
      setTypedDisplayText(null);
    } else {
      setTypedDisplayText(tw.targetText);
    }
  }, [applyExpressionPreset, isChatTyping, stopTypewriter]);

  // Load persisted persona & chat memory whenever the active model changes
  useEffect(() => {
    let cancelled = false;
    chatAbortRef.current?.abort();
    chatAbortRef.current = null;
    stopTypewriter(true);
    speechDriveRef.current.gaze = 'center';
    setIsChatStreaming(false);
    setTypedDisplayText(null);
    setActiveChatMotion(null);
    setChatError(null);
    setPersonaSaved(false);

    (async () => {
      const [storedPersona, storedChat] = await Promise.all([
        loadPersona(model.id),
        loadChatSession(model.id),
      ]);
      if (cancelled) return;
      setPersona(
        storedPersona
          ? {
              ...storedPersona,
              profileText: formatPersonaProfileText(storedPersona, locale),
            }
          : getDefaultPersonaForModel(model, locale)
      );
      setChatMessages(storedChat?.messages || []);
    })();

    return () => {
      cancelled = true;
    };
  }, [model.id, stopTypewriter]);

  // Cleanup persona save timer and streaming controllers on unmount
  useEffect(() => {
    return () => {
      if (personaSaveTimerRef.current) window.clearTimeout(personaSaveTimerRef.current);
      if (motionBadgeTimerRef.current) window.clearTimeout(motionBadgeTimerRef.current);
      stopTypewriter(true);
      chatAbortRef.current?.abort();
    };
  }, [stopTypewriter]);

  const handlePersonaChange = useCallback((next: CharacterPersona) => {
    setPersona(next);
    setPersonaSaved(false);
    if (personaSaveTimerRef.current) {
      window.clearTimeout(personaSaveTimerRef.current);
    }
    personaSaveTimerRef.current = window.setTimeout(async () => {
      try {
        await savePersona(next);
        setPersonaSaved(true);
        window.setTimeout(() => setPersonaSaved(false), 1800);
      } catch {
        // ignore storage errors
      }
    }, 350);
  }, []);

  const handleResetPersona = useCallback(async () => {
    const fresh = getDefaultPersonaForModel(model, locale);
    setPersona(fresh);
    try {
      await deletePersona(model.id);
    } catch {
      // ignore
    }
    showToast(t('persona.toastReset'));
  }, [locale, model, showToast, t]);

  const handleGeneratePersonaFromImage = useCallback(async (extraPrompt?: string) => {
    if (isGeneratingPersona) return;
    setIsGeneratingPersona(true);
    try {
      const res = await generatePersonaApi({
        imageUrl: model.sourceImageUrl,
        modelName: getPresetDisplayName(model.id, model.name, true),
        locale,
        extraPrompt: extraPrompt?.trim() || undefined,
      });
      const next: CharacterPersona = {
        modelId: model.id,
        ...res.persona,
        profileText: formatPersonaProfileText(res.persona, locale),
        updatedAt: Date.now(),
      };
      setPersona(next);
      await savePersona(next);
      setPersonaSaved(true);
      window.setTimeout(() => setPersonaSaved(false), 1800);
      if (next.greetingExpression) {
        applyExpressionPreset(next.greetingExpression, false);
      }
      showToast(t('persona.toastGenerated', { name: next.displayName }));
    } catch (err: any) {
      showToast(t('persona.toastGenFailed', { error: err?.message || 'Error' }));
    } finally {
      setIsGeneratingPersona(false);
    }
  }, [
    applyExpressionPreset,
    getPresetDisplayName,
    isGeneratingPersona,
    locale,
    model.id,
    model.name,
    model.sourceImageUrl,
    showToast,
    t,
  ]);

  const handleEnterChatMode = useCallback(() => {
    setMobileSheet('none');
    setSettings((s) => ({ ...s, editLandmarks: false, showMesh: false }));
    setAppMode('chat');
    if (chatMessages.length === 0) {
      applyExpressionPreset(persona.greetingExpression || 'normal', false);
    }
  }, [applyExpressionPreset, chatMessages.length, persona.greetingExpression]);

  const handleSwitchMode = useCallback(
    (nextMode: AppMode) => {
      if (nextMode === appMode) return;
      if (nextMode === 'chat') {
        handleEnterChatMode();
      } else {
        setChatPersonaDrawerOpen(false);
        setAppMode('studio');
      }
    },
    [appMode, handleEnterChatMode]
  );

  const runChatCompletion = useCallback(
    async (baseHistory: ChatMessage[]) => {
      chatAbortRef.current?.abort();
      const abortController = new AbortController();
      chatAbortRef.current = abortController;

      const assistantId = `msg-a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const placeholder: ChatMessage = {
        id: assistantId,
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
      };
      const workingHistory = [...baseHistory, placeholder];
      setChatMessages(workingHistory);
      setIsChatStreaming(true);
      setChatError(null);
      startTypewriterPlayback('', [], false);
      const runToken = typewriterRef.current.token;

      let rawAccum = '';
      let finalDisplay = '';
      let finalExpr: ExpressionId | undefined;
      let finalMotion: MotionId | undefined;
      let finalTone: SpeechTone | undefined;
      let finalGaze: GazeTarget | undefined;
      let finalBeats: PerformanceBeat[] = [];
      let finalChoices: string[] = [];

      try {
        await streamCharacterChatApi(
          {
            persona,
            messages: baseHistory.map((m) => ({ role: m.role, content: m.content })),
            locale,
          },
          (delta) => {
            rawAccum += delta;
            const parsed = parseChatStreamDirectives(rawAccum);
            finalDisplay = parsed.displayText;
            finalExpr = parsed.expression || finalExpr;
            finalMotion = parsed.motion || finalMotion;
            finalTone = parsed.tone || finalTone;
            finalGaze = parsed.gaze || finalGaze;
            finalBeats = parsed.beats;
            if (parsed.choices.length > 0) {
              finalChoices = parsed.choices;
            }

            const tw = typewriterRef.current;
            if (tw.token === runToken) {
              tw.targetText = parsed.displayText;
              tw.beats = parsed.beats;
              scheduleTypewriterTick(runToken);
            }

            setChatMessages((curr) =>
              curr.map((m) =>
                m.id === assistantId
                  ? {
                      ...m,
                      content: parsed.displayText,
                      expression: finalExpr || m.expression,
                      motion: finalMotion || m.motion,
                      tone: finalTone || m.tone,
                      gaze: finalGaze || m.gaze,
                      beats: parsed.beats.length > 0 ? parsed.beats : m.beats,
                      choices: parsed.choices.length > 0 ? parsed.choices : m.choices,
                    }
                  : m
              )
            );
          },
          abortController.signal
        );

        // Finalize with `isFinal: true` (rescues unclosed trailing `[choices:...`) and guarantee 3 clickable choices
        const finalParsed = parseChatStreamDirectives(rawAccum, { isFinal: true });
        finalDisplay = finalParsed.displayText || finalDisplay;
        finalExpr = finalParsed.expression || finalExpr;
        finalMotion = finalParsed.motion || finalMotion;
        finalTone = finalParsed.tone || finalTone;
        finalGaze = finalParsed.gaze || finalGaze;
        finalBeats = finalParsed.beats.length > 0 ? finalParsed.beats : finalBeats;
        finalChoices =
          finalParsed.choices.length > 0
            ? finalParsed.choices
            : finalChoices.length > 0
            ? finalChoices
            : finalDisplay.trim()
            ? buildFallbackChoices({ text: finalDisplay, expression: finalExpr, locale })
            : [];

        const finalizedMessages = [
          ...baseHistory,
          {
            ...placeholder,
            content: finalDisplay,
            expression: finalExpr,
            motion: finalMotion,
            tone: finalTone,
            gaze: finalGaze,
            beats: finalBeats.length > 0 ? finalBeats : undefined,
            choices: finalChoices.length > 0 ? finalChoices : undefined,
          },
        ].filter((m) => m.content.trim().length > 0);
        setChatMessages(finalizedMessages);
        await saveChatSession(model.id, finalizedMessages);

        // Let typewriter finish playing remaining buffered characters naturally
        const tw = typewriterRef.current;
        if (tw.token === runToken) {
          tw.streamDone = true;
          tw.targetText = finalDisplay;
          tw.beats = finalBeats;
          scheduleTypewriterTick(runToken);
        }
      } catch (err: any) {
        if (abortController.signal.aborted) {
          const finalParsed = parseChatStreamDirectives(rawAccum, { isFinal: true });
          const keptDisplay = finalParsed.displayText || finalDisplay;
          const keptChoices =
            finalParsed.choices.length > 0
              ? finalParsed.choices
              : finalChoices.length > 0
              ? finalChoices
              : keptDisplay.trim()
              ? buildFallbackChoices({ text: keptDisplay, expression: finalParsed.expression || finalExpr, locale })
              : [];
          const kept = [
            ...baseHistory,
            ...(keptDisplay.trim()
              ? [
                  {
                    ...placeholder,
                    content: keptDisplay,
                    expression: finalParsed.expression || finalExpr,
                    motion: finalParsed.motion || finalMotion,
                    tone: finalParsed.tone || finalTone,
                    gaze: finalParsed.gaze || finalGaze,
                    beats: finalParsed.beats.length > 0 ? finalParsed.beats : finalBeats.length > 0 ? finalBeats : undefined,
                    choices: keptChoices.length > 0 ? keptChoices : undefined,
                  },
                ]
              : []),
          ];
          setChatMessages(kept);
          await saveChatSession(model.id, kept);
          stopTypewriter(true);
          setTypedDisplayText(null);
        } else {
          setChatError(err?.message || '对话生成失败');
          setChatMessages(baseHistory);
          await saveChatSession(model.id, baseHistory);
          stopTypewriter(true);
          setTypedDisplayText(null);
        }
      } finally {
        if (chatAbortRef.current === abortController) {
          chatAbortRef.current = null;
        }
        setIsChatStreaming(false);
      }
    },
    [locale, model.id, persona, scheduleTypewriterTick, startTypewriterPlayback, stopTypewriter]
  );

  const handleReplayLastChat = useCallback(() => {
    if (isChatStreaming || chatMessages.length === 0) return;
    let latestAssistant: ChatMessage | null = null;
    for (let i = chatMessages.length - 1; i >= 0; i--) {
      if (chatMessages[i].role === 'assistant') {
        latestAssistant = chatMessages[i];
        break;
      }
    }
    if (!latestAssistant || !latestAssistant.content.trim()) return;
    const replayBeats: PerformanceBeat[] =
      latestAssistant.beats && latestAssistant.beats.length > 0
        ? latestAssistant.beats
        : latestAssistant.expression || latestAssistant.motion || latestAssistant.tone || latestAssistant.gaze
        ? [
            {
              charIndex: 0,
              expression: latestAssistant.expression,
              motion: latestAssistant.motion,
              tone: latestAssistant.tone,
              gaze: latestAssistant.gaze,
            },
          ]
        : [];
    startTypewriterPlayback(latestAssistant.content, replayBeats, true);
  }, [chatMessages, isChatStreaming, startTypewriterPlayback]);

  const handleSendChatMessage = useCallback(
    async (text: string, opts?: { triggerBounce?: boolean }) => {
      const trimmed = text.trim();
      if (!trimmed || isChatStreaming) return;
      if (opts?.triggerBounce) {
        stageRef.current?.triggerBounce(1.1);
      }
      const userMsg: ChatMessage = {
        id: `msg-u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'user',
        content: trimmed,
        timestamp: Date.now(),
      };
      const nextHistory = [...chatMessages, userMsg];
      setChatMessages(nextHistory);
      await saveChatSession(model.id, nextHistory).catch(() => {});
      await runChatCompletion(nextHistory);
    },
    [chatMessages, isChatStreaming, model.id, runChatCompletion]
  );

  const handleStopChatStreaming = useCallback(() => {
    chatAbortRef.current?.abort();
  }, []);

  const handleRegenerateLastChat = useCallback(async () => {
    if (isChatStreaming || chatMessages.length === 0) return;
    let lastUserIdx = -1;
    for (let i = chatMessages.length - 1; i >= 0; i--) {
      if (chatMessages[i].role === 'user') {
        lastUserIdx = i;
        break;
      }
    }
    if (lastUserIdx < 0) return;
    const base = chatMessages.slice(0, lastUserIdx + 1);
    setChatMessages(base);
    await runChatCompletion(base);
  }, [chatMessages, isChatStreaming, runChatCompletion]);

  const handleClearChat = useCallback(async () => {
    chatAbortRef.current?.abort();
    stopTypewriter(true);
    speechDriveRef.current.gaze = 'center';
    setTypedDisplayText(null);
    setActiveChatMotion(null);
    setChatMessages([]);
    setChatError(null);
    await clearChatSession(model.id).catch(() => {});
    applyExpressionPreset(persona.greetingExpression || 'normal', false);
    showToast(t('chat.toastCleared'));
  }, [applyExpressionPreset, model.id, persona.greetingExpression, showToast, stopTypewriter, t]);

  const handleTogglePartVisible = useCallback(
    (partId: string) => {
      setModel((m) => {
        const next: AvatarModel = {
          ...m,
          parts: m.parts.map((p) => (p.id === partId ? { ...p, visible: !p.visible } : p)),
        };
        schedulePersistModelEdit(next);
        return next;
      });
    },
    [schedulePersistModelEdit]
  );

  const handleMovePartZ = useCallback(
    (partId: string, dir: 'up' | 'down') => {
      setModel((m) => {
        const next: AvatarModel = {
          ...m,
          parts: m.parts.map((p) =>
            p.id === partId ? { ...p, zIndex: Math.max(1, p.zIndex + (dir === 'up' ? 3 : -3)) } : p
          ),
        };
        schedulePersistModelEdit(next);
        return next;
      });
    },
    [schedulePersistModelEdit]
  );

  const handleLandmarksChange = useCallback(
    (nextLandmarks: AvatarLandmarks) => {
      setModel((m) => {
        const next: AvatarModel = {
          ...m,
          landmarks: nextLandmarks,
          parts: m.parts.map((p) => {
            if (p.role === 'twin_tail_l') return { ...p, pivot: nextLandmarks.hairRootL };
            if (p.role === 'twin_tail_r') return { ...p, pivot: nextLandmarks.hairRootR };
            if (p.role === 'head_base' || p.role === 'body') return { ...p, pivot: nextLandmarks.headPivot };
            return p;
          }),
        };
        schedulePersistModelEdit(next);
        return next;
      });
    },
    [schedulePersistModelEdit]
  );

  const handleRegeneratePart = useCallback(
    async (part: RigPart) => {
      const partLabel = getPartDisplayName(part);
      try {
        const useRoi = isHeadRoiRole(part.role) && shouldUseHeadRoi(model.landmarks, false);
        const fullAspectRatio = computeNearestAspectRatio(model.width, model.height);
        let roiCrop = null;
        if (useRoi) {
          showToast(t('toast.regenRoi', { name: partLabel }));
          roiCrop = await buildHeadRoiCrop(model.sourceImageUrl, model.landmarks);
        } else {
          showToast(t('toast.regenNormal', { name: partLabel }));
        }

        const runAttempt = async (customInstruction?: string): Promise<string> => {
          const res = await regeneratePartApi({
            sourceImageUrl: roiCrop ? roiCrop.roiImageUrl : model.sourceImageUrl,
            role: part.role,
            landmarks: roiCrop
              ? mapFullLandmarksToRoi(model.landmarks, roiCrop.roiBox)
              : model.landmarks,
            customInstruction,
            aspectRatio: roiCrop ? '1:1' : fullAspectRatio,
          });
          if (roiCrop) {
            return compositeRoiPartToFullCanvas(
              res.part.imageUrl,
              roiCrop.roiBox,
              roiCrop.fullWidth,
              roiCrop.fullHeight
            );
          }
          return res.part.imageUrl;
        };

        let chosenUrl = await runAttempt();
        let chosenCheck = await validatePartRegistration(chosenUrl, part.role, model.landmarks);

        if (!chosenCheck.ok) {
          showToast(t('toast.regenRetry', { name: partLabel }));
          const retryUrl = await runAttempt(
            buildRegistrationRetryInstruction(part.role, chosenCheck)
          );
          const retryCheck = await validatePartRegistration(retryUrl, part.role, model.landmarks);
          if (retryCheck.ok || retryCheck.score < chosenCheck.score) {
            chosenUrl = retryUrl;
            chosenCheck = retryCheck;
          }
        }

        setModel((m) => {
          const next: AvatarModel = {
            ...m,
            parts: m.parts.map((p) =>
              p.id === part.id
                ? {
                    ...p,
                    imageUrl: chosenUrl,
                    source: 'nano-banana-3',
                    alignmentWarning: chosenCheck.ok ? undefined : chosenCheck.reason,
                  }
                : p
            ),
          };
          schedulePersistModelEdit(next);
          return next;
        });
        showToast(
          chosenCheck.ok
            ? t('toast.regenOk', { name: partLabel })
            : t('toast.regenWarn', { name: partLabel })
        );
      } catch (err: any) {
        showToast(err?.message || t('toast.regenFailed'));
      }
    },
    [
      getPartDisplayName,
      model.sourceImageUrl,
      model.landmarks,
      model.width,
      model.height,
      schedulePersistModelEdit,
      showToast,
      t,
    ]
  );

  const applyModelToStage = useCallback((nextModel: AvatarModel) => {
    setModel(nextModel);
    setActiveExpression('normal');
    setActiveMotions([]);
    setParams({ ...DEFAULT_RIG_PARAMS });
    setResetCameraTrigger((n) => n + 1);
    setActiveModelId(nextModel.id);
  }, []);

  const handleExportZip = useCallback(async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      await exportRigBundleZip(model, {
        persona,
        chatMessages,
      });
      const displayName = getPresetDisplayName(model.id, model.name);
      showToast(
        chatMessages.length > 0
          ? t('toast.exportMemorySuccess', { name: displayName, count: chatMessages.length })
          : t('toast.exportSuccess', { name: displayName })
      );
    } catch {
      showToast(t('toast.exportFailed'));
    } finally {
      setIsExporting(false);
    }
  }, [chatMessages, getPresetDisplayName, isExporting, model, persona, showToast, t]);

  // Sync true alpha transparency class on <html> for OBS Browser Source
  useEffect(() => {
    const isTransparentObs = obsMode && settings.background === 'transparent';
    document.documentElement.classList.toggle('obs-transparent-mode', isTransparentObs);
    return () => {
      document.documentElement.classList.remove('obs-transparent-mode');
    };
  }, [obsMode, settings.background]);

  // ESC exits OBS clean mode; cleanup lip-sync audio engine on unmount
  useEffect(() => {
    if (!obsMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setObsMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [obsMode]);

  useEffect(() => {
    const engine = lipSyncEngineRef.current;
    return () => {
      engine?.stop();
    };
  }, []);

  const handleExportPsd = useCallback(async () => {
    if (isExportingPsd) return;
    setMoreMenuOpen(false);
    setIsExportingPsd(true);
    try {
      const displayName = getPresetDisplayName(model.id, model.name);
      await exportRigPsd({ ...model, name: displayName });
      showToast(t('toast.exportedPsd', { name: displayName }));
    } catch (err: any) {
      showToast(t('toast.exportPsdFailed', { error: err?.message || 'Unknown error' }));
    } finally {
      setIsExportingPsd(false);
    }
  }, [getPresetDisplayName, isExportingPsd, model, showToast, t]);

  const handleToggleMicLipSync = useCallback(async () => {
    const engine = lipSyncEngineRef.current;
    if (!engine) return;
    if (lipSyncSource === 'mic') {
      engine.stop();
      setLipSyncSource('none');
      setLipSyncFileName(null);
      setLipSyncLevel(0);
      showToast(t('toast.micStopped'));
      return;
    }
    try {
      await engine.startMic();
      setLipSyncSource('mic');
      setLipSyncFileName(null);
      showToast(t('toast.micStarted'));
    } catch (err: any) {
      engine.stop();
      setLipSyncSource('none');
      showToast(t('toast.micFailed', { error: err?.message || 'Permission denied' }));
    }
  }, [lipSyncSource, showToast, t]);

  const handleAudioLipSyncFile = useCallback(
    async (file: File) => {
      const engine = lipSyncEngineRef.current;
      if (!engine) return;
      try {
        await engine.startAudioFile(file, () => {
          setLipSyncSource('none');
          setLipSyncFileName(null);
          setLipSyncLevel(0);
          showToast(t('toast.audioEnded'));
        });
        setLipSyncSource('file');
        setLipSyncFileName(file.name);
        showToast(t('toast.audioStarted', { name: file.name }));
      } catch (err: any) {
        engine.stop();
        setLipSyncSource('none');
        setLipSyncFileName(null);
        showToast(t('toast.audioFailed', { error: err?.message || 'Unsupported format' }));
      }
    },
    [showToast, t]
  );

  const handleStopAudioLipSync = useCallback(() => {
    lipSyncEngineRef.current?.stop();
    setLipSyncSource('none');
    setLipSyncFileName(null);
    setLipSyncLevel(0);
  }, []);

  const buildObsUrl = useCallback(
    (bg: 'transparent' | 'chroma') => {
      const url = new URL(window.location.href);
      url.search = '';
      url.searchParams.set('obs', '1');
      url.searchParams.set('bg', bg);
      if (isBuiltinPresetId(model.id)) {
        url.searchParams.set('preset', model.id);
      }
      return url.toString();
    },
    [model.id]
  );

  const handleCopyObsUrl = useCallback(
    async (bg: 'transparent' | 'chroma') => {
      const url = buildObsUrl(bg);
      setMoreMenuOpen(false);
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = url;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(t('toast.obsCopied', { mode: getStageBgLabel(bg) }));
    },
    [buildObsUrl, getStageBgLabel, showToast, t]
  );

  const handleEnterObsMode = useCallback(() => {
    setMoreMenuOpen(false);
    setMobileSheet('none');
    setObsMode(true);
    setSettings((s) => ({
      ...s,
      background: s.background === 'chroma' || s.background === 'transparent' ? s.background : 'transparent',
    }));
    showToast(t('toast.obsEntered'));
  }, [showToast, t]);

  const handleExportHistoryRecord = useCallback(
    async (id: string) => {
      if (exportingRecordId) return;
      setExportingRecordId(id);
      try {
        const target = id === model.id ? model : await loadHistoryModel(id);
        if (!target) {
          showToast(t('toast.historyNotFound'));
          return;
        }
        const [savedPersona, savedChat] =
          id === model.id
            ? [persona, { modelId: model.id, messages: chatMessages, updatedAt: Date.now() }]
            : await Promise.all([loadPersona(id), loadChatSession(id)]);
        await exportRigBundleZip(target, {
          persona: savedPersona || getDefaultPersonaForModel(target, locale),
          chatMessages: savedChat?.messages || [],
        });
        showToast(t('toast.exportHistorySuccess', { name: target.name }));
      } catch {
        showToast(t('toast.exportHistoryFailed'));
      } finally {
        setExportingRecordId(null);
      }
    },
    [chatMessages, exportingRecordId, locale, model, persona, showToast, t]
  );

  const handleExportAllHistory = useCallback(async () => {
    if (isExportingAll) return;
    setIsExportingAll(true);
    try {
      const allModels = await loadAllHistoryModels();
      if (allModels.length === 0) {
        showToast(t('toast.noHistoryToExport'));
        return;
      }
      const bundleItems = await Promise.all(
        allModels.map(async (item) => {
          const [savedPersona, savedChat] = await Promise.all([
            loadPersona(item.id),
            loadChatSession(item.id),
          ]);
          return {
            model: item,
            memory: {
              persona: savedPersona || getDefaultPersonaForModel(item, locale),
              chatMessages: savedChat?.messages || [],
            },
          };
        })
      );
      await exportHistoryBackupZip(bundleItems);
      showToast(t('toast.exportAllSuccess', { count: allModels.length }));
    } catch (err: any) {
      showToast(err?.message || t('toast.exportAllFailed'));
    } finally {
      setIsExportingAll(false);
    }
  }, [isExportingAll, locale, showToast, t]);

  const handleImportFile = useCallback(
    async (file: File) => {
      if (isImporting) return;
      setIsImporting(true);
      try {
        const existingRecords = await listHistoryMeta();
        const existingIds = new Set(existingRecords.map((r) => r.id));
        const result = await importRigFromFile(file);

        if (result.kind === 'single') {
          const { model: rawModel, persona: impPersona, chatMessages: impChat } = result.bundle;
          const imported = existingIds.has(rawModel.id)
            ? {
                ...rawModel,
                id: `imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              }
            : rawModel;

          await saveHistoryModel(imported, 'imported');
          if (impPersona) {
            await savePersona({ ...impPersona, modelId: imported.id });
          }
          if (impChat && impChat.length > 0) {
            await saveChatSession(imported.id, impChat);
          }
          await refreshHistoryLists();
          applyModelToStage(imported);
          if (impPersona) {
            setPersona({
              ...impPersona,
              modelId: imported.id,
              profileText: formatPersonaProfileText(impPersona, locale),
            });
          }
          if (impChat) setChatMessages(impChat);
          setHistoryOpen(false);
          const memSuffix =
            impChat && impChat.length > 0
              ? t('toast.importMemorySuffix', { count: impChat.length })
              : impPersona
              ? t('toast.importPersonaSuffix')
              : '';
          showToast(
            `${t('toast.importSingleSuccess', { name: imported.name, count: imported.parts.length })}${memSuffix}`
          );
          return;
        }

        const savedModels: AvatarModel[] = [];
        for (const entry of result.bundles) {
          const toSave = existingIds.has(entry.model.id)
            ? { ...entry.model, id: `imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` }
            : entry.model;
          existingIds.add(toSave.id);
          await saveHistoryModel(toSave, 'imported');
          if (entry.persona) {
            await savePersona({ ...entry.persona, modelId: toSave.id });
          }
          if (entry.chatMessages && entry.chatMessages.length > 0) {
            await saveChatSession(toSave.id, entry.chatMessages);
          }
          savedModels.push(toSave);
        }
        await refreshHistoryLists();
        if (savedModels.length > 0) {
          applyModelToStage(savedModels[0]);
          setHistoryOpen(false);
          showToast(
            t('toast.importBatchSuccess', {
              count: savedModels.length,
              name: savedModels[0].name,
            })
          );
        }
      } catch (err: any) {
        showToast(err?.message || t('toast.importFailed'));
      } finally {
        setIsImporting(false);
      }
    },
    [applyModelToStage, isImporting, refreshHistoryLists, showToast, t]
  );

  const handleModelCreated = useCallback(
    async (newModel: AvatarModel) => {
      try {
        await saveHistoryModel(newModel, 'created');
        await refreshHistoryLists();
      } catch {
        // ignore storage quota failure while keeping model usable in memory
      }
    },
    [refreshHistoryLists]
  );

  const handleModelReady = useCallback(
    async (newModel: AvatarModel) => {
      applyModelToStage(newModel);
      try {
        await saveHistoryModel(newModel, 'created');
        await refreshHistoryLists();
      } catch {
        // ignore storage failure
      }
      showToast(
        t('toast.modelLoaded', { name: newModel.name, count: newModel.parts.length })
      );
    },
    [applyModelToStage, refreshHistoryLists, showToast, t]
  );

  const handleSelectHistoryRecord = useCallback(
    async (id: string) => {
      if (id === model.id) {
        setHistoryOpen(false);
        return;
      }
      setLoadingRecordId(id);
      try {
        const loaded = await loadHistoryModel(id);
        if (!loaded) {
          showToast(t('toast.historyExpired'));
          await refreshHistoryLists();
          return;
        }
        applyModelToStage(loaded);
        setHistoryOpen(false);
        showToast(t('toast.switchedModel', { name: loaded.name }));
      } catch {
        showToast(t('toast.loadHistoryFailed'));
      } finally {
        setLoadingRecordId(null);
      }
    },
    [applyModelToStage, model.id, refreshHistoryLists, showToast, t]
  );

  const handleSelectPreset = useCallback(
    (presetId: string) => {
      const target = getBuiltinPresetById(presetId) || DEFAULT_PRESET_MODEL;
      applyModelToStage(target);
      setHistoryOpen(false);
      showToast(
        t('toast.switchedPreset', { name: getPresetDisplayName(target.id, target.name) })
      );
    },
    [applyModelToStage, getPresetDisplayName, showToast, t]
  );

  const handleRenameHistoryRecord = useCallback(
    async (id: string, nextName: string) => {
      try {
        await renameHistoryModel(id, nextName);
        if (model.id === id) {
          setModel((m) => ({ ...m, name: nextName }));
        }
        await refreshHistoryLists();
        showToast(t('toast.renamed', { name: nextName }));
      } catch {
        showToast(t('toast.renameFailed'));
      }
    },
    [model.id, refreshHistoryLists, showToast, t]
  );

  const handleDeleteHistoryRecord = useCallback(
    async (id: string) => {
      try {
        await deleteHistoryModel(id);
        const remaining = await refreshHistoryLists();
        if (model.id === id) {
          if (remaining.length > 0) {
            const fallback = await loadHistoryModel(remaining[0].id);
            if (fallback) {
              applyModelToStage(fallback);
            } else {
              applyModelToStage(DEFAULT_PRESET_MODEL);
            }
          } else {
            applyModelToStage(DEFAULT_PRESET_MODEL);
          }
        }
        showToast(t('toast.deletedHistory'));
      } catch {
        showToast(t('toast.deleteHistoryFailed'));
      }
    },
    [applyModelToStage, model.id, refreshHistoryLists, showToast, t]
  );

  const handleClearAllHistory = useCallback(async () => {
    try {
      await clearAllHistory();
      await refreshHistoryLists();
      if (!isBuiltinPresetId(model.id)) {
        applyModelToStage(DEFAULT_PRESET_MODEL);
      }
      showToast(t('toast.clearedHistory'));
    } catch {
      showToast(t('toast.clearHistoryFailed'));
    }
  }, [applyModelToStage, model.id, refreshHistoryLists, showToast, t]);

  const handleDraftSaved = useCallback(
    async (draft: { imageUrl: string; name: string; width: number; height: number }) => {
      await saveUploadDraft(draft);
      await refreshHistoryLists();
    },
    [refreshHistoryLists]
  );

  const handleUseUploadDraft = useCallback((draft: UploadDraftRecord) => {
    setHistoryOpen(false);
    setSelectedDraftForCreator(draft);
    setCreatorOpen(true);
  }, []);

  const handleDeleteUploadDraft = useCallback(
    async (id: string) => {
      await deleteUploadDraft(id);
      await refreshHistoryLists();
    },
    [refreshHistoryLists]
  );

  // Instant drag-and-drop or Ctrl+V paste on the main workspace to replace illustration or import .zip
  const handleQuickWorkspaceFile = useCallback(
    async (file: File, fallbackName?: string) => {
      const lower = file.name.toLowerCase();
      if (lower.endsWith('.zip') || lower.endsWith('.json')) {
        await handleImportFile(file);
        return;
      }
      if (!file.type.startsWith('image/')) {
        showToast(t('toast.invalidDropFile'));
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        showToast(t('toast.imageTooLarge'));
        return;
      }

      const resolvedName =
        (file.name ? file.name.replace(/\.[^.]+$/, '') : '') ||
        fallbackName ||
        t('toast.clipboardArt');

      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error(t('toast.readImageFailed')));
        reader.readAsDataURL(file);
      }).catch(() => '');
      if (!dataUrl) {
        showToast(t('toast.readImageFailed'));
        return;
      }

      const dims = await new Promise<{ w: number; h: number }>((resolve) => {
        const img = new Image();
        img.onload = () => resolve({ w: img.naturalWidth || 864, h: img.naturalHeight || 1152 });
        img.onerror = () => resolve({ w: 864, h: 1152 });
        img.src = dataUrl;
      });

      const saved = await saveUploadDraft({
        imageUrl: dataUrl,
        name: resolvedName,
        width: dims.w,
        height: dims.h,
      });
      await refreshHistoryLists();

      setSelectedDraftForCreator(
        saved || {
          id: `temp-${Date.now()}`,
          name: resolvedName,
          imageUrl: dataUrl,
          thumbnailUrl: dataUrl,
          width: dims.w,
          height: dims.h,
          createdAt: Date.now(),
          sizeBytes: file.size,
        }
      );
      setHistoryOpen(false);
      setCreatorOpen(true);
    },
    [handleImportFile, refreshHistoryLists, showToast, t]
  );

  // Global Ctrl+V / Cmd+V paste anywhere on the main stage to immediately replace illustration
  useEffect(() => {
    if (creatorOpen || settingsOpen || historyOpen) return;
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            handleQuickWorkspaceFile(file, t('toast.clipboardArt'));
            return;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [creatorOpen, settingsOpen, historyOpen, handleQuickWorkspaceFile]);

  const handleWorkspaceDragEnter = (e: React.DragEvent) => {
    if (creatorOpen || historyOpen) return;
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    dragDepthRef.current += 1;
    setIsStageDragOver(true);
  };

  const handleWorkspaceDragOver = (e: React.DragEvent) => {
    if (creatorOpen || historyOpen) return;
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
  };

  const handleWorkspaceDragLeave = (e: React.DragEvent) => {
    if (creatorOpen || historyOpen) return;
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsStageDragOver(false);
    }
  };

  const handleWorkspaceDrop = async (e: React.DragEvent) => {
    if (creatorOpen || historyOpen) return;
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    dragDepthRef.current = 0;
    setIsStageDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) {
      await handleQuickWorkspaceFile(f);
    }
  };

  const stageToggleButtons = [
    { key: 'autoIdle' as const, label: t('toggle.autoIdle'), icon: Sparkles },
    { key: 'dragFollow' as const, label: t('toggle.dragFollow'), icon: MousePointer2 },
    { key: 'autoBlink' as const, label: t('toggle.autoBlink'), icon: Eye },
    { key: 'autoBreath' as const, label: t('toggle.autoBreath'), icon: Activity },
    { key: 'physicsEnabled' as const, label: t('toggle.physicsEnabled'), icon: Wind },
    { key: 'showMesh' as const, label: t('toggle.showMesh'), icon: Grid3X3 },
    { key: 'editLandmarks' as const, label: t('toggle.editLandmarks'), icon: Crosshair },
  ];

  const providerShortLabel = activeProvider === 'google' ? t('api.googleShort') : t('api.relayShort');

  // Pure OBS Browser Source / Clean Capture View (?obs=1 or toggled via OBS button)
  if (obsMode) {
    return (
      <div
        data-testid="obs-clean-stage"
        className={`relative w-screen h-dvh overflow-hidden ${
          settings.background === 'transparent' ? 'bg-transparent' : ''
        }`}
      >
        <Live2DStage
          ref={stageRef}
          model={model}
          manualParams={params}
          settings={settings}
          activeMotions={activeMotions}
          isRecording={false}
          obsMode={true}
          lipSyncEngine={lipSyncEngineRef.current || undefined}
          highlightedPartId={null}
          resetCameraTrigger={resetCameraTrigger}
          onFpsUpdate={setFps}
          onEffectiveParamsSample={setLiveParams}
          onLipSyncLevel={setLipSyncLevel}
          onLandmarksChange={handleLandmarksChange}
          onMotionComplete={(doneId) =>
            setActiveMotions((curr) => curr.filter((m) => !(m.id === doneId && !m.loop)))
          }
        />
        {/* Invisible until hovered so OBS captures 100% pure character */}
        <button
          type="button"
          data-testid="obs-exit-btn"
          onClick={() => setObsMode(false)}
          className="fixed top-3 right-3 z-50 rounded-full border border-white/25 bg-[#1A1917]/80 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md shadow-lg opacity-0 hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
        >
          {t('obs.exitClean')}
        </button>
      </div>
    );
  }

  return (
    <div
      className="relative w-screen h-dvh flex flex-col overflow-hidden bg-[#F4F1EA] text-[#1A1917]"
      onDragEnter={handleWorkspaceDragEnter}
      onDragOver={handleWorkspaceDragOver}
      onDragLeave={handleWorkspaceDragLeave}
      onDrop={handleWorkspaceDrop}
    >
      {/* GLOBAL WORKSPACE DRAG-AND-DROP OVERLAY */}
      {isStageDragOver && !creatorOpen && !historyOpen && (
        <div className="pointer-events-none fixed inset-4 z-50 rounded-2xl border-2 border-dashed border-[#254EDB] bg-[#EEF2FD]/90 backdrop-blur-sm flex flex-col items-center justify-center gap-2.5 text-center shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-[#254EDB] text-white flex items-center justify-center shadow-md">
            <ImagePlus className="w-7 h-7" />
          </div>
          <p className="text-base font-bold text-[#1A1917]">
            {t('drag.title')}
          </p>
          <p className="text-xs text-[#4C4843]">
            {t('drag.subtitle')}
          </p>
        </div>
      )}
      {/* TOP FULL-WIDTH ATELIER COMMAND BAR */}
      <header className="h-[48px] sm:h-[54px] shrink-0 bg-white border-b border-[#E4DFD5] px-2.5 sm:px-3.5 flex items-center justify-between gap-1.5 sm:gap-2 z-30">
        {/* Left: Brand Identity & GitHub Open-Source Link */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#254EDB] text-white flex items-center justify-center shadow-xs">
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-[13.5px] sm:text-[14px] font-bold tracking-tight text-[#1A1917] leading-none">
                  KomaRig
                </h1>
                <span className="hidden sm:inline-block rounded bg-[#254EDB]/10 border border-[#254EDB]/20 px-1.5 py-0.5 font-mono-num text-[9.5px] font-semibold text-[#254EDB]">
                  ATELIER
                </span>
              </div>
              <p className="text-[10px] text-[#7A746C] leading-none mt-1 truncate max-w-[205px] hidden xl:block">
                {t('app.tagline')}
              </p>
            </div>
          </div>

          <div className="h-5 w-[1px] bg-[#E5E0D6] shrink-0 hidden sm:block" />

          {/* Dual Mode Switcher: Studio (Design & Rig) | Chat (Galgame) */}
          <div className="inline-flex items-center rounded-lg border border-[#E2DDD3] bg-[#F4F1EA] p-0.5 shrink-0">
            <button
              type="button"
              data-testid="mode-studio-btn"
              onClick={() => handleSwitchMode('studio')}
              title={t('mode.studioTitle')}
              className={`inline-flex items-center gap-1 rounded-md px-2 sm:px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition cursor-pointer ${
                appMode === 'studio'
                  ? 'bg-white text-[#1A1917] shadow-xs'
                  : 'text-[#66615B] hover:text-[#1A1917]'
              }`}
            >
              <Wrench className="w-3 h-3 shrink-0" />
              <span>{t('mode.studio')}</span>
            </button>
            <button
              type="button"
              data-testid="mode-chat-btn"
              onClick={() => handleSwitchMode('chat')}
              title={t('mode.chatTitle')}
              className={`inline-flex items-center gap-1 rounded-md px-2 sm:px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition cursor-pointer ${
                appMode === 'chat'
                  ? 'bg-[#254EDB] text-white shadow-xs'
                  : 'text-[#66615B] hover:text-[#254EDB]'
              }`}
            >
              <MessageSquareHeart className="w-3 h-3 shrink-0" />
              <span>{t('mode.chat')}</span>
              {chatMessages.length > 0 && appMode !== 'chat' && (
                <span className="font-mono-num text-[9.5px] rounded bg-[#254EDB]/12 text-[#254EDB] px-1">
                  {chatMessages.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Center: Segmented Stage Controls & Backdrop Swatches (Studio mode only) */}
        {appMode === 'studio' && (
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <div className="inline-flex items-center rounded-lg border border-[#E2DDD3] bg-[#F6F4EE] p-0.5">
            {stageToggleButtons.map((btn) => {
              const Icon = btn.icon;
              const active = settings[btn.key];
              const isWarmToggle = btn.key === 'editLandmarks' || btn.key === 'showMesh';
              return (
                <button
                  key={btn.key}
                  onClick={() => toggleSetting(btn.key)}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap transition cursor-pointer ${
                    active
                      ? isWarmToggle
                        ? 'bg-[#E85D2A] text-white shadow-xs'
                        : 'bg-[#1A1917] text-white shadow-xs'
                      : 'text-[#5D5851] hover:text-[#1A1917] hover:bg-white/70'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  {btn.label}
                </button>
              );
            })}
          </div>

          {/* Physical Backdrop Swatches */}
          <div
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2DDD3] bg-[#F6F4EE] px-2 py-1 shrink-0"
            title={t('stage.backdropTitle')}
          >
            <span className="text-[10.5px] text-[#7A746C] mr-0.5 whitespace-nowrap">
              {t('stage.backdropLabel')}
            </span>
            {STAGE_SWATCHES.map((sw) => {
              const selected = settings.background === sw.id;
              const isTrans = sw.id === 'transparent';
              return (
                <button
                  key={sw.id}
                  title={getStageBgLabel(sw.id)}
                  data-testid={`stage-bg-${sw.id}`}
                  onClick={() => setSettings((s) => ({ ...s, background: sw.id }))}
                  className={`w-4 h-4 rounded-full transition cursor-pointer ${
                    isTrans ? 'checker-thumb-light' : ''
                  } ${
                    selected ? 'ring-2 ring-offset-1 ring-[#254EDB] scale-110' : 'hover:scale-105'
                  }`}
                  style={{
                    ...(isTrans ? {} : { backgroundColor: sw.color }),
                    border: `1px solid ${sw.ring}`,
                  }}
                />
              );
            })}
          </div>
        </div>
        )}

        {/* Right: History, API Settings & Unified More Dropdown Menu */}
        <div className="flex items-center gap-1.5 shrink-0">
          <input
            ref={importInputRef}
            type="file"
            accept=".zip,.json,application/zip,application/json"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) await handleImportFile(f);
            }}
          />

          <a
            href="https://mawari.vibeshell.ai/?from=koma&slot=header"
            target="_blank"
            rel="noopener noreferrer"
            title={t('header.sisterMawariTitle')}
            className="hidden sm:inline-flex lg:hidden xl:inline-flex items-center gap-1.5 rounded-lg border border-[#1A7F74]/25 bg-[#E5F4F1]/75 hover:bg-[#E5F4F1] hover:border-[#1A7F74]/50 px-2 py-1.5 text-[11.5px] font-semibold text-[#16685F] transition whitespace-nowrap shrink-0"
          >
            <Box className="w-3.5 h-3.5 text-[#1A7F74] shrink-0" />
            <span>{t('header.sisterMawari')}</span>
            <ExternalLink className="w-2.5 h-2.5 opacity-70 shrink-0" />
          </a>

          <button
            onClick={() => {
              setMobileSheet('none');
              setHistoryOpen(true);
            }}
            title={t('header.historyTitle')}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[11.5px] font-medium whitespace-nowrap transition cursor-pointer ${
              historyOpen
                ? 'border-[#254EDB] bg-[#254EDB]/10 text-[#254EDB]'
                : 'border-[#E2DDD3] bg-white hover:border-[#254EDB]/40 hover:text-[#254EDB] text-[#2A2825]'
            }`}
          >
            <History className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{t('header.history')}</span>
            {historyRecords.length > 0 && (
              <span className="rounded bg-[#254EDB]/12 px-1 py-0.2 font-mono-num text-[10px] font-semibold text-[#254EDB]">
                {historyRecords.length}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setMobileSheet('none');
              setSettingsOpen(true);
            }}
            title={hasApiKey ? t('header.apiConnected', { provider: providerShortLabel }) : t('header.apiSettings')}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[11.5px] font-medium whitespace-nowrap transition cursor-pointer ${
              hasApiKey
                ? 'border-[#1F8A5B]/30 bg-[#1F8A5B]/8 text-[#166A45] hover:bg-[#1F8A5B]/15'
                : 'border-[#E2DDD3] bg-white text-[#4C4843] hover:border-[#254EDB]/40 hover:text-[#254EDB]'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden md:inline">
              {hasApiKey ? t('header.apiConnected', { provider: providerShortLabel }) : t('header.apiSettings')}
            </span>
            {hasApiKey &&
              activeProvider === 'relay' &&
              vibeShellAccount?.billing?.total_available_usd !== undefined && (
                <span className="hidden sm:inline font-mono-num text-[10.5px] font-bold px-1.5 py-0.5 rounded bg-white/80 text-[#166A45] border border-[#1F8A5B]/20">
                  ${Number(vibeShellAccount.billing.total_available_usd).toFixed(2)}
                </span>
              )}
          </button>

          {/* Unified Top-Right Dropdown Menu (Import/Export, OBS, Language, GitHub, FPS) */}
          <div className="relative" ref={moreMenuRef}>
            <button
              type="button"
              data-testid="header-more-menu-btn"
              onClick={() => setMoreMenuOpen((v) => !v)}
              title={t('header.moreMenu')}
              aria-label={t('header.moreMenu')}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11.5px] font-medium whitespace-nowrap transition cursor-pointer ${
                moreMenuOpen
                  ? 'border-[#254EDB] bg-[#254EDB]/10 text-[#254EDB]'
                  : 'border-[#E2DDD3] bg-[#FAF8F4] hover:border-[#254EDB]/40 hover:text-[#254EDB] text-[#2A2825]'
              }`}
            >
              {isImporting || isExporting || isExportingPsd ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0 text-[#254EDB]" />
              ) : (
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="hidden sm:inline">{t('header.moreMenu')}</span>
              <ChevronDown className="w-3 h-3 opacity-65 shrink-0" />
            </button>

            {moreMenuOpen && (
              <div
                data-testid="header-more-menu-popover"
                className="absolute right-0 mt-1.5 w-72 max-w-[calc(100vw-1rem)] rounded-xl border border-[#DFD9CE] bg-white p-1.5 shadow-2xl z-50 space-y-1.5"
              >
                {/* Section 1: Assets & Export */}
                <div>
                  <div className="px-2.5 pt-1 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#8C867D]">
                    {t('header.menuSectionFiles')}
                  </div>

                  {/* Quick shortcut to Replace Art when left rail is hidden (mobile/tablet or chat mode) */}
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      setMobileSheet('none');
                      setSelectedDraftForCreator(null);
                      setCreatorOpen(true);
                    }}
                    className={`${
                      appMode === 'studio' ? 'lg:hidden ' : ''
                    }w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] font-semibold text-[#254EDB] hover:bg-[#EEF2FD] transition cursor-pointer`}
                  >
                    <ImagePlus className="w-3.5 h-3.5 shrink-0" />
                    <span>{t('header.replaceArt')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      importInputRef.current?.click();
                    }}
                    disabled={isImporting}
                    className="w-full flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-[#2A2825] hover:bg-[#F5F2EB] transition cursor-pointer disabled:opacity-50"
                  >
                    {isImporting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0 text-[#254EDB]" />
                    ) : (
                      <Upload className="w-3.5 h-3.5 shrink-0 text-[#4C4843]" />
                    )}
                    <span className="truncate">{t('header.import')} (.zip / .json)</span>
                  </button>

                  <button
                    type="button"
                    data-testid="export-zip-btn"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      handleExportZip();
                    }}
                    disabled={isExporting}
                    className="w-full text-left rounded-lg px-2.5 py-2 hover:bg-[#F5F2EB] transition cursor-pointer disabled:opacity-50"
                  >
                    <div className="flex items-center gap-2 text-[12px] font-semibold text-[#1A1917]">
                      <Download className="w-3.5 h-3.5 text-[#4C4843] shrink-0" />
                      <span>{t('header.exportZip')}</span>
                    </div>
                    <p className="text-[10.5px] text-[#66615B] mt-0.5 leading-snug pl-5.5">
                      {t('header.exportZipDesc')}
                    </p>
                  </button>

                  <button
                    type="button"
                    data-testid="export-psd-btn"
                    onClick={handleExportPsd}
                    disabled={isExportingPsd}
                    className="w-full text-left rounded-lg px-2.5 py-2 hover:bg-[#EEF2FD] transition cursor-pointer disabled:opacity-50"
                  >
                    <div className="flex items-center gap-2 text-[12px] font-semibold text-[#1A1917]">
                      <FileSpreadsheet className="w-3.5 h-3.5 text-[#254EDB] shrink-0" />
                      <span>{t('header.exportPsd')}</span>
                    </div>
                    <p className="text-[10.5px] text-[#66615B] mt-0.5 leading-snug pl-5.5">
                      {t('header.exportPsdDesc')}
                    </p>
                  </button>
                </div>

                <div className="h-[1px] bg-[#EFEBE2] mx-1.5" />

                {/* Section 2: OBS Streaming */}
                <div>
                  <div className="px-2.5 pt-0.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#8C867D]">
                    {t('header.menuSectionObs')}
                  </div>
                  <button
                    type="button"
                    data-testid="obs-enter-clean-btn"
                    onClick={handleEnterObsMode}
                    className="w-full text-left rounded-lg px-2.5 py-1.5 hover:bg-[#F5F3FF] transition cursor-pointer"
                  >
                    <div className="flex items-center gap-2 text-[12px] font-semibold text-[#1A1917]">
                      <Tv className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                      <span>{t('obs.enterClean')}</span>
                    </div>
                    <p className="text-[10px] text-[#7A746C] mt-0.5 leading-snug pl-5.5">
                      {t('obs.enterCleanDesc')}
                    </p>
                  </button>
                  <button
                    type="button"
                    data-testid="obs-copy-transparent-btn"
                    onClick={() => handleCopyObsUrl('transparent')}
                    className="w-full flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[11.5px] font-medium text-[#2A2825] hover:bg-[#EEF2FD] hover:text-[#254EDB] transition cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{t('obs.copyTransparent')}</span>
                  </button>
                  <button
                    type="button"
                    data-testid="obs-copy-chroma-btn"
                    onClick={() => handleCopyObsUrl('chroma')}
                    className="w-full flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[11.5px] font-medium text-[#2A2825] hover:bg-[#ECFDF5] hover:text-[#047857] transition cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{t('obs.copyChroma')}</span>
                  </button>
                </div>

                <div className="h-[1px] bg-[#EFEBE2] mx-1.5" />

                {/* Section: VibeShell Suite */}
                <div className="px-1">
                  <div className="px-1.5 pt-0.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#8C867D]">
                    {t('header.menuSectionSuite')}
                  </div>
                  <a
                    href="https://mawari.vibeshell.ai/?from=koma&slot=menu"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-lg px-2.5 py-2 bg-[#E5F4F1]/55 hover:bg-[#E5F4F1] border border-[#1A7F74]/20 transition"
                  >
                    <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#16685F]">
                      <Box className="w-3.5 h-3.5 text-[#1A7F74] shrink-0" />
                      <span>Mawari · 360°</span>
                      <ExternalLink className="w-3 h-3 text-[#1A7F74] ml-auto shrink-0" />
                    </div>
                    <p className="text-[10.5px] text-[#35635D] mt-0.5 leading-snug">
                      {t('header.sisterMawariMenuDesc')}
                    </p>
                  </a>
                </div>

                <div className="h-[1px] bg-[#EFEBE2] mx-1.5" />

                {/* Section 3: Language & About */}
                <div className="px-2 pb-1 space-y-2">
                  <div className="px-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#8C867D] flex items-center gap-1">
                    <Globe className="w-3 h-3" />
                    <span>{t('header.menuSectionPrefs')}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#F4F1EA] p-0.5">
                    {LOCALE_OPTIONS.map((opt) => {
                      const active = opt.id === locale;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          data-testid={`lang-option-${opt.id}`}
                          onClick={() => setLocale(opt.id)}
                          className={`rounded-md py-1 text-[11px] font-medium transition cursor-pointer ${
                            active
                              ? 'bg-white text-[#254EDB] shadow-xs font-semibold'
                              : 'text-[#5D5851] hover:text-[#1A1917]'
                          }`}
                        >
                          {opt.nativeLabel}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between pt-0.5 px-0.5">
                    <a
                      href="https://github.com/haskaomni/koma-rig"
                      target="_blank"
                      rel="noopener noreferrer"
                      title={t('app.githubTitle')}
                      className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#4C4843] hover:text-[#1A1917] transition"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                        className="w-3.5 h-3.5 fill-current shrink-0"
                      >
                        <path d="M12 0.5C5.37 0.5 0 5.87 0 12.5c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.295 24 17.8 24 12.5 24 5.87 18.627 0.5 12 0.5z" />
                      </svg>
                      <span>GitHub</span>
                    </a>
                    <span className="inline-flex items-center gap-1.5 rounded bg-[#FAF8F4] border border-[#E5E0D6] px-1.5 py-0.5 font-mono-num text-[10px] text-[#4C4843]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1F8A5B]" />
                      {fps} FPS
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* MAIN WORKSPACE: Studio 3-Column OR Full-Bleed Galgame Chat Mode */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* LEFT RAIL (Desktop >= lg, Studio Mode only): Active Character Card + Parts Layers Stack */}
        {appMode === 'studio' && (
          <PartsLayerRail
            className="hidden lg:flex w-[268px] shrink-0 h-full bg-[#FAF8F4] border-r border-[#E4DFD5] flex-col z-20"
            model={model}
            historyRecords={historyRecords}
            loadingRecordId={loadingRecordId}
            highlightedPartId={highlightedPartId}
            hasApiKey={hasApiKey}
            onTogglePartVisible={handleTogglePartVisible}
            onMovePartZ={handleMovePartZ}
            onHighlightPart={setHighlightedPartId}
            onRegeneratePart={handleRegeneratePart}
            onOpenCreator={() => {
              setSelectedDraftForCreator(null);
              setCreatorOpen(true);
            }}
            onSelectHistoryRecord={handleSelectHistoryRecord}
            onSelectPreset={handleSelectPreset}
            onOpenHistory={() => setHistoryOpen(true)}
            onQuickImport={() => importInputRef.current?.click()}
          />
        )}

        {/* CENTER STAGE + BOTTOM PERFORMANCE DOCK / GALGAME CHAT OVERLAY */}
        <main className="relative flex-1 h-full min-w-0 overflow-hidden flex flex-col">
          {/* Interactive Live2D Canvas Area */}
          <div className="relative flex-1 min-h-0 w-full overflow-hidden">
            <Live2DStage
              ref={stageRef}
              model={model}
              manualParams={params}
              settings={settings}
              activeMotions={activeMotions}
              isRecording={isRecording}
              obsMode={false}
              chatMode={appMode === 'chat'}
              speechDriveRef={speechDriveRef}
              lipSyncEngine={lipSyncEngineRef.current || undefined}
              highlightedPartId={appMode === 'chat' ? null : highlightedPartId}
              resetCameraTrigger={resetCameraTrigger}
              onFpsUpdate={setFps}
              onEffectiveParamsSample={setLiveParams}
              onLipSyncLevel={setLipSyncLevel}
              onLandmarksChange={handleLandmarksChange}
              onMotionComplete={(doneId) =>
                setActiveMotions((curr) => curr.filter((m) => !(m.id === doneId && !m.loop)))
              }
            />

            {/* GALGAME CHAT OVERLAY (Chat Mode) */}
            {appMode === 'chat' && (
              <GalgameChatOverlay
                persona={persona}
                messages={chatMessages}
                activeExpression={activeExpression}
                activeMotion={activeChatMotion}
                activeDisplayText={typedDisplayText}
                isTyping={isChatTyping}
                background={settings.background}
                hasApiKey={hasApiKey}
                isStreaming={isChatStreaming}
                isExporting={isExporting}
                errorText={chatError}
                onSendMessage={handleSendChatMessage}
                onStopStreaming={handleStopChatStreaming}
                onSkipTyping={handleSkipTypewriter}
                onReplayLast={handleReplayLastChat}
                onRegenerateLast={handleRegenerateLastChat}
                onClearChat={handleClearChat}
                onOpenPersonaDrawer={() => setChatPersonaDrawerOpen(true)}
                onOpenApiSettings={() => setSettingsOpen(true)}
                onExportBundle={handleExportZip}
                onToggleBackground={() =>
                  setSettings((s) => ({
                    ...s,
                    background: s.background === 'ink' ? 'paper' : 'ink',
                  }))
                }
                onDismissError={() => setChatError(null)}
              />
            )}

            {/* Floating Live Recording Control Bar (pure UI overlay, never baked into exported video) */}
            {appMode === 'studio' && isRecording && (
              <div className="absolute top-3 sm:top-12 left-1/2 -translate-x-1/2 z-30 pointer-events-auto max-w-[94%]">
                <div className="inline-flex items-center gap-2 sm:gap-2.5 rounded-full border border-[#DC2626]/35 bg-[#1A1917]/92 backdrop-blur-md px-3 sm:px-3.5 py-1.5 text-xs text-white shadow-xl">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#FCA5A5] whitespace-nowrap">
                    <span className="w-2 h-2 rounded-full bg-[#EF4444] animate-pulse" />
                    REC {String(Math.floor(recordElapsedSec / 60)).padStart(2, '0')}:
                    {String(recordElapsedSec % 60).padStart(2, '0')}
                  </span>
                  {recordMeta && (
                    <span className="hidden sm:inline text-[10.5px] font-mono-num text-white/65">
                      {recordMeta.width}×{recordMeta.height}
                    </span>
                  )}
                  <span className="text-[11px] text-white/80 hidden md:inline whitespace-nowrap">
                    {t('rec.autoLooping')}
                  </span>
                  <button
                    type="button"
                    onClick={handleToggleRecording}
                    className="inline-flex items-center gap-1 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] px-2.5 py-0.5 text-[11px] font-semibold text-white whitespace-nowrap transition cursor-pointer"
                  >
                    <Square className="w-2.5 h-2.5 fill-current" />
                    {t('rec.stopAndDownload')}
                  </button>
                </div>
              </div>
            )}

            {/* Subtle top-left interaction legend (Desktop, Studio mode) + live autonomous performance pill */}
            {appMode === 'studio' && (
            <div className="pointer-events-none absolute top-3 left-3 sm:top-4 sm:left-4 z-20 flex items-center gap-2 flex-wrap max-w-[78%] sm:max-w-none">
              <div
                className={`hidden md:inline-flex items-center gap-2 rounded-md px-2.5 py-1 text-[10.5px] backdrop-blur-sm border ${
                  settings.background === 'ink'
                    ? 'bg-black/40 border-white/10 text-zinc-300'
                    : 'bg-white/75 border-[#E2DDD3] text-[#66615B]'
                }`}
              >
                <span>{t('hud.dragLook')}</span>
                <span className="opacity-40">·</span>
                <span>{t('hud.clickBounce')}</span>
                <span className="opacity-40">·</span>
                <span>{t('hud.wheelZoom')}</span>
                <span className="opacity-40">·</span>
                <span>{t('hud.dropPaste')}</span>
              </div>
              {settings.autoIdle && idleActCombo && !isRecording && (
                <div
                  className={`inline-flex items-center gap-1.5 rounded-md px-2 sm:px-2.5 py-1 text-[10px] sm:text-[10.5px] font-medium backdrop-blur-sm border transition-all ${
                    settings.background === 'ink'
                      ? 'bg-[#254EDB]/30 border-[#60A5FA]/30 text-blue-100'
                      : 'bg-[#EEF2FD]/90 border-[#254EDB]/25 text-[#254EDB]'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#254EDB] animate-pulse shrink-0" />
                  <span className="truncate">
                    {t('hud.autoIdlePrefix')} · {getExprLabel(idleActCombo.expr)} ·{' '}
                    {getMotionLabel(idleActCombo.motion)}
                  </span>
                </div>
              )}
            </div>
            )}

            {/* Tablet-only (md..lg) Floating Drawer Triggers since sidebars collapse below lg (Studio mode) */}
            {appMode === 'studio' && (
            <div className="hidden md:flex lg:hidden absolute top-3 right-3 z-20 items-center gap-1.5 pointer-events-auto">
              <button
                type="button"
                onClick={() => setMobileSheet((s) => (s === 'parts' ? 'none' : 'parts'))}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold backdrop-blur-md shadow-xs transition cursor-pointer ${
                  mobileSheet === 'parts'
                    ? 'border-[#254EDB] bg-[#254EDB] text-white'
                    : 'border-[#DFD9CE] bg-white/90 text-[#2A2825] hover:border-[#254EDB]/50'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                {t('mobile.tabParts')}
              </button>
              <button
                type="button"
                onClick={() => setMobileSheet((s) => (s === 'params' ? 'none' : 'params'))}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold backdrop-blur-md shadow-xs transition cursor-pointer ${
                  mobileSheet === 'params'
                    ? 'border-[#254EDB] bg-[#254EDB] text-white'
                    : 'border-[#DFD9CE] bg-white/90 text-[#2A2825] hover:border-[#254EDB]/50'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                {t('mobile.tabParams')}
              </button>
              <button
                type="button"
                onClick={() => setMobileSheet((s) => (s === 'stage' ? 'none' : 'stage'))}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold backdrop-blur-md shadow-xs transition cursor-pointer ${
                  mobileSheet === 'stage'
                    ? 'border-[#254EDB] bg-[#254EDB] text-white'
                    : 'border-[#DFD9CE] bg-white/90 text-[#2A2825] hover:border-[#254EDB]/50'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                {t('mobile.tabStage')}
              </button>
            </div>
            )}

            {/* DESKTOP / TABLET BOTTOM FLOATING PERFORMANCE DOCK (>= md, Studio mode) */}
            {appMode === 'studio' && (
            <div className="hidden md:block absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 max-w-[96%] pointer-events-auto">
              <div className="flex flex-col gap-1.5 rounded-xl border border-[#DFD9CE] bg-white/90 backdrop-blur-xl px-3 py-2 shadow-[0_8px_24px_rgba(26,25,23,0.09)]">
                {/* Row 1: Expressions + View Reset */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 flex-nowrap overflow-x-auto no-scrollbar">
                    <span className="text-[10px] font-semibold text-[#8C867D] min-w-[28px] shrink-0 whitespace-nowrap">
                      {t('dock.expression')}
                    </span>
                    {EXPRESSION_PRESETS.map((expr) => {
                      const active = activeExpression === expr.id;
                      return (
                        <button
                          key={expr.id}
                          onClick={() => handleExpressionClick(expr.id)}
                          className={`rounded-md px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition cursor-pointer ${
                            active
                              ? 'bg-[#254EDB] text-white shadow-xs'
                              : 'bg-[#F4F1EA] text-[#3B3834] hover:bg-[#E8E3D9]'
                          }`}
                        >
                          {getExprLabel(expr.id)}
                        </button>
                      );
                    })}
                  </div>
                  <div className="h-4 w-[1px] bg-[#E2DDD3] shrink-0" />
                  <button
                    onClick={() => setResetCameraTrigger((n) => n + 1)}
                    title={t('dock.resetViewTitle')}
                    className="inline-flex items-center gap-1 rounded-md border border-[#E2DDD3] bg-[#FAF8F4] hover:bg-[#EFECE4] px-2 py-0.5 text-[10.5px] font-medium text-[#4C4843] whitespace-nowrap transition cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    {t('dock.resetView')}
                  </button>
                </div>

                {/* Row 2: Motions + Video Recorder + Phase-2 MoCap Ready */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 flex-nowrap overflow-x-auto no-scrollbar">
                    <span className="text-[10px] font-semibold text-[#8C867D] min-w-[28px] shrink-0 whitespace-nowrap">
                      {t('dock.motion')}
                    </span>
                    {MOTION_PRESETS.map((m) => {
                      const active = activeMotions.some((am) => am.id === m.id);
                      return (
                        <button
                          key={m.id}
                          onClick={() => handleMotionClick(m.id)}
                          className={`rounded-md px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition cursor-pointer ${
                            active
                              ? 'bg-[#E85D2A] text-white shadow-xs'
                              : 'bg-white border border-[#E2DDD3] text-[#3B3834] hover:border-[#E85D2A]/50 hover:text-[#E85D2A]'
                          }`}
                        >
                          {getMotionLabel(m.id)}
                        </button>
                      );
                    })}
                  </div>
                  <div className="h-4 w-[1px] bg-[#E2DDD3] shrink-0" />
                  <div className="flex items-center gap-1.5 shrink-0">
                    <input
                      ref={audioFileInputRef}
                      type="file"
                      accept="audio/*,.mp3,.wav,.ogg,.m4a,.webm"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        if (f) await handleAudioLipSyncFile(f);
                      }}
                    />
                    <button
                      type="button"
                      data-testid="dock-mic-btn"
                      onClick={handleToggleMicLipSync}
                      title={t('lipsync.micTitle')}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap transition cursor-pointer shrink-0 ${
                        lipSyncSource === 'mic'
                          ? 'border-[#16A34A] bg-[#16A34A] text-white shadow-xs'
                          : 'border-[#0D9488]/35 bg-[#F0FDFA] hover:bg-[#CCFBF1] text-[#0F766E]'
                      }`}
                    >
                      {lipSyncSource === 'mic' ? (
                        <>
                          <Mic className="w-3 h-3 animate-pulse shrink-0" />
                          <span>{t('lipsync.micActive')}</span>
                          <span className="w-6 h-1.5 rounded-full bg-white/30 overflow-hidden inline-block">
                            <span
                              className="block h-full bg-white rounded-full transition-[width] duration-75"
                              style={{ width: `${Math.round(Math.min(1, lipSyncLevel) * 100)}%` }}
                            />
                          </span>
                        </>
                      ) : (
                        <>
                          <MicOff className="w-3 h-3 shrink-0" />
                          <span>{t('lipsync.mic')}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      data-testid="dock-audio-btn"
                      onClick={() =>
                        lipSyncSource === 'file'
                          ? handleStopAudioLipSync()
                          : audioFileInputRef.current?.click()
                      }
                      title={lipSyncFileName ? `${t('lipsync.stopAudio')}: ${lipSyncFileName}` : t('lipsync.audioTitle')}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-medium whitespace-nowrap transition cursor-pointer shrink-0 ${
                        lipSyncSource === 'file'
                          ? 'border-[#254EDB] bg-[#254EDB] text-white shadow-xs'
                          : 'border-[#E2DDD3] bg-[#FAF8F4] hover:border-[#254EDB]/45 hover:text-[#254EDB] text-[#4C4843]'
                      }`}
                    >
                      {lipSyncSource === 'file' ? (
                        <>
                          <Square className="w-2.5 h-2.5 fill-current shrink-0" />
                          <span>{t('lipsync.stopAudio')}</span>
                        </>
                      ) : (
                        <>
                          <Music className="w-3 h-3 shrink-0" />
                          <span>{t('lipsync.audio')}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleRecording}
                      title={isRecording ? t('rec.stopTitle') : t('rec.startTitle')}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap transition cursor-pointer shrink-0 ${
                        isRecording
                          ? 'border-[#DC2626] bg-[#DC2626] hover:bg-[#B91C1C] text-white shadow-xs'
                          : 'border-[#DC2626]/35 bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B91C1C]'
                      }`}
                    >
                      {isRecording ? (
                        <>
                          <Square className="w-2.5 h-2.5 fill-current" />
                          {t('rec.stop', {
                            time: `${String(Math.floor(recordElapsedSec / 60)).padStart(2, '0')}:${String(
                              recordElapsedSec % 60
                            ).padStart(2, '0')}`,
                          })}
                        </>
                      ) : (
                        <>
                          <Circle className="w-2.5 h-2.5 fill-[#DC2626] text-[#DC2626]" />
                          {t('rec.start')}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
            )}

            {/* Floating Toast (capped width & 2-line clamp, click to dismiss) */}
            {toast && (
              <button
                type="button"
                onClick={() => setToast(null)}
                title={t('hud.dismissToast')}
                className="absolute top-12 sm:top-14 left-1/2 -translate-x-1/2 z-40 max-w-[92%] sm:max-w-[460px] rounded-xl border border-[#1A1917]/15 bg-[#1A1917]/95 px-3.5 py-2 text-left text-xs font-medium text-white shadow-xl flex items-start gap-2 cursor-pointer hover:bg-[#1A1917]"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#FBBF24] shrink-0 mt-0.5" />
                <span className="line-clamp-2 break-words leading-relaxed">{toast}</span>
              </button>
            )}
          </div>

          {/* MOBILE BOTTOM CONTROL DOCK + TOOL BAR (< md, Studio mode only) */}
          {appMode === 'studio' && (
          <div
            data-testid="mobile-bottom-dock"
            className="md:hidden shrink-0 bg-white/95 backdrop-blur-xl border-t border-[#E4DFD5] pb-safe z-20"
          >
            {/* Scrollable Expressions Row */}
            <div className="flex items-center gap-1.5 px-2.5 pt-2 pb-1 overflow-x-auto no-scrollbar">
              <span className="text-[10px] font-semibold text-[#8C867D] shrink-0 whitespace-nowrap pr-0.5">
                {t('dock.expression')}
              </span>
              {EXPRESSION_PRESETS.map((expr) => {
                const active = activeExpression === expr.id;
                return (
                  <button
                    key={expr.id}
                    type="button"
                    onClick={() => handleExpressionClick(expr.id)}
                    className={`rounded-md px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap shrink-0 transition cursor-pointer ${
                      active
                        ? 'bg-[#254EDB] text-white shadow-xs'
                        : 'bg-[#F4F1EA] text-[#3B3834] active:bg-[#E8E3D9]'
                    }`}
                  >
                    {getExprLabel(expr.id)}
                  </button>
                );
              })}
            </div>

            {/* Scrollable Motions Row */}
            <div className="flex items-center gap-1.5 px-2.5 pt-1 pb-2 overflow-x-auto no-scrollbar border-b border-[#EFEBE2]">
              <span className="text-[10px] font-semibold text-[#8C867D] shrink-0 whitespace-nowrap pr-0.5">
                {t('dock.motion')}
              </span>
              {MOTION_PRESETS.map((m) => {
                const active = activeMotions.some((am) => am.id === m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleMotionClick(m.id)}
                    className={`rounded-md px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap shrink-0 transition cursor-pointer ${
                      active
                        ? 'bg-[#E85D2A] text-white shadow-xs'
                        : 'bg-white border border-[#E2DDD3] text-[#3B3834] active:border-[#E85D2A]/50'
                    }`}
                  >
                    {getMotionLabel(m.id)}
                  </button>
                );
              })}
            </div>

            {/* 5-Button Mobile Utility Bar: Parts | Params | Stage | Record | Reset */}
            <div className="grid grid-cols-5 gap-1 px-2 pt-1.5">
              <button
                type="button"
                data-testid="mobile-tab-parts"
                onClick={() => setMobileSheet((s) => (s === 'parts' ? 'none' : 'parts'))}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[10.5px] font-medium transition cursor-pointer ${
                  mobileSheet === 'parts'
                    ? 'bg-[#EEF2FD] text-[#254EDB] font-semibold'
                    : 'text-[#4C4843] active:bg-[#F4F1EA]'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span className="leading-none">{t('mobile.tabParts')}</span>
              </button>

              <button
                type="button"
                data-testid="mobile-tab-params"
                onClick={() => setMobileSheet((s) => (s === 'params' ? 'none' : 'params'))}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[10.5px] font-medium transition cursor-pointer ${
                  mobileSheet === 'params'
                    ? 'bg-[#EEF2FD] text-[#254EDB] font-semibold'
                    : 'text-[#4C4843] active:bg-[#F4F1EA]'
                }`}
              >
                <Sliders className="w-4 h-4" />
                <span className="leading-none">{t('mobile.tabParams')}</span>
              </button>

              <button
                type="button"
                data-testid="mobile-tab-stage"
                onClick={() => setMobileSheet((s) => (s === 'stage' ? 'none' : 'stage'))}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[10.5px] font-medium transition cursor-pointer ${
                  mobileSheet === 'stage'
                    ? 'bg-[#EEF2FD] text-[#254EDB] font-semibold'
                    : 'text-[#4C4843] active:bg-[#F4F1EA]'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span className="leading-none">{t('mobile.tabStage')}</span>
              </button>

              <button
                type="button"
                data-testid="mobile-tab-record"
                onClick={handleToggleRecording}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[10.5px] font-semibold transition cursor-pointer ${
                  isRecording
                    ? 'bg-[#DC2626] text-white'
                    : 'text-[#B91C1C] active:bg-[#FEF2F2]'
                }`}
              >
                {isRecording ? (
                  <Square className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Circle className="w-3.5 h-3.5 fill-[#DC2626] text-[#DC2626]" />
                )}
                <span className="leading-none font-mono-num">
                  {isRecording
                    ? `${String(Math.floor(recordElapsedSec / 60)).padStart(2, '0')}:${String(
                        recordElapsedSec % 60
                      ).padStart(2, '0')}`
                    : t('rec.start')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setResetCameraTrigger((n) => n + 1)}
                className="flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[10.5px] font-medium text-[#4C4843] active:bg-[#F4F1EA] transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="leading-none truncate max-w-full px-0.5">{t('dock.resetView')}</span>
              </button>
            </div>
          </div>
          )}
        </main>

        {/* RIGHT RAIL (Desktop >= lg, Studio mode): Params | Persona Switcher */}
        {appMode === 'studio' && (
          <div className="hidden lg:flex w-[308px] shrink-0 h-full bg-[#FAF8F4] border-l border-[#E4DFD5] flex-col z-20">
            <div className="px-3 pt-2 pb-2 border-b border-[#E4DFD5] bg-white shrink-0">
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#EFECE4] p-0.5">
                <button
                  type="button"
                  data-testid="right-tab-params"
                  onClick={() => setRightRailTab('params')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-[11.5px] font-semibold transition cursor-pointer ${
                    rightRailTab === 'params'
                      ? 'bg-white text-[#1A1917] shadow-xs'
                      : 'text-[#6D675F] hover:text-[#1A1917]'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  {t('rail.tabParams')}
                </button>
                <button
                  type="button"
                  data-testid="right-tab-persona"
                  onClick={() => setRightRailTab('persona')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-[11.5px] font-semibold transition cursor-pointer ${
                    rightRailTab === 'persona'
                      ? 'bg-white text-[#254EDB] shadow-xs'
                      : 'text-[#6D675F] hover:text-[#1A1917]'
                  }`}
                >
                  <MessageSquareHeart className="w-3.5 h-3.5" />
                  {t('rail.tabPersona')}
                </button>
              </div>
            </div>

            {rightRailTab === 'params' ? (
              <ParamSidebar
                className="flex-1 min-h-0 flex flex-col bg-[#FAF8F4]"
                params={params}
                liveParams={liveParams}
                onParamChange={handleParamChange}
                onResetParams={handleResetParams}
              />
            ) : (
              <PersonaEditorPanel
                persona={persona}
                messageCount={chatMessages.length}
                hasApiKey={hasApiKey}
                isGenerating={isGeneratingPersona}
                savedIndicator={personaSaved}
                showEnterChatCta={true}
                onChange={handlePersonaChange}
                onGenerateFromImage={handleGeneratePersonaFromImage}
                onResetDefault={handleResetPersona}
                onEnterChatMode={handleEnterChatMode}
                onOpenApiSettings={() => setSettingsOpen(true)}
              />
            )}
          </div>
        )}
      </div>

      {/* CHAT MODE SLIDE-OVER PERSONA EDITOR DRAWER */}
      {appMode === 'chat' && chatPersonaDrawerOpen && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-[#1A1917]/35 backdrop-blur-xs"
          onClick={() => setChatPersonaDrawerOpen(false)}
        >
          <div
            data-testid="chat-persona-drawer"
            className="w-full sm:w-[390px] max-w-[94vw] h-full bg-[#FAF8F4] sm:border-l border-[#DFD9CE] shadow-2xl flex flex-col text-[#1A1917]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-[#E5E0D6] bg-white flex items-center gap-2 shrink-0">
              <MessageSquareHeart className="w-4 h-4 text-[#254EDB]" />
              <h3 className="text-sm font-bold flex-1 truncate">{t('persona.title')}</h3>
            </div>
            <PersonaEditorPanel
              persona={persona}
              messageCount={chatMessages.length}
              hasApiKey={hasApiKey}
              isGenerating={isGeneratingPersona}
              savedIndicator={personaSaved}
              showEnterChatCta={false}
              onChange={handlePersonaChange}
              onGenerateFromImage={handleGeneratePersonaFromImage}
              onResetDefault={handleResetPersona}
              onOpenApiSettings={() => setSettingsOpen(true)}
              onClose={() => setChatPersonaDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      {/* MOBILE / TABLET BOTTOM SHEETS (< lg) */}
      {mobileSheet === 'parts' && (
        <div
          data-testid="mobile-sheet-parts"
          className="lg:hidden fixed inset-0 z-40 flex flex-col justify-end bg-[#1A1917]/35 backdrop-blur-[1px]"
          onClick={() => setMobileSheet('none')}
        >
          <div
            className="w-full max-w-lg mx-auto h-[76dvh] rounded-t-2xl overflow-hidden shadow-2xl border-t border-[#DFD9CE] bg-[#FAF8F4] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center py-2 bg-white shrink-0">
              <div className="w-10 h-1 rounded-full bg-[#D7D1C5]" />
            </div>
            <PartsLayerRail
              className="w-full flex-1 min-h-0 bg-[#FAF8F4] flex flex-col"
              model={model}
              historyRecords={historyRecords}
              loadingRecordId={loadingRecordId}
              highlightedPartId={highlightedPartId}
              hasApiKey={hasApiKey}
              onTogglePartVisible={handleTogglePartVisible}
              onMovePartZ={handleMovePartZ}
              onHighlightPart={setHighlightedPartId}
              onRegeneratePart={handleRegeneratePart}
              onOpenCreator={() => {
                setMobileSheet('none');
                setSelectedDraftForCreator(null);
                setCreatorOpen(true);
              }}
              onSelectHistoryRecord={handleSelectHistoryRecord}
              onSelectPreset={handleSelectPreset}
              onOpenHistory={() => {
                setMobileSheet('none');
                setHistoryOpen(true);
              }}
              onQuickImport={() => {
                setMobileSheet('none');
                importInputRef.current?.click();
              }}
              onClose={() => setMobileSheet('none')}
            />
          </div>
        </div>
      )}

      {mobileSheet === 'params' && (
        <div
          data-testid="mobile-sheet-params"
          className="lg:hidden fixed inset-0 z-40 flex flex-col justify-end pointer-events-none"
        >
          {/* Transparent tap-to-close upper zone so the user can watch the live avatar react while sliding! */}
          <div
            className="flex-1 pointer-events-auto"
            onClick={() => setMobileSheet('none')}
          />
          <div
            className="pointer-events-auto w-full max-w-lg mx-auto h-[52dvh] rounded-t-2xl overflow-hidden shadow-[0_-12px_36px_rgba(26,25,23,0.18)] border-t border-[#DFD9CE] bg-[#FAF8F4] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center py-2 bg-white/90 shrink-0">
              <div className="w-10 h-1 rounded-full bg-[#D7D1C5]" />
            </div>
            <div className="px-3 pb-2 bg-white border-b border-[#E4DFD5] shrink-0">
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#EFECE4] p-0.5">
                <button
                  type="button"
                  onClick={() => setRightRailTab('params')}
                  className={`inline-flex items-center justify-center gap-1 rounded-md py-1 text-[11.5px] font-semibold cursor-pointer ${
                    rightRailTab === 'params'
                      ? 'bg-white text-[#1A1917] shadow-xs'
                      : 'text-[#6D675F]'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  {t('rail.tabParams')}
                </button>
                <button
                  type="button"
                  onClick={() => setRightRailTab('persona')}
                  className={`inline-flex items-center justify-center gap-1 rounded-md py-1 text-[11.5px] font-semibold cursor-pointer ${
                    rightRailTab === 'persona'
                      ? 'bg-white text-[#254EDB] shadow-xs'
                      : 'text-[#6D675F]'
                  }`}
                >
                  <MessageSquareHeart className="w-3.5 h-3.5" />
                  {t('rail.tabPersona')}
                </button>
              </div>
            </div>
            {rightRailTab === 'params' ? (
              <ParamSidebar
                className="w-full flex-1 min-h-0 bg-[#FAF8F4] flex flex-col"
                params={params}
                liveParams={liveParams}
                onParamChange={handleParamChange}
                onResetParams={handleResetParams}
                onClose={() => setMobileSheet('none')}
              />
            ) : (
              <PersonaEditorPanel
                className="w-full flex-1 min-h-0 bg-[#FAF8F4] flex flex-col"
                persona={persona}
                messageCount={chatMessages.length}
                hasApiKey={hasApiKey}
                isGenerating={isGeneratingPersona}
                savedIndicator={personaSaved}
                showEnterChatCta={true}
                onChange={handlePersonaChange}
                onGenerateFromImage={handleGeneratePersonaFromImage}
                onResetDefault={handleResetPersona}
                onEnterChatMode={handleEnterChatMode}
                onOpenApiSettings={() => setSettingsOpen(true)}
                onClose={() => setMobileSheet('none')}
              />
            )}
          </div>
        </div>
      )}

      {mobileSheet === 'stage' && (
        <div
          data-testid="mobile-sheet-stage"
          className="lg:hidden fixed inset-0 z-40 flex flex-col justify-end bg-[#1A1917]/35 backdrop-blur-[1px]"
          onClick={() => setMobileSheet('none')}
        >
          <div
            className="w-full max-w-lg mx-auto max-h-[80dvh] rounded-t-2xl overflow-hidden shadow-2xl border-t border-[#DFD9CE] bg-[#FAF8F4] flex flex-col pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center pt-2 pb-1 bg-white shrink-0">
              <div className="w-10 h-1 rounded-full bg-[#D7D1C5]" />
            </div>
            <div className="px-4 py-2.5 border-b border-[#E4DFD5] bg-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#254EDB]" />
                <span className="text-[13.5px] font-bold text-[#1A1917]">
                  {t('mobile.stageSheetTitle')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileSheet('none')}
                className="inline-flex items-center gap-1 rounded-lg border border-[#DFD9CE] bg-[#FAF8F4] px-2.5 py-1 text-xs font-medium text-[#4C4843] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                {t('mobile.close')}
              </button>
            </div>

            <div className="overflow-y-auto atelier-scroll p-4 space-y-4">
              {/* Live Stage Toggles */}
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#7A746C] mb-2">
                  {t('mobile.stageToggles')}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {stageToggleButtons.map((btn) => {
                    const Icon = btn.icon;
                    const active = settings[btn.key];
                    const isWarmToggle = btn.key === 'editLandmarks' || btn.key === 'showMesh';
                    return (
                      <button
                        key={btn.key}
                        type="button"
                        onClick={() => toggleSetting(btn.key)}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-xs font-medium transition cursor-pointer ${
                          active
                            ? isWarmToggle
                              ? 'border-[#E85D2A] bg-[#E85D2A] text-white shadow-xs'
                              : 'border-[#1A1917] bg-[#1A1917] text-white shadow-xs'
                            : 'border-[#E2DDD3] bg-white text-[#4C4843]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{btn.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Backdrop Swatches */}
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#7A746C] mb-2">
                  {t('stage.backdropTitle')}
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {STAGE_SWATCHES.map((sw) => {
                    const selected = settings.background === sw.id;
                    const isTrans = sw.id === 'transparent';
                    return (
                      <button
                        key={sw.id}
                        type="button"
                        onClick={() => setSettings((s) => ({ ...s, background: sw.id }))}
                        className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 transition cursor-pointer ${
                          selected
                            ? 'border-[#254EDB] bg-[#EEF2FD]'
                            : 'border-[#E2DDD3] bg-white'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full ${isTrans ? 'checker-thumb-light' : ''}`}
                          style={{
                            ...(isTrans ? {} : { backgroundColor: sw.color }),
                            border: `1.5px solid ${sw.ring}`,
                          }}
                        />
                        <span className="text-[10px] font-medium text-[#3B3834] text-center leading-tight line-clamp-1">
                          {getStageBgLabel(sw.id)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Lip-Sync & OBS Streaming */}
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#7A746C] mb-2">
                  {t('lipsync.mic')} & {t('obs.btn')}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleToggleMicLipSync}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold cursor-pointer ${
                      lipSyncSource === 'mic'
                        ? 'border-[#16A34A] bg-[#16A34A] text-white'
                        : 'border-[#DFD9CE] bg-white text-[#0F766E]'
                    }`}
                  >
                    <Mic className="w-3.5 h-3.5" />
                    {lipSyncSource === 'mic' ? t('lipsync.micActive') : t('lipsync.mic')}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      lipSyncSource === 'file'
                        ? handleStopAudioLipSync()
                        : audioFileInputRef.current?.click()
                    }
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold cursor-pointer ${
                      lipSyncSource === 'file'
                        ? 'border-[#254EDB] bg-[#254EDB] text-white'
                        : 'border-[#DFD9CE] bg-white text-[#2A2825]'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {lipSyncSource === 'file' ? t('lipsync.stopAudio') : t('lipsync.audio')}
                  </button>
                  <button
                    type="button"
                    onClick={handleEnterObsMode}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DFD9CE] bg-white py-2.5 text-xs font-semibold text-[#6D28D9] cursor-pointer"
                  >
                    <Tv className="w-3.5 h-3.5" />
                    {t('obs.enterClean')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyObsUrl('transparent')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DFD9CE] bg-white py-2.5 text-xs font-semibold text-[#2A2825] cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {t('obs.copyTransparent')}
                  </button>
                </div>
              </div>

              {/* Import / Export & GitHub */}
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#7A746C] mb-2">
                  {t('mobile.stageFiles')}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileSheet('none');
                      importInputRef.current?.click();
                    }}
                    disabled={isImporting}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#DFD9CE] bg-white py-2.5 text-xs font-semibold text-[#2A2825] cursor-pointer disabled:opacity-50"
                  >
                    {isImporting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    {t('header.import')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileSheet('none');
                      handleExportZip();
                    }}
                    disabled={isExporting}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#DFD9CE] bg-white py-2.5 text-xs font-semibold text-[#2A2825] cursor-pointer disabled:opacity-50"
                  >
                    {isExporting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    ZIP
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileSheet('none');
                      handleExportPsd();
                    }}
                    disabled={isExportingPsd}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#254EDB]/35 bg-[#EEF2FD] py-2.5 text-xs font-semibold text-[#254EDB] cursor-pointer disabled:opacity-50"
                  >
                    {isExportingPsd ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                    )}
                    PSD
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATOR & DECOMPOSER STUDIO MODAL */}
      <CreatorModal
        open={creatorOpen}
        hasApiKey={hasApiKey}
        disableEsc={settingsOpen}
        uploadDrafts={uploadDrafts}
        initialDraft={selectedDraftForCreator}
        onClose={() => {
          setCreatorOpen(false);
          setSelectedDraftForCreator(null);
        }}
        onOpenSettings={() => setSettingsOpen(true)}
        onRefreshAccount={() => {
          refreshVibeShellAccount();
        }}
        onModelCreated={handleModelCreated}
        onModelReady={handleModelReady}
        onDraftSaved={handleDraftSaved}
        onImportBundleFile={handleImportFile}
      />

      {/* HISTORY & IMPORT/EXPORT DRAWER */}
      <HistoryDrawer
        open={historyOpen}
        records={historyRecords}
        uploadDrafts={uploadDrafts}
        activeModel={model}
        isImporting={isImporting}
        isExporting={isExporting}
        isExportingAll={isExportingAll}
        loadingRecordId={loadingRecordId}
        exportingRecordId={exportingRecordId}
        onClose={() => setHistoryOpen(false)}
        onSelectRecord={handleSelectHistoryRecord}
        onSelectPreset={handleSelectPreset}
        onRenameRecord={handleRenameHistoryRecord}
        onDeleteRecord={handleDeleteHistoryRecord}
        onClearAll={handleClearAllHistory}
        onExportCurrent={handleExportZip}
        onExportRecord={handleExportHistoryRecord}
        onExportAll={handleExportAllHistory}
        onImportFile={handleImportFile}
        onUseUploadDraft={handleUseUploadDraft}
        onDeleteUploadDraft={handleDeleteUploadDraft}
        onOpenCreator={() => {
          setSelectedDraftForCreator(null);
          setCreatorOpen(true);
        }}
      />

      {/* API SETTINGS MODAL */}
      <ApiSettingsModal
        open={settingsOpen}
        hasServerKey={hasServerKey}
        vibeShellAccount={vibeShellAccount}
        onRefreshAccount={() => {
          refreshVibeShellAccount();
        }}
        onClose={() => setSettingsOpen(false)}
        onKeySaved={refreshHealth}
      />
    </div>
  );
}
