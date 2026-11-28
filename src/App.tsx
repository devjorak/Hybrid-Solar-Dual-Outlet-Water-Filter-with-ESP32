import { useCallback, useEffect, useState } from 'react';
import { BomView } from './components/BomView';
import { BlueprintView } from './components/BlueprintView';
import { BuildGuideView } from './components/BuildGuideView';
import { ControlDock } from './components/ControlDock';
import { SketchCompareModal } from './components/SketchCompareModal';
import { SimulationState, Viewport3D } from './components/Viewport3D';
import {
  CameraPresetId,
  COMPONENT_SPECS,
  ComponentId,
  PowerSourceMode,
} from './data/systemData';

type AppTab = 'model' | 'blueprint' | 'bom' | 'guide';

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'model', label: '3D Model' },
  { id: 'blueprint', label: 'Blueprint' },
  { id: 'bom', label: 'Parts List' },
  { id: 'guide', label: 'Build Guide' },
];

const POWER_CYCLE: PowerSourceMode[] = ['hybrid-solar', 'battery-only', 'ac-grid'];
const INTERIOR_IDS: ReadonlySet<ComponentId> = new Set([
  'filters',
  'pump',
  'smart-control',
  'power-bay',
]);

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('model');
  const [sketchModalOpen, setSketchModalOpen] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const [simState, setSimState] = useState<SimulationState>({
    exploded: 0,
    xray: true,
    coversOpen: false,
    utilityTapOpen: false,
    potableTapOpen: false,
    rainActive: false,
    sunlight: 80,
    waterLevel: 0.68,
    turbidityNtu: 1.2,
    powerMode: 'hybrid-solar',
    totalLiters: 248,
    cameraPreset: 'overview',
    cameraRequestNonce: 0,
    selectedComponent: null,
  });

  // Keyboard shortcut: 'H' toggles HUD dock on 3D view, 'Escape' closes inspector or modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        if (activeTab === 'model') {
          setDockCollapsed((prev) => !prev);
        }
      } else if (e.key === 'Escape') {
        if (sketchModalOpen) {
          setSketchModalOpen(false);
        } else {
          setSimState((prev) => ({ ...prev, selectedComponent: null }));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, sketchModalOpen]);

  const handleSelectCamera = useCallback((preset: CameraPresetId) => {
    setSimState((prev) => ({
      ...prev,
      cameraPreset: preset,
      coversOpen: preset === 'filters' ? true : prev.coversOpen,
      cameraRequestNonce: prev.cameraRequestNonce + 1,
    }));
  }, []);

  const handleSelectComponent = useCallback((id: ComponentId | null) => {
    setSimState((prev) => ({
      ...prev,
      selectedComponent: id,
    }));
  }, []);

  const handleJumpToComponent = useCallback((id: ComponentId) => {
    const spec = COMPONENT_SPECS[id];
    setActiveTab('model');
    setDockCollapsed(false);
    setSimState((prev) => ({
      ...prev,
      selectedComponent: id,
      coversOpen: INTERIOR_IDS.has(id) ? true : prev.coversOpen,
      cameraPreset: spec.cameraPreset,
      cameraRequestNonce: prev.cameraRequestNonce + 1,
    }));
  }, []);

  const handleWaterLevelStep = useCallback((delta: number) => {
    setSimState((prev) => {
      const next = Math.min(0.95, Math.max(0.02, prev.waterLevel + delta));
      if (Math.abs(next - prev.waterLevel) < 0.0001) return prev;
      return { ...prev, waterLevel: next };
    });
  }, []);

  const handleFilteredVolumeStep = useCallback((litersDelta: number) => {
    setSimState((prev) => ({
      ...prev,
      totalLiters: prev.totalLiters + litersDelta,
    }));
  }, []);

  const handleCyclePowerMode = useCallback(() => {
    setSimState((prev) => {
      const idx = POWER_CYCLE.indexOf(prev.powerMode);
      const nextMode = POWER_CYCLE[(idx + 1) % POWER_CYCLE.length];
      return { ...prev, powerMode: nextMode };
    });
  }, []);

  return (
    <div
      className={
        activeTab === 'model'
          ? 'h-screen overflow-hidden flex flex-col bg-[#f4f6f8] text-slate-900'
          : 'min-h-screen flex flex-col bg-[#f4f6f8] text-slate-900'
      }
    >
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-14 shrink-0 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => setActiveTab('model')}
          className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          SolarFilter 12V
        </button>

        {/* Zone 2: 4 clean single-line text navigation links */}
        <nav aria-label="Primary navigation" className="flex items-center gap-6 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'text-slate-950' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-slate-900" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA button */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => setSketchModalOpen(true)}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Thesis Specs
          </button>
        </div>
      </header>

      {/* Main Content */}
      {activeTab === 'model' ? (
        <main className="relative flex-1 min-h-0 w-full overflow-hidden">
          <Viewport3D
            simState={simState}
            onSelectComponent={handleSelectComponent}
            onWaterLevelStep={handleWaterLevelStep}
            onFilteredVolumeStep={handleFilteredVolumeStep}
          />

          {/* Quiet Top-Left Minimal Spec Header */}
          {!dockCollapsed && (
            <div className="pointer-events-none absolute top-4 left-6 z-20 max-w-lg">
              <h1 className="font-display text-lg font-bold tracking-tight text-slate-900">
                Outdoor Solar-AC Rainwater Dispenser Kiosk
              </h1>
              <p className="text-xs text-slate-600 mt-0.5">
                Open 400µm Mesh + Solar Rain Slide · Cylindrical Body with 360° Conical Rain Skirt
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Click &ldquo;Rain Test&rdquo; to watch rain enter the open mesh &amp; slide off the solar panel
              </p>
            </div>
          )}

          {/* Unified Collapsible Bottom Control Dock */}
          <ControlDock
            simState={simState}
            collapsed={dockCollapsed}
            onToggleCollapsed={() => setDockCollapsed((prev) => !prev)}
            onChangeExploded={(v) => setSimState((prev) => ({ ...prev, exploded: v }))}
            onToggleCoversOpen={() =>
              setSimState((prev) => ({ ...prev, coversOpen: !prev.coversOpen }))
            }
            onToggleXray={() => setSimState((prev) => ({ ...prev, xray: !prev.xray }))}
            onToggleUtilityTap={() =>
              setSimState((prev) => ({ ...prev, utilityTapOpen: !prev.utilityTapOpen }))
            }
            onTogglePotableTap={() =>
              setSimState((prev) => ({ ...prev, potableTapOpen: !prev.potableTapOpen }))
            }
            onToggleRain={() =>
              setSimState((prev) => ({ ...prev, rainActive: !prev.rainActive }))
            }
            onChangeTurbidity={(v) => setSimState((prev) => ({ ...prev, turbidityNtu: v }))}
            onCyclePowerMode={handleCyclePowerMode}
            onSelectCamera={handleSelectCamera}
            onClearSelected={() => handleSelectComponent(null)}
          />
        </main>
      ) : (
        <main className="flex-1 overflow-y-auto pb-16">
          {activeTab === 'blueprint' && (
            <BlueprintView
              selectedComponent={simState.selectedComponent}
              onSelectComponent={(id) => handleSelectComponent(id)}
            />
          )}
          {activeTab === 'bom' && <BomView />}
          {activeTab === 'guide' && <BuildGuideView />}
        </main>
      )}

      {/* Side-by-side Sketch & Thesis Reference Modal */}
      <SketchCompareModal
        open={sketchModalOpen}
        onClose={() => setSketchModalOpen(false)}
        onJumpToComponent={handleJumpToComponent}
      />
    </div>
  );
}
