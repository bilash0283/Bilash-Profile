import {
  ChevronDown,
  ChevronUp,
  Layers,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  CAMERA_PRESETS,
  LIGHTING_MOODS,
  PORTFOLIO_PROJECTS,
  type CameraPresetId,
  type LightingMoodId,
} from '../data/portfolio';

interface BottomControlDockProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activeCamera: CameraPresetId;
  onSelectCamera: (id: CameraPresetId) => void;
  activeProjectId: string | null;
  onFocusProject: (id: string) => void;
  activeMood: LightingMoodId;
  onSelectMood: (id: LightingMoodId) => void;
  explodeValue: number;
  onChangeExplode: (val: number) => void;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
}

export function BottomControlDock({
  collapsed,
  onToggleCollapse,
  activeCamera,
  onSelectCamera,
  activeProjectId,
  onFocusProject,
  activeMood,
  onSelectMood,
  explodeValue,
  onChangeExplode,
  autoRotate,
  onToggleAutoRotate,
}: BottomControlDockProps) {
  return (
    <div
      className="fixed bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none"
      style={{ width: 'min(920px, 95vw)' }}
    >
      {/* Collapse / Expand Handle */}
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-label={collapsed ? 'Show 3D controls' : 'Hide 3D controls'}
        className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[34px] rounded-t-lg rounded-b-md bg-[#0b111e]/94 border border-white/12 text-xs font-medium text-slate-200 hover:text-white hover:border-white/25 transition-colors shadow-lg whitespace-nowrap"
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5 text-sky-400" />
            <span>Show Controls</span>
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5 text-sky-400" />
            <span>Hide Controls</span>
          </>
        )}
      </button>

      {/* Collapsible Unified Bottom Control Dock (Zero backdrop-filter over WebGL) */}
      <div
        className={`w-full transition-all duration-200 ease-out origin-bottom ${
          collapsed
            ? 'opacity-0 translate-y-4 pointer-events-none max-h-0 overflow-hidden'
            : 'opacity-100 translate-y-0 pointer-events-auto'
        }`}
      >
        <div className="w-full rounded-xl bg-[#0a0f1c]/94 border border-white/12 px-3 py-2.5 sm:px-4 sm:py-3 shadow-2xl flex flex-col gap-2.5">
          {/* Row 1: Camera Presets + Lighting Mood + Orbit/Explode */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Camera View Presets */}
            <div className="flex items-center gap-1 overflow-x-auto max-w-full pb-0.5 sm:pb-0">
              {CAMERA_PRESETS.map((preset) => {
                const isActive = activeCamera === preset.id && !activeProjectId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectCamera(preset.id)}
                    className={`px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-sky-400 text-slate-950 font-semibold'
                        : 'bg-white/6 text-slate-300 hover:bg-white/12 hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Right Controls: Explode Slider, Mood Swatches, Auto-Orbit */}
            <div className="flex items-center gap-3 flex-wrap">
              {/* Exploded Rig Slider */}
              <label className="flex items-center gap-2 text-xs text-slate-300 whitespace-nowrap">
                <Layers className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span className="hidden sm:inline">Explode Rig</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(explodeValue * 100)}
                  onChange={(e) => onChangeExplode(Number(e.target.value) / 100)}
                  aria-label="Explode workstation rig"
                  className="studio-slider w-20 sm:w-24"
                />
                <span className="font-mono-tech text-[11px] text-slate-400 w-8 text-right tabular-nums">
                  {Math.round(explodeValue * 100)}%
                </span>
              </label>

              {/* Static Lighting Mood Swatches */}
              <div className="flex items-center gap-1.5 pl-2 border-l border-white/10">
                {LIGHTING_MOODS.map((mood) => {
                  const selected = activeMood === mood.id;
                  return (
                    <button
                      key={mood.id}
                      type="button"
                      onClick={() => onSelectMood(mood.id)}
                      title={mood.label}
                      aria-label={`Set lighting mood to ${mood.label}`}
                      className={`w-6 h-6 rounded-md border flex items-center justify-center transition-transform ${
                        selected
                          ? 'border-white scale-110'
                          : 'border-white/20 hover:border-white/50'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-sm"
                        style={{ backgroundColor: mood.swatch }}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Auto-Orbit Toggle & Reset */}
              <button
                type="button"
                onClick={onToggleAutoRotate}
                aria-label={autoRotate ? 'Pause auto orbit' : 'Resume auto orbit'}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[32px] rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  autoRotate
                    ? 'bg-white/10 border-white/20 text-white'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {autoRotate ? (
                  <>
                    <Pause className="w-3 h-3 text-sky-400" />
                    <span>Orbit</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3" />
                    <span>Orbit</span>
                  </>
                )}
              </button>

              {activeProjectId && (
                <button
                  type="button"
                  onClick={() => onSelectCamera('overview')}
                  aria-label="Reset camera to studio overview"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[32px] rounded-lg text-xs font-medium bg-white/6 text-slate-200 hover:bg-white/12 transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Row 2: Direct Fly-To 3D Website Monolith Bar */}
          <div className="pt-2 border-t border-white/8 flex items-center gap-1.5 overflow-x-auto">
            <span className="text-[11px] font-medium text-slate-400 whitespace-nowrap shrink-0 pr-1.5">
              3D Sites
            </span>
            {PORTFOLIO_PROJECTS.map((proj) => {
              const focused = activeProjectId === proj.id;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => onFocusProject(proj.id)}
                  className={`inline-flex items-center gap-2 px-2.5 py-1.5 min-h-[34px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                    focused
                      ? 'bg-white/14 border-white/30 text-white'
                      : 'bg-white/4 border-white/8 text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-xs shrink-0"
                    style={{ backgroundColor: proj.accentHex }}
                  />
                  <span>{proj.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
