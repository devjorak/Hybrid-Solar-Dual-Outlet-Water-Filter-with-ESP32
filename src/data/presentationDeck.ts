import { BOM_ITEMS } from './systemData';

export interface DefenseSlideSpec {
  id: number;
  kicker: string;
  title: string;
  speaker: string;
  durationSec: number;
  spokenCues: string[];
  linkLabel?: string;
}

export interface BudgetCategorySummary {
  category: string;
  shortLabel: string;
  count: number;
  minPhp: number;
  maxPhp: number;
  colorHex: string;
  barClass: string;
}

export const DEFENSE_SLIDES: DefenseSlideSpec[] = [
  {
    id: 1,
    kicker: 'Title Slide · Thesis Proposal Defense',
    title: 'Hybrid Solar-AC Rainwater Collector & Smart Monitoring System',
    speaker: 'All Proponents (Opening: Dainielle)',
    durationSec: 30,
    spokenCues: [
      'Good day to our thesis adviser, Sir Ralph Joseph Antones, and to our distinguished panelists.',
      'We are presenting our proposed Hybrid Solar-AC Rainwater Harvesting and Multi-Stage Filtration System designed specifically for Barangay 25–Lapu-Lapu, Legazpi City.',
      'Point to the 3D prototype on the right: open blue catchment on top, weatherproof 3-tier filtration & power cabinet in the center, and a separate 50W solar stand.',
      'State upfront: output is strictly for non-potable toilet flushing and low-contact cleaning only — validated to ≤ 5.0 NTU clarity.',
    ],
    linkLabel: 'Inspect Full 3D Setup',
  },
  {
    id: 2,
    kicker: 'Chapter 1 · Community Problem (n = 63)',
    title: 'Barangay 25–Lapu-Lapu Water Disruption Survey',
    speaker: 'Dainielle Fredrick L. Llamasares',
    durationSec: 55,
    spokenCues: [
      'We surveyed 63 households in Barangay 25–Lapu-Lapu (out of 333 households / 2,163 residents per barangay records).',
      '82.5% experience frequent piped water interruptions — 54.0% daily and 28.6% several times a week.',
      'Every single respondent — 100% (63/63) — reports toilet flushing and household cleaning as disrupted, and 98.4% cope by storing water in buckets.',
      'Yet 84.1% do NOT currently use rainwater (only 15.9% do). Why? 33.3% say it is dirty/cloudy, 31.7% lack catchment/storage, and 19.0% lack filters.',
      '20.6% also report occasional brownout overlap (3.2% often, 17.5% sometimes) — so water reliability is our primary need, while battery backup protects operation during power cuts.',
      'Point to the 4 field documentation photos on the right showing our actual Barangay 25–Lapu-Lapu survey conduct.',
    ],
  },
  {
    id: 3,
    kicker: 'Chapter 1 · Climate Justification (Appendix B)',
    title: 'Year-Round Legazpi Rainfall Proof (PAGASA 1991–2020)',
    speaker: 'Dainielle Fredrick L. Llamasares',
    durationSec: 45,
    spokenCues: [
      'To prove rainwater harvesting works all year in Legazpi City, we used 30-year PAGASA Climatological Normals (1991–2020).',
      'Legazpi receives 3,593.1 mm of rain per year across 195 rainy days — peaking at 642.0 mm across 22 rainy days in December.',
      'Crucially, even our driest month — April — still averages 152.0 mm across 12 rainy days. Every month exceeds 150 mm, proving there is no true dry season.',
      'Because frequent rain also brings prolonged cloud cover, pure solar can dip — justifying our Hybrid Solar + AC + 12V Battery power design.',
    ],
  },
  {
    id: 4,
    kicker: 'Chapter 1 · Objectives & Boundaries',
    title: '5 Specific Objectives & Strict Non-Potable Scope',
    speaker: 'Ramon Elleri Banzuela',
    durationSec: 50,
    spokenCues: [
      'Our proposal is structured around five concrete engineering objectives: (1) catchment & two-tank storage, (2) 4-stage filtration + 12V pump, (3) ESP32 monitoring with 5.0 NTU cutoff & 1,000 L alert, (4) hybrid Solar-AC backup, and (5) empirical prototype trials.',
      'Emphasize the scope box on the right: per CDC (2026) and DOH (2017), because this prototype omits UV-C or chemical disinfection, treated water is strictly limited to toilet flushing and low-contact cleaning.',
      'Drinking, cooking, bathing, dishwashing, and laundry are explicitly outside prototype scope, keeping the system safe, transparent, and affordable.',
    ],
  },
  {
    id: 5,
    kicker: '3D Prototype · Exterior & Weatherproofing',
    title: 'Exterior Architecture & 5-Layer Anti-Seepage Defense',
    speaker: 'Ramon Elleri Banzuela',
    durationSec: 60,
    spokenCues: [
      'Walk the panel through the 3D exterior: at the top is a wide 1.44 m × 1.44 m (2.07 m²) royal-blue waterproof tarp catcher (₱323 off-the-shelf unit) supported strictly from underneath so no poles puncture the tarp.',
      'Beneath Tank 1, an elevated open-frame steel cradle sits over a 10° pitched corrugated shed roof — shedding rain straight off the side with zero water pooling beside the gallon.',
      'Point to the 5 anti-seepage layers: (1) 10° pitched roof, (2) 6 mm EPDM door gaskets + toggle latches, (3) rubber-washer bulkheads + silicone, (4) IP68 glands with gravity U-drip loops, and (5) 25 mm anti-splash plinth + inner IP65 box.',
      'The 50W solar panel stands separately beside the tower so it captures full sunlight without blocking the rain catcher.',
    ],
    linkLabel: 'Rotate Exterior in 3D',
  },
  {
    id: 6,
    kicker: '3D Prototype · Sheltered Interior',
    title: 'Inside the Cabinet — Exact Thesis Materials (Figs. 1–19)',
    speaker: 'Ren Ronan Grabillo',
    durationSec: 50,
    spokenCues: [
      'With the gasketed service doors open, every physical component matches our thesis bill of materials.',
      'Left side holds the two 45L white HDPE barrels: Top-Left receives gravity raw rain; Bottom-Left stores verified ≤ 5.0 NTU clean water with a brass bucket tap.',
      'Center middle cabinet hides the 2-Left + Center SEAFLO Pump + 2-Right filter rack plus the light-grey IP65 box holding the ESP32, blue relays, and 3× LM2596 12V-to-5V bucks.',
      'Bottom-Right raised ⚡ bay shields the Motolite 12V 12Ah VRLA battery, orange-bumper 12V solar charge controller, and ZJW 12V 10A AC adapter brick.',
    ],
    linkLabel: 'Open Doors in 3D',
  },
  {
    id: 7,
    kicker: 'Chapter 2 · Filtration Sequence',
    title: '3D Exploded Cutaway & Multi-Stage Water Path',
    speaker: 'Ramon Elleri Banzuela',
    durationSec: 45,
    spokenCues: [
      'This exploded view traces the water from sky to bucket in seven clean stages.',
      'Gravity feeds raw rainwater from Tank 1 through Stage 1 (washable pleated pre-filter) and Stage 2 (5 µm spun PP sediment) BEFORE reaching the SEAFLO 12V diaphragm pump — protecting the pump head from grit.',
      'The pump then pushes pressurized water through Stage 4 (CTO coconut carbon block for odor/color) and Stage 5 (0.01 µm ultrafiltration membrane) before final turbidity verification into Tank 2.',
    ],
    linkLabel: 'Inspect 5-Stage Rack in 3D',
  },
  {
    id: 8,
    kicker: 'Engineering Drawing · Scale 1:10',
    title: '2D General Arrangement & Fabrication Blueprint',
    speaker: 'Ramon Elleri Banzuela',
    durationSec: 40,
    spokenCues: [
      'Here is our Scale 1:10 fabrication blueprint used for shop assembly.',
      'Note the compact household footprint: 960 mm wide × 580 mm deep × 2,520 mm tall tower — fitting beside a typical Barangay 25 wall — plus the 720 × 560 mm standalone 50W solar stand.',
      'The cutaway details the 10° shed roof slope, Tank 1 open steel cradle, 2+Pump+2 manifold, raised ⚡ bay, and bottom-entry MC4 U-drip loop.',
    ],
    linkLabel: 'Open Printable Blueprint',
  },
  {
    id: 9,
    kicker: 'Subsystem · Smart ESP32 Control',
    title: 'Automated 5.0 NTU Cutoff & 1,000 L Maintenance Logic',
    speaker: 'Raphael Beringuela',
    durationSec: 55,
    spokenCues: [
      'Our ESP32-WROOM-32 runs two core automated safety loops shown on the left.',
      'Loop 1 (Clarity Guard): The optical sensor averages readings into NTU. Only when turbidity is ≤ 5.0 NTU does the relay open the 12V Normally-Closed solenoid valve. If > 5.0 NTU, faulty, or power fails, the valve fails closed.',
      'Loop 2 (Maintenance): YF-S201 flow pulses integrate total filtered liters and save progress to ESP32 NVS flash — so the 1,000 L filter replacement reminder survives brownouts.',
      'On the right is our live connected 16×2 blue LCD readout — completely offline, no Wi-Fi needed.',
    ],
    linkLabel: 'Open Live IoT Monitor',
  },
  {
    id: 10,
    kicker: 'Chapter 2 · Verification Protocol (Page 16)',
    title: 'Prototype Testing & Empirical Evaluation Plan',
    speaker: 'Dainielle Fredrick L. Llamasares',
    durationSec: 50,
    spokenCues: [
      'Every subsystem is verified using four quantitative test tracks from our methodology.',
      'First, paired raw vs. filtered turbidity reduction percentage — cross-checked against an EPA Method 180.1 calibrated nephelometer.',
      'Second, below, at, and above 5.0 NTU valve response tests — confirming fail-safe closure on high turbidity or power loss.',
      'Third, YF-S201 volumetric accuracy and power-cycle NVS retention for the 1,000 L alert.',
      'Fourth, hybrid power continuity tests across AC grid, Solar+Battery, and Battery-Only under actual pump load.',
    ],
  },
  {
    id: 11,
    kicker: 'Budget & Schedule · Pages 28–29',
    title: 'Prototype Budget (₱14,300–₱29,935) & 8-Month Roadmap',
    speaker: 'Ren Ronan Grabillo',
    durationSec: 50,
    spokenCues: [
      'Our total itemized budget across all 20 thesis components — including the ₱323 blue rain catcher, anti-seepage seals, and accredited water lab testing — sits between ₱14,300 and ₱29,935.',
      'Point to the 4 category bars: Hybrid Solar-AC Power and Filtration/Plumbing represent the main capital items, while smart ESP32 sensing stays compact and cost-effective.',
      'Below is our 8-month execution track: Months 1–3 design, fabrication & electronics; Month 4 bench tests; Months 5–6 water trials & Barangay 25 field evaluation; Months 7–8 analysis & final defense.',
    ],
    linkLabel: 'Open Full 20-Item Budget',
  },
  {
    id: 12,
    kicker: 'Research Team · Page 30',
    title: 'Proponents, Defense Panel & Standards',
    speaker: 'All Proponents (Closing)',
    durationSec: 30,
    spokenCues: [
      'Each team member owns a dedicated technical track: Ramon on mechanical & plumbing, Ren on hybrid power & electronics, Raphael on ESP32 firmware & sensing, and Dainielle on testing & documentation.',
      'We sincerely thank our Thesis Adviser, Sir Ralph Joseph Antones, Program Head Ma’am Maria Diejhey B. Martinez, MIT, and Panelists Sir Harly M. Napay and Sir Keith Alden Espinosa.',
      'We are now ready for your questions — and we can also launch the interactive 3D prototype and live IoT turbidity simulator right here.',
    ],
    linkLabel: 'Launch Live 3D Demo',
  },
];

export const SHORT_ROADMAP = [
  { m: 'M1', label: 'Design', sub: '3-Tier CAD & Pinout' },
  { m: 'M2', label: 'Fabricate', sub: 'Tower & Plumbing' },
  { m: 'M3', label: 'Electronics', sub: 'ESP32 & Hybrid Bay' },
  { m: 'M4', label: 'Bench Test', sub: '5 NTU & Rain Seal' },
  { m: 'M5', label: 'Water Trials', sub: 'EPA 180.1 & Lab QA' },
  { m: 'M6', label: 'Field Eval', sub: 'Brgy. 25 Household' },
  { m: 'M7', label: 'Analysis', sub: 'Chapters 4–5 Draft' },
  { m: 'M8', label: 'Defense', sub: 'Final & Turnover' },
];

export const SHORT_ANTI_SEEPAGE = [
  { step: '01', title: '10° Pitched Shed Roof', cue: 'Zero pooling beside Tank 1' },
  { step: '02', title: '6 mm EPDM Gaskets', cue: 'Compression-latched doors' },
  { step: '03', title: 'Silicone Bulkheads', cue: 'Twin O-ring pipe seals' },
  { step: '04', title: 'IP68 U-Drip Loops', cue: 'Gravity drop before wire entry' },
  { step: '05', title: '25 mm Plinth + IP65', cue: 'Anti-splash & double-sealed MCU' },
];

export function getBudgetCategorySummaries(): BudgetCategorySummary[] {
  const configs: {
    category: (typeof BOM_ITEMS)[number]['category'];
    shortLabel: string;
    colorHex: string;
    barClass: string;
  }[] = [
    {
      category: 'Hybrid Solar-AC Power',
      shortLabel: 'Hybrid Solar–AC Power',
      colorHex: 'D97706',
      barClass: 'bg-amber-600',
    },
    {
      category: 'Filtration & Plumbing',
      shortLabel: 'Filtration & Pump Rack',
      colorHex: '0284C7',
      barClass: 'bg-sky-600',
    },
    {
      category: 'Storage, Frame & Lab',
      shortLabel: 'Tower, Seals, Catcher & Lab QA',
      colorHex: '0F766E',
      barClass: 'bg-teal-600',
    },
    {
      category: 'Smart Control & Sensing',
      shortLabel: 'ESP32 Sensing & Solenoid',
      colorHex: '334155',
      barClass: 'bg-slate-700',
    },
  ];

  return configs.map((cfg) => {
    const items = BOM_ITEMS.filter((i) => i.category === cfg.category);
    return {
      ...cfg,
      count: items.length,
      minPhp: items.reduce((acc, i) => acc + i.minPricePhp, 0),
      maxPhp: items.reduce((acc, i) => acc + i.maxPricePhp, 0),
    };
  });
}

export function buildSpeakerNotesText(slide: DefenseSlideSpec): string {
  const mins = Math.floor(slide.durationSec / 60);
  const secs = slide.durationSec % 60;
  const pace = mins > 0 ? `~${mins}m ${secs}s` : `~${secs}s`;
  const bullets = slide.spokenCues.map((c, idx) => `${idx + 1}. ${c}`).join('\n');
  return `SPEAKER: ${slide.speaker}  |  TARGET PACE: ${pace}\n\nWHAT TO SAY:\n${bullets}`;
}
