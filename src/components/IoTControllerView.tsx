import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CloudRain,
  Copy,
  Download,
  Droplets,
  Power,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Wifi,
  WifiOff,
  Zap,
} from 'lucide-react';
import { PowerSourceMode } from '../data/systemData';
import { SimulationState } from './Viewport3D';

export interface IoTEventEntry {
  id: string;
  time: string;
  category: 'Safety' | 'Actuator' | 'Power' | 'Hardware';
  message: string;
}

export interface TelemetrySample {
  time: string;
  ntu: number;
  flowLpm: number;
}

type ControlSource = 'prototype' | 'esp32';
type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'error';

interface Esp32Payload {
  turbidityNtu?: number;
  flowLpm?: number;
  totalLiters?: number;
  drumLevelPct?: number;
  batteryVoltage?: number;
  powerMode?: PowerSourceMode;
  pumpRelayOn?: boolean;
  solenoidOpen?: boolean;
  utilityValveOpen?: boolean;
}

interface IoTControllerViewProps {
  simState: SimulationState;
  ntuThreshold: number;
  eventLog: IoTEventEntry[];
  telemetryHistory: TelemetrySample[];
  onChangeTurbidity: (ntu: number) => void;
  onChangeNtuThreshold: (limit: number) => void;
  onTogglePotableTap: () => void;
  onToggleUtilityTap: () => void;
  onToggleRain: () => void;
  onSetPowerMode: (mode: PowerSourceMode) => void;
  onRefillDrum: () => void;
  onResetFilterCounter: () => void;
  onEmergencyStop: () => void;
  onClearLog: () => void;
  onLogEvent: (category: IoTEventEntry['category'], message: string) => void;
  onOpenPrototype: () => void;
  onSyncFromHardware: (patch: Partial<SimulationState>) => void;
}

const POWER_META: Record<
  PowerSourceMode,
  { label: string; shortLcd: string; voltage: string; detail: string }
> = {
  'hybrid-solar': {
    label: 'Hybrid Solar (50W PV)',
    shortLcd: 'SOLAR',
    voltage: '13.6 V',
    detail: '50W 18V PV → Charge Ctrl + 12V Battery',
  },
  'battery-only': {
    label: '12V Battery Backup',
    shortLcd: 'BATT ',
    voltage: '12.5 V',
    detail: '12V Rechargeable DC Reserve',
  },
  'ac-grid': {
    label: '220V AC Grid Brick',
    shortLcd: 'AC-IN',
    voltage: '12.2 V',
    detail: 'ZJW 12V 10A AC-to-DC Adapter',
  },
};

const ESP32_FIRMWARE_SNIPPET = `// ESP32 REST Bridge for SolarFilter 12V (Arduino IDE)
// Pins: TURBIDITY_PIN = 34, FLOW_PIN = 27, RELAY_PUMP = 25, RELAY_SOLENOID = 26
#include <WiFi.h>
#include <WebServer.h>
#include <ArduinoJson.h>

WebServer server(80);

void sendCors() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  server.sendHeader("Access-Control-Allow-Headers", "Content-Type");
}

void handleStatus() {
  sendCors();
  StaticJsonDocument<256> doc;
  doc["turbidityNtu"] = currentNtu;       // Optical sensor (500ms poll)
  doc["flowLpm"] = currentFlowLpm;        // YF-S201 Hall-effect
  doc["totalLiters"] = cumulativeLiters;  // Stored in NVS (1000L alert)
  doc["drumLevelPct"] = drumLevelPercent; // 0..100
  doc["batteryVoltage"] = busVoltage;     // 12V divider
  doc["powerMode"] = activePowerSource;   // "hybrid-solar"|"battery-only"|"ac-grid"
  doc["pumpRelayOn"] = pumpRelayState;    // Relay Ch.1 (SEAFLO 21-Series)
  doc["solenoidOpen"] = solenoidState;    // Relay Ch.2 (12V N/C Valve)
  String out;
  serializeJson(doc, out);
  server.send(200, "application/json", out);
}

void handleControl() {
  sendCors();
  StaticJsonDocument<192> body;
  if (deserializeJson(body, server.arg("plain"))) {
    server.send(400, "application/json", "{\\"error\\":\\"invalid json\\"}");
    return;
  }
  if (body.containsKey("emergencyStop") && body["emergencyStop"]) {
    setRelays(false, false);
  } else if (currentNtu <= ntuCutoffLimit) {
    if (body.containsKey("potableOpen")) setRelays(body["potableOpen"], body["potableOpen"]);
  }
  if (body.containsKey("resetFilterLiters") && body["resetFilterLiters"]) {
    cumulativeLiters = 0;
  }
  handleStatus();
}`;

export function IoTControllerView({
  simState,
  ntuThreshold,
  eventLog,
  telemetryHistory,
  onChangeTurbidity,
  onChangeNtuThreshold,
  onTogglePotableTap,
  onToggleUtilityTap,
  onToggleRain,
  onSetPowerMode,
  onRefillDrum,
  onResetFilterCounter,
  onEmergencyStop,
  onClearLog,
  onLogEvent,
  onOpenPrototype,
  onSyncFromHardware,
}: IoTControllerViewProps) {
  const [sourceMode, setSourceMode] = useState<ControlSource>('prototype');
  const [endpointUrl, setEndpointUrl] = useState('http://192.168.4.1');
  const [pollIntervalMs, setPollIntervalMs] = useState<number>(1000);
  const [connStatus, setConnStatus] = useState<ConnectionStatus>('idle');
  const [connError, setConnError] = useState<string | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);
  const [hwVoltage, setHwVoltage] = useState<number | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [showFirmware, setShowFirmware] = useState(false);

  const pollTimerRef = useRef<number | null>(null);

  const hasWater = simState.waterLevel > 0.025;
  const turbidityShutoff = simState.turbidityNtu > ntuThreshold;
  const potableActive = simState.potableTapOpen && hasWater && !turbidityShutoff;
  const utilityActive = simState.utilityTapOpen && hasWater;
  const flowLpm = potableActive ? 4.1 : 0.0;
  const drumLiters = Math.round(simState.waterLevel * 208);
  const drumPct = Math.round(simState.waterLevel * 100);
  const filterLifePct = Math.min(100, Math.round((simState.totalLiters / 1000) * 100));
  const filterAlert = simState.totalLiters >= 1000;
  const powerInfo = POWER_META[simState.powerMode];

  // Live 16×2 LCD mirror strings (exact 16-char rows)
  const lcdLine1 = turbidityShutoff
    ? '!! HIGH NTU !!  '
    : `NTU:${simState.turbidityNtu.toFixed(1).padEnd(4)} FLW:${flowLpm.toFixed(1)}`;
  const lcdLine2 = turbidityShutoff
    ? 'SOLENOID SHUTOFF'
    : filterAlert
      ? `SVC FILTER ${Math.round(simState.totalLiters)}L`
      : `TOT:${String(Math.round(simState.totalLiters)).padStart(4, '0')}L ${powerInfo.shortLcd}`;

  const stopHardwarePolling = useCallback(() => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const pollEsp32Once = useCallback(
    async (baseUrl: string) => {
      const cleanUrl = baseUrl.trim().replace(/\/+$/, '');
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 2500);
      try {
        const res = await fetch(`${cleanUrl}/api/status`, {
          method: 'GET',
          signal: controller.signal,
        });
        window.clearTimeout(timeout);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} from ESP32`);
        }
        const data = (await res.json()) as Esp32Payload;
        const patch: Partial<SimulationState> = {};
        if (typeof data.turbidityNtu === 'number') patch.turbidityNtu = data.turbidityNtu;
        if (typeof data.totalLiters === 'number') patch.totalLiters = data.totalLiters;
        if (typeof data.drumLevelPct === 'number') {
          patch.waterLevel = Math.min(0.95, Math.max(0.02, data.drumLevelPct / 100));
        }
        if (typeof data.solenoidOpen === 'boolean') patch.potableTapOpen = data.solenoidOpen;
        if (typeof data.utilityValveOpen === 'boolean') {
          patch.utilityTapOpen = data.utilityValveOpen;
        }
        if (
          data.powerMode === 'hybrid-solar' ||
          data.powerMode === 'battery-only' ||
          data.powerMode === 'ac-grid'
        ) {
          patch.powerMode = data.powerMode;
        }
        if (typeof data.batteryVoltage === 'number') {
          setHwVoltage(data.batteryVoltage);
        }
        onSyncFromHardware(patch);
        setConnStatus('connected');
        setConnError(null);
        setLastSyncTime(new Date().toLocaleTimeString());
      } catch (err) {
        window.clearTimeout(timeout);
        const msg =
          err instanceof Error && err.name === 'AbortError'
            ? 'Connection timed out (2.5s). Verify ESP32 Wi-Fi IP and CORS headers.'
            : 'Unable to reach ESP32 endpoint. Check local Wi-Fi network or switch back to Prototype Sync.';
        setConnStatus('error');
        setConnError(msg);
      }
    },
    [onSyncFromHardware],
  );

  const sendEsp32Command = useCallback(
    async (payload: Record<string, unknown>, logMessage: string) => {
      if (sourceMode !== 'esp32' || connStatus !== 'connected') return;
      const cleanUrl = endpointUrl.trim().replace(/\/+$/, '');
      try {
        const res = await fetch(`${cleanUrl}/api/control`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        onLogEvent('Hardware', `Sent to ESP32: ${logMessage}`);
      } catch {
        setConnStatus('error');
        setConnError('Command failed to reach ESP32. Connection interrupted.');
        onLogEvent('Hardware', `ESP32 command failed: ${logMessage}`);
      }
    },
    [connStatus, endpointUrl, onLogEvent, sourceMode],
  );

  const handleConnectEsp32 = useCallback(() => {
    stopHardwarePolling();
    setConnStatus('connecting');
    setConnError(null);
    onLogEvent('Hardware', `Connecting to ESP32 at ${endpointUrl.trim()} (${pollIntervalMs} ms poll)`);
    void pollEsp32Once(endpointUrl);
    pollTimerRef.current = window.setInterval(() => {
      void pollEsp32Once(endpointUrl);
    }, pollIntervalMs);
  }, [endpointUrl, onLogEvent, pollEsp32Once, pollIntervalMs, stopHardwarePolling]);

  const handleDisconnectEsp32 = useCallback(() => {
    stopHardwarePolling();
    setConnStatus('idle');
    setConnError(null);
    setHwVoltage(null);
    onLogEvent('Hardware', 'Disconnected from ESP32 endpoint');
  }, [onLogEvent, stopHardwarePolling]);

  useEffect(() => {
    if (sourceMode === 'prototype') {
      stopHardwarePolling();
      setConnStatus('idle');
      setConnError(null);
    }
    return () => stopHardwarePolling();
  }, [sourceMode, stopHardwarePolling]);

  const handlePotableRelayAction = () => {
    const nextOpen = !simState.potableTapOpen;
    onTogglePotableTap();
    void sendEsp32Command({ potableOpen: nextOpen }, `Potable relay ${nextOpen ? 'ON' : 'OFF'}`);
  };

  const handleEmergencyStopAction = () => {
    onEmergencyStop();
    void sendEsp32Command({ emergencyStop: true }, 'Emergency Stop triggered');
  };

  const handleResetFilterAction = () => {
    onResetFilterCounter();
    void sendEsp32Command({ resetFilterLiters: true }, 'Filter NVS counter reset to 0 L');
  };

  const handleCopyFirmware = async () => {
    try {
      await navigator.clipboard.writeText(ESP32_FIRMWARE_SNIPPET);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(false);
    }
  };

  const handleExportCsv = () => {
    const header = 'Timestamp,Category,Event\n';
    const rows = eventLog
      .map((e) => `"${e.time}","${e.category}","${e.message.replace(/"/g, '""')}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `solarfilter12v-log-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Compute SVG polyline points for live Turbidity & Flow trend chart
  const chartPaths = useMemo(() => {
    const w = 440;
    const h = 132;
    const padL = 34;
    const padR = 12;
    const padT = 12;
    const padB = 22;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const samples = telemetryHistory.length > 0 ? telemetryHistory : [{ time: '--', ntu: simState.turbidityNtu, flowLpm }];
    const stepX = samples.length > 1 ? plotW / (samples.length - 1) : plotW;

    const ntuPts = samples
      .map((s, idx) => {
        const x = padL + idx * stepX;
        const clamped = Math.min(8, Math.max(0, s.ntu));
        const y = padT + plotH - (clamped / 8) * plotH;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

    const flowPts = samples
      .map((s, idx) => {
        const x = padL + idx * stepX;
        const clamped = Math.min(6, Math.max(0, s.flowLpm));
        const y = padT + plotH - (clamped / 6) * plotH;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

    const limitY = padT + plotH - (Math.min(8, ntuThreshold) / 8) * plotH;
    return { w, h, padL, padR, padT, padB, plotH, ntuPts, flowPts, limitY };
  }, [flowLpm, ntuThreshold, simState.turbidityNtu, telemetryHistory]);

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-8">
      {/* Page Header & Control Source Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-slate-500 mb-1">
            ESP32 Smart Water Control · Hybrid Solar–Grid Dual-Outlet Station · Barangay 25 - Lapu-Lapu
          </p>
          <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
            Live IoT Controller &amp; Hardware Counterpart
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Control Source Segmented Switch */}
          <div className="flex items-center gap-1 p-1 bg-slate-200/75 rounded-lg">
            <button
              type="button"
              onClick={() => setSourceMode('prototype')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sourceMode === 'prototype'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Prototype Sync (Digital Twin)
            </button>
            <button
              type="button"
              onClick={() => setSourceMode('esp32')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sourceMode === 'esp32'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ESP32 Device (HTTP API)
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenPrototype}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            View 3D Prototype
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ESP32 Hardware Bridge Connection Strip (only shown in ESP32 Device mode) */}
      {sourceMode === 'esp32' && (
        <div className="mt-6 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                {connStatus === 'connected' ? (
                  <Wifi className="w-4 h-4 text-emerald-600" />
                ) : (
                  <WifiOff className="w-4 h-4 text-slate-500" />
                )}
                ESP32 Local Wi-Fi REST Bridge
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Connect directly to your flashed ESP32 endpoint (<span className="font-mono-num">GET /api/status</span> &amp; <span className="font-mono-num">POST /api/control</span>) on the same network.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <input
                type="url"
                value={endpointUrl}
                onChange={(e) => setEndpointUrl(e.target.value)}
                placeholder="http://192.168.4.1"
                aria-label="ESP32 base endpoint URL"
                className="w-52 px-3 py-2 text-xs font-mono-num text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
              />
              <select
                value={pollIntervalMs}
                onChange={(e) => setPollIntervalMs(Number(e.target.value))}
                aria-label="Sensor polling interval"
                className="px-3 py-2 text-xs font-mono-num text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
              >
                <option value={500}>500 ms (Thesis Loop)</option>
                <option value={1000}>1,000 ms</option>
                <option value={2000}>2,000 ms</option>
              </select>

              {connStatus === 'connected' || connStatus === 'connecting' ? (
                <button
                  type="button"
                  onClick={handleDisconnectEsp32}
                  className="px-4 py-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Disconnect
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleConnectEsp32}
                  className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Connect ESP32
                </button>
              )}
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-slate-600">
              <span>Status:</span>
              <strong
                className={
                  connStatus === 'connected'
                    ? 'text-emerald-700'
                    : connStatus === 'error'
                      ? 'text-red-700'
                      : 'text-slate-900'
                }
              >
                {connStatus === 'connected' && `Connected · Last sync ${lastSyncTime}`}
                {connStatus === 'connecting' && 'Attempting handshake...'}
                {connStatus === 'idle' && 'Standby — Enter ESP32 IP and click Connect'}
                {connStatus === 'error' && (connError ?? 'Device unreachable')}
              </strong>
            </div>

            <button
              type="button"
              onClick={() => setShowFirmware((prev) => !prev)}
              className="text-xs font-medium text-sky-700 hover:text-sky-900 underline underline-offset-2 cursor-pointer"
            >
              {showFirmware ? 'Hide ESP32 Arduino Code' : 'View ESP32 Arduino API Code'}
            </button>
          </div>
        </div>
      )}

      {/* Full-Width 4-Column Live Telemetry Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Outlet Clarity · Optical Sensor</div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span
              className={`font-mono-num text-2xl font-bold ${
                turbidityShutoff ? 'text-red-700' : 'text-slate-900'
              }`}
            >
              {simState.turbidityNtu.toFixed(1)} NTU
            </span>
            <span
              className={`text-xs font-semibold ${
                turbidityShutoff ? 'text-red-700' : 'text-emerald-700'
              }`}
            >
              {turbidityShutoff ? 'SHUTOFF' : 'PNSDW SAFE'}
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 font-mono-num">
            Cutoff Limit: ≤ {ntuThreshold.toFixed(1)} NTU
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Potable Flow · YF-S201 Meter</div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono-num text-2xl font-bold text-slate-900">
              {flowLpm.toFixed(1)} L/m
            </span>
            <span className="text-xs font-medium text-slate-600">
              {potableActive ? 'Dispensing' : 'Idle'}
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 font-mono-num">
            SEAFLO 21-Series · 3.8–4.5 L/m
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-500">Filter Life · ESP32 NVS</span>
            <button
              type="button"
              onClick={handleResetFilterAction}
              className="text-[11px] font-medium text-slate-500 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
              title="Reset after changing PP, CTO, and UF filter cartridges"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span
              className={`font-mono-num text-2xl font-bold ${
                filterAlert ? 'text-amber-700' : 'text-slate-900'
              }`}
            >
              {Math.round(simState.totalLiters)} L
            </span>
            <span className="text-xs font-mono-num text-slate-500">/ 1,000 L</span>
          </div>
          <div className="mt-2.5 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-200 ${
                filterAlert ? 'bg-amber-600' : 'bg-sky-600'
              }`}
              style={{ width: `${filterLifePct}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">208L Drum &amp; Hybrid 12V Bus</div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono-num text-2xl font-bold text-slate-900">
              {drumLiters} L
            </span>
            <span className="font-mono-num text-xs font-semibold text-slate-700">
              {hwVoltage !== null ? `${hwVoltage.toFixed(1)} V` : powerInfo.voltage}
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 font-mono-num">
            {drumPct}% Full · {powerInfo.label}
          </div>
        </div>
      </div>

      {/* Main Two-Column Control & Telemetry Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6 items-start">
        {/* Left 7 Columns: Physical LCD Mirror, Relay Actuators & Safety Controls */}
        <div className="lg:col-span-7 space-y-6">
          {/* Physical Hardware 16×2 I2C LCD Mirror + Emergency Stop */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Front-Door 16×2 I2C LCD Mirror
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Mirrors the exact two-line readout rendered on the cylindrical tower&apos;s front service door.
                </p>
              </div>

              <button
                type="button"
                onClick={handleEmergencyStopAction}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Power className="w-3.5 h-3.5" />
                Emergency Shutoff
              </button>
            </div>

            {/* Realistic Dark Bezel 16×2 Hardware LCD Display */}
            <div className="bg-[#111827] rounded-xl p-4 border border-slate-800">
              <div
                className={`rounded-lg px-5 py-4 font-mono-num tracking-[0.14em] text-lg sm:text-xl font-bold leading-relaxed border ${
                  turbidityShutoff
                    ? 'bg-[#3b0a0a] border-red-700 text-red-200'
                    : 'bg-[#064e3b] border-emerald-700 text-emerald-200'
                }`}
              >
                <div className="whitespace-pre overflow-x-auto">{lcdLine1}</div>
                <div className="whitespace-pre overflow-x-auto">{lcdLine2}</div>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-num text-slate-400">
                <span>
                  {sourceMode === 'prototype'
                    ? 'MODE: PROTOTYPE DIGITAL TWIN (SYNCED TO 3D MODEL)'
                    : `MODE: ESP32 HARDWARE (${connStatus.toUpperCase()})`}
                </span>
                <span>I2C 0x27 · 500 ms LOOP</span>
              </div>
            </div>
          </div>

          {/* Real Relay & Valve Actuators (1-to-1 Counterpart to Physical Hardware) */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Relay Outputs &amp; Dual-Outlet Controls
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Direct control of Relay Ch. 1 (SEAFLO pump), Relay Ch. 2 (12V N/C solenoid), and utility outlet.
                </p>
              </div>
              <span className="text-xs font-mono-num text-slate-500">
                {turbidityShutoff ? 'Interlock Locked' : 'Interlock Ready'}
              </span>
            </div>

            {turbidityShutoff && (
              <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3 text-xs text-red-900">
                <ShieldAlert className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold">Automated PNSDW Safety Shutoff Active:</strong>{' '}
                  Optical turbidity ({simState.turbidityNtu.toFixed(1)} NTU) exceeds the{' '}
                  {ntuThreshold.toFixed(1)} NTU threshold. Relay Ch. 1 (SEAFLO pump) and Relay Ch. 2
                  (12V N/C solenoid) are locked closed to prevent unsafe drinking water dispensing.
                </div>
              </div>
            )}

            <div className="divide-y divide-slate-100 border-t border-b border-slate-100">
              {/* Potable Line: Relay Ch.1 + Ch.2 */}
              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    Potable Drinking Outlet (Right Tap · 0.01 µm UF)
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 font-mono-num">
                    Relay Ch. 1 (SEAFLO 12V Pump) + Relay Ch. 2 (12V N/C Solenoid) · 5A Fuse
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handlePotableRelayAction}
                  disabled={!hasWater}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 ${
                    turbidityShutoff && simState.potableTapOpen
                      ? 'bg-red-700 text-white border-red-700'
                      : potableActive
                        ? 'bg-cyan-700 text-white border-cyan-700 hover:bg-cyan-800'
                        : 'bg-white text-slate-800 border-slate-300 hover:border-slate-500'
                  }`}
                >
                  <Droplets className="w-3.5 h-3.5" />
                  {turbidityShutoff && simState.potableTapOpen
                    ? 'Locked Closed (>NTU)'
                    : potableActive
                      ? 'Stop Potable Relay'
                      : 'Energize Potable Relay'}
                </button>
              </div>

              {/* Non-Potable Utility Line */}
              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    Non-Potable Utility Outlet (Left Tap · Washing Hands Only)
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 font-mono-num">
                    Gravity-Fed · 20–50 µm Pleated Pre-Filter · 0 W Power Draw
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleUtilityTap}
                  disabled={!hasWater}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 ${
                    utilityActive
                      ? 'bg-amber-700 text-white border-amber-700 hover:bg-amber-800'
                      : 'bg-white text-slate-800 border-slate-300 hover:border-slate-500'
                  }`}
                >
                  <Droplets className="w-3.5 h-3.5" />
                  {utilityActive ? 'Close Utility Tap' : 'Open Utility Tap'}
                </button>
              </div>

              {/* Hybrid Power Bus Switcher */}
              <div className="py-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      Hybrid Solar–Grid–Battery 12V Power Bus
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {powerInfo.detail} · Protected by 10A Main &amp; 5A Pump Inline Fuses
                    </div>
                  </div>
                  <Zap className="w-4 h-4 text-amber-600 shrink-0" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(['hybrid-solar', 'battery-only', 'ac-grid'] as PowerSourceMode[]).map((mode) => {
                    const active = simState.powerMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => onSetPowerMode(mode)}
                        className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        <div className="font-semibold">{POWER_META[mode].label}</div>
                        <div
                          className={`font-mono-num text-[11px] mt-0.5 ${
                            active ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          Nominal {POWER_META[mode].voltage}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Safety Interlock Calibration & Prototype Bench Test Inputs */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Safety Interlock Threshold &amp; Bench Test Bench
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Configure the PNSDW automated cutoff limit and test sensor responses synced with the 3D prototype.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onChangeNtuThreshold(5.0)}
                className="text-xs font-medium text-sky-700 hover:text-sky-900 cursor-pointer"
              >
                Reset PNSDW (5.0 NTU)
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-700">Auto-Shutoff Threshold</span>
                  <span className="font-mono-num font-semibold text-slate-900">
                    {ntuThreshold.toFixed(1)} NTU
                  </span>
                </div>
                <input
                  type="range"
                  min={2.0}
                  max={6.5}
                  step={0.1}
                  value={ntuThreshold}
                  onChange={(e) => onChangeNtuThreshold(parseFloat(e.target.value))}
                  className="studio-slider w-full"
                  aria-label="Automatic turbidity shutoff threshold"
                />
                <div className="flex justify-between text-[11px] text-slate-400 font-mono-num mt-1">
                  <span>2.0 NTU (Strict)</span>
                  <span>5.0 (PNSDW)</span>
                  <span>6.5</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-700">
                    {sourceMode === 'prototype'
                      ? 'Simulated Optical Turbidity'
                      : 'Live Optical Turbidity'}
                  </span>
                  <span
                    className={`font-mono-num font-semibold ${
                      turbidityShutoff ? 'text-red-700' : 'text-slate-900'
                    }`}
                  >
                    {simState.turbidityNtu.toFixed(1)} NTU
                  </span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={7.5}
                  step={0.1}
                  value={simState.turbidityNtu}
                  disabled={sourceMode === 'esp32' && connStatus === 'connected'}
                  onChange={(e) => onChangeTurbidity(parseFloat(e.target.value))}
                  className="studio-slider w-full disabled:opacity-40"
                  aria-label="Simulate optical turbidity reading"
                />
                <div className="flex justify-between text-[11px] text-slate-400 font-mono-num mt-1">
                  <span>0.5 Clear</span>
                  <span>5.0 Limit</span>
                  <span>7.5 Muddy</span>
                </div>
              </div>
            </div>

            {sourceMode === 'prototype' && (
              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onToggleRain}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    simState.rainActive
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-white text-slate-700 border-slate-300 hover:border-slate-500'
                  }`}
                >
                  <CloudRain className="w-3.5 h-3.5" />
                  {simState.rainActive ? 'Stop Rain Harvesting' : 'Simulate Rain Intake'}
                </button>

                <button
                  type="button"
                  onClick={onRefillDrum}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border bg-white text-slate-700 border-slate-300 hover:border-slate-500 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Fill 208L Drum (85%)
                </button>

                <button
                  type="button"
                  onClick={() => onChangeTurbidity(6.2)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border bg-white text-red-700 border-red-200 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Test &gt;5.0 NTU Fault
                </button>

                <button
                  type="button"
                  onClick={() => onChangeTurbidity(1.2)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50 transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Restore Clean (1.2 NTU)
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right 5 Columns: Live Sensor Chart, Event Log & ESP32 API Contract */}
        <div className="lg:col-span-5 space-y-6">
          {/* Live Optical Turbidity & YF-S201 Flow Trend Chart */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Real-Time Sensor Telemetry
                </h2>
                <p className="text-xs text-slate-500">
                  Rolling turbidity (NTU) vs. YF-S201 flow (L/min)
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-mono-num text-slate-600">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-0.5 bg-sky-600 inline-block" />
                  NTU
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-0.5 bg-emerald-600 inline-block" />
                  Flow
                </span>
              </div>
            </div>

            <svg
              viewBox={`0 0 ${chartPaths.w} ${chartPaths.h}`}
              className="w-full h-auto bg-[#f8fafc] border border-slate-200/80 rounded-lg"
              role="img"
              aria-label="Live turbidity and water flow sensor chart"
            >
              {/* Horizontal reference lines */}
              {[0, 2, 4, 6, 8].map((v) => {
                const y = chartPaths.padT + chartPaths.plotH - (v / 8) * chartPaths.plotH;
                return (
                  <g key={v}>
                    <line
                      x1={chartPaths.padL}
                      y1={y}
                      x2={chartPaths.w - chartPaths.padR}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeWidth="1"
                    />
                    <text
                      x={chartPaths.padL - 6}
                      y={y + 3}
                      textAnchor="end"
                      fontSize="9"
                      fill="#64748b"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {v}
                    </text>
                  </g>
                );
              })}

              {/* PNSDW Turbidity Cutoff Threshold Dashed Line */}
              <line
                x1={chartPaths.padL}
                y1={chartPaths.limitY}
                x2={chartPaths.w - chartPaths.padR}
                y2={chartPaths.limitY}
                stroke="#dc2626"
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
              <text
                x={chartPaths.w - chartPaths.padR - 2}
                y={chartPaths.limitY - 4}
                textAnchor="end"
                fontSize="8.5"
                fontWeight="600"
                fill="#b91c1c"
                fontFamily="JetBrains Mono, monospace"
              >
                Cutoff {ntuThreshold.toFixed(1)} NTU
              </text>

              {/* Flow Line (Green) */}
              <polyline
                fill="none"
                stroke="#059669"
                strokeWidth="2"
                strokeLinejoin="round"
                points={chartPaths.flowPts}
              />

              {/* Turbidity Line (Blue) */}
              <polyline
                fill="none"
                stroke="#0284c7"
                strokeWidth="2.4"
                strokeLinejoin="round"
                points={chartPaths.ntuPts}
              />
            </svg>
          </div>

          {/* Station Event & Interlock Audit Log */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Controller Event Log
                </h2>
                <p className="text-xs text-slate-500">
                  Relay triggers, power failovers &amp; NTU shutoffs
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={eventLog.length === 0}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:border-slate-400 disabled:opacity-40 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  CSV
                </button>
                <button
                  type="button"
                  onClick={onClearLog}
                  disabled={eventLog.length === 0}
                  className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </div>

            {eventLog.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-lg">
                No controller events recorded yet. Toggle a relay or test turbidity shutoff to log entries.
              </div>
            ) : (
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 border-t border-slate-100">
                {eventLog.map((entry) => (
                  <div
                    key={entry.id}
                    className="py-2.5 flex items-baseline justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <span
                        className={`font-semibold mr-2 ${
                          entry.category === 'Safety'
                            ? 'text-red-700'
                            : entry.category === 'Power'
                              ? 'text-amber-700'
                              : entry.category === 'Hardware'
                                ? 'text-emerald-700'
                                : 'text-sky-700'
                        }`}
                      >
                        {entry.category}
                      </span>
                      <span className="text-slate-700">{entry.message}</span>
                    </div>
                    <span className="font-mono-num text-[11px] text-slate-400 shrink-0">
                      {entry.time}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ESP32 Arduino REST API Integration Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  ESP32 Firmware API Ready
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Copy this Arduino handler when deploying your physical ESP32 board.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowFirmware((prev) => !prev)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {showFirmware ? 'Hide Code' : 'Show Code'}
              </button>
            </div>

            {showFirmware && (
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono-num text-slate-500">
                    esp32_hydra12v_server.ino
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyFirmware()}
                    className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-900 cursor-pointer"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Snippet
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-3.5 rounded-lg bg-slate-950 text-slate-200 text-[11px] font-mono-num overflow-x-auto max-h-64 leading-relaxed">
                  <code>{ESP32_FIRMWARE_SNIPPET}</code>
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
