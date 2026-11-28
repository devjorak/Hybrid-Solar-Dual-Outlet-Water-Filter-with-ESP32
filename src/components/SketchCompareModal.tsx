import { X } from 'lucide-react';
import { COMPONENT_SPECS, ComponentId } from '../data/systemData';

interface SketchCompareModalProps {
  open: boolean;
  onClose: () => void;
  onJumpToComponent: (id: ComponentId) => void;
}

const SUBSYSTEM_ITEMS: { tag: string; id: ComponentId; engineered: string }[] = [
  {
    tag: 'Intake Screen',
    id: 'mesh',
    engineered: '100% open-top crowned 4 mm leaf guard + 400 µm 304 SS fine screen for maximum direct rainfall',
  },
  {
    tag: 'Solar Rain Slide',
    id: 'solar',
    engineered: '50W 18V solar panel tilted 24° beside the open drum rim so rain slides off the glass onto the 400 µm mesh',
  },
  {
    tag: 'Drum + V-Funnel',
    id: 'funnel',
    engineered: '208L HDPE drum with internal 35° V-funnel cone liner draining 100% of water to a center 3/4" brass tee',
  },
  {
    tag: 'Cylinder + Conical Skirt',
    id: 'cabinet',
    engineered: 'Ø0.84 m rolled cylindrical sheet-metal tower on 4" casters with a 24° 360° conical rain skirt (zero stagnant water)',
  },
  {
    tag: 'Non-Potable Outlet',
    id: 'utility-tap',
    engineered: 'Left brass tap w/ "NOT FOR DRINKING — WASHING ONLY" plate, drip tray & 20–50 µm pre-filter',
  },
  {
    tag: 'Multi-Stage Rail',
    id: 'filters',
    engineered: 'Slide-out quick-connect rail: 20–50 µm Pleated → 5 µm PP → CTO Carbon → 0.01 µm Inline UF membrane',
  },
  {
    tag: '12V Pressure Pump',
    id: 'pump',
    engineered: 'SEAFLO 21-Series 12V DC self-priming diaphragm pump (3.8–4.5 L/min, 5A inline pump fuse)',
  },
  {
    tag: 'ESP32 & Safety Interlock',
    id: 'smart-control',
    engineered: 'ESP32 (500 ms loop), YF-S201 flow, optical turbidity (>5.0 NTU shutoff), 2-Ch relay & 12V N/C solenoid',
  },
  {
    tag: 'Hybrid Solar-AC Power',
    id: 'power-bay',
    engineered: '12V battery, ZJW 12V 10A AC brick, 12V solar charge controller, 12V buck & 10A/5A inline fuses',
  },
  {
    tag: 'Potable Outlet',
    id: 'potable-tap',
    engineered: 'Right 304 stainless tap w/ "POTABLE WATER — SAFE FOR DRINKING" plate, drip tray & 5.0 NTU solenoid',
  },
];

export function SketchCompareModal({
  open,
  onClose,
  onJumpToComponent,
}: SketchCompareModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="thesis-specs-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="thesis-specs-title" className="text-lg font-bold text-slate-900">
              Thesis System Architecture &amp; Subsystem Index
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              STI College Legazpi BS CpE Thesis · Hybrid Solar–Grid Dual-Outlet Rainwater Filtration Station
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close thesis specifications"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          <div className="text-xs font-semibold text-slate-700 mb-3">
            Engineered Subsystems (click any row to inspect in 3D)
          </div>
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
            {SUBSYSTEM_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onJumpToComponent(item.id);
                  onClose();
                }}
                className="w-full text-left px-4 py-2.5 hover:bg-slate-50 transition-colors flex flex-col gap-0.5 cursor-pointer"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-xs font-mono-num font-semibold text-sky-700">
                    {item.tag}
                  </span>
                  <span className="text-xs font-medium text-slate-900">
                    {COMPONENT_SPECS[item.id].name}
                  </span>
                </div>
                <span className="text-xs text-slate-600">{item.engineered}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
