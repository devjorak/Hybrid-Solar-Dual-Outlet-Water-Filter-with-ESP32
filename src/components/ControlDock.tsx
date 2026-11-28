import {
  ChevronDown,
  ChevronUp,
  CloudRain,
  DoorOpen,
  Droplets,
  Eye,
  Gauge,
  Layers,
  Plug,
  RotateCw,
  X,
  Zap,
} from 'lucide-react';
import {
  CAMERA_PRESETS,
  CameraPresetId,
  COMPONENT_SPECS,
  PowerSourceMode,
} from '../data/systemData';
import { SimulationState } from './Viewport3D';

interface ControlDockProps {
  simState: SimulationState;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onChangeExploded: (v: number) => void;
  onToggleCoversOpen: () => void;
  onToggleRearHatch: () => void;
  onChangeAcCord: (v: number) => void;
  onToggleXray: () => void;
  onToggleUtilityTap: () => void;
  onTogglePotableTap: () => void;
  onToggleRain: () => void;
  onToggleSolarRevolve: () => void;
  onChangeSolarAngle: (deg: number) => void;
  onChangeTurbidity: (v: number) => void;
  onCyclePowerMode: () => void;
  onSelectCamera: (preset: CameraPresetId) => void;
  onClearSelected: () => void;
}

const POWER_MODE_LABELS: Record<PowerSourceMode, string> = {
  'hybrid-solar': 'Hybrid Solar',
  'battery-only': '12V Battery',
  'ac-grid': '220V AC Brick',
};

export function ControlDock({
  simState,
  collapsed,
  onToggleCollapsed,
  onChangeExploded,
  onToggleCoversOpen,
  onToggleRearHatch,
  onChangeAcCord,
  onToggleXray,
  onToggleUtilityTap,
  onTogglePotableTap,
  onToggleRain,
  onToggleSolarRevolve,
  onChangeSolarAngle,
  onChangeTurbidity,
  onCyclePowerMode,
  onSelectCamera,
  onClearSelected,
}: ControlDockProps) {
  const selectedSpec = simState.selectedComponent
    ? COMPONENT_SPECS[simState.selectedComponent]
    : null;

  const waterLiters = Math.round(simState.waterLevel * 208);
  const ntuLimit = simState.ntuThreshold ?? 5.0;
  const turbidityShutoff = simState.turbidityNtu > ntuLimit;
  const potableFlowing =
    simState.potableTapOpen && simState.waterLevel > 0.025 && !turbidityShutoff;
  const flowLpm = potableFlowing ? '4.1' : '0.0';
  const filterAlert = simState.totalLiters >= 1000;

  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center w-[min(1020px,96vw)]">
      {/* Selected Component Readout Strip (only shown when user clicks a 3D part) */}
      {selectedSpec && !collapsed && (
        <div className="pointer-events-auto w-full mb-2.5 bg-[#ffffff]/96 border border-slate-200 rounded-xl px-4 py-3 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="text-[11px] text-slate-500">
                {selectedSpec.subsystem}
              </div>
              <div className="text-sm font-bold text-slate-900 mt-0.5">
                {selectedSpec.name}
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {selectedSpec.summary}
              </p>
            </div>
            <button
              type="button"
              onClick={onClearSelected}
              aria-label="Close component inspector"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3 pt-2.5 border-t border-slate-100">
            {selectedSpec.specs.map((sp) => (
              <div key={sp.label}>
                <div className="text-[11px] text-slate-500">{sp.label}</div>
                <div className="text-xs font-mono-num font-semibold text-slate-900 mt-0.5">
                  {sp.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Collapse / Expand Toggle Handle (Zero Viewport Occlusion Zen Mode) */}
      <button
        type="button"
        onClick={onToggleCollapsed}
        className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#ffffff]/95 border border-slate-200 text-[11px] font-medium text-slate-700 hover:text-slate-950 hover:bg-white shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        title="Press H to toggle controls"
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5" />
            Show Controls
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5" />
            Hide Controls
          </>
        )}
      </button>

      {/* Unified Horizontal Bottom Control Dock (solid high-opacity surface — zero backdrop-blur over WebGL) */}
      <div
        className={`pointer-events-auto w-full bg-[#ffffff]/96 border border-slate-200 rounded-xl shadow-md transition-all duration-200 ${
          collapsed
            ? 'opacity-0 translate-y-6 pointer-events-none h-0 overflow-hidden p-0 border-0'
            : 'opacity-100 translate-y-0 px-4 py-3'
        }`}
      >
        {/* Row 1: Camera Presets + Live ESP32 Telemetry (unboxed tabular text) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg overflow-x-auto">
            {CAMERA_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectCamera(preset.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  simState.cameraPreset === preset.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono-num text-slate-600 whitespace-nowrap">
            <span>
              Drum <strong className="text-slate-900">{waterLiters}L</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Clarity{' '}
              <strong className={turbidityShutoff ? 'text-red-700' : 'text-slate-900'}>
                {simState.turbidityNtu.toFixed(1)} NTU
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Flow <strong className="text-slate-900">{flowLpm} L/m</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Total <strong className="text-slate-900">{Math.round(simState.totalLiters)}L</strong>
            </span>
            {turbidityShutoff && (
              <>
                <span aria-hidden="true">·</span>
                <strong className="text-red-700 font-semibold">
                  SHUTOFF (&gt;{ntuLimit.toFixed(1)} NTU)
                </strong>
              </>
            )}
            {!turbidityShutoff && filterAlert && (
              <>
                <span aria-hidden="true">·</span>
                <strong className="text-amber-700 font-semibold">
                  FILTER SERVICE ≥1,000L
                </strong>
              </>
            )}
          </div>
        </div>

        {/* Row 2: Modular Door, Sliders (Explode & NTU Test), Power Mode & Faucet Controls */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 pt-2.5">
          {/* Sliders */}
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0">
              <Layers className="w-3.5 h-3.5 text-slate-500" />
              <span>Explode</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={simState.exploded}
                onChange={(e) => onChangeExploded(parseFloat(e.target.value))}
                className="studio-slider w-20"
                aria-label="Exploded view separation"
              />
            </label>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0">
              <Gauge className="w-3.5 h-3.5 text-slate-500" />
              <span>Turbidity</span>
              <input
                type="range"
                min={0.5}
                max={7.5}
                step={0.1}
                value={simState.turbidityNtu}
                onChange={(e) => onChangeTurbidity(parseFloat(e.target.value))}
                className="studio-slider w-16"
                aria-label="Simulate optical turbidity sensor NTU reading"
              />
            </label>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0">
              <RotateCw className="w-3.5 h-3.5 text-amber-600" />
              <span>Solar</span>
              <input
                type="range"
                min={0}
                max={360}
                step={1}
                value={Math.round(simState.solarAngle)}
                onChange={(e) => onChangeSolarAngle(parseFloat(e.target.value))}
                className="studio-slider w-16"
                aria-label="Manual solar panel azimuth angle around funnel umbrella"
              />
            </label>

            <label
              className={`flex items-center gap-2 text-xs font-medium whitespace-nowrap shrink-0 ${
                simState.rearHatchOpen ? 'text-slate-700' : 'text-slate-400'
              }`}
              title={
                simState.rearHatchOpen
                  ? 'Pull out or rewind the 5m retractable AC grid extension cord'
                  : 'Open AC Hatch first to pull out the 5m retractable cord'
              }
            >
              <Plug className="w-3.5 h-3.5 text-orange-600" />
              <span>
                Cord{' '}
                <strong className="font-mono-num">
                  {(simState.acCordExtended * 5).toFixed(1)}m
                </strong>
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                disabled={!simState.rearHatchOpen}
                value={simState.rearHatchOpen ? simState.acCordExtended : 0}
                onChange={(e) => onChangeAcCord(parseFloat(e.target.value))}
                className="studio-slider w-16 disabled:opacity-45 disabled:cursor-not-allowed"
                aria-label="Pull out or rewind 5 meter rear AC extension cord"
              />
            </label>
          </div>

          {/* Interactive Enclosure, Power & Hydraulic Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleCoversOpen}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                simState.coversOpen
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
              }`}
            >
              <DoorOpen className="w-3.5 h-3.5" />
              {simState.coversOpen ? 'Close Door' : 'Open Door'}
            </button>

            <button
              type="button"
              onClick={onToggleRearHatch}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                simState.rearHatchOpen
                  ? 'bg-orange-600 text-white border-orange-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
              }`}
              title="Open rear IP65 hatch to pull out or auto-rewind the 5m AC grid extension cord"
            >
              <Plug className="w-3.5 h-3.5" />
              {simState.rearHatchOpen ? 'Close AC Hatch' : 'AC Hatch'}
            </button>

            <button
              type="button"
              onClick={onToggleXray}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                simState.xray
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Cutaway
            </button>

            <button
              type="button"
              onClick={onToggleSolarRevolve}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                simState.solarAutoRevolve
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
              }`}
              title="Revolve 50W solar panel 360° around the funnel umbrella"
            >
              <RotateCw className="w-3.5 h-3.5" />
              Revolve 360°
            </button>

            <button
              type="button"
              onClick={onCyclePowerMode}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border bg-white text-slate-700 border-slate-200 hover:border-slate-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Cycle Hybrid Solar / 12V Battery / 220V AC Brick"
            >
              <Zap className="w-3.5 h-3.5 text-amber-600" />
              {POWER_MODE_LABELS[simState.powerMode]}
            </button>

            <button
              type="button"
              onClick={onToggleRain}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                simState.rainActive
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
              }`}
            >
              <CloudRain className="w-3.5 h-3.5" />
              Rain Test
            </button>

            <button
              type="button"
              onClick={onToggleUtilityTap}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                simState.utilityTapOpen
                  ? 'bg-sky-700 text-white border-sky-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
              }`}
            >
              <Droplets className="w-3.5 h-3.5" />
              Washing (L)
            </button>

            <button
              type="button"
              onClick={onTogglePotableTap}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                turbidityShutoff && simState.potableTapOpen
                  ? 'bg-red-700 text-white border-red-700'
                  : simState.potableTapOpen
                    ? 'bg-cyan-700 text-white border-cyan-700'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
              }`}
            >
              <Droplets className="w-3.5 h-3.5" />
              {turbidityShutoff && simState.potableTapOpen
                ? 'Solenoid Closed'
                : 'Potable (R)'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
