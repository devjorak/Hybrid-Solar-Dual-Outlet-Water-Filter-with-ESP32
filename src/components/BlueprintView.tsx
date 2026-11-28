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
            viewBox="0 0 960 725"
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
            <rect width="960" height="725" fill="url(#bpGrid)" />

            {/* Direct Maximum Rainfall Falling Across Wide Ø1.56m Funnel Umbrella & Revolving Solar Panel */}
            {showWater && (
              <g stroke="#0284c7" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.8">
                <line x1="210" y1="10" x2="210" y2="54" />
                <line x1="265" y1="8" x2="265" y2="46" />
                <line x1="344" y1="8" x2="344" y2="42" />
                <line x1="423" y1="8" x2="423" y2="46" />
                <line x1="478" y1="10" x2="478" y2="54" />
                <line x1="590" y1="10" x2="590" y2="62" />
                <line x1="680" y1="8" x2="680" y2="42" />
                <line x1="760" y1="10" x2="760" y2="26" />
              </g>
            )}

            {/* 1. WIDE Ø1.56m INVERTED-UMBRELLA CATCHMENT FUNNEL + CROWNED 400µm MESH CANOPY */}
            <g onClick={() => onSelectComponent('mesh')} className="cursor-pointer">
              {/* Flared Inverted-Umbrella Catchment Funnel Cone */}
              <polygon
                points="178,64 510,64 442,102 246,102"
                fill="#e2e8f0"
                stroke={isActive('mesh') ? '#0284c7' : '#334155'}
                strokeWidth={isActive('mesh') ? '3' : '2'}
              />
              {/* 8-rib structural umbrella underside struts */}
              <line x1="246" y1="102" x2="182" y2="66" stroke="#475569" strokeWidth="2.4" />
              <line x1="300" y1="102" x2="270" y2="64" stroke="#64748b" strokeWidth="1.4" />
              <line x1="388" y1="102" x2="418" y2="64" stroke="#64748b" strokeWidth="1.4" />
              <line x1="442" y1="102" x2="506" y2="66" stroke="#475569" strokeWidth="2.4" />
              {/* Crowned Removable 400µm Stainless Mesh Canopy sitting on top of the Funnel Umbrella */}
              <path
                d="M 176 64 Q 344 34 512 64 Z"
                fill="url(#meshHatch)"
                stroke={isActive('mesh') ? '#0284c7' : '#334155'}
                strokeWidth={isActive('mesh') ? '3' : '2'}
              />
              {/* Center lift handle on umbrella mesh */}
              <line x1="344" y1="48" x2="344" y2="36" stroke="#334155" strokeWidth="2.5" />
              <circle cx="344" cy="33" r="4.5" fill="none" stroke="#1e293b" strokeWidth="2" />
              {/* Drum collar clamp ring */}
              <rect
                x="238"
                y="94"
                width="212"
                height="10"
                rx="3"
                fill="#cbd5e1"
                stroke="#334155"
                strokeWidth="1.5"
              />
              <ellipse cx="242" cy="52" rx="10" ry="3.5" transform="rotate(-10 242 52)" fill="#b45309" />
              <ellipse cx="446" cy="52" rx="9" ry="3.5" transform="rotate(12 446 52)" fill="#854d0e" />
              <text x="16" y="48" fontSize="11.5" fontWeight="700" fill="#0f172a">
                Ø1.56m Funnel Umbrella
              </text>
              <text x="16" y="63" fontSize="9.5" fill="#475569" fontFamily="JetBrains Mono, monospace">
                400µm Mesh Canopy · 4.3× Catch
              </text>
              <line x1="154" y1="56" x2="184" y2="56" stroke="#64748b" strokeWidth="1" />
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

            {/* 3. EXTENDED CYLINDRICAL SHEET-METAL DISPENSER COLUMN & 360° CONICAL RAIN SKIRT */}
            <g onClick={() => onSelectComponent('cabinet')} className="cursor-pointer">
              {/* Extended Cylindrical Middle Column (Ø0.84m × 1.66m housing upper filters, 20L blackout jug & lower power bay) */}
              <rect
                x="212"
                y="286"
                width="264"
                height="356"
                rx="6"
                fill="#f1f5f9"
                fillOpacity="0.9"
                stroke={isActive('cabinet') ? '#0284c7' : '#475569'}
                strokeWidth={isActive('cabinet') ? '3.5' : '2.4'}
              />
              {/* Subtle vertical shading strips to convey cylindrical rolled sheet-metal body */}
              <rect x="213" y="288" width="22" height="352" fill="#cbd5e1" opacity="0.45" />
              <rect x="453" y="288" width="22" height="352" fill="#cbd5e1" opacity="0.45" />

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

              {/* Curved front service door outline + elevated reserve shelf divider */}
              <rect
                x="224"
                y="306"
                width="240"
                height="326"
                rx="4"
                fill="none"
                stroke="#94a3b8"
                strokeWidth="1.2"
                strokeDasharray="6 4"
              />
              <line x1="214" y1="532" x2="474" y2="532" stroke="#64748b" strokeWidth="2.4" />
              {/* Bottom circular steel base ring & 4" Locking Swivel Casters */}
              <rect x="212" y="634" width="264" height="12" fill="#475569" />
              {[242, 446].map((wx) => (
                <g key={wx}>
                  <rect x={wx - 16} y="646" width="32" height="8" fill="#64748b" />
                  <circle cx={wx} cy="672" r="18" fill="#1e293b" stroke="#475569" strokeWidth="2" />
                  <circle cx={wx} cy="672" r="7" fill="#cbd5e1" />
                  <rect x={wx + 12} y="656" width="12" height="6" rx="1" fill="#dc2626" />
                </g>
              ))}
              {/* Ground baseline */}
              <line x1="150" y1="692" x2="540" y2="692" stroke="#94a3b8" strokeWidth="1.5" />
              <text x="344" y="710" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
                Extended Cylindrical Ø0.84m × 1.66m Tower · 20L Blackout Bay · 4&quot; Casters
              </text>
            </g>

            {/* 4. 360° REVOLVING SOLAR PANEL SLEW RING + COUNTERWEIGHT + 50W SOLAR WING */}
            <g
              onClick={() => onSelectComponent('solar')}
              className="cursor-pointer"
            >
              {/* 360° Stainless Slew-Bearing Track encircling upper drum neck */}
              <rect
                x="234"
                y="108"
                width="220"
                height="14"
                rx="4"
                fill="#334155"
                stroke={isActive('solar') ? '#d97706' : '#0f172a'}
                strokeWidth="1.8"
              />
              {/* 180° Opposite Counterweight Pod & Manual Revolve Handle (Left Side) */}
              <line x1="234" y1="115" x2="148" y2="115" stroke="#475569" strokeWidth="4.5" />
              <rect x="116" y="106" width="34" height="18" rx="5" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
              <path d="M 122 124 L 112 138 L 138 138" fill="none" stroke="#94a3b8" strokeWidth="2.5" />
              <text x="16" y="108" fontSize="9.5" fontWeight="700" fill="#0f172a">
                180° Counterweight
              </text>
              <text x="16" y="121" fontSize="8.5" fill="#475569" fontFamily="JetBrains Mono, monospace">
                360° Revolve Handle
              </text>
              {/* Swept Cantilever Arm clearing beneath umbrella rim up to 50W Solar Panel */}
              <path d="M 454 115 L 542 108 L 622 66" fill="none" stroke="#475569" strokeWidth="4.5" />
              {/* Angled 24° Solar Panel revolving 360° around the Funnel Umbrella */}
              <polygon
                points="520,66 804,16 814,34 530,84"
                fill="#1e3a5f"
                stroke={isActive('solar') ? '#d97706' : '#0f172a'}
                strokeWidth={isActive('solar') ? '3' : '2.2'}
              />
              {/* Stainless rainwater slide drip lip pouring onto outer edge of Funnel Umbrella mesh */}
              <path
                d="M 524 76 L 494 68"
                fill="none"
                stroke="#94a3b8"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {showWater && (
                <path
                  d="M 780 18 L 522 62 L 490 62"
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth="2.6"
                  strokeDasharray="6 3"
                  markerEnd="url(#arrowWater)"
                />
              )}
              <text x="720" y="106" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
                360° Revolving 50W Solar Wing
              </text>
              <text
                x="720"
                y="122"
                textAnchor="middle"
                fontSize="10"
                fill="#0369a1"
                fontFamily="JetBrains Mono, monospace"
              >
                Orbits Funnel · Slip-Ring Power
              </text>
            </g>

            {/* 5. LEFT CYLINDER-MOUNTED UTILITY FAUCET + SAFETY LABEL & DRIP TRAY */}
            <g
              onClick={() => onSelectComponent('utility-tap')}
              className="cursor-pointer"
              opacity={showWater ? 1 : 0.22}
            >
              {/* Amber Safety Sign Plate */}
              <rect x="44" y="452" width="144" height="34" rx="4" fill="#fffbeb" stroke="#d97706" strokeWidth="1.6" />
              <rect x="44" y="452" width="144" height="14" rx="3" fill="#b45309" />
              <text x="116" y="462" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#ffffff">
                NOT FOR DRINKING
              </text>
              <text x="116" y="478" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#78350f">
                WASHING HANDS &amp; UTILITY
              </text>
              {/* Escutcheon flange mounted through left cylindrical wall (x = 212) */}
              <rect x="204" y="490" width="12" height="32" rx="2" fill="#94a3b8" stroke="#334155" strokeWidth="1.2" />
              <path
                d="M 204 506 L 158 506 L 158 530"
                fill="none"
                stroke="#b45309"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <line x1="172" y1="492" x2="194" y2="492" stroke="#dc2626" strokeWidth="5" strokeLinecap="round" />
              {/* Stainless Drip Tray */}
              <rect x="142" y="548" width="70" height="10" rx="2" fill="#94a3b8" stroke="#334155" strokeWidth="1.2" />
              <text x="44" y="574" fontSize="9.5" fill="#0369a1" fontFamily="JetBrains Mono, monospace">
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

            {/* 6B. INTERNAL 20L BLACKOUT DRINKING WATER RESERVE JUG (ELEVATED ABOVE RIGHT TAP FOR 0W GRAVITY DISPENSE) */}
            <g
              onClick={() => onSelectComponent('reserve-jug')}
              className="cursor-pointer"
              opacity={showWater ? 1 : 0.22}
            >
              {/* Jug Neck & Blue Hygienic Cap */}
              <rect x="388" y="464" width="26" height="8" rx="2" fill="#0284c7" stroke="#0369a1" strokeWidth="1.2" />
              {/* Sculpted Clear 20L Polycarbonate Jug Body */}
              <rect
                x="342"
                y="472"
                width="116"
                height="58"
                rx="10"
                fill="#ecfeff"
                stroke={isActive('reserve-jug') ? '#0891b2' : '#0284c7'}
                strokeWidth={isActive('reserve-jug') ? '3' : '2'}
              />
              {/* Internal Safe Drinking Water Level */}
              <rect x="345" y="486" width="110" height="41" rx="7" fill="#67e8f9" opacity="0.55" />
              {/* Internal Float Shutoff Ball */}
              <circle cx="362" cy="484" r="5" fill="#ffffff" stroke="#0369a1" strokeWidth="1.2" />
              <text x="400" y="502" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#0f172a">
                20L Potable Jug
              </text>
              <text x="400" y="516" textAnchor="middle" fontSize="8" fontWeight="600" fill="#0e7490" fontFamily="JetBrains Mono, monospace">
                0W Blackout Gravity
              </text>
              {/* Sight-glass indicator note on left of shelf */}
              <text x="278" y="494" textAnchor="middle" fontSize="8" fontWeight="600" fill="#475569">
                Front Door
              </text>
              <text x="278" y="506" textAnchor="middle" fontSize="8" fill="#0369a1" fontFamily="JetBrains Mono, monospace">
                Sight-Glass
              </text>
            </g>

            {/* 7. SEAFLO 21-SERIES 12V DIAPHRAGM PUMP (LOWER BAY) */}
            <g onClick={() => onSelectComponent('pump')} className="cursor-pointer">
              <rect
                x="388"
                y="558"
                width="78"
                height="58"
                rx="6"
                fill="#1e293b"
                stroke={isActive('pump') ? '#0284c7' : '#0f172a'}
                strokeWidth={isActive('pump') ? '3' : '1.8'}
              />
              <text x="427" y="582" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#f8fafc">
                SEAFLO
              </text>
              <text x="427" y="598" textAnchor="middle" fontSize="8.5" fill="#38bdf8" fontFamily="JetBrains Mono, monospace">
                12V · 4.1L/m
              </text>
            </g>

            {/* 8. SMART DIGITAL MONITORING (YF-S201, TURBIDITY, N/C SOLENOID, ESP32, 16×2 LCD) */}
            <g onClick={() => onSelectComponent('smart-control')} className="cursor-pointer">
              {/* Inline YF-S201 Flow + Optical Turbidity */}
              <rect
                x="346"
                y="424"
                width="54"
                height="32"
                rx="4"
                fill="#ecfdf5"
                stroke={isActive('smart-control') ? '#059669' : '#047857'}
                strokeWidth="1.8"
              />
              <text x="373" y="438" textAnchor="middle" fontSize="8" fontWeight="700" fill="#065f46" fontFamily="JetBrains Mono, monospace">
                YF-S201
              </text>
              <text x="373" y="449" textAnchor="middle" fontSize="7.5" fill="#047857">
                + NTU Opt
              </text>

              {/* 12V Normally-Closed Solenoid Valve */}
              <rect
                x="408"
                y="424"
                width="58"
                height="32"
                rx="4"
                fill="#fef2f2"
                stroke={isActive('smart-control') ? '#dc2626' : '#b91c1c'}
                strokeWidth="1.8"
              />
              <text x="437" y="438" textAnchor="middle" fontSize="8" fontWeight="700" fill="#991b1b" fontFamily="JetBrains Mono, monospace">
                12V N/C
              </text>
              <text x="437" y="449" textAnchor="middle" fontSize="7.5" fill="#b91c1c">
                Solenoid
              </text>

              {/* ESP32 + 2-Ch Relay + 16×2 I2C LCD Panel Block (Right Panel) */}
              <g opacity={showElectrical ? 1 : 0.25}>
                <rect
                  x="646"
                  y="520"
                  width="244"
                  height="118"
                  rx="6"
                  fill="#0f172a"
                  stroke={isActive('smart-control') ? '#10b981' : '#334155'}
                  strokeWidth={isActive('smart-control') ? '3' : '1.8'}
                />
                <rect x="662" y="534" width="136" height="44" rx="4" fill="#064e3b" stroke="#10b981" strokeWidth="1.2" />
                <text x="730" y="553" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6ee7b7" fontFamily="JetBrains Mono, monospace">
                  NTU: 1.2  4.1L/m
                </text>
                <text x="730" y="568" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#a7f3d0" fontFamily="JetBrains Mono, monospace">
                  16×2 I2C LCD (Door)
                </text>
                <rect x="810" y="534" width="66" height="44" rx="4" fill="#1d4ed8" />
                <text x="843" y="554" textAnchor="middle" fontSize="9" fontWeight="700" fill="#eff6ff">
                  2-Ch
                </text>
                <text x="843" y="567" textAnchor="middle" fontSize="9" fill="#bfdbfe">
                  Relay
                </text>
                <text x="768" y="602" textAnchor="middle" fontSize="11" fontWeight="700" fill="#f8fafc">
                  ESP32 MCU + 12V→5V Buck (500ms)
                </text>
                <text x="768" y="620" textAnchor="middle" fontSize="9.5" fill="#94a3b8" fontFamily="JetBrains Mono, monospace">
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
                y="558"
                width="92"
                height="58"
                rx="6"
                fill="#0f172a"
                stroke={isActive('power-bay') ? '#dc2626' : '#334155'}
                strokeWidth={isActive('power-bay') ? '3' : '1.8'}
              />
              <rect x="290" y="550" width="12" height="8" rx="1" fill="#dc2626" />
              <rect x="234" y="550" width="12" height="8" rx="1" fill="#475569" />
              <text x="268" y="582" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#f8fafc">
                12V Battery
              </text>
              <text x="268" y="598" textAnchor="middle" fontSize="8.5" fill="#38bdf8" fontFamily="JetBrains Mono, monospace">
                Slide Tray
              </text>

              {/* ZJW 12V 10A AC Brick inside cylinder */}
              <rect
                x="322"
                y="570"
                width="58"
                height="46"
                rx="4"
                fill="#334155"
                stroke={isActive('power-bay') ? '#f59e0b' : '#0f172a'}
                strokeWidth="1.6"
              />
              <text x="351" y="591" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#f8fafc">
                ZJW 12V
              </text>
              <text x="351" y="604" textAnchor="middle" fontSize="8" fill="#cbd5e1" fontFamily="JetBrains Mono, monospace">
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

            {/* 9B. INTERNAL REAR 5M RETRACTABLE AC GRID CORD REEL + IP65 WEATHERPROOF HATCH */}
            <g
              onClick={() => onSelectComponent('ac-reel')}
              className="cursor-pointer"
              opacity={showElectrical ? 1 : 0.25}
            >
              <rect
                x="646"
                y="394"
                width="244"
                height="104"
                rx="6"
                fill="#1e293b"
                stroke={isActive('ac-reel') ? '#ea580c' : '#334155'}
                strokeWidth={isActive('ac-reel') ? '3' : '1.8'}
              />
              {/* Coiled vacuum-style spool icon */}
              <circle cx="688" cy="446" r="24" fill="#0f172a" stroke="#ea580c" strokeWidth="3.5" />
              <circle cx="688" cy="446" r="14" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="5 3" />
              <circle cx="688" cy="446" r="5" fill="#cbd5e1" />
              <text x="794" y="426" textAnchor="middle" fontSize="11" fontWeight="700" fill="#f8fafc">
                5m Retractable AC Reel
              </text>
              <text x="794" y="444" textAnchor="middle" fontSize="9.2" fill="#fdba74" fontFamily="JetBrains Mono, monospace">
                Rear IP65 Hatch · Auto-Rewind
              </text>
              <text x="794" y="462" textAnchor="middle" fontSize="8.8" fill="#cbd5e1" fontFamily="JetBrains Mono, monospace">
                3-Prong 220V → ZJW 12V Brick
              </text>
              <rect x="726" y="472" width="136" height="18" rx="3" fill="#7c2d12" stroke="#ea580c" strokeWidth="1" />
              <text x="794" y="484" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#ffedd5" fontFamily="JetBrains Mono, monospace">
                STOWED INSIDE REAR BAY
              </text>
              {/* Feeder line from Rear AC Reel to ZJW 12V 10A AC Brick */}
              <path
                d="M 646 462 L 604 462 L 604 600 L 380 600"
                fill="none"
                stroke="#ea580c"
                strokeWidth="2.4"
                strokeDasharray="6 3"
              />
            </g>

            {/* 10. RIGHT CYLINDER-MOUNTED POTABLE DRINKING WATER FAUCET (GRAVITY-FED BY 20L RESERVE JUG) */}
            <g
              onClick={() => onSelectComponent('potable-tap')}
              className="cursor-pointer"
              opacity={showWater ? 1 : 0.22}
            >
              {/* Blue Potable Water Sign Plate */}
              <rect x="492" y="446" width="110" height="32" rx="4" fill="#ffffff" stroke="#0284c7" strokeWidth="1.6" />
              <rect x="492" y="446" width="110" height="13" rx="3" fill="#0369a1" />
              <text x="547" y="455.5" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#ffffff">
                POTABLE WATER
              </text>
              <text x="547" y="471" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0f172a">
                SAFE FOR DRINKING
              </text>
              <rect x="472" y="490" width="12" height="32" rx="2" fill="#94a3b8" stroke="#334155" strokeWidth="1.2" />
              <path
                d="M 484 506 L 524 506 L 524 490 Q 524 480 540 480 Q 554 480 554 498"
                fill="none"
                stroke="#475569"
                strokeWidth="6"
                strokeLinecap="round"
              />
              {/* Stainless Cup/Jug Drip Tray */}
              <rect x="476" y="548" width="88" height="10" rx="2" fill="#94a3b8" stroke="#334155" strokeWidth="1.2" />
              <text x="488" y="572" fontSize="9.5" fill="#0891b2" fontFamily="JetBrains Mono, monospace">
                20L Gravity · ≤5.0 NTU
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
                  d="M 251 408 L 251 506 L 216 506"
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
                  d="M 311 408 L 311 416 L 326 416 L 326 546 L 427 546 L 427 558"
                  stroke="#0284c7"
                  strokeWidth="3"
                  markerEnd="url(#arrowWater)"
                />
                <path
                  d="M 404 558 L 404 538 L 334 538 L 334 412 L 371 412 L 371 408"
                  stroke="#0891b2"
                  strokeWidth="3"
                />
                {/* Stage 2 (CTO) -> Stage 3 (0.01µm UF) -> YF-S201/Turbidity -> 12V N/C Solenoid */}
                <path
                  d="M 396 350 L 402 350 L 402 420 L 280 420 L 280 428"
                  stroke="#0891b2"
                  strokeWidth="3"
                />
                <path
                  d="M 336 440 L 346 440 M 400 440 L 408 440"
                  stroke="#06b6d4"
                  strokeWidth="3.2"
                  markerEnd="url(#arrowPotable)"
                />
                {/* 12V N/C Solenoid -> Top Inlet of 20L Blackout Reserve Jug -> Gravity Outlet to Right Potable Tap */}
                <path
                  d="M 437 456 L 437 468 L 414 468"
                  stroke="#06b6d4"
                  strokeWidth="3.2"
                  markerEnd="url(#arrowPotable)"
                />
                <path
                  d="M 458 506 L 472 506"
                  stroke="#06b6d4"
                  strokeWidth="3.6"
                  markerEnd="url(#arrowPotable)"
                />
              </g>
            )}

            {/* ELECTRICAL & ESP32 SIGNAL ROUTING LINES */}
            {showElectrical && (
              <g fill="none">
                {/* 50W Solar Wing -> Hybrid 12V Bus */}
                <path
                  d="M 712 68 L 766 68 L 766 264"
                  stroke="#d97706"
                  strokeWidth="3.4"
                  markerEnd="url(#arrowSolar)"
                />
                {/* Hybrid 12V Bus -> 12V Battery + Pump (+12V Red) */}
                <path
                  d="M 646 342 L 614 342 L 614 624 L 283 624 L 283 616"
                  stroke="#dc2626"
                  strokeWidth="2.6"
                />
                <path
                  d="M 614 586 L 466 586"
                  stroke="#dc2626"
                  strokeWidth="2.6"
                />
                {/* Hybrid 12V Bus -> ESP32 12V->5V Buck (routed cleanly around right of 5m AC Reel) */}
                <path
                  d="M 890 342 L 914 342 L 914 556 L 890 556"
                  stroke="#dc2626"
                  strokeWidth="2.6"
                />
                {/* ESP32 5V Logic -> YF-S201, Turbidity & N/C Solenoid */}
                <path
                  d="M 646 556 L 626 556 L 626 440 L 466 440"
                  stroke="#059669"
                  strokeWidth="2.4"
                  strokeDasharray="5 3"
                  markerEnd="url(#arrowLogic)"
                />
                <text x="514" y="432" fontSize="9.5" fill="#047857" fontFamily="JetBrains Mono, monospace">
                  5V Signals / Relay
                </text>
                <text x="622" y="618" fontSize="9.5" fill="#b91c1c" fontFamily="JetBrains Mono, monospace">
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

          {/* Inverted-Umbrella Funnel & Mesh Cross-Section Detail */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="text-xs text-slate-500 mb-1">
              Detail A · Drum Top Catchment Assembly
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-3">
              Funnel Umbrella &amp; 400 µm Mesh Cross-Section
            </h3>
            <svg
              viewBox="0 0 360 175"
              className="w-full h-auto bg-[#f8fafc] border border-slate-200/80 rounded-lg mb-3"
              role="img"
              aria-label="Cross-section of the wide inverted-umbrella catchment funnel and crowned 400 micron mesh canopy"
            >
              <ellipse cx="64" cy="34" rx="12" ry="3.5" transform="rotate(-12 64 34)" fill="#b45309" />
              <ellipse cx="296" cy="34" rx="12" ry="3.5" transform="rotate(12 296 34)" fill="#854d0e" />
              {[105, 145, 215, 255].map((x) => (
                <g key={x} stroke="#0284c7" strokeWidth="1.5">
                  <line x1={x} y1="8" x2={x} y2="30" />
                </g>
              ))}
              {/* Wide Inverted-Umbrella Funnel Cone Walls */}
              <path
                d="M 28 56 L 106 104 L 106 164 M 332 56 L 254 104 L 254 164"
                fill="none"
                stroke="#334155"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              {/* Crowned 400µm Mesh Canopy spanning the Funnel Umbrella rim */}
              <path
                d="M 28 56 Q 180 20 332 56"
                fill="none"
                stroke="#0284c7"
                strokeWidth="3"
                strokeDasharray="6 3"
              />
              {/* Center lift ring */}
              <line x1="180" y1="38" x2="180" y2="24" stroke="#334155" strokeWidth="2.5" />
              <circle cx="180" cy="20" r="4" fill="none" stroke="#1e293b" strokeWidth="2" />
              {/* Secondary 400µm throat strainer */}
              <path
                d="M 108 106 Q 180 94 252 106"
                fill="none"
                stroke="#0284c7"
                strokeWidth="2"
                strokeDasharray="2 2"
              />
              {/* 360° Revolving Slew-Bearing Collar */}
              <rect x="96" y="114" width="168" height="10" rx="3" fill="#475569" />
              <text x="180" y="148" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0369a1">
                4.3× Rain Catch → Dual 400µm Mesh → 208L Drum
              </text>
              <text x="14" y="165" fontSize="9" fill="#475569" fontFamily="JetBrains Mono, monospace">
                Ø1.56m Umbrella Funnel
              </text>
              <text x="206" y="165" fontSize="9" fill="#475569" fontFamily="JetBrains Mono, monospace">
                360° Solar Slew Track
              </text>
            </svg>
            <p className="text-xs text-slate-600 leading-relaxed">
              The Ø1.56 m inverted-umbrella funnel multiplies direct rainfall catchment 4.3× while the crowned removable 400 µm mesh canopy sheds dry leaves off the rim. Directly beneath the funnel neck, the 360° slew-bearing track lets the counterbalanced 50W solar panel revolve freely around the umbrella.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
