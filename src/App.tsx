import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Box,
  Download,
  FileSpreadsheet,
  Presentation,
  Ruler,
  X,
} from 'lucide-react';
import {
  CameraPresetId,
  COMPONENT_SPECS,
  ComponentId,
  THESIS_INFO,
} from './data/systemData';
import { SimulationState, Viewport3D } from './components/Viewport3D';
import { ControlDock } from './components/ControlDock';
import { PresentationView } from './components/PresentationView';
import { IoTControllerView } from './components/IoTControllerView';
import { BlueprintView } from './components/BlueprintView';
import { BomView } from './components/BomView';
import { exportDefensePptx } from './utils/exportDefensePptx';

type AppTab = '3d' | 'deck' | 'iot' | 'blueprint' | 'budget';

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('3d');
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('overview');
  const [cameraTrigger, setCameraTrigger] = useState(0);
  const [selectedComponent, setSelectedComponent] = useState<ComponentId | null>(null);
  const [exportingPptx, setExportingPptx] = useState(false);

  const [sim, setSim] = useState<SimulationState>({
    rawLevel: 0.72,
    cleanLevel: 0.58,
    rainActive: false,
    filtrationActive: true,
    utilityTapOpen: false,
    doorsOpen: false,
    exploded: false,
    xray: false,
    turbidityNtu: 1.8,
    powerMode: 'solar',
    totalLiters: 158,
    batteryPct: 88,
  });

  const handleUpdateSim = useCallback((patch: Partial<SimulationState>) => {
    setSim((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSelectPreset = useCallback((preset: CameraPresetId) => {
    setCameraPreset(preset);
    setCameraTrigger((n) => n + 1);
  }, []);

  const handleJumpTo3D = useCallback(
    (preset: CameraPresetId, comp?: ComponentId, openDoors?: boolean) => {
      setActiveTab('3d');
      setCameraPreset(preset);
      setCameraTrigger((n) => n + 1);
      setSelectedComponent(comp ?? null);
      if (typeof openDoors === 'boolean') {
        setSim((prev) => ({ ...prev, doorsOpen: openDoors }));
      }
    },
    []
  );

  const handleDownloadPptx = async () => {
    setExportingPptx(true);
    try {
      await exportDefensePptx(sim);
    } finally {
      setExportingPptx(false);
    }
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSim((prev) => {
        let { rawLevel, cleanLevel, totalLiters, batteryPct } = prev;
        const isSafeClarity = prev.turbidityNtu <= THESIS_INFO.protocol.maxTurbidityNtu;

        if (prev.rainActive) {
          rawLevel = Math.min(0.96, rawLevel + 0.012);
        }

        if (prev.filtrationActive && isSafeClarity && rawLevel > 0.05 && cleanLevel < 0.96) {
          const transfer = 0.006;
          rawLevel = Math.max(0.04, rawLevel - transfer);
          cleanLevel = Math.min(0.96, cleanLevel + transfer);
          totalLiters = Math.min(1000, totalLiters + 0.27);
        }

        if (prev.utilityTapOpen && cleanLevel > 0.03) {
          cleanLevel = Math.max(0.02, cleanLevel - 0.011);
        }

        if (prev.powerMode === 'solar' && !prev.rainActive) {
          batteryPct = Math.min(100, batteryPct + 0.25);
        } else if (prev.powerMode === 'ac') {
          batteryPct = Math.min(100, batteryPct + 0.4);
        } else if (prev.filtrationActive && isSafeClarity) {
          batteryPct = Math.max(15, batteryPct - 0.18);
        }

        if (
          rawLevel === prev.rawLevel &&
          cleanLevel === prev.cleanLevel &&
          totalLiters === prev.totalLiters &&
          batteryPct === prev.batteryPct
        ) {
          return prev;
        }
        return { ...prev, rawLevel, cleanLevel, totalLiters, batteryPct };
      });
    }, 350);

    return () => window.clearInterval(timer);
  }, []);

  const inspectedSpec = selectedComponent ? COMPONENT_SPECS[selectedComponent] : null;
  const isTurbidAlert = sim.turbidityNtu > THESIS_INFO.protocol.maxTurbidityNtu;

  const navItems: { id: AppTab; label: string; icon: React.ElementType }[] = [
    { id: '3d', label: '3D Prototype', icon: Box },
    { id: 'deck', label: 'Defense Deck', icon: Presentation },
    { id: 'iot', label: 'IoT Monitor', icon: Activity },
    { id: 'blueprint', label: 'Blueprint', icon: Ruler },
    { id: 'budget', label: 'Budget & Plan', icon: FileSpreadsheet },
  ];

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-100 text-slate-900">
      <header className="z-30 flex h-14 shrink-0 items-center justify-between gap-6 border-b border-slate-200 bg-white px-5">
        <button
          onClick={() => setActiveTab('3d')}
          className="flex shrink-0 items-center gap-2.5 text-left"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 font-mono text-xs font-extrabold text-sky-400">
            RH
          </span>
          <div className="leading-none">
            <span className="block text-sm font-extrabold tracking-tight text-slate-900">
              {THESIS_INFO.shortName}
            </span>
            <span className="mt-0.5 hidden xl:block text-[10px] font-medium text-slate-500">
              Non-Potable Rainwater Collector · STI Legazpi
            </span>
          </div>
        </button>

        <nav className="flex items-center gap-6 overflow-x-auto no-scrollbar" aria-label="Primary">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex h-14 shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-semibold transition-colors ${
                  active ? 'text-sky-700' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-sky-600" />
                )}
              </button>
            );
          })}
        </nav>

        <button
          onClick={handleDownloadPptx}
          disabled={exportingPptx}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition-colors"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{exportingPptx ? 'Rendering .PPTX...' : 'Export .PPTX'}</span>
        </button>
      </header>

      <main className="relative flex-1 min-h-0 overflow-hidden">
        {activeTab === '3d' && (
          <div className="relative h-full w-full">
            <Viewport3D
              sim={sim}
              cameraPreset={cameraPreset}
              cameraTrigger={cameraTrigger}
              selectedComponent={selectedComponent}
              onSelectComponent={setSelectedComponent}
            />

            <div className="pointer-events-none absolute left-4 top-4 z-10 flex flex-col gap-2">
              <div className="pointer-events-auto inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50/95 px-3 py-1.5 text-[11px] font-bold text-amber-900 shadow-sm">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                <span>3-TIER VERTICAL TOWER · BLUE TARP CATCHER · WEATHERPROOF BOXES · SEPARATE 50W SOLAR</span>
              </div>

              {isTurbidAlert && (
                <div className="pointer-events-auto inline-flex items-center gap-2 rounded-lg border border-red-300 bg-red-600 px-3 py-1.5 text-[11px] font-bold text-white shadow-sm">
                  <span>FAIL-SAFE TRIGGERED: {sim.turbidityNtu.toFixed(1)} NTU &gt; 5.0 NTU · SOLENOID CLOSED</span>
                </div>
              )}
            </div>

            {inspectedSpec && (
              <aside className="absolute right-4 top-4 z-20 w-[min(92vw,340px)] max-h-[calc(100%-130px)] overflow-y-auto rounded-xl border border-slate-200 bg-white/95 p-4 shadow-xl">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-sky-700">
                      {inspectedSpec.figureRef} · {inspectedSpec.stage}
                    </p>
                    <h2 className="mt-1 text-sm font-bold text-slate-900 leading-snug">
                      {inspectedSpec.name}
                    </h2>
                  </div>
                  <button
                    onClick={() => setSelectedComponent(null)}
                    aria-label="Close inspector"
                    className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                  {inspectedSpec.summary}
                </p>

                <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                  <p className="font-mono text-[10px] font-bold uppercase text-slate-500">
                    Physical Material Look (PDF Match)
                  </p>
                  <p className="mt-1 text-[11px] text-slate-700 leading-relaxed">
                    {inspectedSpec.materialsLook}
                  </p>
                </div>

                <dl className="mt-3 divide-y divide-slate-100 text-xs">
                  {inspectedSpec.specs.map((row) => (
                    <div key={row.label} className="flex justify-between gap-3 py-2">
                      <dt className="font-medium text-slate-500">{row.label}</dt>
                      <dd className="text-right font-semibold text-slate-900">{row.value}</dd>
                    </div>
                  ))}
                </dl>

                <p className="mt-3 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500 leading-relaxed">
                  {inspectedSpec.notes}
                </p>
              </aside>
            )}

            <ControlDock
              sim={sim}
              onUpdateSim={handleUpdateSim}
              activePreset={cameraPreset}
              onSelectPreset={handleSelectPreset}
            />
          </div>
        )}

        {activeTab === 'deck' && (
          <PresentationView
            sim={sim}
            onJumpTo3D={handleJumpTo3D}
            onJumpToTab={(t) => setActiveTab(t)}
          />
        )}

        {activeTab === 'iot' && (
          <IoTControllerView sim={sim} onUpdateSim={handleUpdateSim} />
        )}

        {activeTab === 'blueprint' && <BlueprintView />}

        {activeTab === 'budget' && <BomView />}
      </main>
    </div>
  );
}

export default App;
