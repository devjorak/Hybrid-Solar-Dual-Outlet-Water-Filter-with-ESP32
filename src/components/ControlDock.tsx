import React, { useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  CloudRain,
  DoorOpen,
  Droplets,
  Eye,
  Layers,
  Power,
  ShieldAlert,
} from 'lucide-react';
import { CAMERA_PRESETS, CameraPresetId } from '../data/systemData';
import { SimulationState } from './Viewport3D';

interface ControlDockProps {
  sim: SimulationState;
  onUpdateSim: (patch: Partial<SimulationState>) => void;
  activePreset: CameraPresetId;
  onSelectPreset: (preset: CameraPresetId) => void;
}

export const ControlDock: React.FC<ControlDockProps> = ({
  sim,
  onUpdateSim,
  activePreset,
  onSelectPreset,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const isTurbid = sim.turbidityNtu > 5.0;

  return (
    <div className="pointer-events-auto absolute bottom-4 left-1/2 z-20 w-[min(95vw,890px)] -translate-x-1/2 rounded-xl border border-slate-200 bg-white/95 shadow-lg">
      {/* Camera Preset Strip */}
      <div className="flex items-center justify-between gap-3 px-3.5 py-2 border-b border-slate-100">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <Camera className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((id) => (
            <button
              key={id}
              onClick={() => {
                onSelectPreset(id);
                if (id === 'interior' || id === 'filters' || id === 'power') {
                  onUpdateSim({ doorsOpen: true });
                }
              }}
              className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                activePreset === id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {CAMERA_PRESETS[id].label}
            </button>
          ))}
        </div>

        <button
          onClick={() => setCollapsed((c) => !c)}
          className="flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        >
          {collapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          <span>{collapsed ? 'Controls' : 'Hide'}</span>
        </button>
      </div>

      {/* Operation & Inspection Controls */}
      {!collapsed && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => onUpdateSim({ rainActive: !sim.rainActive })}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                sim.rainActive
                  ? 'border-sky-600 bg-sky-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <CloudRain className="h-3.5 w-3.5" />
              <span>Rain Intake</span>
            </button>

            <button
              onClick={() => onUpdateSim({ filtrationActive: !sim.filtrationActive })}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                sim.filtrationActive && !isTurbid
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Power className="h-3.5 w-3.5" />
              <span>SEAFLO Pump</span>
            </button>

            <button
              onClick={() => onUpdateSim({ utilityTapOpen: !sim.utilityTapOpen })}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                sim.utilityTapOpen
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Droplets className="h-3.5 w-3.5" />
              <span>Bucket Tap</span>
            </button>

            <button
              onClick={() => onUpdateSim({ turbidityNtu: isTurbid ? 1.8 : 6.4 })}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                isTurbid
                  ? 'border-red-600 bg-red-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>{isTurbid ? 'Shutoff: 6.4 NTU' : 'Test >5 NTU'}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onUpdateSim({ doorsOpen: !sim.doorsOpen })}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                sim.doorsOpen
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              <DoorOpen className="h-3.5 w-3.5" />
              <span>{sim.doorsOpen ? 'Close Doors' : 'Open Cabinet'}</span>
            </button>

            <button
              onClick={() => onUpdateSim({ xray: !sim.xray })}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                sim.xray
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>X-Ray</span>
            </button>

            <button
              onClick={() => onUpdateSim({ exploded: !sim.exploded })}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                sim.exploded
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Explode</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
