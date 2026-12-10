import React, { useState } from 'react';
import { RotateCcw, Sliders, Wind, Smile, X } from 'lucide-react';
import type { RigParams } from '../types/rig';
import { useI18n } from '../i18n/I18nContext';

interface ParamSidebarProps {
  params: RigParams;
  liveParams: RigParams;
  onParamChange: <K extends keyof RigParams>(key: K, value: RigParams[K]) => void;
  onResetParams: () => void;
  className?: string;
  onClose?: () => void;
}

type InspectorTab = 'face' | 'physics' | 'all';

interface FaderRowProps {
  label: string;
  paramCode: string;
  value: number;
  liveValue?: number;
  min: number;
  max: number;
  step: number;
  decimals?: number;
  warm?: boolean;
  onChange: (val: number) => void;
}

const FaderRow: React.FC<FaderRowProps> = ({
  label,
  paramCode,
  value,
  liveValue,
  min,
  max,
  step,
  decimals = 2,
  warm = false,
  onChange,
}) => {
  const displayVal = liveValue !== undefined ? liveValue : value;
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  const hasCenterZero = min < 0 && max > 0;
  const zeroPct = hasCenterZero ? ((0 - min) / (max - min)) * 100 : 0;
  const fillColor = warm ? '#E85D2A' : '#254EDB';

  const trackBg = hasCenterZero
    ? `linear-gradient(to right, #E5E0D7 0%, #E5E0D7 ${Math.min(zeroPct, pct)}%, ${fillColor} ${Math.min(
        zeroPct,
        pct
      )}%, ${fillColor} ${Math.max(zeroPct, pct)}%, #E5E0D7 ${Math.max(zeroPct, pct)}%, #E5E0D7 100%)`
    : `linear-gradient(to right, ${fillColor} 0%, ${fillColor} ${pct}%, #E5E0D7 ${pct}%, #E5E0D7 100%)`;

  return (
    <div className="py-1.5">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-baseline gap-1.5 min-w-0">
          <span className="text-[12px] font-medium text-[#2A2825] truncate">{label}</span>
          <span className="text-[9.5px] font-mono-num text-[#9B958B] truncate">{paramCode}</span>
        </div>
        <span className="font-mono-num text-[11px] font-medium text-[#1A1917] bg-[#F2EFE8] border border-[#E4DFD5] rounded px-1.5 py-0.5 min-w-[46px] text-right">
          {displayVal.toFixed(decimals)}
        </span>
      </div>
      <div className="relative flex items-center">
        {hasCenterZero && (
          <div
            className="pointer-events-none absolute top-1/2 -translate-y-1/2 w-[1px] h-2.5 bg-[#B8B1A5]"
            style={{ left: `${zeroPct}%` }}
          />
        )}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className={`atelier-slider ${warm ? 'atelier-slider-warm' : ''}`}
          style={{ background: trackBg }}
        />
      </div>
    </div>
  );
};

export const ParamSidebar: React.FC<ParamSidebarProps> = ({
  params,
  liveParams,
  onParamChange,
  onResetParams,
  className,
  onClose,
}) => {
  const [tab, setTab] = useState<InspectorTab>('all');
  const { t } = useI18n();

  const showFace = tab === 'face' || tab === 'all';
  const showPhysics = tab === 'physics' || tab === 'all';

  return (
    <aside
      className={
        className ||
        'w-[306px] shrink-0 h-full bg-[#FAF8F4] border-l border-[#E4DFD5] flex flex-col z-20'
      }
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#E4DFD5] bg-white/80 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Sliders className="w-3.5 h-3.5 text-[#254EDB] shrink-0" />
          <span className="text-[13px] font-semibold tracking-tight text-[#1A1917] truncate">
            {t('param.title')}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={onResetParams}
            className="inline-flex items-center gap-1 rounded-md border border-[#DFD9CE] bg-white hover:border-[#254EDB]/50 hover:text-[#254EDB] px-2.5 py-1 text-[11px] font-medium text-[#4C4843] transition cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            {t('param.reset')}
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={t('mobile.close')}
              className="p-1.5 rounded-md border border-[#DFD9CE] bg-white text-[#66615B] hover:text-[#1A1917] transition cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Clean Segmented Tabs */}
      <div className="px-3 pt-2.5 pb-2 border-b border-[#EAE5DC] bg-[#F5F2EB]">
        <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#E9E4DA] p-0.5">
          {[
            { id: 'all' as InspectorTab, label: t('param.tabAll') },
            { id: 'face' as InspectorTab, label: t('param.tabFace') },
            { id: 'physics' as InspectorTab, label: t('param.tabPhysics') },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`rounded-md py-1 text-[11px] font-medium transition cursor-pointer ${
                  active
                    ? 'bg-white text-[#1A1917] shadow-xs font-semibold'
                    : 'text-[#6D675F] hover:text-[#1A1917]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Parameter Cards */}
      <div className="flex-1 overflow-y-auto atelier-scroll p-3 space-y-3">
        {showFace && (
          <>
            <section className="rounded-xl border border-[#E5E0D6] bg-white p-3.5 shadow-[0_1px_2px_rgba(26,25,23,0.03)]">
              <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-[#F1EDE5]">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#254EDB] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#254EDB]" />
                  {t('param.secHead')}
                </h3>
                <span className="font-mono-num text-[10px] text-[#9E978D]">±30°</span>
              </div>
              <FaderRow
                label={t('param.angleX')}
                paramCode="AngleX"
                value={params.angleX}
                liveValue={liveParams.angleX}
                min={-30}
                max={30}
                step={0.1}
                decimals={1}
                onChange={(v) => onParamChange('angleX', v)}
              />
              <FaderRow
                label={t('param.angleY')}
                paramCode="AngleY"
                value={params.angleY}
                liveValue={liveParams.angleY}
                min={-30}
                max={30}
                step={0.1}
                decimals={1}
                onChange={(v) => onParamChange('angleY', v)}
              />
              <FaderRow
                label={t('param.angleZ')}
                paramCode="AngleZ"
                value={params.angleZ}
                liveValue={liveParams.angleZ}
                min={-30}
                max={30}
                step={0.1}
                decimals={1}
                onChange={(v) => onParamChange('angleZ', v)}
              />
            </section>

            <section className="rounded-xl border border-[#E5E0D6] bg-white p-3.5 shadow-[0_1px_2px_rgba(26,25,23,0.03)]">
              <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-[#F1EDE5]">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#0D9488] flex items-center gap-1.5">
                  <Smile className="w-3.5 h-3.5" />
                  {t('param.secFace')}
                </h3>
              </div>
              <FaderRow
                label={t('param.eyeLOpen')}
                paramCode="EyeL"
                value={params.eyeLOpen}
                liveValue={liveParams.eyeLOpen}
                min={0}
                max={1}
                step={0.01}
                onChange={(v) => onParamChange('eyeLOpen', v)}
              />
              <FaderRow
                label={t('param.eyeROpen')}
                paramCode="EyeR"
                value={params.eyeROpen}
                liveValue={liveParams.eyeROpen}
                min={0}
                max={1}
                step={0.01}
                onChange={(v) => onParamChange('eyeROpen', v)}
              />
              <FaderRow
                label={t('param.eyeBallX')}
                paramCode="EyeBallX"
                value={params.eyeBallX}
                liveValue={liveParams.eyeBallX}
                min={-1}
                max={1}
                step={0.01}
                onChange={(v) => onParamChange('eyeBallX', v)}
              />
              <FaderRow
                label={t('param.eyeBallY')}
                paramCode="EyeBallY"
                value={params.eyeBallY}
                liveValue={liveParams.eyeBallY}
                min={-1}
                max={1}
                step={0.01}
                onChange={(v) => onParamChange('eyeBallY', v)}
              />
              <FaderRow
                label={t('param.browY')}
                paramCode="BrowY"
                value={params.browY}
                liveValue={liveParams.browY}
                min={-1}
                max={1}
                step={0.01}
                onChange={(v) => onParamChange('browY', v)}
              />
              <FaderRow
                label={t('param.mouthOpenY')}
                paramCode="MouthY"
                value={params.mouthOpenY}
                liveValue={liveParams.mouthOpenY}
                min={0}
                max={1}
                step={0.01}
                onChange={(v) => onParamChange('mouthOpenY', v)}
              />
              <FaderRow
                label={t('param.cheekBlush')}
                paramCode="Cheek"
                value={params.cheekBlush}
                liveValue={liveParams.cheekBlush}
                min={0}
                max={1}
                step={0.01}
                warm
                onChange={(v) => onParamChange('cheekBlush', v)}
              />
            </section>
          </>
        )}

        {showPhysics && (
          <section className="rounded-xl border border-[#E5E0D6] bg-white p-3.5 shadow-[0_1px_2px_rgba(26,25,23,0.03)]">
            <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-[#F1EDE5]">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#E85D2A] flex items-center gap-1.5">
                <Wind className="w-3.5 h-3.5" />
                {t('param.secPhysics')}
              </h3>
            </div>
            <FaderRow
              label={t('param.bodyAngleX')}
              paramCode="BodyX"
              value={params.bodyAngleX}
              liveValue={liveParams.bodyAngleX}
              min={-10}
              max={10}
              step={0.1}
              decimals={1}
              warm
              onChange={(v) => onParamChange('bodyAngleX', v)}
            />
            <FaderRow
              label={t('param.bodyAngleZ')}
              paramCode="BodyZ"
              value={params.bodyAngleZ}
              liveValue={liveParams.bodyAngleZ}
              min={-10}
              max={10}
              step={0.1}
              decimals={1}
              warm
              onChange={(v) => onParamChange('bodyAngleZ', v)}
            />
            <FaderRow
              label={t('param.breath')}
              paramCode="Breath"
              value={params.breath}
              liveValue={liveParams.breath}
              min={0}
              max={1}
              step={0.01}
              warm
              onChange={(v) => onParamChange('breath', v)}
            />
            <FaderRow
              label={t('param.physicsStrength')}
              paramCode="PhysGain"
              value={params.physicsStrength}
              min={0}
              max={2}
              step={0.05}
              warm
              onChange={(v) => onParamChange('physicsStrength', v)}
            />
            <FaderRow
              label={t('param.bustPhysics')}
              paramCode="Bust"
              value={params.bustPhysics}
              min={0}
              max={1}
              step={0.05}
              warm
              onChange={(v) => onParamChange('bustPhysics', v)}
            />
            <FaderRow
              label={t('param.hairPhysics')}
              paramCode="HairPhys"
              value={params.hairPhysics}
              min={0}
              max={1}
              step={0.05}
              warm
              onChange={(v) => onParamChange('hairPhysics', v)}
            />
            <FaderRow
              label={t('param.wind')}
              paramCode="Wind"
              value={params.wind}
              min={0}
              max={2}
              step={0.05}
              warm
              onChange={(v) => onParamChange('wind', v)}
            />
          </section>
        )}
      </div>
    </aside>
  );
};
