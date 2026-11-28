import { useState } from 'react';
import { COMPONENT_SPECS, ComponentId } from '../data/systemData';

type LayerFilter = 'all' | 'water' | 'electrical';

interface BlueprintViewProps {
  selectedComponent: ComponentId | null;
  onSelectComponent: (id: ComponentId) => void;
}

export function BlueprintView({
  selectedComponent,
  onSelectComponent,
}: BlueprintViewProps) {
  const [layer, setLayer] = useState<LayerFilter>('all');
  const activeSpec = COMPONENT_SPECS[selectedComponent ?? 'cabinet'];

  const showWater = layer === 'all' || layer === 'water';
  const showElectrical = layer === 'all' || layer === 'electrical';

  const isActive = (id: ComponentId) => activeSpec.id === id;

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-8">
      {/* Section Header & Layer Filter */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-slate-500 mb-1">
            Engineering Schematic · Hybrid Solar-AC · Modular Filtration &amp; ESP32 Interlock
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
            Enclosed Mobile Cart Blueprint &amp; System Architecture
          </h1>
        </div>

        {/* Functional Layer Filter Segmented Control */}
        <div className="flex items-center gap-1 p-1 bg-slate-200/75 rounded-lg self-start">
          {(
            [
              { id: 'all', label: 'All Layers' },
              { id: 'water', label: 'Water & Filtration' },
              { id: 'electrical', label: 'Hybrid Solar-AC & ESP32' },
            ] as { id: LayerFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setLayer(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                layer === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Interactive Engineering SVG + Selected Component Spec */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8 items-start">
        {/* Left 8 Columns: Interactive SVG Schematic */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4 text-xs text-slate-500">
            <span>Click any subsystem block to inspect thesis specifications</span>
            <div className="flex flex-wrap items-center gap-4 font-mono-num">
              <span className="flex items-center gap-1.5">
                <span className="inline-block w-3 h-0.5 bg-sky-600" />
                Raw / Pre-Filter
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block w-3 h-0.5 bg-cyan-500" />
                Potable (UF + Solenoid)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block w-3 h-0.5 bg-red-600" />
                +12V DC Bus
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block w-3 h-0.5 bg-emerald-600" />
                5V ESP32 Logic
              </span>
            </div>
          </div>

          <svg
            viewBox="0 0 960 660"
            className="w-full h-auto bg-[#f8fafc] border border-slate-200/80 rounded-lg"
            role="img"
            aria-label="Interactive Hybrid Solar-AC Rainwater Harvesting and Multi-Stage Filtration Schematic"
          >
            <defs>
              <pattern id="bpGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path
                  d="M 24 0 L 0 0 0 24"
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="0.7"
                />
              </pattern>
              <pattern id="meshHatch" width="8" height="8" patternUnits="userSpaceOnUse">
                <path
                  d="M 0 0 L 8 8 M 8 0 L 0 8"
                  stroke="#475569"
                  strokeWidth="0.9"
                />
              </pattern>
              <marker
                id="arrowWater"
                markerWidth="8"
                markerHeight="8"
                refX="6"
                refY="3"
                orient="auto"
              >
                <path d="M0,0 L0,6 L6,3 z" fill="#0284c7" />
              </marker>
              <marker
                id="arrowPotable"
                markerWidth="8"
                markerHeight="8"
                refX="6"
                refY="3"
                orient="auto"
              >
                <path d="M0,0 L0,6 L6,3 z" fill="#0891b2" />
              </marker>
              <marker
                id="arrowSolar"
                markerWidth="8"
                markerHeight="8"
                refX="6"
                refY="3"
                orient="auto"
              >
                <path d="M0,0 L0,6 L6,3 z" fill="#d97706" />
              </marker>
              <marker
                id="arrowLogic"
                markerWidth="7"
                markerHeight="7"
                refX="5"
                refY="3"
                orient="auto"
              >
                <path d="M0,0 L0,6 L5,3 z" fill="#059669" />
              </marker>
            </defs>

            {/* Blueprint Background Grid */}
            <rect width="960" height="660" fill="url(#bpGrid)" />

            {/* Direct Maximum Rainfall Falling Straight Into Wide-Open 400µm Mesh & Onto Solar Slide */}
            {showWater && (
              <g stroke="#0284c7" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.8">
                <line x1="270" y1="12" x2="270" y2="70" />
                <line x1="315" y1="8" x2="315" y2="62" />
                <line x1="360" y1="12" x2="360" y2="62" />
                <line x1="405" y1="10" x2="405" y2="72" />
                <line x1="560" y1="12" x2="560" y2="76" />
                <line x1="640" y1="8" x2="640" y2="54" />
                <line x1="720" y1="10" x2="720" y2="34" />
              </g>
            )}

            {/* 1. WIDE-OPEN FINE DEBRIS MESH SCREEN (100% UNCOVERED FOR MAXIMUM RAIN) */}
            <g onClick={() => onSelectComponent('mesh')} className="cursor-pointer">
              <path
                d="M 244 96 Q 344 62 444 96 Z"
                fill="url(#meshHatch)"
                stroke={isActive('mesh') ? '#0284c7' : '#334155'}
                strokeWidth={isActive('mesh') ? '3' : '2'}
              />
              <rect
                x="238"
                y="92"
                width="212"
                height="10"
                rx="3"
                fill="#cbd5e1"
                stroke="#334155"
                strokeWidth="1.5"
              />
              <ellipse cx="298" cy="76" rx="10" ry="3.5" transform="rotate(-14 298 76)" fill="#b45309" />
              <ellipse cx="393" cy="78" rx="9" ry="3.5" transform="rotate(18 393 78)" fill="#854d0e" />
              <text x="16" y="74" fontSize="11.5" fontWeight="700" fill="#0f172a">
                Open 400µm Debris Mesh
              </text>
              <text x="16" y="89" fontSize="9.5" fill="#475569" fontFamily="JetBrains Mono, monospace">
                100% Open Top · Max Rainfall
              </text>
              <line x1="184" y1="82" x2="246" y2="84" stroke="#64748b" strokeWidth="1" />
            </g>

            {/* 2. 208L BLUE HDPE DRUM + INTERNAL 35° V-FUNNEL */}
            <g onClick={() => onSelectComponent('drum')} className="cursor-pointer">
              <rect
                x="246"
                y="102"
                width="196"
                height="182"
                rx="6"
                fill="#dbeafe"
                stroke={isActive('drum') ? '#0284c7' : '#1d4ed8'}
                strokeWidth={isActive('drum') ? '3' : '2'}
              />
              <path
                d="M 250 140 L 438 140 L 438 220 L 344 282 L 250 220 Z"
                fill="#93c5fd"
                opacity="0.72"
              />
              <path d="M 246 122 L 218 122 L 218 142" fill="none" stroke="#475569" strokeWidth="5" />
              <text x="102" y="126" fontSize="10.5" fill="#475569" fontFamily="JetBrains Mono, monospace">
                1-1/4&quot; Overflow
              </text>
              <text x="344" y="176" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1e3a8a">
                208L HDPE DRUM
              </text>
              <text
                x="344"
                y="194"
                textAnchor="middle"
                fontSize="11"
                fill="#1e40af"
                fontFamily="JetBrains Mono, monospace"
              >
                55 Gal · Full-Drain V-Bottom
              </text>
            </g>

            {/* 2B. INTERNAL 35° V-SHAPED FULL-DRAIN FUNNEL */}
            <g onClick={() => onSelectComponent('funnel')} className="cursor-pointer">
              <polygon points="248,220 334,284 248,284" fill="#e2e8f0" opacity="0.9" />
              <polygon points="440,220 354,284 440,284" fill="#e2e8f0" opacity="0.9" />
              <path
                d="M 248 220 L 336 284 L 336 302 M 440 220 L 352 284 L 352 302"
                fill="none"
                stroke={isActive('funnel') ? '#0284c7' : '#334155'}
                strokeWidth={isActive('funnel') ? '4' : '3'}
                strokeLinejoin="round"
              />
              <rect x="330" y="296" width="28" height="16" rx="2" fill="#b45309" />
              <text x="344" y="242" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f172a">
                35° V-Funnel
              </text>
              <text x="344" y="256" textAnchor="middle" fontSize="9.5" fill="#334155" fontFamily="JetBrains Mono, monospace">
                0L Water Left Behind
              </text>
              <line x1="176" y1="242" x2="262" y2="242" stroke="#64748b" strokeWidth="1" />
              <text x="16" y="238" fontSize="11.5" fontWeight="600" fill="#0f172a">
                Internal V-Funnel Liner
              </text>
              <text x="16" y="253" fontSize="10" fill="#475569" fontFamily="JetBrains Mono, monospace">
                Center 3/4&quot; Brass Tee
              </text>
            </g>

            {/* 3. SLEEK CYLINDRICAL SHEET-METAL DISPENSER COLUMN & 360° CONICAL RAIN SKIRT */}
            <g onClick={() => onSelectComponent('cabinet')} className="cursor-pointer">
              {/* Sleek Cylindrical Middle Column (narrower Ø0.84m matching drum width, removing bulky box!) */}
              <rect
                x="212"
                y="286"
                width="264"
                height="294"
                rx="6"
                fill="#f1f5f9"
                fillOpacity="0.9"
                stroke={isActive('cabinet') ? '#0284c7' : '#475569'}
                strokeWidth={isActive('cabinet') ? '3.5' : '2.4'}
              />
              {/* Subtle vertical shading strips to convey cylindrical rolled sheet-metal body */}
              <rect x="213" y="288" width="22" height="290" fill="#cbd5e1" opacity="0.45" />
              <rect x="453" y="288" width="22" height="290" fill="#cbd5e1" opacity="0.45" />

              {/* 360° Conical Encircling Rain Skirt hugging the blue drum wall (ZERO flat top surface!) */}
              <polygon
                points="116,306 246,266 246,284 212,296 116,315"
                fill="#334155"
                stroke="#0f172a"
                strokeWidth="1.5"
              />
              <polygon
                points="442,266 572,306 572,315 476,296 442,284"
                fill="#334155"
                stroke="#0f172a"
                strokeWidth="1.5"
              />
              {/* Waterproof EPDM collar ring gripping drum wall */}
              <rect x="242" y="261" width="204" height="7" rx="3" fill="#0f172a" />
              {/* Radial 45° steel support gussets under conical skirt */}
              <line x1="212" y1="336" x2="152" y2="309" stroke="#475569" strokeWidth="3" />
              <line x1="476" y1="336" x2="536" y2="309" stroke="#475569" strokeWidth="3" />

              {/* Rain runoff arrows sliding straight off conical skirt eaves */}
              {showWater && (
                <g stroke="#0284c7" strokeWidth="2" strokeDasharray="4 3">
                  <line x1="234" y1="262" x2="122" y2="296" />
                  <line x1="454" y1="262" x2="566" y2="296" />
                </g>
              )}

              {/* Callout for 360° conical rain skirt */}
              <text x="16" y="286" fontSize="10" fontWeight="700" fill="#0f172a">
                360° Conical Rain Skirt
              </text>
              <text x="16" y="299" fontSize="9" fill="#475569" fontFamily="JetBrains Mono, monospace">
                24° Slope · Zero Stagnant Top
              </text>

              {/* Curved front service door outline */}
              <rect
                x="224"
                y="306"
                width="240"
                height="264"
                rx="4"
                fill="none"
                stroke="#94a3b8"
                strokeWidth="1.2"
                strokeDasharray="6 4"
              />
              {/* Bottom circular steel base ring & 4" Locking Swivel Casters */}
              <rect x="212" y="570" width="264" height="12" fill="#475569" />
              {[242, 446].map((wx) => (
                <g key={wx}>
                  <rect x={wx - 16} y="582" width="32" height="8" fill="#64748b" />
                  <circle cx={wx} cy="608" r="18" fill="#1e293b" stroke="#475569" strokeWidth="2" />
                  <circle cx={wx} cy="608" r="7" fill="#cbd5e1" />
                  <rect x={wx + 12} y="592" width="12" height="6" rx="1" fill="#dc2626" />
                </g>
              ))}
              {/* Ground baseline */}
              <line x1="150" y1="628" x2="540" y2="628" stroke="#94a3b8" strokeWidth="1.5" />
              <text x="344" y="646" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
                Cylindrical Ø0.84m Rolled Sheet-Metal Tower · 360° Conical Skirt · 4&quot; Casters
              </text>
            </g>

            {/* 4. 50W 18V SOLAR PANEL RAINWATER CATCHMENT SLIDE (TILTED TOWARD OPEN DRUM RIM) */}
            <g
              onClick={() => onSelectComponent('solar')}
              className="cursor-pointer"
            >
              {/* Support strut rising through EPDM boot on conical skirt */}
              <path d="M 476 286 L 560 154 L 640 88" fill="none" stroke="#475569" strokeWidth="4.5" />
              {/* Angled 24° Solar Panel acting as a Rain Slide into the open 400µm mesh */}
              <polygon
                points="482,92 786,28 796,46 492,110"
                fill="#1e3a5f"
                stroke={isActive('solar') ? '#d97706' : '#0f172a'}
                strokeWidth={isActive('solar') ? '3' : '2.2'}
              />
              {/* Stainless rainwater slide drip lip pouring onto right edge of open mesh */}
              <path
                d="M 484 100 L 444 106"
                fill="none"
                stroke="#94a3b8"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {showWater && (
                <path
                  d="M 756 30 L 478 88 L 434 94"
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth="2.8"
                  strokeDasharray="6 3"
                  markerEnd="url(#arrowWater)"
                />
              )}
              <text x="698" y="128" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
                50W 18V Solar Panel Rain Slide
              </text>
              <text
                x="698"
                y="144"
                textAnchor="middle"
                fontSize="10"
                fill="#0369a1"
                fontFamily="JetBrains Mono, monospace"
              >
                24° Glass Slide → Open 400µm Mesh
              </text>
            </g>

            {/* 5. LEFT CYLINDER-MOUNTED UTILITY FAUCET + SAFETY LABEL & DRIP TRAY */}
            <g
              onClick={() => onSelectComponent('utility-tap')}
              className="cursor-pointer"
              opacity={showWater ? 1 : 0.22}
            >
              {/* Amber Safety Sign Plate */}
              <rect x="44" y="328" width="144" height="34" rx="4" fill="#fffbeb" stroke="#d97706" strokeWidth="1.6" />
              <rect x="44" y="328" width="144" height="14" rx="3" fill="#b45309" />
              <text x="116" y="338" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#ffffff">
                NOT FOR DRINKING
              </text>
              <text x="116" y="354" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#78350f">
                WASHING HANDS &amp; UTILITY
              </text>
              {/* Escutcheon flange mounted through left cylindrical wall (x = 212) */}
              <rect x="204" y="366" width="12" height="32" rx="2" fill="#94a3b8" stroke="#334155" strokeWidth="1.2" />
              <path
                d="M 204 382 L 158 382 L 158 406"
                fill="none"
                stroke="#b45309"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <line x1="172" y1="368" x2="194" y2="368" stroke="#dc2626" strokeWidth="5" strokeLinecap="round" />
              {/* Stainless Drip Tray */}
              <rect x="142" y="424" width="70" height="10" rx="2" fill="#94a3b8" stroke="#334155" strokeWidth="1.2" />
              <text x="44" y="450" fontSize="9.5" fill="#0369a1" fontFamily="JetBrains Mono, monospace">
                Gravity · 20–50µm Pre-Filter
              </text>
            </g>

            {/* 6. MODULAR QUICK-CONNECT MULTI-STAGE FILTER RAIL (COMPACT INSIDE CYLINDER) */}
            <g
              onClick={() => onSelectComponent('filters')}
              className="cursor-pointer"
              opacity={showWater ? 1 : 0.22}
            >
              {/* Slide-out quick-connect rail bar */}
              <rect x="222" y="324" width="180" height="12" rx="2" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" />
              {[
                { x: 226, label: '20-50µm', sub: 'Pleated', fill: '#e0f2fe', stroke: '#0284c7' },
                { x: 286, label: '5µm', sub: 'PP (Stg 1)', fill: '#f0f9ff', stroke: '#0369a1' },
                { x: 346, label: 'CTO', sub: 'Carbon (2)', fill: '#dbeafe', stroke: '#1d4ed8' },
              ].map((st) => (
                <g key={st.label}>
                  <rect
                    x={st.x}
                    y="336"
                    width="50"
                    height="72"
                    rx="5"
                    fill={st.fill}
                    stroke={isActive('filters') ? '#0891b2' : st.stroke}
                    strokeWidth={isActive('filters') ? '2.5' : '1.6'}
                  />
                  {/* Quick-connect blue collars */}
                  <rect x={st.x - 4} y="344" width="5" height="10" rx="1" fill="#0284c7" />
                  <rect x={st.x + 49} y="344" width="5" height="10" rx="1" fill="#0284c7" />
                  <text x={st.x + 25} y="368" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0f172a" fontFamily="JetBrains Mono, monospace">
                    {st.label}
                  </text>
                  <text x={st.x + 25} y="384" textAnchor="middle" fontSize="8" fill="#475569">
                    {st.sub}
                  </text>
                </g>
              ))}

              {/* Stage 3: 10-Inch Inline 0.01µm Hollow-Fiber UF Membrane */}
              <rect
                x="224"
                y="428"
                width="112"
                height="28"
                rx="14"
                fill="#e2e8f0"
                stroke={isActive('filters') ? '#0891b2' : '#334155'}
                strokeWidth="2"
              />
              <text x="280" y="446" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0f172a" fontFamily="JetBrains Mono, monospace">
                Stage 3: 0.01µm UF
              </text>
            </g>

            {/* 7. SEAFLO 21-SERIES 12V DIAPHRAGM PUMP (BETWEEN STAGE 1 PP & STAGE 2 CTO) */}
            <g onClick={() => onSelectComponent('pump')} className="cursor-pointer">
              <rect
                x="388"
                y="494"
                width="78"
                height="58"
                rx="6"
                fill="#1e293b"
                stroke={isActive('pump') ? '#0284c7' : '#0f172a'}
                strokeWidth={isActive('pump') ? '3' : '1.8'}
              />
              <text x="427" y="518" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#f8fafc">
                SEAFLO
              </text>
              <text x="427" y="534" textAnchor="middle" fontSize="8.5" fill="#38bdf8" fontFamily="JetBrains Mono, monospace">
                12V · 4.1L/m
              </text>
            </g>

            {/* 8. SMART DIGITAL MONITORING (YF-S201, TURBIDITY, N/C SOLENOID, ESP32, 16×2 LCD) */}
            <g onClick={() => onSelectComponent('smart-control')} className="cursor-pointer">
              {/* Inline YF-S201 Flow + Optical Turbidity */}
              <rect
                x="346"
                y="426"
                width="54"
                height="32"
                rx="4"
                fill="#ecfdf5"
                stroke={isActive('smart-control') ? '#059669' : '#047857'}
                strokeWidth="1.8"
              />
              <text x="373" y="440" textAnchor="middle" fontSize="8" fontWeight="700" fill="#065f46" fontFamily="JetBrains Mono, monospace">
                YF-S201
              </text>
              <text x="373" y="451" textAnchor="middle" fontSize="7.5" fill="#047857">
                + NTU Opt
              </text>

              {/* 12V Normally-Closed Solenoid Valve */}
              <rect
                x="408"
                y="426"
                width="58"
                height="32"
                rx="4"
                fill="#fef2f2"
                stroke={isActive('smart-control') ? '#dc2626' : '#b91c1c'}
                strokeWidth="1.8"
              />
              <text x="437" y="440" textAnchor="middle" fontSize="8" fontWeight="700" fill="#991b1b" fontFamily="JetBrains Mono, monospace">
                12V N/C
              </text>
              <text x="437" y="451" textAnchor="middle" fontSize="7.5" fill="#b91c1c">
                Solenoid
              </text>

              {/* ESP32 + 2-Ch Relay + 16×2 I2C LCD Panel Block (Right Panel) */}
              <g opacity={showElectrical ? 1 : 0.25}>
                <rect
                  x="646"
                  y="456"
                  width="244"
                  height="118"
                  rx="6"
                  fill="#0f172a"
                  stroke={isActive('smart-control') ? '#10b981' : '#334155'}
                  strokeWidth={isActive('smart-control') ? '3' : '1.8'}
                />
                <rect x="662" y="470" width="136" height="44" rx="4" fill="#064e3b" stroke="#10b981" strokeWidth="1.2" />
                <text x="730" y="489" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6ee7b7" fontFamily="JetBrains Mono, monospace">
                  NTU: 1.2  4.1L/m
                </text>
                <text x="730" y="504" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#a7f3d0" fontFamily="JetBrains Mono, monospace">
                  16×2 I2C LCD (Door)
                </text>
                <rect x="810" y="470" width="66" height="44" rx="4" fill="#1d4ed8" />
                <text x="843" y="490" textAnchor="middle" fontSize="9" fontWeight="700" fill="#eff6ff">
                  2-Ch
                </text>
                <text x="843" y="503" textAnchor="middle" fontSize="9" fill="#bfdbfe">
                  Relay
                </text>
                <text x="768" y="538" textAnchor="middle" fontSize="11" fontWeight="700" fill="#f8fafc">
                  ESP32 MCU + 12V→5V Buck (500ms)
                </text>
                <text x="768" y="556" textAnchor="middle" fontSize="9.5" fill="#94a3b8" fontFamily="JetBrains Mono, monospace">
                  Shutoff &gt; 5.0 NTU · Alert @ 1,000 L
                </text>
              </g>
            </g>

            {/* 9. HYBRID SOLAR-AC POWER & 12V BATTERY BAY */}
            <g
              onClick={() => onSelectComponent('power-bay')}
              className="cursor-pointer"
              opacity={showElectrical ? 1 : 0.25}
            >
              {/* 12V Battery inside lower left cylinder tray */}
              <rect
                x="222"
                y="494"
                width="92"
                height="58"
                rx="6"
                fill="#0f172a"
                stroke={isActive('power-bay') ? '#dc2626' : '#334155'}
                strokeWidth={isActive('power-bay') ? '3' : '1.8'}
              />
              <rect x="290" y="486" width="12" height="8" rx="1" fill="#dc2626" />
              <rect x="234" y="486" width="12" height="8" rx="1" fill="#475569" />
              <text x="268" y="518" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#f8fafc">
                12V Battery
              </text>
              <text x="268" y="534" textAnchor="middle" fontSize="8.5" fill="#38bdf8" fontFamily="JetBrains Mono, monospace">
                Slide Tray
              </text>

              {/* ZJW 12V 10A AC Brick inside cylinder */}
              <rect
                x="322"
                y="506"
                width="58"
                height="46"
                rx="4"
                fill="#334155"
                stroke={isActive('power-bay') ? '#f59e0b' : '#0f172a'}
                strokeWidth="1.6"
              />
              <text x="351" y="527" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#f8fafc">
                ZJW 12V
              </text>
              <text x="351" y="540" textAnchor="middle" fontSize="8" fill="#cbd5e1" fontFamily="JetBrains Mono, monospace">
                10A AC
              </text>

              {/* Hybrid Power Regulation Block (Solar Charge Ctrl + 12V Buck + 10A/5A Fuses) */}
              <rect
                x="646"
                y="264"
                width="244"
                height="112"
                rx="6"
                fill="#1e293b"
                stroke={isActive('power-bay') ? '#d97706' : '#0f172a'}
                strokeWidth={isActive('power-bay') ? '3' : '1.8'}
              />
              <text x="768" y="290" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#f8fafc">
                Hybrid Solar-AC 12V Power Bus
              </text>
              <text x="768" y="308" textAnchor="middle" fontSize="9.5" fill="#fcd34d" fontFamily="JetBrains Mono, monospace">
                12V Solar Charge Ctrl + 12V Buck
              </text>
              <rect x="664" y="324" width="208" height="36" rx="4" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.4" />
              <text x="768" y="346" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b91c1c" fontFamily="JetBrains Mono, monospace">
                10A Main Fuse · 5A Pump Fuse
              </text>
            </g>

            {/* 10. RIGHT CYLINDER-MOUNTED POTABLE DRINKING WATER FAUCET + LABEL & DRIP TRAY */}
            <g
              onClick={() => onSelectComponent('potable-tap')}
              className="cursor-pointer"
              opacity={showWater ? 1 : 0.22}
            >
              {/* Blue Potable Water Sign Plate (sheltered cleanly under 360° conical rain skirt!) */}
              <rect x="492" y="322" width="110" height="32" rx="4" fill="#ffffff" stroke="#0284c7" strokeWidth="1.6" />
              <rect x="492" y="322" width="110" height="13" rx="3" fill="#0369a1" />
              <text x="547" y="331.5" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#ffffff">
                POTABLE WATER
              </text>
              <text x="547" y="347" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0f172a">
                SAFE FOR DRINKING
              </text>
              <rect x="472" y="366" width="12" height="32" rx="2" fill="#94a3b8" stroke="#334155" strokeWidth="1.2" />
              <path
                d="M 484 382 L 524 382 L 524 366 Q 524 356 540 356 Q 554 356 554 374"
                fill="none"
                stroke="#475569"
                strokeWidth="6"
                strokeLinecap="round"
              />
              {/* Stainless Cup/Jug Drip Tray */}
              <rect x="476" y="424" width="88" height="10" rx="2" fill="#94a3b8" stroke="#334155" strokeWidth="1.2" />
              <text x="488" y="448" fontSize="9.5" fill="#0891b2" fontFamily="JetBrains Mono, monospace">
                0.01µm UF · ≤5.0 NTU
              </text>
            </g>

            {/* HYDRAULIC ROUTING LINES */}
            {showWater && (
              <g fill="none">
                {/* V-funnel apex tee -> Pleated Pre-Filter -> Left Cylinder Tap */}
                <path
                  d="M 330 304 L 251 304 L 251 336"
                  stroke="#0284c7"
                  strokeWidth="3.2"
                  markerEnd="url(#arrowWater)"
                />
                <path
                  d="M 226 382 L 216 382"
                  stroke="#0284c7"
                  strokeWidth="3.5"
                  markerEnd="url(#arrowWater)"
                />
                {/* Pre-filter -> Stage 1 (5µm PP) -> SEAFLO Pump -> Stage 2 (CTO) */}
                <path
                  d="M 276 350 L 286 350"
                  stroke="#0284c7"
                  strokeWidth="3"
                />
                <path
                  d="M 311 408 L 311 418 L 427 418 L 427 494"
                  stroke="#0284c7"
                  strokeWidth="3"
                  markerEnd="url(#arrowWater)"
                />
                <path
                  d="M 404 494 L 404 414 L 371 414 L 371 408"
                  stroke="#0891b2"
                  strokeWidth="3"
                />
                {/* Stage 2 (CTO) -> Stage 3 (0.01µm UF) -> YF-S201/Turbidity -> 12V N/C Solenoid -> Right Cylinder Tap */}
                <path
                  d="M 396 350 L 402 350 L 402 420 L 280 420 L 280 428"
                  stroke="#0891b2"
                  strokeWidth="3"
                />
                <path
                  d="M 336 442 L 346 442 M 400 442 L 408 442"
                  stroke="#06b6d4"
                  strokeWidth="3.2"
                  markerEnd="url(#arrowPotable)"
                />
                <path
                  d="M 437 426 L 437 382 L 472 382"
                  stroke="#06b6d4"
                  strokeWidth="3.2"
                  strokeDasharray="6 3"
                  markerEnd="url(#arrowPotable)"
                />
              </g>
            )}

            {/* ELECTRICAL & ESP32 SIGNAL ROUTING LINES */}
            {showElectrical && (
              <g fill="none">
                {/* 50W Solar Rain-Slide -> Hybrid 12V Bus */}
                <path
                  d="M 712 68 L 766 68 L 766 264"
                  stroke="#d97706"
                  strokeWidth="3.4"
                  markerEnd="url(#arrowSolar)"
                />
                {/* Hybrid 12V Bus -> 12V Battery + Pump (+12V Red) */}
                <path
                  d="M 646 342 L 584 342 L 584 560 L 283 560 L 283 552"
                  stroke="#dc2626"
                  strokeWidth="2.6"
                />
                <path
                  d="M 584 522 L 466 522"
                  stroke="#dc2626"
                  strokeWidth="2.6"
                />
                {/* Hybrid 12V Bus -> ESP32 12V->5V Buck */}
                <path
                  d="M 768 376 L 768 456"
                  stroke="#dc2626"
                  strokeWidth="2.6"
                />
                {/* ESP32 5V Logic -> YF-S201, Turbidity & N/C Solenoid */}
                <path
                  d="M 646 492 L 552 492 L 552 444 L 466 444"
                  stroke="#059669"
                  strokeWidth="2.4"
                  strokeDasharray="5 3"
                  markerEnd="url(#arrowLogic)"
                />
                <text x="598" y="484" fontSize="9.5" fill="#047857" fontFamily="JetBrains Mono, monospace">
                  5V Signals / Relay
                </text>
                <text x="598" y="554" fontSize="9.5" fill="#b91c1c" fontFamily="JetBrains Mono, monospace">
                  +12V DC (10A/5A)
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Right 4 Columns: Active Component Spec + Mesh Cross-Section Detail */}
        <div className="lg:col-span-4 space-y-6">
          {/* Selected Component Engineering Spec */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="text-xs text-slate-500 mb-1">
              {activeSpec.subsystem}
            </div>
            <h2 className="text-lg font-bold text-slate-900 mb-2">
              {activeSpec.name}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-5">
              {activeSpec.summary}
            </p>

            <div className="divide-y divide-slate-100 border-t border-b border-slate-100">
              {activeSpec.specs.map((item) => (
                <div
                  key={item.label}
                  className="py-2.5 flex items-baseline justify-between gap-4 text-xs"
                >
                  <span className="text-slate-500">{item.label}</span>
                  <span className="font-mono-num font-medium text-slate-900 text-right">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-2 text-xs text-slate-600 leading-relaxed">
              <span className="font-semibold text-slate-900">Maintenance: </span>
              {activeSpec.maintenance}
            </div>
          </div>

          {/* Fine Debris Mesh Screen Cross-Section Detail */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="text-xs text-slate-500 mb-1">
              Detail A · Drum Top Intake Assembly
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-3">
              Fine Debris Mesh Screen Cross-Section
            </h3>
            <svg
              viewBox="0 0 360 175"
              className="w-full h-auto bg-[#f8fafc] border border-slate-200/80 rounded-lg mb-3"
              role="img"
              aria-label="Cross-section of the dual-layer fine debris mesh screen"
            >
              <ellipse cx="78" cy="36" rx="14" ry="4" transform="rotate(-16 78 36)" fill="#b45309" />
              <ellipse cx="282" cy="38" rx="14" ry="4" transform="rotate(16 282 38)" fill="#854d0e" />
              {[135, 165, 195, 225].map((x) => (
                <g key={x} stroke="#0284c7" strokeWidth="1.6">
                  <line x1={x} y1="12" x2={x} y2="34" />
                  <line x1={x} y1="88" x2={x} y2="128" strokeDasharray="4 4" />
                </g>
              ))}
              <path
                d="M 48 76 Q 180 34 312 76"
                fill="none"
                stroke="#334155"
                strokeWidth="3.5"
                strokeDasharray="10 5"
              />
              <path
                d="M 48 84 Q 180 44 312 84"
                fill="none"
                stroke="#0284c7"
                strokeWidth="2"
                strokeDasharray="2 2"
              />
              <rect x="34" y="76" width="22" height="18" rx="4" fill="#1e293b" />
              <rect x="304" y="76" width="22" height="18" rx="4" fill="#1e293b" />
              <rect x="42" y="94" width="12" height="72" fill="#2563eb" />
              <rect x="306" y="94" width="12" height="72" fill="#2563eb" />
              <text x="180" y="150" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0369a1">
                Filtered Rainwater Only → 208L V-Funnel Drum
              </text>
              <text x="16" y="165" fontSize="9.5" fill="#475569" fontFamily="JetBrains Mono, monospace">
                EPDM Seal + SS Lock Ring
              </text>
              <text x="218" y="165" fontSize="9.5" fill="#475569" fontFamily="JetBrains Mono, monospace">
                8° Self-Shedding Pitch
              </text>
            </svg>
            <p className="text-xs text-slate-600 leading-relaxed">
              The 8° upward dome sheds leaves and twigs off the 4 mm outer grid while the inner 400 µm stainless weave stops grit and insects before rainwater enters the 35° V-funnel drum.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
