import React from 'react';
import { Printer } from 'lucide-react';
import { THESIS_INFO } from '../data/systemData';

export const BlueprintView: React.FC = () => {
  return (
    <div className="h-full overflow-y-auto bg-slate-100 px-5 py-6 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-sky-700">
              Engineering General Arrangement &amp; Cutaway Schematic
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              2D Fabrication Blueprint — 3-Tier Vertical Collector, Blue Tarp Funnel &amp; Separate Solar Stand
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {THESIS_INFO.footprint.cabinetLabel} · {THESIS_INFO.footprint.solarLabel}
            </p>
          </div>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print Blueprint</span>
          </button>
        </div>

        <div className="rounded-xl border border-slate-300 bg-white p-5 shadow-sm">
          <svg
            viewBox="0 0 1240 720"
            className="w-full h-auto"
            role="img"
            aria-label="2D Engineering Blueprint of 3-Tier Vertical Non-Potable Rainwater Collector with Blue Tarp Funnel and Separate Solar Stand"
          >
            <defs>
              <pattern id="bpGrid3" width="28" height="28" patternUnits="userSpaceOnUse">
                <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#e2e8f0" strokeWidth="0.8" />
              </pattern>
            </defs>
            <rect width="1240" height="720" fill="#ffffff" />
            <rect width="1240" height="720" fill="url(#bpGrid3)" />
            <rect x="16" y="16" width="1208" height="688" fill="none" stroke="#0f172a" strokeWidth="2.5" />

            {/* Top Dimension Lines */}
            <line x1="168" y1="48" x2="668" y2="48" stroke="#0f172a" strokeWidth="1.4" />
            <line x1="168" y1="38" x2="168" y2="58" stroke="#0f172a" strokeWidth="1.4" />
            <line x1="668" y1="38" x2="668" y2="58" stroke="#0f172a" strokeWidth="1.4" />
            <rect x="292" y="34" width="252" height="24" fill="#ffffff" />
            <text x="418" y="51" textAnchor="middle" fontFamily="monospace" fontSize="12.5" fontWeight="bold" fill="#0f172a">
              3-TIER VERTICAL TOWER: 960 mm
            </text>

            <line x1="840" y1="48" x2="1150" y2="48" stroke="#0284c7" strokeWidth="1.4" />
            <line x1="840" y1="38" x2="840" y2="58" stroke="#0284c7" strokeWidth="1.4" />
            <line x1="1150" y1="38" x2="1150" y2="58" stroke="#0284c7" strokeWidth="1.4" />
            <rect x="890" y="34" width="210" height="24" fill="#ffffff" />
            <text x="995" y="51" textAnchor="middle" fontFamily="monospace" fontSize="12" fontWeight="bold" fill="#0369a1">
              SEPARATE SOLAR: 720 mm
            </text>

            {/* TOP OPEN SKY: WIDE 1,440 mm SHOPEE BLUE WATERPROOF TARP RAIN CATCHER + CORRUGATED HOSE */}
            <polygon points="62,74 538,74 328,144 272,144" fill="#1d4ed8" stroke="#0f172a" strokeWidth="2.2" />
            <line x1="84" y1="84" x2="516" y2="84" stroke="#93c5fd" strokeWidth="2.5" strokeDasharray="6 4" />
            <text x="300" y="112" textAnchor="middle" fontFamily="sans-serif" fontSize="12" fontWeight="bold" fill="#ffffff">
              WIDE 1,440 mm BLUE TARP RAIN CATCHER (2.07 m²) + 400 µm MESH
            </text>
            <rect x="282" y="144" width="36" height="14" fill="#1e293b" />
            <rect x="292" y="158" width="16" height="40" fill="#f8fafc" stroke="#475569" strokeWidth="2" strokeDasharray="4 3" />

            {/* TANK 1 (TOP-LEFT EXPOSED 45L RAW WHITE BARREL ON ELEVATED OPEN CRADLE) */}
            <rect x="216" y="196" width="168" height="104" rx="8" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
            <rect x="220" y="230" width="160" height="66" fill="#bae6fd" opacity="0.65" />
            <text x="300" y="218" textAnchor="middle" fontFamily="sans-serif" fontSize="12" fontWeight="bold" fill="#0f172a">
              TANK 1 · 45L RAW BARREL
            </text>
            <text x="300" y="268" textAnchor="middle" fontFamily="monospace" fontSize="10" fill="#0369a1">
              OPEN CRADLE (ZERO POOLING)
            </text>
            {/* Open Steel Cradle Legs holding Tank 1 level above the sloped shed roof */}
            <line x1="210" y1="300" x2="390" y2="300" stroke="#0f172a" strokeWidth="4" />
            <line x1="232" y1="300" x2="232" y2="314" stroke="#0f172a" strokeWidth="4" />
            <line x1="368" y1="300" x2="368" y2="322" stroke="#0f172a" strokeWidth="4" />

            {/* TIER 2: 10° PITCHED CORRUGATED SHED ROOF (EXTRA PROTECTION FOR ELECTRONICS, ZERO POOLING!) */}
            <polygon points="168,308 668,336 668,338 168,338" fill="#334155" />
            <polygon points="134,302 706,334 704,344 132,312" fill="#0f172a" />
            <text x="530" y="316" textAnchor="middle" fontFamily="monospace" fontSize="9.2" fontWeight="bold" fill="#0369a1">
              10° PITCHED SHED ROOF (RUNOFF →)
            </text>
            <rect x="168" y="338" width="500" height="148" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.8" />
            <rect x="174" y="344" width="488" height="136" fill="none" stroke="#0f172a" strokeWidth="1.5" strokeDasharray="5 3" />
            <text x="418" y="357" textAnchor="middle" fontFamily="monospace" fontSize="9.5" fontWeight="bold" fill="#334155">
              MIDDLE WEATHERPROOF CABINET · PITCHED SHED ROOF + 6 mm EPDM GASKET + IP65 ESP32
            </text>

            {/* Silicone-Gasketed Bulkhead Collars at Roof Inlet & Floor Exit */}
            <rect x="214" y="302" width="20" height="16" rx="2" fill="#0f766e" />
            <rect x="616" y="480" width="20" height="12" rx="2" fill="#0f766e" />

            {/* Anti-Seepage Engineering Callout Badges on Right Side of Blueprint */}
            <g>
              <rect x="708" y="138" width="486" height="154" rx="6" fill="#f0f9ff" stroke="#0284c7" strokeWidth="1.6" />
              <text x="724" y="160" fontFamily="monospace" fontSize="11" fontWeight="bold" fill="#0369a1">
                5-LAYER ANTI-SEEPAGE WATERPROOFING SPEC (3,593.1 mm/yr RAIN)
              </text>
              <text x="724" y="182" fontFamily="sans-serif" fontSize="10.5" fill="#1e293b">
                1. 10° Pitched Shed Roof + Open Tank 1 Cradle (Zero Pooling Beside Gallon)
              </text>
              <text x="724" y="202" fontFamily="sans-serif" fontSize="10.5" fill="#1e293b">
                2. 6 mm Closed-Cell EPDM Perimeter Door Gaskets + Toggle Latches
              </text>
              <text x="724" y="222" fontFamily="sans-serif" fontSize="10.5" fill="#1e293b">
                3. Threaded Bulkhead Fittings + Neutral-Cure Silicone O-Ring Seals
              </text>
              <text x="724" y="242" fontFamily="sans-serif" fontSize="10.5" fill="#1e293b">
                4. IP68 PG13.5 Cable Glands + Mandatory Bottom-Entry U-Drip Loops
              </text>
              <text x="724" y="262" fontFamily="sans-serif" fontSize="10.5" fill="#1e293b">
                5. 25 mm Raised Anti-Splash ⚡ Plinth + Sloped Cap + IP65 ESP32 Core
              </text>
              <text x="724" y="282" fontFamily="monospace" fontSize="9.2" fill="#0f766e">
                PAGASA (1991–2020): 195 rainy days/yr · Driest Apr: 152.0 mm / 12 rainy days
              </text>
            </g>

            {/* Exact 2-Left -> Center Pump -> 2-Right -> Swept Tank 2 Piping */}
            <path d="M 224 324 L 224 374 L 320 374 L 320 444 L 368 444" fill="none" stroke="#0284c7" strokeWidth="4" />
            <path d="M 468 444 L 502 444 L 502 374 L 626 374 L 626 496 L 288 496 L 288 518" fill="none" stroke="#0284c7" strokeWidth="4" />

            {/* 2 LEFT FILTERS */}
            {[
              { x: 200, lbl: 'S1' },
              { x: 262, lbl: 'S2 PP' },
            ].map((h) => (
              <g key={h.lbl}>
                <rect x={h.x} y="380" width="44" height="68" rx="4" fill="#e0f2fe" stroke="#1d6fd6" strokeWidth="2" />
                <rect x={h.x} y="380" width="44" height="14" fill="#1d6fd6" />
                <text x={h.x + 22} y="424" textAnchor="middle" fontFamily="monospace" fontSize="9.5" fontWeight="bold" fill="#0f172a">
                  {h.lbl}
                </text>
              </g>
            ))}

            {/* CENTER SEAFLO 12V PUMP */}
            <rect x="366" y="428" width="60" height="32" rx="4" fill="#1e293b" />
            <rect x="426" y="425" width="36" height="38" rx="4" fill="#ea580c" />
            <text x="414" y="449" textAnchor="middle" fontFamily="monospace" fontSize="9" fontWeight="bold" fill="#ffffff">
              SEAFLO 12V
            </text>

            {/* IP65 ESP32 Box */}
            <rect x="356" y="362" width="124" height="44" rx="4" fill="#cbd5e1" stroke="#334155" strokeWidth="1.8" />
            <rect x="372" y="369" width="92" height="19" rx="2" fill="#0b4fa3" />
            <text x="418" y="382" textAnchor="middle" fontFamily="monospace" fontSize="8.5" fontWeight="bold" fill="#ffffff">
              ESP32 + 16×2 LCD
            </text>
            <text x="418" y="400" textAnchor="middle" fontFamily="monospace" fontSize="8" fontWeight="bold" fill="#1e293b">
              IP65 · RELAYS · BUCKS
            </text>

            {/* 2 RIGHT FILTERS */}
            <rect x="516" y="380" width="44" height="68" rx="4" fill="#e0f2fe" stroke="#1d6fd6" strokeWidth="2" />
            <rect x="516" y="380" width="44" height="14" fill="#1d6fd6" />
            <text x="538" y="424" textAnchor="middle" fontFamily="monospace" fontSize="9.5" fontWeight="bold" fill="#0f172a">
              S4 CTO
            </text>

            <rect x="578" y="378" width="44" height="72" rx="6" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
            <rect x="578" y="398" width="44" height="32" fill="#0284c7" />
            <text x="600" y="418" textAnchor="middle" fontFamily="monospace" fontSize="9" fontWeight="bold" fill="#ffffff">
              S5 UF
            </text>

            {/* Sensors + Solenoid on Swept Pipe */}
            <rect x="404" y="486" width="166" height="19" rx="4" fill="#0f172a" />
            <text x="487" y="499" textAnchor="middle" fontFamily="monospace" fontSize="8.5" fontWeight="bold" fill="#38bdf8">
              YF-S201 · TURB · N/C VALVE
            </text>

            {/* TIER 1 (BOTTOM): TANK 2 (LEFT) + ⚡ HYBRID POWER BAY (RIGHT) */}
            <rect x="168" y="486" width="12" height="118" fill="#334155" />
            <rect x="656" y="486" width="12" height="118" fill="#334155" />
            <rect x="168" y="594" width="500" height="12" fill="#334155" />
            <circle cx="192" cy="616" r="10" fill="#1e293b" />
            <circle cx="644" cy="616" r="10" fill="#1e293b" />

            {/* Bottom-Left Tank 2 + External Tap & Bucket */}
            <rect x="206" y="514" width="164" height="80" rx="8" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
            <rect x="210" y="538" width="156" height="52" fill="#99f6e4" opacity="0.7" />
            <text x="288" y="534" textAnchor="middle" fontFamily="sans-serif" fontSize="11.5" fontWeight="bold" fill="#0f172a">
              TANK 2 · 45L CLEAN
            </text>
            <text x="288" y="568" textAnchor="middle" fontFamily="monospace" fontSize="10" fill="#0f766e">
              VERIFIED ≤ 5.0 NTU
            </text>
            <path d="M 206 566 L 122 566 L 122 580" fill="none" stroke="#b45309" strokeWidth="5" />
            <polygon points="94,586 150,586 142,626 102,626" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
            <text x="122" y="611" textAnchor="middle" fontFamily="monospace" fontSize="9" fontWeight="bold" fill="#0369a1">
              BUCKET
            </text>

            {/* Bottom-Right ⚡ Sheltered Hybrid Power Box on 25mm Anti-Splash Plinth + Drip Lip + IP68 Gland */}
            <rect x="434" y="586" width="198" height="8" fill="#0f766e" />
            <rect x="418" y="508" width="230" height="7" rx="2" fill="#0f172a" />
            <rect x="424" y="513" width="218" height="73" rx="5" fill="#1e293b" stroke="#0f172a" strokeWidth="2.2" />
            <rect x="642" y="556" width="12" height="12" rx="2" fill="#0f766e" />
            <text x="533" y="534" textAnchor="middle" fontFamily="sans-serif" fontSize="11.5" fontWeight="bold" fill="#facc15">
              ⚡ HYBRID 12V POWER BAY (RAISED)
            </text>
            <text x="533" y="554" textAnchor="middle" fontFamily="monospace" fontSize="9.5" fill="#e2e8f0">
              MOTOLITE 12V 12Ah + EPDM SEAL
            </text>
            <text x="533" y="572" textAnchor="middle" fontFamily="monospace" fontSize="9" fill="#fdba74">
              ORANGE SCC + ZJW 12V 10A AC
            </text>

            {/* SEPARATE 50W SOLAR STAND */}
            <g>
              <polygon points="846,458 1142,366 1150,388 854,480" fill="#10254b" stroke="#64748b" strokeWidth="3.5" />
              <text
                x="998"
                y="420"
                textAnchor="middle"
                fontFamily="monospace"
                fontSize="11.5"
                fontWeight="bold"
                fill="#e0f2fe"
                transform="rotate(-17 998 420)"
              >
                FIG. 9B · 50W 18V PV PANEL
              </text>
              <line x1="896" y1="468" x2="896" y2="612" stroke="#475569" strokeWidth="6" />
              <line x1="1100" y1="404" x2="1100" y2="612" stroke="#475569" strokeWidth="6" />
              <line x1="854" y1="612" x2="1142" y2="612" stroke="#1e293b" strokeWidth="8" />
              <rect x="866" y="316" width="260" height="24" rx="4" fill="#0369a1" />
              <text x="996" y="332" textAnchor="middle" fontFamily="monospace" fontSize="11" fontWeight="bold" fill="#ffffff">
                SEPARATE STANDALONE SOLAR UNIT
              </text>
              {/* MC4 Solar Cable with Mandatory Gravity U-Drip Loop entering IP68 Gland */}
              <path d="M 896 476 C 864 602, 740 622, 692 612 C 668 606, 668 564, 652 562" fill="none" stroke="#0f172a" strokeWidth="4" strokeDasharray="7 4" />
              <text x="760" y="624" textAnchor="middle" fontFamily="monospace" fontSize="9.5" fontWeight="bold" fill="#0f766e">
                MC4 CABLE · U-DRIP LOOP → IP68 GLAND
              </text>
            </g>

            {/* Title Block */}
            <rect x="16" y="636" width="1208" height="68" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
            <text x="36" y="662" fontFamily="sans-serif" fontSize="13.5" fontWeight="bold" fill="#0f172a">
              {THESIS_INFO.fullTitle.slice(0, 102)}...
            </text>
            <text x="36" y="684" fontFamily="monospace" fontSize="11" fill="#475569">
              STI COLLEGE LEGAZPI · BS COMPUTER ENGINEERING · NON-POTABLE DOMESTIC USE ONLY (DO NOT DRINK OR COOK)
            </text>
            <text x="1202" y="684" textAnchor="end" fontFamily="monospace" fontSize="11" fontWeight="bold" fill="#0369a1">
              SCALE 1:10 · UNITS: mm · DEC 3, 2026
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
};
