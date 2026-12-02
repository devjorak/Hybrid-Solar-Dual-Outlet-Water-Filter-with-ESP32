import React, { useState } from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  CloudRain,
  Droplets,
  PlugZap,
  Power,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Wifi,
} from 'lucide-react';
import { SimulationState } from './Viewport3D';
import { THESIS_INFO } from '../data/systemData';

interface IoTControllerViewProps {
  sim: SimulationState;
  onUpdateSim: (patch: Partial<SimulationState>) => void;
}

export const IoTControllerView: React.FC<IoTControllerViewProps> = ({ sim, onUpdateSim }) => {
  const [endpointUrl, setEndpointUrl] = useState('http://192.168.4.1/api/telemetry');
  const [bridgeStatus, setBridgeStatus] = useState<'sim' | 'testing' | 'unreachable'>('sim');

  const isTurbidAlert = sim.turbidityNtu > THESIS_INFO.protocol.maxTurbidityNtu;
  const pumpRunning = sim.filtrationActive && !isTurbidAlert && sim.rawLevel > 0.04;
  const flowLpm = pumpRunning ? 2.4 : 0.0;
  const remLiters = Math.max(0, Math.round(THESIS_INFO.protocol.filterLimitLiters - sim.totalLiters));
  const needsMaintenance = remLiters <= 50;
  const rawLiters = (sim.rawLevel * 45).toFixed(1);
  const cleanLiters = (sim.cleanLevel * 45).toFixed(1);

  const testEsp32Bridge = async () => {
    setBridgeStatus('testing');
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 2000);
      const res = await fetch(endpointUrl, { signal: ctrl.signal });
      clearTimeout(t);
      if (res.ok) {
        setBridgeStatus('sim');
        return;
      }
      setBridgeStatus('unreachable');
    } catch {
      setBridgeStatus('unreachable');
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-slate-50 px-5 py-6 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header + Non-Potable Notice */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-sky-700">
              ESP32-WROOM-32 Digital Twin &amp; Hardware Bridge
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Smart Monitoring &amp; Automated Solenoid Control
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Real-time simulation synced directly with the 3D prototype, 16×2 I2C LCD display, and Defense Deck.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>NON-POTABLE DOMESTIC WATER ONLY (≤ 5.0 NTU)</span>
          </div>
        </div>

        {/* Top Row: Live 16x2 Blue LCD Mirror + 4 Key KPIs */}
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Authentic Fig. 5 Blue-Backlit 16x2 I2C LCD */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-900 p-5 text-white flex flex-col justify-between">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>FIG. 5 · 16×2 I2C LCD LIVE MIRROR</span>
              <span>ESP32 NVS ACTIVE</span>
            </div>
            <div
              className={`mt-3 rounded-lg border-4 border-slate-700 px-4 py-4 font-mono text-lg sm:text-xl font-bold tracking-widest shadow-inner transition-colors ${
                isTurbidAlert ? 'bg-red-800 text-red-50' : 'bg-blue-700 text-sky-50'
              }`}
            >
              <div className="whitespace-pre">
                {`NTU:${sim.turbidityNtu.toFixed(1).padEnd(4)} Q:${flowLpm.toFixed(1)}L`}
              </div>
              <div className="mt-1 whitespace-pre">
                {isTurbidAlert
                  ? 'ALERT:>5NTU SHUT'
                  : needsMaintenance
                    ? `MAINT! REM:${String(remLiters).padStart(3)}L`
                    : `REM:${String(remLiters).padStart(4)}L ${pumpRunning ? 'ON ' : 'RDY'}`}
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-slate-300">
              <span>12V N/C Solenoid (Fig. 14):</span>
              <span className={`font-mono font-bold ${isTurbidAlert ? 'text-red-400' : 'text-emerald-400'}`}>
                {isTurbidAlert ? 'DE-ENERGIZED (CLOSED)' : pumpRunning ? 'ENERGIZED (OPEN)' : 'STANDBY (CLOSED)'}
              </span>
            </div>
          </div>

          {/* 4 Live Sensor KPIs */}
          <div className="lg:col-span-7 grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Optical Turbidity (Fig. 13)</span>
                {isTurbidAlert ? (
                  <ShieldAlert className="h-4 w-4 text-red-600" />
                ) : (
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                )}
              </div>
              <p
                className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
                  isTurbidAlert ? 'text-red-600' : 'text-slate-900'
                }`}
              >
                {sim.turbidityNtu.toFixed(1)} NTU
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {isTurbidAlert ? 'Exceeds 5.0 NTU — Tank 2 blocked' : 'Within ≤ 5.0 NTU clarity benchmark'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">YF-S201 Flow Rate (Fig. 12)</span>
                <Droplets className="h-4 w-4 text-sky-600" />
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                {flowLpm.toFixed(1)} L/min
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Total filtered: <span className="font-mono font-semibold">{sim.totalLiters.toFixed(1)} L</span>
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Filter Remaining (1,000 L)</span>
                <button
                  onClick={() => onUpdateSim({ totalLiters: 0 })}
                  className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
                  title="Reset NVS filter counter after cartridge replacement"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>
              <p
                className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
                  needsMaintenance ? 'text-amber-600' : 'text-slate-900'
                }`}
              >
                {remLiters} L
              </p>
              <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full transition-all ${needsMaintenance ? 'bg-amber-500' : 'bg-sky-600'}`}
                  style={{ width: `${(remLiters / 1000) * 100}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Motolite 12V 12Ah (Fig. 8)</span>
                <BatteryCharging className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                {Math.round(sim.batteryPct)}%
              </p>
              <p className="mt-1 text-xs text-slate-500 font-mono">
                {(11.8 + (sim.batteryPct / 100) * 1.1).toFixed(2)} V · Mode: {sim.powerMode.toUpperCase()}
              </p>
            </div>
          </div>
        </div>

        {/* Controls Grid: Two 45L Barrels + Actuators + Hybrid Power */}
        <div className="grid gap-5 lg:grid-cols-3">
          {/* Two 45L Barrel Levels (Fig. 19) */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Two-Tank 45L Storage (Fig. 19)</h2>

            <div>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-700">Tank 1 · Raw Rainwater Barrel</span>
                <span className="font-mono tabular-nums text-sky-700">{rawLiters} / 45.0 L</span>
              </div>
              <div className="mt-1.5 h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-sky-500 transition-all"
                  style={{ width: `${Math.round(sim.rawLevel * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-700">Tank 2 · Filtered Non-Potable</span>
                <span className="font-mono tabular-nums text-teal-700">{cleanLiters} / 45.0 L</span>
              </div>
              <div className="mt-1.5 h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-teal-600 transition-all"
                  style={{ width: `${Math.round(sim.cleanLevel * 100)}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => onUpdateSim({ rainActive: !sim.rainActive })}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                  sim.rainActive
                    ? 'border-sky-600 bg-sky-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <CloudRain className="h-3.5 w-3.5" />
                <span>{sim.rainActive ? 'Rain: Active' : 'Simulate Rain'}</span>
              </button>

              <button
                onClick={() => onUpdateSim({ utilityTapOpen: !sim.utilityTapOpen })}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                  sim.utilityTapOpen
                    ? 'border-teal-600 bg-teal-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Droplets className="h-3.5 w-3.5" />
                <span>{sim.utilityTapOpen ? 'Tap: Open' : 'Open Bucket Tap'}</span>
              </button>
            </div>
          </div>

          {/* Pump & Turbidity Fail-Safe Bench Test */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Pump &amp; 5.0 NTU Fail-Safe Test</h2>

            <button
              onClick={() => onUpdateSim({ filtrationActive: !sim.filtrationActive })}
              className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-xs font-semibold transition-colors ${
                pumpRunning
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Power className="h-4 w-4" />
                <span>SEAFLO 12V Diaphragm Pump (Relay CH1)</span>
              </span>
              <span className="font-mono">{pumpRunning ? 'RUNNING' : isTurbidAlert ? 'LOCKED' : 'OFF'}</span>
            </button>

            <div className="space-y-2 pt-1">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-700">Simulate Optical Turbidity Probe</span>
                <span className={`font-mono tabular-nums ${isTurbidAlert ? 'text-red-600' : 'text-emerald-700'}`}>
                  {sim.turbidityNtu.toFixed(1)} NTU
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={9.5}
                step={0.1}
                value={sim.turbidityNtu}
                onChange={(e) => onUpdateSim({ turbidityNtu: parseFloat(e.target.value) })}
                className="w-full accent-sky-600"
              />
              <div className="flex justify-between font-mono text-[10px] text-slate-400">
                <span>0.5 NTU (Clear)</span>
                <span className="font-bold text-red-600">5.0 NTU Cutoff</span>
                <span>9.5 NTU (Muddy)</span>
              </div>
            </div>
          </div>

          {/* Hybrid Solar-AC Power Source + Real ESP32 Endpoint */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Hybrid Solar-AC 12V Selector</h2>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'solar' as const, label: '50W Solar', icon: Sun },
                { id: 'battery' as const, label: 'Motolite', icon: BatteryCharging },
                { id: 'ac' as const, label: 'ZJW AC', icon: PlugZap },
              ].map((m) => {
                const Icon = m.icon;
                const active = sim.powerMode === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => onUpdateSim({ powerMode: m.id })}
                    className={`flex flex-col items-center gap-1 rounded-lg border py-2.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-slate-100 pt-3">
              <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                <Wifi className="h-3.5 w-3.5 text-sky-600" />
                <span>Future ESP32 Hardware Endpoint (LAN / AP)</span>
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  type="text"
                  value={endpointUrl}
                  onChange={(e) => setEndpointUrl(e.target.value)}
                  className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] text-slate-800"
                />
                <button
                  onClick={testEsp32Bridge}
                  className="shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  {bridgeStatus === 'testing' ? 'Ping...' : 'Ping'}
                </button>
              </div>
              {bridgeStatus === 'unreachable' && (
                <p className="mt-1.5 text-[11px] text-amber-700">
                  Hardware not detected on LAN — running synchronized local digital twin.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
