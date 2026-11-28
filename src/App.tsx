import { useCallback, useEffect, useRef, useState } from 'react';
import { BomView } from './components/BomView';
import { BlueprintView } from './components/BlueprintView';
import { BuildGuideView } from './components/BuildGuideView';
import { ControlDock } from './components/ControlDock';
import {
  IoTControllerView,
  IoTEventEntry,
  TelemetrySample,
} from './components/IoTControllerView';
import { SketchCompareModal } from './components/SketchCompareModal';
import { SimulationState, Viewport3D } from './components/Viewport3D';
import {
  CameraPresetId,
  COMPONENT_SPECS,
  ComponentId,
  PowerSourceMode,
} from './data/systemData';

type AppTab = 'controller' | 'model' | 'blueprint' | 'bom' | 'guide';

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'controller', label: 'IoT Controller' },
  { id: 'model', label: '3D Prototype' },
  { id: 'blueprint', label: 'Blueprint' },
  { id: 'bom', label: 'Parts List' },
  { id: 'guide', label: 'Build Guide' },
];

const POWER_CYCLE: PowerSourceMode[] = ['hybrid-solar', 'battery-only', 'ac-grid'];
const INTERIOR_IDS: ReadonlySet<ComponentId> = new Set([
  'filters',
  'reserve-jug',
  'pump',
  'smart-control',
  'power-bay',
  'ac-reel',
]);

function nowTimeStr(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function buildInitialHistory(): TelemetrySample[] {
  const base = [1.1, 1.2, 1.2, 1.3, 1.2, 1.1, 1.2, 1.2];
  return base.map((ntu, i) => ({
    time: `T-${(base.length - i) * 2}s`,
    ntu,
    flowLpm: 0,
  }));
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('controller');
  const [specsModalOpen, setSpecsModalOpen] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const [simState, setSimState] = useState<SimulationState>({
    exploded: 0,
    xray: true,
    coversOpen: false,
    rearHatchOpen: false,
    acCordExtended: 0,
    utilityTapOpen: false,
    potableTapOpen: false,
    rainActive: false,
    sunlight: 80,
    solarAngle: 0,
    solarAutoRevolve: true,
    waterLevel: 0.68,
    turbidityNtu: 1.2,
    ntuThreshold: 5.0,
    powerMode: 'hybrid-solar',
    totalLiters: 248,
    cameraPreset: 'overview',
    cameraRequestNonce: 0,
    selectedComponent: null,
  });

  const [eventLog, setEventLog] = useState<IoTEventEntry[]>(() => [
    {
      id: 'init-1',
      time: nowTimeStr(),
      category: 'Hardware',
      message: 'Controller initialized in Prototype Sync mode (PNSDW limit 5.0 NTU)',
    },
  ]);

  const [telemetryHistory, setTelemetryHistory] = useState<TelemetrySample[]>(buildInitialHistory);
  const prevShutoffRef = useRef(false);

  const appendEvent = useCallback((category: IoTEventEntry['category'], message: string) => {
    setEventLog((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        time: nowTimeStr(),
        category,
        message,
      },
      ...prev.slice(0, 39),
    ]);
  }, []);

  // Track automatic safety shutoff transitions in the event log
  useEffect(() => {
    const limit = simState.ntuThreshold ?? 5.0;
    const isShutoff = simState.turbidityNtu > limit;
    if (isShutoff && !prevShutoffRef.current) {
      appendEvent(
        'Safety',
        `Automated shutoff tripped — turbidity ${simState.turbidityNtu.toFixed(1)} NTU exceeded ${limit.toFixed(1)} NTU`,
      );
    } else if (!isShutoff && prevShutoffRef.current) {
      appendEvent(
        'Safety',
        `Clarity restored (${simState.turbidityNtu.toFixed(1)} NTU) — potable relay interlock cleared`,
      );
    }
    prevShutoffRef.current = isShutoff;
  }, [appendEvent, simState.ntuThreshold, simState.turbidityNtu]);

  // Live telemetry sampling + hydraulic simulation tick when on non-3D tabs (so IoT Controller updates smoothly)
  const simRef = useRef(simState);
  simRef.current = simState;

  useEffect(() => {
    const timer = window.setInterval(() => {
      const st = simRef.current;
      const limit = st.ntuThreshold ?? 5.0;
      const hasWater = st.waterLevel > 0.025;
      const shutoff = st.turbidityNtu > limit;
      const potableActive = st.potableTapOpen && hasWater && !shutoff;
      const utilityActive = st.utilityTapOpen && hasWater;
      const currentFlow = potableActive ? 4.1 : 0.0;

      setTelemetryHistory((prev) => [
        ...prev.slice(-23),
        {
          time: nowTimeStr(),
          ntu: st.turbidityNtu,
          flowLpm: currentFlow,
        },
      ]);

      // Advance simulated drum water & NVS total liters while viewing IoT Controller (Viewport3D ticks when activeTab === 'model')
      if (activeTab !== 'model') {
        let deltaWater = 0;
        let litersDelta = 0;
        if (st.rainActive) deltaWater += 0.02;
        if (utilityActive) deltaWater -= 0.012;
        if (potableActive) {
          deltaWater -= 0.01;
          litersDelta = 0.5;
        }
        if (deltaWater !== 0 || litersDelta !== 0) {
          setSimState((prev) => ({
            ...prev,
            waterLevel: Math.min(0.95, Math.max(0.02, prev.waterLevel + deltaWater)),
            totalLiters: prev.totalLiters + litersDelta,
          }));
        }
      }
    }, 1500);
    return () => window.clearInterval(timer);
  }, [activeTab]);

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
        if (specsModalOpen) {
          setSpecsModalOpen(false);
        } else {
          setSimState((prev) => ({ ...prev, selectedComponent: null }));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, specsModalOpen]);

  const handleSelectCamera = useCallback((preset: CameraPresetId) => {
    setSimState((prev) => ({
      ...prev,
      cameraPreset: preset,
      coversOpen: preset === 'filters' ? true : prev.coversOpen,
      rearHatchOpen: preset === 'rear-cord' ? true : prev.rearHatchOpen,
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
      coversOpen: INTERIOR_IDS.has(id) && id !== 'ac-reel' ? true : prev.coversOpen,
      rearHatchOpen: id === 'ac-reel' ? true : prev.rearHatchOpen,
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

  const handleTogglePotableTap = useCallback(() => {
    setSimState((prev) => {
      const next = !prev.potableTapOpen;
      appendEvent(
        'Actuator',
        next
          ? 'Potable Relay Ch.1 (SEAFLO pump) & Ch.2 (12V N/C solenoid) energized'
          : 'Potable Relay Ch.1 & Ch.2 de-energized',
      );
      return { ...prev, potableTapOpen: next };
    });
  }, [appendEvent]);

  const handleToggleUtilityTap = useCallback(() => {
    setSimState((prev) => {
      const next = !prev.utilityTapOpen;
      appendEvent(
        'Actuator',
        next ? 'Non-potable utility outlet opened (gravity)' : 'Non-potable utility outlet closed',
      );
      return { ...prev, utilityTapOpen: next };
    });
  }, [appendEvent]);

  const handleToggleRain = useCallback(() => {
    setSimState((prev) => {
      const next = !prev.rainActive;
      appendEvent(
        'Actuator',
        next ? 'Rainwater intake simulation started' : 'Rainwater intake simulation stopped',
      );
      return { ...prev, rainActive: next };
    });
  }, [appendEvent]);

  const handleSetPowerMode = useCallback(
    (mode: PowerSourceMode) => {
      setSimState((prev) => {
        if (prev.powerMode === mode) return prev;
        appendEvent('Power', `Hybrid 12V power bus switched to ${mode}`);
        return { ...prev, powerMode: mode };
      });
    },
    [appendEvent],
  );

  const handleCyclePowerMode = useCallback(() => {
    setSimState((prev) => {
      const idx = POWER_CYCLE.indexOf(prev.powerMode);
      const nextMode = POWER_CYCLE[(idx + 1) % POWER_CYCLE.length];
      appendEvent('Power', `Hybrid 12V power bus switched to ${nextMode}`);
      return { ...prev, powerMode: nextMode };
    });
  }, [appendEvent]);

  const handleEmergencyStop = useCallback(() => {
    setSimState((prev) => ({
      ...prev,
      potableTapOpen: false,
      utilityTapOpen: false,
    }));
    appendEvent('Safety', 'Emergency Shutoff pressed — pump & solenoid relays de-energized');
  }, [appendEvent]);

  const handleResetFilterCounter = useCallback(() => {
    setSimState((prev) => ({ ...prev, totalLiters: 0 }));
    appendEvent('Hardware', 'ESP32 NVS filter life counter reset to 0 L');
  }, [appendEvent]);

  const handleRefillDrum = useCallback(() => {
    setSimState((prev) => ({ ...prev, waterLevel: 0.85 }));
    appendEvent('Actuator', '208L HDPE drum level set to 85% (177 L)');
  }, [appendEvent]);

  const handleSyncFromHardware = useCallback((patch: Partial<SimulationState>) => {
    setSimState((prev) => ({ ...prev, ...patch }));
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
          onClick={() => setActiveTab('controller')}
          className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          SolarFilter 12V
        </button>

        {/* Zone 2: 5 clean single-line text navigation links */}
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
            onClick={() => setSpecsModalOpen(true)}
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
                3D Physical Prototype · Synced to IoT Controller
              </h1>
              <p className="text-xs text-slate-600 mt-0.5">
                Ø1.56m Funnel Umbrella · 360° Revolving Solar · 20L Blackout Jug · Rear 5m AC Cord Reel
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Controls toggled in IoT Controller mirror live on this 3D model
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
            onToggleRearHatch={() =>
              setSimState((prev) => {
                const nextOpen = !prev.rearHatchOpen;
                appendEvent(
                  'Hardware',
                  nextOpen
                    ? 'Rear IP65 AC cord hatch opened — 5m retractable reel accessible'
                    : 'Rear AC cord auto-rewound inside reel and IP65 hatch latched shut',
                );
                return {
                  ...prev,
                  rearHatchOpen: nextOpen,
                  acCordExtended: nextOpen ? prev.acCordExtended : 0,
                  cameraPreset: nextOpen ? 'rear-cord' : prev.cameraPreset,
                  cameraRequestNonce: nextOpen
                    ? prev.cameraRequestNonce + 1
                    : prev.cameraRequestNonce,
                };
              })
            }
            onChangeAcCord={(v) =>
              setSimState((prev) => ({
                ...prev,
                rearHatchOpen: v > 0 ? true : prev.rearHatchOpen,
                acCordExtended: v,
              }))
            }
            onToggleXray={() => setSimState((prev) => ({ ...prev, xray: !prev.xray }))}
            onToggleUtilityTap={handleToggleUtilityTap}
            onTogglePotableTap={handleTogglePotableTap}
            onToggleRain={handleToggleRain}
            onToggleSolarRevolve={() =>
              setSimState((prev) => ({ ...prev, solarAutoRevolve: !prev.solarAutoRevolve }))
            }
            onChangeSolarAngle={(deg) =>
              setSimState((prev) => ({
                ...prev,
                solarAutoRevolve: false,
                solarAngle: deg,
              }))
            }
            onChangeTurbidity={(v) => setSimState((prev) => ({ ...prev, turbidityNtu: v }))}
            onCyclePowerMode={handleCyclePowerMode}
            onSelectCamera={handleSelectCamera}
            onClearSelected={() => handleSelectComponent(null)}
          />
        </main>
      ) : (
        <main className="flex-1 flex flex-col overflow-y-auto">
          <div className="flex-1 pb-12">
            {activeTab === 'controller' && (
              <IoTControllerView
                simState={simState}
                ntuThreshold={simState.ntuThreshold ?? 5.0}
                eventLog={eventLog}
                telemetryHistory={telemetryHistory}
                onChangeTurbidity={(v) => setSimState((prev) => ({ ...prev, turbidityNtu: v }))}
                onChangeNtuThreshold={(limit) =>
                  setSimState((prev) => ({ ...prev, ntuThreshold: limit }))
                }
                onTogglePotableTap={handleTogglePotableTap}
                onToggleUtilityTap={handleToggleUtilityTap}
                onToggleRain={handleToggleRain}
                onSetPowerMode={handleSetPowerMode}
                onRefillDrum={handleRefillDrum}
                onResetFilterCounter={handleResetFilterCounter}
                onEmergencyStop={handleEmergencyStop}
                onClearLog={() => setEventLog([])}
                onLogEvent={appendEvent}
                onOpenPrototype={() => setActiveTab('model')}
                onSyncFromHardware={handleSyncFromHardware}
              />
            )}
            {activeTab === 'blueprint' && (
              <BlueprintView
                selectedComponent={simState.selectedComponent}
                onSelectComponent={(id) => handleSelectComponent(id)}
              />
            )}
            {activeTab === 'bom' && <BomView />}
            {activeTab === 'guide' && <BuildGuideView />}
          </div>

          <footer className="border-t border-slate-200 bg-white px-6 py-4 text-xs text-slate-500">
            <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-4">
              <span>
                SolarFilter 12V · Hybrid Solar–Grid Dual-Outlet Rainwater Harvesting &amp; Filtration Station
              </span>
              <span>STI College Legazpi BS CpE Thesis · Barangay 25 - Lapu-Lapu</span>
            </div>
          </footer>
        </main>
      )}

      {/* Thesis Subsystem Index Modal */}
      <SketchCompareModal
        open={specsModalOpen}
        onClose={() => setSpecsModalOpen(false)}
        onJumpToComponent={handleJumpToComponent}
      />
    </div>
  );
}
