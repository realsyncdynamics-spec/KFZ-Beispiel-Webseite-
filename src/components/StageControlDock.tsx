import { Camera, ChevronDown, ChevronUp, RotateCw, Sun } from 'lucide-react';
import { useEffect } from 'react';
import type {
  CameraPreset,
  RimStyle,
  StageFinish,
  StageLighting,
  StageMode,
} from '../data/wickleinData';

interface StageControlDockProps {
  mode: StageMode;
  onModeChange: (mode: StageMode) => void;
  exploded: number;
  onExplodedChange: (value: number) => void;
  finish: StageFinish;
  onFinishChange: (finish: StageFinish) => void;
  rimStyle: RimStyle;
  onRimStyleChange: (style: RimStyle) => void;
  lighting: StageLighting;
  onLightingChange: (lighting: StageLighting) => void;
  cameraPreset: CameraPreset;
  onCameraPresetChange: (preset: CameraPreset) => void;
  autoRotate: boolean;
  onAutoRotateChange: (value: boolean) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const MODES: Array<{ id: StageMode; label: string }> = [
  { id: 'inspektion', label: 'Atelier' },
  { id: 'explosion', label: 'Explosion' },
  { id: 'achsvermessung', label: '3D-Achse' },
  { id: 'antrieb', label: 'Antrieb' },
];

const RIM_STYLES: Array<{ id: RimStyle; label: string }> = [
  { id: 'yspoke', label: 'Y-Speiche' },
  { id: 'turbine', label: 'Turbine' },
  { id: 'tiefbett', label: 'Tiefbett' },
];

const CAMERAS: Array<{ id: CameraPreset; label: string }> = [
  { id: 'atelier', label: 'Gesamt' },
  { id: 'bremse', label: 'Bremse' },
  { id: 'achse', label: 'Achse' },
  { id: 'getriebe', label: 'Getriebe' },
];

const FINISHES: Array<{ id: StageFinish; label: string; swatch: string }> = [
  { id: 'kupfer', label: 'Kupfer', swatch: '#D4581C' },
  { id: 'titan', label: 'Titan', swatch: '#9EA8B4' },
  { id: 'graphit', label: 'Graphit', swatch: '#3C434D' },
];

export function StageControlDock({
  mode,
  onModeChange,
  exploded,
  onExplodedChange,
  finish,
  onFinishChange,
  rimStyle,
  onRimStyleChange,
  lighting,
  onLightingChange,
  cameraPreset,
  onCameraPresetChange,
  autoRotate,
  onAutoRotateChange,
  collapsed,
  onToggleCollapse,
}: StageControlDockProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key === 'h' || e.key === 'H') {
        onToggleCollapse();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onToggleCollapse]);

  const activeCameraIndex = CAMERAS.findIndex((c) => c.id === cameraPreset);
  const activeCameraLabel = CAMERAS[activeCameraIndex]?.label ?? 'Gesamt';

  const cycleCamera = () => {
    const next = CAMERAS[(activeCameraIndex + 1) % CAMERAS.length];
    onCameraPresetChange(next.id);
  };

  return (
    <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 w-[min(860px,95vw)] pointer-events-none flex flex-col items-center">
      {/* Collapse / Expand toggle tab */}
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-expanded={!collapsed}
        className="pointer-events-auto mb-1 inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium text-[#D6D3CD] bg-[#12161B] border border-white/15 rounded hover:border-white/30 hover:text-[#F2EFE9] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E06D2B]"
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            <span>3D-Steuerung öffnen</span>
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Steuerung ausblenden</span>
          </>
        )}
      </button>

      {/* Ultra-compact, never-overflowing unified horizontal dock (solid surface over WebGL) */}
      <div
        className={`w-full transition-transform duration-200 ease-out ${
          collapsed
            ? 'translate-y-[140%] opacity-0 pointer-events-none'
            : 'translate-y-0 opacity-100 pointer-events-auto'
        }`}
        aria-hidden={collapsed}
      >
        <div className="bg-[#12161B] border border-white/15 rounded-lg px-2.5 py-2 shadow-2xl flex items-center justify-between gap-2.5 overflow-x-auto">
          {/* 1. Motion Mode Switcher */}
          <div className="flex items-center gap-0.5 p-0.5 bg-[#0B0D0F] rounded border border-white/8 shrink-0">
            {MODES.map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onModeChange(item.id)}
                  className={`px-2 py-1 text-xs font-medium rounded transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E06D2B] ${
                    active
                      ? 'bg-[#E06D2B] text-[#0B0D0F]'
                      : 'text-[#B0B6BE] hover:text-[#F2EFE9]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* 2. Forged Rim Design Switcher */}
          <div
            className="flex items-center gap-0.5 p-0.5 bg-[#0B0D0F] rounded border border-white/8 shrink-0"
            role="group"
            aria-label="Felgendesign wählen"
          >
            {RIM_STYLES.map((style) => {
              const active = rimStyle === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => onRimStyleChange(style.id)}
                  aria-pressed={active}
                  className={`px-2 py-1 text-xs font-medium rounded transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E06D2B] ${
                    active
                      ? 'bg-white/16 text-[#F2EFE9]'
                      : 'text-[#9CA3AF] hover:text-[#F2EFE9]'
                  }`}
                >
                  {style.label}
                </button>
              );
            })}
          </div>

          {/* 3. Exploded-View Slider */}
          <div className="flex items-center gap-2 min-w-[105px] max-w-[140px] flex-1">
            <input
              id="exploded-slider"
              type="range"
              min={0}
              max={100}
              value={Math.round(exploded * 100)}
              onChange={(e) => onExplodedChange(Number(e.target.value) / 100)}
              className="precision-slider w-full"
              aria-label="Explosionsansicht Zerlegung"
            />
            <span className="font-mono text-[11px] text-[#F2EFE9] tabular-nums w-8 text-right shrink-0">
              {Math.round(exploded * 100)}%
            </span>
          </div>

          {/* 4. Material Finish Swatches */}
          <div className="flex items-center gap-1 shrink-0" role="group" aria-label="Materialfinish">
            {FINISHES.map((item) => {
              const active = finish === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onFinishChange(item.id)}
                  title={item.label}
                  aria-label={`Finish ${item.label}`}
                  aria-pressed={active}
                  className={`w-6 h-6 rounded flex items-center justify-center border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E06D2B] ${
                    active ? 'border-[#F2EFE9]' : 'border-white/15 hover:border-white/40'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-sm block"
                    style={{ backgroundColor: item.swatch }}
                  />
                </button>
              );
            })}
          </div>

          {/* 5. Compact Camera Cycle + Lighting + Auto-Rotate */}
          <div className="flex items-center gap-1 border-l border-white/10 pl-2 shrink-0">
            <button
              type="button"
              onClick={cycleCamera}
              title="Kamerawinkel wechseln"
              className="px-2 py-1 text-xs font-medium text-[#D6D3CD] border border-white/12 rounded hover:border-white/30 hover:text-[#F2EFE9] transition-colors duration-150 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E06D2B]"
            >
              <Camera className="w-3.5 h-3.5 text-[#E06D2B]" aria-hidden="true" />
              <span>{activeCameraLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => onLightingChange(lighting === 'atelier' ? 'halle' : 'atelier')}
              aria-pressed={lighting === 'halle'}
              aria-label="Studiobeleuchtung umschalten"
              title={lighting === 'halle' ? 'Hallenlicht aktiv' : 'Atelier-Spot aktiv'}
              className={`p-1.5 rounded border transition-colors duration-150 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E06D2B] ${
                lighting === 'halle'
                  ? 'border-[#E06D2B]/60 text-[#F2EFE9] bg-[#E06D2B]/15'
                  : 'border-white/12 text-[#9CA3AF] hover:text-[#F2EFE9]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onAutoRotateChange(!autoRotate)}
              aria-pressed={autoRotate}
              aria-label="Automatische Drehung umschalten"
              title="Schwenk-Animation umschalten"
              className={`p-1.5 rounded border transition-colors duration-150 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E06D2B] ${
                autoRotate
                  ? 'border-[#E06D2B]/60 text-[#F2EFE9] bg-[#E06D2B]/15'
                  : 'border-white/12 text-[#9CA3AF] hover:text-[#F2EFE9]'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
