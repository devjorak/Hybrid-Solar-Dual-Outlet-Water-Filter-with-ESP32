import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  ImagePlus,
  Maximize2,
  Mic,
  Minimize2,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  BOM_ITEMS,
  CameraPresetId,
  ComponentId,
  EVALUATION_METRICS,
  MONTHLY_RAINFALL,
  SPECIFIC_OBJECTIVES,
  THESIS_INFO,
} from '../data/systemData';
import {
  DEFENSE_SLIDES,
  getBudgetCategorySummaries,
  SHORT_ANTI_SEEPAGE,
  SHORT_ROADMAP,
} from '../data/presentationDeck';
import { SimulationState } from './Viewport3D';
import { exportDefensePptx } from '../utils/exportDefensePptx';
import { captureAllDefenseVisuals, CapturedVisuals } from '../utils/captureVisuals';

interface PresentationViewProps {
  sim: SimulationState;
  onJumpTo3D: (preset: CameraPresetId, comp?: ComponentId, openDoors?: boolean) => void;
  onJumpToTab: (tab: 'iot' | 'blueprint' | 'budget') => void;
}

export const PresentationView: React.FC<PresentationViewProps> = ({
  sim,
  onJumpTo3D,
  onJumpToTab,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [showScript, setShowScript] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [visuals, setVisuals] = useState<CapturedVisuals | null>(null);
  const [renderingVisuals, setRenderingVisuals] = useState(true);
  const [surveyPhotos, setSurveyPhotos] = useState<(string | null)[]>([null, null, null, null]);

  const handleSurveyPhotoChange = (slotIdx: number, file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      setSurveyPhotos((prev) => prev.map((p, idx) => (idx === slotIdx ? dataUrl : p)));
    };
    reader.readAsDataURL(file);
  };

  const clearSurveyPhoto = (slotIdx: number) => {
    setSurveyPhotos((prev) => prev.map((p, idx) => (idx === slotIdx ? null : p)));
  };

  const budgetCategories = useMemo(() => getBudgetCategorySummaries(), []);
  const sumMin = useMemo(() => BOM_ITEMS.reduce((acc, i) => acc + i.minPricePhp, 0), []);
  const sumMax = useMemo(() => BOM_ITEMS.reduce((acc, i) => acc + i.maxPricePhp, 0), []);
  const maxCategoryMax = useMemo(
    () => Math.max(...budgetCategories.map((c) => c.maxPhp), 1),
    [budgetCategories]
  );

  const remLiters = Math.max(0, Math.round(1000 - sim.totalLiters));
  const isTurbidAlert = sim.turbidityNtu > 5.0;
  const maxRainfallMm = 650;

  const refreshVisuals = async () => {
    setRenderingVisuals(true);
    try {
      const captured = await captureAllDefenseVisuals(sim);
      setVisuals(captured);
    } finally {
      setRenderingVisuals(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      setRenderingVisuals(true);
      try {
        const captured = await captureAllDefenseVisuals(sim);
        if (active) setVisuals(captured);
      } finally {
        if (active) setRenderingVisuals(false);
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const current = DEFENSE_SLIDES[slideIdx];

  const handleSlideAction = (id: number) => {
    setFullscreen(false);
    if (id === 1) onJumpTo3D('overview', undefined, false);
    else if (id === 5) onJumpTo3D('umbrella', 'catchment', false);
    else if (id === 6) onJumpTo3D('interior', 'filters', true);
    else if (id === 7) onJumpTo3D('filters', 'pump', true);
    else if (id === 8) onJumpToTab('blueprint');
    else if (id === 9) onJumpToTab('iot');
    else if (id === 11) onJumpToTab('budget');
    else if (id === 12) onJumpTo3D('overview', undefined, false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        setSlideIdx((i) => Math.min(DEFENSE_SLIDES.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        setSlideIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Escape' && fullscreen) {
        setFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen]);

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportDefensePptx(sim, visuals, surveyPhotos);
    } finally {
      setExporting(false);
    }
  };

  const formatPace = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `~${m}m ${s}s` : `~${s}s`;
  };

  return (
    <div
      className={
        fullscreen
          ? 'fixed inset-0 z-50 flex flex-col bg-slate-950 p-4 sm:p-6'
          : 'flex h-full flex-col bg-slate-100'
      }
    >
      {/* Presentation Toolbar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3 ${
          fullscreen
            ? 'border-slate-800 bg-slate-900 text-white rounded-t-xl'
            : 'border-slate-200 bg-white text-slate-900'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-mono text-xs font-bold text-sky-600 tabular-nums whitespace-nowrap shrink-0">
            Slide {slideIdx + 1} / {DEFENSE_SLIDES.length}
          </span>
          <span className="text-xs text-slate-400" aria-hidden="true">
            ·
          </span>
          <span className="text-xs font-semibold truncate max-w-[220px] sm:max-w-md">
            {current.kicker}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {current.linkLabel && (
            <button
              onClick={() => handleSlideAction(current.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-100 transition-colors whitespace-nowrap shrink-0"
            >
              <Box className="h-3.5 w-3.5" />
              <span>{current.linkLabel}</span>
            </button>
          )}

          <button
            onClick={refreshVisuals}
            disabled={renderingVisuals}
            title="Re-capture 3D renders with current simulator water levels & LCD readout"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              fullscreen
                ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${renderingVisuals ? 'animate-spin' : ''}`} />
            <span className="hidden md:inline">Sync 3D</span>
          </button>

          <button
            onClick={() => setShowScript((n) => !n)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              showScript
                ? 'border-sky-600 bg-sky-600 text-white'
                : fullscreen
                  ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Mic className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">What to Say</span>
          </button>

          <button
            onClick={() => setFullscreen((f) => !f)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              fullscreen
                ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{fullscreen ? 'Exit' : 'Present'}</span>
          </button>

          <button
            onClick={handleExport}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{exporting ? 'Building .PPTX...' : 'Download .PPTX'}</span>
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {!fullscreen && (
          <aside className="hidden lg:flex w-60 shrink-0 flex-col border-r border-slate-200 bg-white overflow-y-auto p-3 gap-1.5">
            {DEFENSE_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setSlideIdx(idx)}
                className={`text-left rounded-lg border p-2.5 transition-colors ${
                  idx === slideIdx
                    ? 'border-sky-600 bg-sky-50/70'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-mono font-bold text-slate-400 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="font-medium text-sky-700 truncate ml-2">
                    {s.speaker.split(' ')[0]}
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold text-slate-800 line-clamp-2 leading-snug">
                  {s.title}
                </p>
              </button>
            ))}
          </aside>
        )}

        {/* Active 16:9 Slide Stage + What to Say Script */}
        <div className="flex flex-1 flex-col min-w-0 overflow-y-auto p-4 sm:p-6 items-center justify-between gap-4">
          <div className="w-full max-w-5xl rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="h-1 w-full bg-sky-600" />

            <div className="p-6 sm:p-8 min-h-[490px] flex flex-col justify-between">
              {/* =============================================================== */}
              {/* SLIDE 1 — Visual Hero Cover                                     */}
              {/* =============================================================== */}
              {slideIdx === 0 && (
                <div className="grid flex-1 gap-6 rounded-xl bg-slate-900 p-6 sm:p-8 text-white lg:grid-cols-12 items-center">
                  <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
                    <div>
                      <p className="text-xs font-semibold text-sky-400 tracking-wide">
                        {THESIS_INFO.institution} · {THESIS_INFO.degree}
                      </p>
                      <h1 className="mt-2.5 text-xl sm:text-2xl font-bold leading-snug text-white [text-wrap:balance]">
                        {THESIS_INFO.fullTitle}
                      </h1>
                    </div>

                    <div className="flex items-center gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs font-semibold text-amber-300">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>Toilet Flushing &amp; Low-Contact Cleaning Only · ≤ 5.0 NTU</span>
                    </div>

                    <div className="space-y-1.5 border-t border-slate-800 pt-4 text-xs">
                      <p className="font-semibold text-white">
                        {THESIS_INFO.team.map((m) => m.name).join(' · ')}
                      </p>
                      <p className="text-slate-400">
                        Adviser: {THESIS_INFO.adviser} · {THESIS_INFO.site} · {THESIS_INFO.date}
                      </p>
                    </div>
                  </div>

                  <div className="lg:col-span-6 rounded-xl bg-white p-3 text-slate-900">
                    {visuals ? (
                      <img
                        src={visuals.exteriorPng}
                        alt="3D Exterior Prototype Render"
                        className="w-full max-h-[300px] rounded-lg border border-slate-200 object-contain"
                      />
                    ) : (
                      <div className="flex h-64 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-500">
                        Rendering 3D Prototype Preview...
                      </div>
                    )}
                    <div className="mt-2.5 flex items-center justify-center gap-2 text-[11px] font-medium text-slate-600">
                      <span>1.44 m Blue Catcher</span>
                      <span aria-hidden="true">·</span>
                      <span>10° Pitched Roof</span>
                      <span aria-hidden="true">·</span>
                      <span>Separate 50W Solar</span>
                    </div>
                  </div>
                </div>
              )}

              {/* =============================================================== */}
              {/* SLIDE 2 — Community Need (Brgy. 25 Survey, n = 63)             */}
              {/* =============================================================== */}
              {slideIdx === 1 && (
                <div className="flex flex-1 flex-col justify-between gap-5">
                  <div>
                    <p className="text-xs font-semibold text-sky-600">{current.kicker}</p>
                    <h2 className="mt-1 text-2xl font-bold text-slate-900 [text-wrap:balance]">
                      {current.title}
                    </h2>
                  </div>

                  {/* 4 Giant KPI Tiles */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                      <p className="font-mono text-2xl font-bold text-sky-700 tabular-nums">82.5%</p>
                      <p className="mt-0.5 text-xs font-semibold text-slate-900">Frequent Outages</p>
                      <p className="text-[11px] text-slate-500">54.0% daily · 28.6% sev.×/wk</p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                      <p className="font-mono text-2xl font-bold text-teal-700 tabular-nums">100%</p>
                      <p className="mt-0.5 text-xs font-semibold text-slate-900">Toilet &amp; Cleaning Hit</p>
                      <p className="text-[11px] text-slate-500">63 / 63 surveyed households</p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                      <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">84.1%</p>
                      <p className="mt-0.5 text-xs font-semibold text-slate-900">Don’t Use Rainwater</p>
                      <p className="text-[11px] text-slate-500">Only 15.9% (10/63) collect</p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                      <p className="font-mono text-2xl font-bold text-amber-700 tabular-nums">20.6%</p>
                      <p className="mt-0.5 text-xs font-semibold text-slate-900">Brownout Overlap</p>
                      <p className="text-[11px] text-slate-500">3.2% often · 17.5% sometimes</p>
                    </div>
                  </div>

                  {/* Three Panels: Disrupted Chores + Rainwater Barriers + 4-Photo Survey Documentation */}
                  <div className="grid gap-3.5 md:grid-cols-12 items-stretch">
                    <div className="md:col-span-4 rounded-lg border border-slate-200 p-3.5 flex flex-col justify-between">
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-xs font-bold text-slate-900">Disrupted Chores</h3>
                          <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                            Avg 3.90 / HH
                          </span>
                        </div>
                        <div className="mt-3 space-y-2.5">
                          {THESIS_INFO.survey.chores.map((ch, idx) => (
                            <div key={ch.label}>
                              <div className="flex justify-between gap-2 text-[11px]">
                                <span
                                  className={
                                    idx === 0
                                      ? 'font-bold text-teal-800 truncate'
                                      : 'font-medium text-slate-700 truncate'
                                  }
                                >
                                  {ch.label}
                                  {idx === 0 ? ' (Target)' : ''}
                                </span>
                                <span className="font-mono font-semibold text-slate-900 tabular-nums shrink-0">
                                  {ch.pct.toFixed(1)}%
                                </span>
                              </div>
                              <div className="mt-1 h-1.5 w-full rounded bg-slate-100 overflow-hidden">
                                <div
                                  className={`h-full ${idx === 0 ? 'bg-teal-600' : 'bg-slate-400'}`}
                                  style={{ width: `${ch.pct}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <p className="mt-3 border-t border-slate-100 pt-2 font-mono text-[10px] text-slate-500 tabular-nums">
                        n = 63 of 333 Brgy. 25 HH
                      </p>
                    </div>

                    <div className="md:col-span-4 rounded-lg border border-slate-200 p-3.5 flex flex-col justify-between">
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-xs font-bold text-slate-900">
                            Why Avoid Rainwater
                          </h3>
                          <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                            84.1% Non-Use
                          </span>
                        </div>
                        <div className="mt-3 space-y-2.5">
                          {THESIS_INFO.survey.barriers.map((b) => (
                            <div key={b.label}>
                              <div className="flex justify-between gap-2 text-[11px]">
                                <span className="font-medium text-slate-700 truncate">{b.label}</span>
                                <span className="font-mono font-semibold text-sky-700 tabular-nums shrink-0">
                                  {b.count} ({b.pct.toFixed(1)}%)
                                </span>
                              </div>
                              <div className="mt-1 h-1.5 w-full rounded bg-slate-100 overflow-hidden">
                                <div
                                  className="h-full bg-sky-600"
                                  style={{ width: `${(b.pct / 35) * 100}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-0.5 border-t border-slate-100 pt-2 text-[10px] text-slate-600 font-mono tabular-nums">
                        <span>87.3% Piped</span>
                        <span aria-hidden="true">·</span>
                        <span>98.4% Buckets</span>
                        <span aria-hidden="true">·</span>
                        <span>25.4% Extra Cost</span>
                      </div>
                    </div>

                    {/* Survey Documentation — 4 Empty Photo Slots */}
                    <div className="md:col-span-4 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 flex flex-col justify-between">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-xs font-bold text-slate-900">Survey Documentation</h3>
                        <span className="font-mono text-[10px] text-slate-500">4 Photos</span>
                      </div>

                      <div className="mt-2.5 grid grid-cols-2 gap-2 flex-1">
                        {surveyPhotos.map((photo, idx) => (
                          <div
                            key={idx}
                            className="relative aspect-[4/3] rounded-md border border-dashed border-slate-300 bg-white overflow-hidden flex items-center justify-center"
                          >
                            {photo ? (
                              <>
                                <img
                                  src={photo}
                                  alt={`Survey documentation photo ${idx + 1}`}
                                  className="h-full w-full object-cover"
                                />
                                <button
                                  type="button"
                                  onClick={() => clearSurveyPhoto(idx)}
                                  title={`Remove Photo ${idx + 1}`}
                                  className="absolute top-1 right-1 rounded bg-slate-900/80 p-0.5 text-white hover:bg-slate-900"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </>
                            ) : (
                              <label className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1 p-1.5 text-center text-slate-400 hover:bg-slate-50 hover:text-sky-700 transition-colors">
                                <ImagePlus className="h-4 w-4" />
                                <span className="font-mono text-[9.5px] font-semibold">
                                  Photo {idx + 1}
                                </span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) =>
                                    handleSurveyPhotoChange(idx, e.target.files?.[0] ?? null)
                                  }
                                />
                              </label>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* =============================================================== */}
              {/* SLIDE 3 — Year-Round Rainfall Proof (PAGASA 12-Month Chart)    */}
              {/* =============================================================== */}
              {slideIdx === 2 && (
                <div className="flex flex-1 flex-col justify-between gap-4">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-sky-600">{current.kicker}</p>
                      <h2 className="mt-1 text-2xl font-bold text-slate-900 [text-wrap:balance]">
                        {current.title}
                      </h2>
                    </div>

                    <div className="flex items-center gap-5 font-mono tabular-nums">
                      <div>
                        <p className="text-[10px] text-slate-500">Annual Total</p>
                        <p className="text-lg font-bold text-sky-700">3,593.1 mm</p>
                      </div>
                      <div className="h-7 w-px bg-slate-200" />
                      <div>
                        <p className="text-[10px] text-slate-500">Rainy Days</p>
                        <p className="text-lg font-bold text-slate-900">195 / yr</p>
                      </div>
                      <div className="h-7 w-px bg-slate-200" />
                      <div>
                        <p className="text-[10px] text-slate-500">Driest (Apr)</p>
                        <p className="text-lg font-bold text-teal-700">152.0 mm · 12d</p>
                      </div>
                    </div>
                  </div>

                  {/* Real 12-Month Vertical Bar Chart (PAGASA Appendix B) */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                    <div className="flex items-center justify-between text-[11px] text-slate-600 mb-2">
                      <span className="font-semibold text-slate-800">
                        Monthly Normal Rainfall (mm) &amp; Rainy Days — Legaspi City
                      </span>
                      <div className="flex items-center gap-4">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="inline-block h-2.5 w-2.5 rounded-xs bg-teal-600" />
                          Driest: Apr (152 mm)
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="inline-block h-2.5 w-2.5 rounded-xs bg-sky-600" />
                          Peak: Dec (642 mm)
                        </span>
                      </div>
                    </div>

                    <div className="relative pt-5">
                      {/* 150 mm baseline indicator */}
                      <div
                        className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-teal-500/70"
                        style={{ bottom: `${(150 / maxRainfallMm) * 192 + 34}px` }}
                      >
                        <span className="absolute right-0 -top-4 bg-slate-50 px-1 font-mono text-[10px] font-semibold text-teal-700">
                          Every month &gt; 150 mm (No Dry Season)
                        </span>
                      </div>

                      <div className="grid grid-cols-12 gap-1.5 sm:gap-2.5 items-end h-[226px]">
                        {MONTHLY_RAINFALL.map((m) => {
                          const barH = Math.max(24, Math.round((m.mm / maxRainfallMm) * 192));
                          const isApr = m.month === 'Apr';
                          const isDec = m.month === 'Dec';
                          return (
                            <div key={m.month} className="flex flex-col items-center justify-end h-full">
                              <span
                                className={`font-mono text-[10px] tabular-nums mb-1 ${
                                  isApr
                                    ? 'font-bold text-teal-700'
                                    : isDec
                                      ? 'font-bold text-sky-700'
                                      : 'text-slate-600'
                                }`}
                              >
                                {Math.round(m.mm)}
                              </span>
                              <div
                                className={`w-full rounded-t transition-all ${
                                  isApr
                                    ? 'bg-teal-600'
                                    : isDec
                                      ? 'bg-sky-600'
                                      : 'bg-slate-400/80'
                                }`}
                                style={{ height: `${barH}px` }}
                              />
                              <span className="mt-1.5 text-[11px] font-bold text-slate-800">
                                {m.month}
                              </span>
                              <span className="font-mono text-[9.5px] text-slate-500 tabular-nums">
                                {m.days}d
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <p className="text-[10.5px] text-slate-500 leading-snug">
                    <strong className="text-slate-700">Source:</strong> {THESIS_INFO.climate.citation}
                  </p>
                </div>
              )}

              {/* =============================================================== */}
              {/* SLIDE 4 — 5 Specific Objectives & Strict Scope                  */}
              {/* =============================================================== */}
              {slideIdx === 3 && (
                <div className="flex flex-1 flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-sky-600">{current.kicker}</p>
                    <h2 className="mt-1 text-2xl font-bold text-slate-900 [text-wrap:balance]">
                      {current.title}
                    </h2>
                  </div>

                  <div className="grid flex-1 gap-5 md:grid-cols-12 items-stretch">
                    {/* Left: 5 Specific Objectives */}
                    <div className="md:col-span-7 flex flex-col justify-between gap-2">
                      {SPECIFIC_OBJECTIVES.map((obj) => (
                        <div
                          key={obj.num}
                          className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5"
                        >
                          <span className="font-mono text-sm font-bold text-sky-700 tabular-nums pt-0.5">
                            {obj.num}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 leading-tight">
                              {obj.title}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-600">{obj.cue}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Right: Strict Scope Matrix */}
                    <div className="md:col-span-5 flex flex-col gap-3">
                      <div className="flex-1 rounded-lg border border-teal-200 bg-teal-50/60 p-4 flex flex-col justify-between">
                        <div className="flex items-center gap-2 text-teal-800">
                          <Check className="h-4 w-4 shrink-0" />
                          <h3 className="text-sm font-bold">In Scope (Prototype Target)</h3>
                        </div>
                        <ul className="mt-3 space-y-2 text-xs text-slate-800 font-medium">
                          <li>• Toilet flushing &amp; low-contact cleaning ONLY</li>
                          <li>• Physical clarity target: ≤ 5.0 NTU</li>
                          <li>• Dual 45 L tanks (90 L) · Hybrid 12V power</li>
                          <li>• Offline 16×2 LCD &amp; 1,000 L NVS alert</li>
                        </ul>
                      </div>

                      <div className="flex-1 rounded-lg border border-amber-300 bg-amber-50 p-4 flex flex-col justify-between">
                        <div className="flex items-center gap-2 text-amber-900">
                          <X className="h-4 w-4 shrink-0" />
                          <h3 className="text-sm font-bold">Out of Scope (Strict Limit)</h3>
                        </div>
                        <ul className="mt-3 space-y-2 text-xs text-amber-950 font-medium">
                          <li>• Drinking, cooking, bathing, laundry, dishes</li>
                          <li>• UV-C sterilization or chemical dosing</li>
                          <li>• pH, TDS, or microbiological lab sensors</li>
                          <li>• Cloud / Wi-Fi remote app dependency</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* =============================================================== */}
              {/* SLIDE 5 — 3D Exterior & 5-Layer Anti-Seepage Defense            */}
              {/* =============================================================== */}
              {slideIdx === 4 && (
                <div className="flex flex-1 flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-sky-600">{current.kicker}</p>
                    <h2 className="mt-1 text-2xl font-bold text-slate-900 [text-wrap:balance]">
                      {current.title}
                    </h2>
                  </div>

                  <div className="grid flex-1 gap-5 lg:grid-cols-12 items-stretch">
                    <div className="lg:col-span-7 flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50 p-3">
                      {visuals ? (
                        <img
                          src={visuals.exteriorPng}
                          alt="3D Exterior Prototype Render"
                          className="w-full max-h-[340px] rounded object-contain my-auto"
                        />
                      ) : (
                        <div className="flex h-72 items-center justify-center text-xs text-slate-500">
                          Rendering 3D Exterior...
                        </div>
                      )}
                      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-slate-200 pt-2 font-mono text-[10.5px] text-slate-600">
                        <span>1.44 m Blue Tarp (2.07 m²)</span>
                        <span aria-hidden="true">·</span>
                        <span>Open Tank 1 Cradle</span>
                        <span aria-hidden="true">·</span>
                        <span>Separate 50W Solar Stand</span>
                      </div>
                    </div>

                    <div className="lg:col-span-5 flex flex-col justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                        <ShieldCheck className="h-4 w-4 text-sky-600" />
                        <span>5-Layer Storm &amp; Anti-Seepage Defense</span>
                      </div>
                      {SHORT_ANTI_SEEPAGE.map((item) => (
                        <div
                          key={item.step}
                          className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5"
                        >
                          <span className="font-mono text-xs font-bold text-sky-700 tabular-nums">
                            L{item.step}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 leading-tight">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-slate-600">{item.cue}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* =============================================================== */}
              {/* SLIDE 6 — 3D Open-Door Interior Hardware                        */}
              {/* =============================================================== */}
              {slideIdx === 5 && (
                <div className="flex flex-1 flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-sky-600">{current.kicker}</p>
                    <h2 className="mt-1 text-2xl font-bold text-slate-900 [text-wrap:balance]">
                      {current.title}
                    </h2>
                  </div>

                  <div className="grid flex-1 gap-5 lg:grid-cols-12 items-stretch">
                    <div className="lg:col-span-7 flex flex-col justify-center rounded-lg border border-slate-200 bg-slate-50 p-3">
                      {visuals ? (
                        <img
                          src={visuals.interiorPng}
                          alt="3D Open-Cabinet Interior Render"
                          className="w-full max-h-[360px] rounded object-contain"
                        />
                      ) : (
                        <div className="flex h-72 items-center justify-center text-xs text-slate-500">
                          Rendering 3D Interior...
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-5 flex flex-col justify-between gap-2.5">
                      {[
                        {
                          zone: 'Dual 45L Barrels',
                          ref: 'Fig. 19',
                          detail: 'Top-Left gravity raw intake · Bottom-Left ≤ 5.0 NTU brass tap',
                        },
                        {
                          zone: '2-Left + Pump + 2-Right',
                          ref: 'Figs. 1–7',
                          detail: 'Pleated & 5 µm PP → SEAFLO 12V → CTO Carbon & 0.01 µm UF',
                        },
                        {
                          zone: 'IP65 Control Core',
                          ref: 'Figs. 5, 10–17',
                          detail: 'ESP32 · 16×2 LCD · 2-Ch relays · 3× LM2596 bucks · fuses',
                        },
                        {
                          zone: 'Raised ⚡ Hybrid Bay',
                          ref: 'Figs. 8–9b',
                          detail: 'Motolite 12V 12Ah · 12V SCC · ZJW 12V 10A AC brick',
                        },
                      ].map((item) => (
                        <div
                          key={item.zone}
                          className="rounded-lg border border-slate-200 bg-slate-50 p-3.5"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="text-sm font-bold text-slate-900">{item.zone}</p>
                            <span className="font-mono text-[10.5px] font-semibold text-sky-700">
                              {item.ref}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-600 leading-snug">{item.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* =============================================================== */}
              {/* SLIDE 7 — 3D Exploded Cutaway & 7-Node Flow Strip               */}
              {/* =============================================================== */}
              {slideIdx === 6 && (
                <div className="flex flex-1 flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-sky-600">{current.kicker}</p>
                    <h2 className="mt-1 text-2xl font-bold text-slate-900 [text-wrap:balance]">
                      {current.title}
                    </h2>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 flex items-center justify-center">
                    {visuals ? (
                      <img
                        src={visuals.explodedPng}
                        alt="3D Exploded Cutaway Render"
                        className="w-full max-h-[280px] rounded object-contain"
                      />
                    ) : (
                      <div className="flex h-60 items-center justify-center text-xs text-slate-500">
                        Rendering Exploded View...
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-7">
                    {[
                      { k: 'T1', n: '45L Raw', s: 'Blue Catcher', c: 'bg-sky-700' },
                      { k: 'S1', n: 'Pleated', s: 'Coarse Mesh', c: 'bg-slate-800' },
                      { k: 'S2', n: '5 µm PP', s: 'Pre-Filter', c: 'bg-slate-800' },
                      { k: 'S3', n: 'SEAFLO', s: '12V Pump', c: 'bg-amber-600' },
                      { k: 'S4', n: 'CTO Block', s: 'Odor/Color', c: 'bg-slate-800' },
                      { k: 'S5', n: '0.01 µm UF', s: 'Polishing', c: 'bg-sky-700' },
                      { k: 'T2', n: '45L Clean', s: '≤ 5.0 NTU', c: 'bg-teal-700' },
                    ].map((st) => (
                      <div
                        key={st.k}
                        className="rounded-lg border border-slate-200 bg-white overflow-hidden text-center"
                      >
                        <div className={`${st.c} py-1 font-mono text-[10.5px] font-bold text-white`}>
                          {st.k}
                        </div>
                        <div className="p-2">
                          <p className="text-xs font-bold text-slate-900">{st.n}</p>
                          <p className="text-[10px] text-slate-500">{st.s}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* =============================================================== */}
              {/* SLIDE 8 — Full-Stage 2D Engineering Fabrication Blueprint       */}
              {/* =============================================================== */}
              {slideIdx === 7 && (
                <div className="flex flex-1 flex-col justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-sky-600">{current.kicker}</p>
                    <h2 className="mt-1 text-2xl font-bold text-slate-900 [text-wrap:balance]">
                      {current.title}
                    </h2>
                  </div>

                  <div className="flex-1 rounded-lg border border-slate-300 bg-white p-2 flex items-center justify-center">
                    {visuals ? (
                      <img
                        src={visuals.blueprintPng}
                        alt="2D Engineering Fabrication Blueprint Scale 1:10"
                        className="w-full max-h-[375px] object-contain"
                      />
                    ) : (
                      <div className="flex h-72 items-center justify-center text-xs text-slate-500">
                        Rendering 2D Blueprint...
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-mono text-[11px] text-slate-600 tabular-nums">
                    <span>Tower: 960 × 580 × 2,520 mm</span>
                    <span aria-hidden="true">·</span>
                    <span>Blue Tarp: 1,440 × 1,440 mm (2.07 m²)</span>
                    <span aria-hidden="true">·</span>
                    <span>Solar Stand: 720 × 560 mm</span>
                    <span aria-hidden="true">·</span>
                    <span>10° Pitched Shed Roof</span>
                  </div>
                </div>
              )}

              {/* =============================================================== */}
              {/* SLIDE 9 — Smart ESP32 Decision Flowchart & Live Telemetry       */}
              {/* =============================================================== */}
              {slideIdx === 8 && (
                <div className="flex flex-1 flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-sky-600">{current.kicker}</p>
                    <h2 className="mt-1 text-2xl font-bold text-slate-900 [text-wrap:balance]">
                      {current.title}
                    </h2>
                  </div>

                  <div className="grid flex-1 gap-5 md:grid-cols-12 items-stretch">
                    {/* Left: Visual Decision Flowcharts (Zero Paragraphs!) */}
                    <div className="md:col-span-7 flex flex-col justify-between gap-3">
                      {/* Loop 1: Clarity Guard */}
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                        <p className="font-mono text-[11px] font-bold text-sky-700 mb-3">
                          LOOP 1 · CLARITY GUARD (FAIL-SAFE N/C VALVE)
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <div className="rounded border border-slate-300 bg-white px-3 py-2 font-semibold text-slate-900">
                            Optical Sensor
                          </div>
                          <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                          <div className="rounded border border-sky-300 bg-sky-50 px-3 py-2 font-bold text-sky-900 font-mono">
                            ≤ 5.0 NTU?
                          </div>
                          <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                          <div className="flex flex-col gap-1.5 flex-1 min-w-[155px]">
                            <div className="rounded border border-teal-300 bg-teal-50 px-2.5 py-1.5 text-[11px] font-bold text-teal-900">
                              YES → Open Valve → Tank 2
                            </div>
                            <div className="rounded border border-red-300 bg-red-50 px-2.5 py-1.5 text-[11px] font-bold text-red-900">
                              NO / FAULT → Close + Alert
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Loop 2: 1,000 L Maintenance */}
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                        <p className="font-mono text-[11px] font-bold text-teal-700 mb-3">
                          LOOP 2 · FILTER LIFETIME TRACKER (NVS FLASH)
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <div className="rounded border border-slate-300 bg-white px-3 py-2 font-semibold text-slate-900">
                            YF-S201 Pulses
                          </div>
                          <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                          <div className="rounded border border-slate-300 bg-white px-3 py-2 font-semibold text-slate-900 font-mono">
                            ESP32 NVS
                          </div>
                          <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                          <div className="rounded border border-amber-300 bg-amber-50 px-3 py-2 font-bold text-amber-950">
                            1,000 L → Replace Alert
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-2.5 text-xs text-slate-700">
                        <span className="font-semibold text-slate-900">Hybrid 12V Supply</span>
                        <span className="font-mono text-[11px] text-slate-600">
                          50W Solar · Motolite 12Ah · ZJW AC · 3× LM2596
                        </span>
                      </div>
                    </div>

                    {/* Right: Live Connected 16x2 LCD */}
                    <div className="md:col-span-5 rounded-xl bg-slate-900 p-5 text-white flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10.5px] font-bold text-sky-400">
                            LIVE 16×2 LCD (OFFLINE)
                          </span>
                          <Activity className="h-4 w-4 text-sky-400" />
                        </div>

                        <div
                          className={`mt-3 rounded-md border-2 border-slate-600 p-3 font-mono text-sm font-bold tracking-wider tabular-nums ${
                            isTurbidAlert ? 'bg-red-800 text-red-50' : 'bg-blue-800 text-sky-50'
                          }`}
                        >
                          <div>
                            NTU:{sim.turbidityNtu.toFixed(1).padEnd(4)} Q:
                            {sim.filtrationActive && !isTurbidAlert ? '2.4' : '0.0'}L
                          </div>
                          <div>
                            {isTurbidAlert
                              ? 'ALERT:>5NTU SHUT'
                              : `REM:${String(remLiters).padStart(4)}L ${sim.filtrationActive ? 'ON ' : 'RDY'}`}
                          </div>
                        </div>

                        <dl className="mt-4 space-y-2 text-xs font-mono tabular-nums">
                          <div className="flex justify-between">
                            <dt className="text-slate-400">N/C Solenoid</dt>
                            <dd
                              className={
                                isTurbidAlert
                                  ? 'text-red-400 font-bold'
                                  : 'text-emerald-400 font-bold'
                              }
                            >
                              {isTurbidAlert ? 'CLOSED (CUTOFF)' : 'OPEN (SAFE)'}
                            </dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-slate-400">Power Rail</dt>
                            <dd className="text-sky-300 uppercase">{sim.powerMode}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-slate-400">Motolite 12Ah</dt>
                            <dd>{Math.round(sim.batteryPct)}%</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-slate-400">Filter Life</dt>
                            <dd>{remLiters} / 1,000 L</dd>
                          </div>
                        </dl>
                      </div>

                      <button
                        onClick={() => handleSlideAction(9)}
                        className="mt-4 w-full rounded-lg bg-sky-600 py-2 text-xs font-semibold text-white hover:bg-sky-500 transition-colors"
                      >
                        Test Live Controls in IoT Monitor →
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* =============================================================== */}
              {/* SLIDE 10 — Prototype Evaluation Plan (Page 16)                  */}
              {/* =============================================================== */}
              {slideIdx === 9 && (
                <div className="flex flex-1 flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-sky-600">{current.kicker}</p>
                    <h2 className="mt-1 text-2xl font-bold text-slate-900 [text-wrap:balance]">
                      {current.title}
                    </h2>
                  </div>

                  <div className="grid flex-1 gap-4 sm:grid-cols-2">
                    {EVALUATION_METRICS.map((ev, idx) => (
                      <div
                        key={ev.area}
                        className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50 p-5"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-sky-700">
                              TEST 0{idx + 1}
                            </span>
                            <span className="text-xs font-bold text-slate-900">{ev.area}</span>
                          </div>
                          <div className="mt-3 rounded-md border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm font-bold text-slate-900">
                            {ev.metric}
                          </div>
                        </div>
                        <p className="mt-3 text-xs text-slate-600 leading-relaxed">{ev.method}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* =============================================================== */}
              {/* SLIDE 11 — Budget Breakdown & 8-Month Roadmap                   */}
              {/* =============================================================== */}
              {slideIdx === 10 && (
                <div className="flex flex-1 flex-col justify-between gap-4">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-sky-600">{current.kicker}</p>
                      <h2 className="mt-1 text-2xl font-bold text-slate-900 [text-wrap:balance]">
                        {current.title}
                      </h2>
                    </div>

                    <div className="text-right font-mono tabular-nums">
                      <p className="text-[10.5px] text-slate-500">20-Item Thesis Subtotal</p>
                      <p className="text-xl font-bold text-sky-700">
                        ₱{sumMin.toLocaleString()} – ₱{sumMax.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Clean 4-Category Budget Bars */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-slate-900">
                        Cost Distribution by Subsystem (Incl. ₱323 Catcher &amp; Lab QA)
                      </span>
                      <button
                        onClick={() => handleSlideAction(11)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-800"
                      >
                        <FileSpreadsheet className="h-3.5 w-3.5" />
                        <span>View Full 20 Items</span>
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {budgetCategories.map((cat) => (
                        <div key={cat.category} className="rounded-md border border-slate-200 bg-white p-3">
                          <div className="flex items-baseline justify-between gap-2 text-xs">
                            <span className="font-bold text-slate-900">{cat.shortLabel}</span>
                            <span className="font-mono font-bold text-slate-800 tabular-nums whitespace-nowrap">
                              ₱{cat.minPhp.toLocaleString()}–₱{cat.maxPhp.toLocaleString()}
                            </span>
                          </div>
                          <div className="mt-2 h-2 w-full rounded bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full ${cat.barClass}`}
                              style={{ width: `${Math.round((cat.maxPhp / maxCategoryMax) * 100)}%` }}
                            />
                          </div>
                          <p className="mt-1 font-mono text-[10px] text-slate-500 tabular-nums">
                            {cat.count} line {cat.count === 1 ? 'item' : 'items'}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Compact 8-Month Horizontal Timeline */}
                  <div>
                    <p className="text-xs font-bold text-slate-900 mb-2">8-Month Build &amp; Validation Track</p>
                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                      {SHORT_ROADMAP.map((step, idx) => (
                        <div
                          key={step.m}
                          className="rounded-lg border border-slate-200 bg-white overflow-hidden text-center"
                        >
                          <div
                            className={`py-1 font-mono text-[10px] font-bold text-white ${
                              idx < 4 ? 'bg-sky-700' : 'bg-teal-700'
                            }`}
                          >
                            {step.m}
                          </div>
                          <div className="p-2">
                            <p className="text-[11px] font-bold text-slate-900 leading-tight">
                              {step.label}
                            </p>
                            <p className="mt-0.5 text-[9.5px] text-slate-500 leading-tight">
                              {step.sub}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* =============================================================== */}
              {/* SLIDE 12 — Research Team, Panel & Key Standards                 */}
              {/* =============================================================== */}
              {slideIdx === 11 && (
                <div className="flex flex-1 flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-sky-600">{current.kicker}</p>
                    <h2 className="mt-1 text-2xl font-bold text-slate-900 [text-wrap:balance]">
                      {current.title}
                    </h2>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {THESIS_INFO.team.map((m, idx) => {
                      const focusTags = [
                        'Catchment · Tanks · 4-Stage Rack · Seals',
                        '50W PV · 12V SCC · Motolite · ZJW AC',
                        'ESP32 C++ · 5.0 NTU Cutoff · NVS · LCD',
                        'Survey · EPA 180.1 Trials · Manuscript',
                      ];
                      return (
                        <div
                          key={m.name}
                          className="rounded-lg border border-slate-200 bg-slate-50 p-4"
                        >
                          <p className="text-sm font-bold text-slate-900">{m.name}</p>
                          <p className="mt-0.5 text-xs font-semibold text-sky-700">{m.role}</p>
                          <p className="mt-2 font-mono text-[11px] text-slate-600">
                            {focusTags[idx]}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="rounded-xl bg-slate-900 px-5 py-4 text-center text-xs text-slate-200 space-y-1.5">
                    <p className="text-sm font-bold text-white">
                      Thank You — Open for Panel Questions &amp; Live 3D Demo
                    </p>
                    <p>
                      Adviser: <strong className="text-white">{THESIS_INFO.adviser}</strong> · Program Head:{' '}
                      <strong className="text-white">{THESIS_INFO.coordinator}</strong>
                    </p>
                    <p className="text-slate-400">
                      Panelists: {THESIS_INFO.panelists.join(' · ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono text-[10.5px] text-slate-500">
                    <span>RA 6716 (1989)</span>
                    <span aria-hidden="true">·</span>
                    <span>PAGASA (1991–2020)</span>
                    <span aria-hidden="true">·</span>
                    <span>DOH AO 2017-0010</span>
                    <span aria-hidden="true">·</span>
                    <span>WHO (2017)</span>
                    <span aria-hidden="true">·</span>
                    <span>EPA Method 180.1</span>
                    <span aria-hidden="true">·</span>
                    <span>CDC (2026)</span>
                  </div>
                </div>
              )}
            </div>

            {/* Slide Footer Navigation */}
            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3">
              <button
                onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                disabled={slideIdx === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 whitespace-nowrap"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Previous</span>
              </button>

              <div className="flex items-center gap-1.5">
                {DEFENSE_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => setSlideIdx(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      idx === slideIdx ? 'w-6 bg-sky-600' : 'w-2 bg-slate-300 hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>

              <button
                onClick={() => setSlideIdx((i) => Math.min(DEFENSE_SLIDES.length - 1, i + 1))}
                disabled={slideIdx === DEFENSE_SLIDES.length - 1}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 whitespace-nowrap"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Dedicated "What to Say" Presenter Script Card */}
          {showScript && (
            <div
              className={`w-full max-w-5xl rounded-xl border p-4 text-xs leading-relaxed ${
                fullscreen
                  ? 'border-slate-800 bg-slate-900 text-slate-300'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2.5 border-slate-200/80">
                <div className="flex items-center gap-2 font-semibold text-sky-700">
                  <Mic className="h-3.5 w-3.5" />
                  <span>What to Say — Presenter Script (Exported to .PPTX Speaker Notes)</span>
                </div>
                <div className="flex items-center gap-2 font-mono text-[11px] text-slate-500 tabular-nums">
                  <span className={fullscreen ? 'text-slate-200 font-semibold' : 'text-slate-800 font-semibold'}>
                    {current.speaker}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{formatPace(current.durationSec)}</span>
                  <span aria-hidden="true">·</span>
                  <span>Keys: ← / →</span>
                </div>
              </div>
              <ol className="mt-2.5 space-y-1.5 list-decimal list-inside">
                {current.spokenCues.map((cue, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {cue}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
