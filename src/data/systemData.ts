export type ComponentId =
  | 'catchment'
  | 'enclosure'
  | 'raw-tank'
  | 'clean-tank'
  | 'filters'
  | 'pump'
  | 'sensors-valve'
  | 'smart-box'
  | 'power-bay'
  | 'solar';

export type CameraPresetId =
  | 'overview'
  | 'umbrella'
  | 'interior'
  | 'filters'
  | 'power'
  | 'solar';

export interface ComponentSpec {
  id: ComponentId;
  name: string;
  shortName: string;
  figureRef: string;
  stage: string;
  category:
    | 'Catchment & Storage'
    | 'Weatherproof Housing'
    | 'Filtration & Flow'
    | 'Smart Monitoring'
    | 'Hybrid Solar-AC Power';
  summary: string;
  materialsLook: string;
  dimensions: string;
  specs: { label: string; value: string }[];
  notes: string;
}

export interface BomItem {
  id: string;
  itemNo: number;
  figureRef: string;
  category: 'Filtration & Plumbing' | 'Smart Control & Sensing' | 'Hybrid Solar-AC Power' | 'Storage, Frame & Lab';
  name: string;
  spec: string;
  qtyLabel: string;
  minPricePhp: number;
  maxPricePhp: number;
  notes: string;
}

export interface ActivityMonth {
  month: number;
  phase: string;
  lead: string;
  deliverable: string;
  tasks: string[];
}

export interface TeamMember {
  name: string;
  role: string;
  scope: string;
}

export const THESIS_INFO = {
  shortName: 'HYBRID RAIN-HARVEST',
  subtitle: 'Non-Potable Domestic Rainwater Collector · STI College Legazpi',
  fullTitle:
    'Design and Development of a Hybrid Solar-AC Powered Rainwater Harvesting and Multi-Stage Filtration System with Smart Digital Monitoring and Alert System for Non Potable Domestic Use',
  institution: 'STI College Legazpi',
  degree: 'Bachelor of Science in Computer Engineering',
  date: 'December 3, 2026',
  site: 'Barangay 25 - Lapu-Lapu, Legazpi City, Albay',
  policyBasis: 'Republic Act No. 6716 (1989) · DOH AO 2017-0010 & WHO Clarity Cutoff (≤ 5.0 NTU) · EPA 180.1 · CDC (2026)',
  adviser: 'Ralph Joseph Antones',
  coordinator: 'Maria Diejhey B. Martinez, MIT',
  panelists: ['Maria Diejhey B. Martinez, MIT (Lead Panelist)', 'Harly M. Napay', 'Keith Alden Espinosa'],
  useClass:
    'Strictly Non-Potable Low-Contact Domestic Use (Toilet Flushing & Low-Contact Cleaning ONLY — NOT for Drinking, Cooking, Bathing, or Dishwashing)',
  pdfBudgetEnvelope: { min: 14300, max: 29935 },
  footprint: {
    cabinetLabel: '0.96 m W × 0.58 m D × 2.52 m H (3-Tier Tower + 10° Shed Roof + 1.44 m Blue Tarp Catcher)',
    solarLabel: 'Separate 50W PV Stand (0.72 m × 0.56 m, linked via MC4 U-drip loop)',
    label: '0.96 m × 0.58 m 3-Tier Tower + Separate 50W Solar Stand',
  },
  climate: {
    annualRainfallMm: 3593.1,
    rainyDaysPerYear: 195,
    climateType: 'PAGASA Type II (No True Dry Season)',
    peakMonths: 'Oct (321.9 mm) · Nov (450.3 mm) · Dec (642.0 mm, 22d) · Jan (346.5 mm)',
    driestMonth: 'April (152.0 mm across 12 rainy days)',
    driestMonthMm: 152.0,
    driestMonthRainyDays: 12,
    wettestMonth: 'December (642.0 mm across 22 rainy days)',
    yearRoundProof:
      'April (the driest month) still averages 152.0 mm across 12 rainy days, proving there is no true dry season and supporting continuous year-round harvesting.',
    citation:
      'Philippine Atmospheric, Geophysical and Astronomical Services Administration. (n.d.). Climatological normals: Legaspi City, Albay (Period: 1991–2020) [Data set]. Climatology and Agrometeorology Division, Department of Science and Technology.',
    cloudCover: 'Type II climate with frequent rain & overcast days (justifies Hybrid Solar + AC)',
    powerOutages90d: 'Battery backup handles occasional grid-outage overlap (20.6% often/sometimes)',
  },
  survey: {
    residents: 2163,
    households: 333,
    barangayLeader: 'Hon. Ma. Karren Canon Valdez (Dec 1, 2026)',
    sampleSize: 63,
    pipedWaterPct: 87.3,
    pipedWaterCount: 55,
    frequentInterruptionsPct: 82.5,
    frequentInterruptionsCount: 52,
    dailyOutagePct: 54.0,
    dailyOutageCount: 34,
    severalTimesWeekPct: 28.6,
    severalTimesWeekCount: 18,
    durationUnder6hPct: 41.3,
    duration6to12hPct: 36.5,
    durationOver1DayPct: 12.7,
    overlapOftenPct: 3.2,
    overlapOftenCount: 2,
    overlapSometimesPct: 17.5,
    overlapSometimesCount: 11,
    overlapTotalPct: 20.6,
    overlapRarelyPct: 61.9,
    storeBucketsPct: 98.4,
    storeBucketsCount: 62,
    alreadyCollectRainPct: 15.9,
    alreadyCollectRainCount: 10,
    nonUseRainPct: 84.1,
    addedExpensePct: 25.4,
    addedExpenseCount: 16,
    avgAffectedChores: 3.90,
    avgCopingStrategies: 1.43,
    chores: [
      { label: 'Toilet Flushing & Cleaning', count: 63, total: 63, pct: 100.0 },
      { label: 'Dishwashing & Kitchen', count: 62, total: 63, pct: 98.4 },
      { label: 'Laundry', count: 61, total: 63, pct: 96.8 },
      { label: 'Bathing & Hygiene', count: 60, total: 63, pct: 95.2 },
    ],
    barriers: [
      { label: 'Dirty / Cloudy Rainwater', count: 21, pct: 33.3 },
      { label: 'Inadequate Catchment / Storage', count: 20, pct: 31.7 },
      { label: 'Unfamiliarity / No Filters', count: 12, pct: 19.0 },
    ],
  },
  protocol: {
    maxTurbidityNtu: 5.0,
    filterLimitLiters: 1000,
    tankCapacityEachL: 45,
    totalStorageL: 90,
    nominalVoltageV: 12,
    batteryAh: 12,
    solarWatts: 50,
    acAdapterAmps: 10,
  },
  team: [
    {
      name: 'Ramon Elleri Banzuela',
      role: 'Mechanical & Plumbing Lead',
      scope: 'Assembles catchment, first-flush diversion, dual 45L tanks, 4-stage filter rack, pump, solenoid valve, and leak-free weatherproof enclosure.',
    },
    {
      name: 'Ren Ronan Grabillo',
      role: 'Power & Electronics Lead',
      scope: 'Integrates the 50W solar panel stand, 12V solar charge controller, Motolite 12V 12Ah battery, ZJW 12V 10A AC adapter, bucks, relays, and fuses.',
    },
    {
      name: 'Raphael Beringuela',
      role: 'Firmware & Sensing Lead',
      scope: 'Develops ESP32 C++ firmware in Arduino IDE for turbidity averaging, YF-S201 flow counting, 5.0 NTU relay cutoff, NVS 1,000 L memory, and 16×2 LCD.',
    },
    {
      name: 'Dainielle Fredrick L. Llamasares',
      role: 'Testing & Documentation Lead',
      scope: 'Coordinates paired turbidity & power backup trials, consolidates survey & nephelometer results, and leads manuscript & defense materials.',
    },
  ] as TeamMember[],
};

export interface MonthlyRainfall {
  month: string;
  mm: number;
  days: number;
}

// Exact Appendix B: Legaspi City Rainfall Normals (PAGASA 1991–2020)
export const MONTHLY_RAINFALL: MonthlyRainfall[] = [
  { month: 'Jan', mm: 346.5, days: 18 },
  { month: 'Feb', mm: 251.0, days: 13 },
  { month: 'Mar', mm: 232.1, days: 14 },
  { month: 'Apr', mm: 152.0, days: 12 },
  { month: 'May', mm: 197.9, days: 13 },
  { month: 'Jun', mm: 215.9, days: 14 },
  { month: 'Jul', mm: 281.1, days: 18 },
  { month: 'Aug', mm: 222.5, days: 16 },
  { month: 'Sep', mm: 279.9, days: 17 },
  { month: 'Oct', mm: 321.9, days: 18 },
  { month: 'Nov', mm: 450.3, days: 20 },
  { month: 'Dec', mm: 642.0, days: 22 },
];

export const SPECIFIC_OBJECTIVES = [
  {
    num: '01',
    title: 'Catchment & Two-Tank Setup',
    cue: 'Open blue catchment + first-flush + separate 45L raw & clean tanks',
  },
  {
    num: '02',
    title: '4-Stage Filtration + 12V Pump',
    cue: 'Pleated → 5 µm PP → SEAFLO 12V → CTO Carbon → 0.01 µm UF',
  },
  {
    num: '03',
    title: 'Smart ESP32 Monitoring',
    cue: '5.0 NTU N/C solenoid cutoff · 1,000 L NVS alert · 16×2 LCD',
  },
  {
    num: '04',
    title: 'Hybrid Solar–AC + Backup',
    cue: '50W PV + 12V SCC + Motolite 12V 12Ah + ZJW 12V 10A AC',
  },
  {
    num: '05',
    title: 'Prototype Performance Trials',
    cue: 'Paired turbidity %, flow error, valve cutoff & outage runtime',
  },
];

export const EVALUATION_METRICS = [
  {
    area: 'Clarity Reduction',
    metric: '[(Raw − Filtered) / Raw] × 100',
    method: 'Matched raw vs. filtered trials verified with EPA Method 180.1 calibrated nephelometer',
  },
  {
    area: '5.0 NTU Cutoff & Valve',
    metric: 'Below / At / Above 5.0 NTU',
    method: 'Confirm N/C solenoid opens ≤5.0 NTU and stays closed on >5.0 NTU, invalid signal, or power loss',
  },
  {
    area: 'Flow & 1,000 L NVS Alert',
    metric: 'Flowmeter % Error & Reset',
    method: 'Compare YF-S201 pulses vs. measured volume; test 1,000 L alert persistence across power cycles',
  },
  {
    area: 'Hybrid Power Continuity',
    metric: 'Transfer & Battery Runtime',
    method: 'Test AC grid, Solar+Battery, and Battery-Only under pump load; log resets & delivered liters',
  },
];

export interface AntiSeepageLayer {
  step: number;
  title: string;
  target: string;
  mechanism: string;
  materials: string;
}

export const ANTI_SEEPAGE_LAYERS: AntiSeepageLayer[] = [
  {
    step: 1,
    title: 'Pitched Shed Roof & Open-Cradle Tank 1 Stand',
    target: 'Middle Cabinet Roof (Beside Tank 1) & ⚡ Bay Top',
    mechanism:
      'A 10° overhanging corrugated metal shed roof slopes away from the elevated open-frame Tank 1 cradle—eliminating any flat ledge or hanging lip where rain could pool beside the rainwater gallon while shielding the electronics below.',
    materials: 'Corrugated GI / coated metal shed roof + gable infill + open steel Tank 1 cradle',
  },
  {
    step: 2,
    title: 'EPDM Rubber Perimeter Gasket & Compression Latches',
    target: 'Middle Service Door & ⚡ Power Door Frames',
    mechanism:
      'Continuous 6 mm closed-cell EPDM weatherstripping compressed by stainless toggle latches blocks wind-driven rain from seeping through side and bottom door gaps.',
    materials: '6 mm × 12 mm closed-cell EPDM foam seal strip + stainless toggle compression latches',
  },
  {
    step: 3,
    title: 'Gasketed Bulkhead Collars & Silicone O-Rings',
    target: 'Tank 1 Hose Entry & Cabinet Pipe Penetrations',
    mechanism:
      'All roof and floor pipe pass-throughs use threaded bulkhead compression fittings with twin rubber washers and neutral-cure silicone sealant instead of bare drilled holes.',
    materials: '3/8" PVC/brass bulkhead fittings, EPDM O-rings, waterproof neutral-cure silicone',
  },
  {
    step: 4,
    title: 'IP68 Cable Glands & Bottom-Entry U-Drip Loops',
    target: '50W Solar MC4 Umbilical & ZJW AC Input',
    mechanism:
      'Cables dip below the lower-side IP68 PG13.5 waterproof gland in a U-shaped gravity drip loop so rainwater tracking along the wire drops off safely before reaching the box.',
    materials: 'IP68 PG13.5 nylon cable glands + strain-relief clamps + U-loop routing',
  },
  {
    step: 5,
    title: 'Raised Anti-Splash Plinth & Double-Sealed IP65 Core',
    target: '⚡ Power Bay Floor, 16×2 LCD & ESP32 Electronics',
    mechanism:
      '⚡ Power Box rests on a 25 mm raised plinth to stop ground splash-back; ESP32/relays sit inside a secondary IP65 box; 16×2 LCD sits behind a silicone-sealed acrylic visor; micro weep hole drains any pipe condensation.',
    materials: '25 mm rubber-footed plinth + IP65 ABS enclosure + clear gasketed acrylic LCD window',
  },
];

export const CAMERA_PRESETS: Record<
  CameraPresetId,
  { label: string; position: [number, number, number]; target: [number, number, number] }
> = {
  overview: {
    label: 'Full Setup',
    position: [2.75, 1.88, 3.45],
    target: [0.08, 1.24, 0.0],
  },
  umbrella: {
    label: 'Blue Collector',
    position: [-1.45, 2.95, 2.25],
    target: [-0.46, 2.32, 0.0],
  },
  interior: {
    label: 'Middle Filtration Box',
    position: [-0.26, 1.08, 1.68],
    target: [-0.26, 0.98, 0.04],
  },
  filters: {
    label: '2+Pump+2 Flow',
    position: [-0.26, 1.02, 1.18],
    target: [-0.26, 0.98, 0.06],
  },
  power: {
    label: 'Bottom Tank & ⚡ Bay',
    position: [-0.22, 0.56, 1.56],
    target: [-0.26, 0.36, 0.04],
  },
  solar: {
    label: 'Separate 50W Solar',
    position: [1.65, 1.18, 1.72],
    target: [0.92, 0.48, -0.02],
  },
};

export const COMPONENT_SPECS: Record<ComponentId, ComponentSpec> = {
  catchment: {
    id: 'catchment',
    name: '2-in-1 Blue Waterproof Tarp Rain Catcher Funnel & Corrugated Hose',
    shortName: 'Blue Tarp Collector',
    figureRef: 'Shopee Rain Catcher (₱323)',
    stage: 'Top Tier · Open-Sky Catchment',
    category: 'Catchment & Storage',
    summary:
      'Practical, off-the-shelf royal-blue waterproof tarp pyramidal rain catcher (₱323 Shopee unit) suspended on 4 corner tension arms out in the open sky, tapering to a mesh-screened central drain hub and vertical white corrugated flexible hose feeding directly into Tank 1 below.',
    materialsLook:
      'Royal-blue waterproof fabric square funnel held taut by 4 corner support arms/straps, black central drain coupler with 400 µm mesh insert, and long white corrugated flexible drain hose.',
    dimensions: '1,440 mm × 1,440 mm wide blue tarp mouth (2.07 m² area) + corrugated hose',
    specs: [
      { label: 'Collector Type', value: 'Wide 2-in-1 Blue Waterproof Tarp Funnel w/ Hose' },
      { label: 'Catchment Area', value: '1,440 mm × 1,440 mm (2.07 m² — high-yield capture)' },
      { label: 'Debris Screen', value: 'Ø 300 mm 400 µm stainless mesh basket at center hub' },
      { label: 'Feed Line', value: 'Vertical white corrugated flexible hose into Tank 1' },
    ],
    notes: 'Matches both your Shopee blue rain catcher reference and the top funnel-and-pipe layout in your pencil sketch.',
  },
  enclosure: {
    id: 'enclosure',
    name: '3-Tier Compact Vertical Tower & Weatherproof Rain-Shield Cabinet',
    shortName: 'Weatherproof Tower',
    figureRef: '3-Tier Vertical Chassis',
    stage: 'Structure & Weather Shield',
    category: 'Weatherproof Housing',
    summary:
      'Compact 3-tier vertical steel tower with a 10° pitched corrugated shed roof above the middle filtration box and an elevated open-frame cradle holding Tank 1—so rainwater sheds smoothly off the roof with zero pooling beside the gallon while adding extra overhead protection for the electronics and ⚡ power bay.',
    materialsLook:
      'Powder-coated dark slate steel tower on 4 locking casters, 10° sloped corrugated metal shed roof with open steel Tank 1 cradle, light-grey middle cabinet with black EPDM door gasket & sealed 16×2 LCD, and lower raised ⚡ power box.',
    dimensions: '960 mm W × 580 mm D × 2,520 mm H (incl. pitched roof & blue catcher)',
    specs: [
      { label: 'Pitched Shed Roof', value: '10° sloped overhanging corrugated metal (zero pooling beside Tank 1)' },
      { label: 'Door Seals', value: '6 mm closed-cell EPDM gasket + compression latches' },
      { label: 'Pipe & Wire Seals', value: 'Rubber-washer bulkheads + IP68 glands w/ U-drip loops' },
      { label: 'Bottom Bay Protection', value: '25 mm raised anti-splash plinth + sloped cap + IP65 core' },
    ],
    notes: 'Open-frame cradle elevates Tank 1 cleanly over the sloped roof so rain runs straight off instead of pooling next to the gallon.',
  },
  'raw-tank': {
    id: 'raw-tank',
    name: 'Tank 1 · Top-Left 45L White Raw Rainwater Barrel (Gravity Feed)',
    shortName: 'Top Raw 45L Barrel',
    figureRef: 'Fig. 19 (Upper Tank)',
    stage: 'Tier 3 · Exposed Gravity Intake',
    category: 'Catchment & Storage',
    summary:
      '45-liter white plastic barrel with white screw-on lid mounted on the upper-left deck directly beneath the blue tarp collector’s white corrugated hose, providing steady gravity pressure into Stage 1 inside the middle cabinet.',
    materialsLook: 'Ribbed matte white HDPE 45L barrel with white screw cap receiving the white corrugated hose from the blue rain catcher.',
    dimensions: 'Ø 360 mm × 500 mm H (45 L)',
    specs: [
      { label: 'Position', value: 'Top-Left Deck (directly under funnel hose)' },
      { label: 'Capacity', value: '45 Liters (Unfiltered Screened Rainwater)' },
      { label: 'Outlet', value: 'Bottom 3/8" bulkhead gravity drop to Middle Box' },
      { label: 'Overflow', value: 'Screened side overflow barb prevents overfilling' },
    ],
    notes: 'Elevated placement uses free gravity to keep the Stage 1 & 2 housings primed before the SEAFLO 12V booster pump.',
  },
  'clean-tank': {
    id: 'clean-tank',
    name: 'Tank 2 · Bottom-Left 45L Filtered Non-Potable Barrel & Utility Tap',
    shortName: 'Bottom Clean 45L Barrel',
    figureRef: 'Fig. 19 (Lower Tank)',
    stage: 'Tier 1 · Verified ≤ 5.0 NTU Output',
    category: 'Catchment & Storage',
    summary:
      'Matching 45-liter white plastic barrel seated in the bottom-left bay directly beneath the middle filtration box, receiving the swept white PE outlet hose from Stage 5 / 12V N/C solenoid right into its top cap, with a side brass faucet for household buckets.',
    materialsLook: 'Ribbed white HDPE 45L barrel tucked under the filtration cabinet on the left side, next to the ⚡ Power Bay, with external brass utility tap.',
    dimensions: 'Ø 360 mm × 500 mm H (45 L)',
    specs: [
      { label: 'Position', value: 'Bottom-Left Bay (sheltered under middle cabinet)' },
      { label: 'Capacity', value: '45 Liters (Verified ≤ 5.0 NTU Non-Potable)' },
      { label: 'Inlet Feed', value: 'Swept white PE pipe from Right Stage 5 + Solenoid' },
      { label: 'Dispensing', value: 'Manual brass utility faucet (bathing, flushing, laundry)' },
    ],
    notes: 'Matches the exact bottom-left barrel placement and sweeping right-to-left delivery pipe from your hand-drawn sketch.',
  },
  filters: {
    id: 'filters',
    name: 'Middle Box 5-Stage Filtration Array (2 Left → Pump → 2 Right)',
    shortName: '2+Pump+2 Filters',
    figureRef: 'Figs. 2, 3, 4, 6, 7, 18',
    stage: 'Tier 2 · Enclosed Middle Cabinet',
    category: 'Filtration & Flow',
    summary:
      'Exact pencil-sketch horizontal filtration array sheltered inside the middle weatherproof cabinet: Left pair (Stage 1 Cream Pleated + Stage 2 5 µm Spun PP in clear blue-cap 10" housings) → drops to Center SEAFLO 12V Pump → rises to Right pair (Stage 4 Grey CTO Carbon Block + Stage 5 Vertical Blue-Band 0.01 µm UF Membrane).',
    materialsLook: 'Left: 2× 10" clear sumps with blue caps; Center: black/orange SEAFLO pump; Right: 10" CTO carbon housing + vertical white/blue UF membrane cylinder joined by crisp white PE tubing.',
    dimensions: 'Symmetric 2-Left + Center-Pump + 2-Right enclosed manifold',
    specs: [
      { label: 'Left 1 (Figs. 2 & 3)', value: 'Pleated Polyester Pre-Filter in 10" Clear Housing' },
      { label: 'Left 2 (Figs. 4 & 3)', value: '10" 5-Micron Spun PP Fiber Sediment Filter' },
      { label: 'Center (Fig. 1)', value: 'SEAFLO 21-Series 12V DC Diaphragm Pump' },
      { label: 'Right 1 (Fig. 6)', value: '10" Coconut Shell CTO Carbon Block Filter' },
      { label: 'Right 2 (Fig. 7)', value: '10" 0.01 µm Ultrafiltration (UF) Membrane' },
    ],
    notes: 'Symmetric 2-left / center-pump / 2-right layout keeps tubing short, service access effortless, and matches your sketch 1-to-1.',
  },
  pump: {
    id: 'pump',
    name: 'SEAFLO 21-Series 12V DC Diaphragm Pump (Center Middle Bay)',
    shortName: 'SEAFLO 12V Pump',
    figureRef: 'Fig. 1',
    stage: 'Stage 3 · Center Pressurization',
    category: 'Filtration & Flow',
    summary:
      'Positioned dead-center between the left pre-filtration pair and right polishing pair inside the rainproof middle cabinet, protecting its diaphragm from coarse silt while boosting pressure through the CTO carbon and 0.01 µm UF membrane.',
    materialsLook: 'Black cylindrical motor body with signature bright orange pump head and vibration-damping rubber feet bolted to the middle cabinet floor.',
    dimensions: '170 mm L × 100 mm W × 62 mm H',
    specs: [
      { label: 'Model (Fig. 1)', value: 'SEAFLO 21-Series 12V DC Diaphragm' },
      { label: 'Position', value: 'Center floor of Middle Enclosed Cabinet' },
      { label: 'Supply', value: '12V DC from Bottom-Right ⚡ Power Bay via Relay CH1' },
      { label: 'Protection', value: 'Pre-filtered by Left Stages 1–2 + Inline Blade Fuse' },
    ],
    notes: 'Completely shielded from storm water inside the sealed middle box.',
  },
  'sensors-valve': {
    id: 'sensors-valve',
    name: 'Inline YF-S201 Flow Sensor, Turbidity Probe & 12V N/C Solenoid',
    shortName: 'Sensors & Solenoid',
    figureRef: 'Figs. 12, 13, 14',
    stage: 'Stage 6 · Verification & Fail-Safe Gate',
    category: 'Smart Monitoring',
    summary:
      'Mounted along the swept clean-water delivery pipe leaving Stage 5 (right side of middle box) down into Bottom-Left Tank 2, combining the black YF-S201 flow turbine, optical turbidity probe, and white 12V N/C solenoid shutoff valve.',
    materialsLook: 'Black round YF-S201 sensor, translucent white/light-blue optical U-fork probe, and white nylon N/C solenoid valve with live status LED.',
    dimensions: 'Inline 3/8" manifold on bottom-right delivery drop',
    specs: [
      { label: 'Flow Sensor (Fig. 12)', value: 'YF-S201 Hall-Effect Pulse Counter (Q → Vtotal)' },
      { label: 'Turbidity (Fig. 13)', value: 'Analog Optical Probe (Vturb → TNTU Averaged)' },
      { label: 'Solenoid (Fig. 14)', value: '12V Normally-Closed (N/C) Valve (>5.0 NTU cutoff)' },
      { label: 'Outlet Target', value: 'Drops cleanly into Bottom-Left 45L Tank 2' },
    ],
    notes: 'Prevents any >5.0 NTU cloudy water from ever reaching Tank 2.',
  },
  'smart-box': {
    id: 'smart-box',
    name: 'IP65 Smart Control Box (ESP32, 16×2 LCD, Blue Relays, 3× Bucks)',
    shortName: 'IP65 Smart Box',
    figureRef: 'Figs. 5, 10, 11, 15, 16, 17',
    stage: 'Control Brain · Upper Middle Cabinet',
    category: 'Smart Monitoring',
    summary:
      'Light-grey IP65 waterproof electronics box housed inside the upper-right dry zone of the middle cabinet, holding the ESP32-WROOM-32, blue 2-channel relay module, 3× blue LM2596 12V→5V buck converters, terminal block, and inline fuses, driving the weather-sealed 16×2 blue LCD on the front door.',
    materialsLook: 'Light-grey IP65 ABS box containing black ESP32, blue Songle relays, 3× blue LM2596 bucks, and linked to the door-visible blue-backlit 16×2 I2C LCD.',
    dimensions: '240 mm W × 165 mm H × 95 mm D',
    specs: [
      { label: 'MCU (Fig. 11)', value: 'ESP32-WROOM-32 (Arduino IDE / C++, NVS Flash)' },
      { label: 'Display (Fig. 5)', value: '16×2 Blue-Backlit I2C LCD (NTU, L/min, Vrem)' },
      { label: 'Relays (Fig. 15)', value: '2-Channel Blue Relay Module (Pump & Solenoid)' },
      { label: 'Regulation (Fig. 10)', value: '3× Blue LM2596 12V-to-5V Step-Down Bucks' },
    ],
    notes: 'Double weather-sealed inside both the IP65 housing and the middle rainproof cabinet.',
  },
  'power-bay': {
    id: 'power-bay',
    name: 'Bottom-Right ⚡ Sheltered Hybrid 12V Power Box (Motolite, SCC, ZJW AC)',
    shortName: '⚡ Hybrid Power Bay',
    figureRef: 'Figs. 8, 8b, 9',
    stage: 'Tier 1 Right · Dry Power Compartment',
    category: 'Hybrid Solar-AC Power',
    summary:
      'Weatherproof enclosed power box positioned on the bottom-right next to Tank 2 (matching the lightning-bolt ⚡ box in your pencil sketch!), shielding the black/yellow Motolite 12V 12Ah VRLA battery, orange-bumper 12V solar charge controller, and ZJW 12V 10A AC-DC brick from outdoor rain.',
    materialsLook: 'Dark weatherproof power enclosure with bold yellow ⚡ lightning emblem door; opens to reveal Motolite DM12-12 battery, orange-bumper SCC, and ribbed black ZJW AC brick.',
    dimensions: '420 mm W × 460 mm H × 460 mm D dry power enclosure',
    specs: [
      { label: 'Battery (Fig. 8)', value: 'Motolite DM12-12 · 12V 12Ah Sealed VRLA' },
      { label: 'Charge Ctrl (Fig. 8b)', value: 'Orange-Bumper 12V Solar Charge Controller' },
      { label: 'AC Backup (Fig. 9)', value: 'ZJW 12V 10A AC-to-DC Adapter Brick' },
      { label: 'Solar Input', value: 'Side weatherproof MC4 cable from Separate 50W PV Stand' },
    ],
    notes: 'Keeps the heavy battery low on the base shelf for stability and 100% protected from rain.',
  },
  solar: {
    id: 'solar',
    name: 'Separate 50W 18V Monocrystalline PV Solar Panel on Standalone Stand',
    shortName: 'Separate 50W Solar',
    figureRef: 'Fig. 9b (Standalone Unit)',
    stage: 'Energy Harvest · Independent Sun-Facing Stand',
    category: 'Hybrid Solar-AC Power',
    summary:
      'Independent 50W 18V monocrystalline photovoltaic panel on its own tilted ground stand placed beside the 3-tier tower, feeding the bottom-right ⚡ Power Bay via a heavy-duty weatherproof MC4 cable so it captures full sun without obstructing the overhead blue rain catcher.',
    materialsLook: 'Dark navy monocrystalline cells with silver busbars in an anodized aluminum frame mounted on an independent angled A-frame stand.',
    dimensions: '720 mm × 560 mm panel on standalone tilt frame',
    specs: [
      { label: 'Rated Power (Fig. 9b)', value: '50 Wp · 18V Monocrystalline Silicon' },
      { label: 'Placement', value: 'Separate ground/roof stand (unshaded sun angle)' },
      { label: 'Link Cable', value: 'Weatherproof MC4 umbilical to Bottom-Right ⚡ Power Box' },
      { label: 'Role', value: 'Primary renewable charging for Motolite 12V 12Ah' },
    ],
    notes: 'Separating the solar panel keeps the overhead blue rain collector 100% open to the sky.',
  },
};

// Exact 20-item Budgetary Estimate from Thesis PDF Pages 29-31 (incorporating Shopee ₱323 Blue Rain Catcher!)
export const BOM_ITEMS: BomItem[] = [
  {
    id: 'bom-01',
    itemNo: 1,
    figureRef: 'Fig. 1',
    category: 'Filtration & Plumbing',
    name: 'SEAFLO 21-Series 12V DC Diaphragm Water Pump',
    spec: 'Self-priming 12V DC diaphragm booster (black motor, orange head)',
    qtyLabel: '1 unit',
    minPricePhp: 2800,
    maxPricePhp: 4300,
    notes: 'Center middle-box booster between left pre-filters and right CTO/UF stages',
  },
  {
    id: 'bom-02',
    itemNo: 2,
    figureRef: 'Fig. 2',
    category: 'Filtration & Plumbing',
    name: 'Pleated Polyester Sheet Reusable Pre-Filter Strainer',
    spec: 'Washable pleated sediment cartridge with blue rubber end caps',
    qtyLabel: '1 unit',
    minPricePhp: 150,
    maxPricePhp: 400,
    notes: 'Left housing #1 coarse silt/debris capture from top Tank 1',
  },
  {
    id: 'bom-03',
    itemNo: 3,
    figureRef: 'Fig. 3',
    category: 'Filtration & Plumbing',
    name: '10-Inch Clear Filter Housings (3/8" Ports)',
    spec: 'Translucent blue-tinted clear sumps with bright blue threaded caps',
    qtyLabel: '2 units',
    minPricePhp: 540,
    maxPricePhp: 1400,
    notes: 'Houses Left Stages 1 & 2 inside the enclosed middle cabinet',
  },
  {
    id: 'bom-04',
    itemNo: 4,
    figureRef: 'Fig. 4',
    category: 'Filtration & Plumbing',
    name: '10-Inch 5-Micron Spun Polypropylene (PP) Fiber Filter',
    spec: 'Textured white melt-blown 5 µm sediment cartridge',
    qtyLabel: '1–2 units',
    minPricePhp: 75,
    maxPricePhp: 200,
    notes: 'Left housing #2 fine particulate protection before SEAFLO pump',
  },
  {
    id: 'bom-05',
    itemNo: 5,
    figureRef: 'Fig. 5',
    category: 'Smart Control & Sensing',
    name: '16×2 I2C LCD Display Module',
    spec: 'Green PCB with blue-backlit 16×2 character LCD & I2C backpack',
    qtyLabel: '1 unit',
    minPricePhp: 90,
    maxPricePhp: 200,
    notes: 'Mounted behind weather-sealed front middle cabinet window',
  },
  {
    id: 'bom-06',
    itemNo: 6,
    figureRef: 'Fig. 6',
    category: 'Filtration & Plumbing',
    name: '10-Inch Coconut Shell CTO Carbon Block Filter',
    spec: 'Grey diamond-mesh wrapped activated carbon block with white end caps',
    qtyLabel: '1 unit',
    minPricePhp: 70,
    maxPricePhp: 400,
    notes: 'Right housing #1 odor, color, and organic contaminant reduction',
  },
  {
    id: 'bom-07',
    itemNo: 7,
    figureRef: 'Fig. 7',
    category: 'Filtration & Plumbing',
    name: '10-Inch Inline 0.01-Micron Ultrafiltration (UF) Membrane',
    spec: 'White vertical capsule with blue UF MEMBRANE label & quick-connect ends',
    qtyLabel: '1 unit',
    minPricePhp: 240,
    maxPricePhp: 800,
    notes: 'Right stage #2 physical 0.01 µm hollow-fiber polishing into bottom Tank 2',
  },
  {
    id: 'bom-08',
    itemNo: 8,
    figureRef: 'Fig. 8',
    category: 'Hybrid Solar-AC Power',
    name: '12V DC Rechargeable Battery (Motolite 12V 12Ah)',
    spec: 'Motolite DM12-12 sealed VRLA rechargeable 12V 12Ah (black/yellow)',
    qtyLabel: '1 unit',
    minPricePhp: 2000,
    maxPricePhp: 2800,
    notes: 'Housed inside bottom-right ⚡ sheltered power enclosure',
  },
  {
    id: 'bom-09',
    itemNo: 9,
    figureRef: 'Fig. 9',
    category: 'Hybrid Solar-AC Power',
    name: 'ZJW 12V 10A AC-to-DC Power Adapter Brick',
    spec: 'Ribbed black 120W switching AC-DC power supply brick',
    qtyLabel: '1 unit',
    minPricePhp: 370,
    maxPricePhp: 910,
    notes: 'Sheltered in bottom-right ⚡ power box for overcast monsoon backup',
  },
  {
    id: 'bom-10',
    itemNo: 10,
    figureRef: 'Fig. 8b',
    category: 'Hybrid Solar-AC Power',
    name: '12V Solar Charge Controller',
    spec: 'Orange-bumper 12V PWM/MPPT solar charge controller with LED display',
    qtyLabel: '1 unit',
    minPricePhp: 400,
    maxPricePhp: 1200,
    notes: 'Receives MC4 cable from separate 50W solar stand inside ⚡ power box',
  },
  {
    id: 'bom-11',
    itemNo: 11,
    figureRef: 'Fig. 9b',
    category: 'Hybrid Solar-AC Power',
    name: '50W 18V Monocrystalline PV Solar Panel (Separate Stand)',
    spec: 'Dark navy monocrystalline cells with silver aluminum frame + tilt stand',
    qtyLabel: '1 unit',
    minPricePhp: 1500,
    maxPricePhp: 2900,
    notes: 'Standalone sun-facing unit linked to ⚡ power bay via MC4 cable',
  },
  {
    id: 'bom-12',
    itemNo: 12,
    figureRef: 'Fig. 10',
    category: 'Hybrid Solar-AC Power',
    name: '12V DC Step-Down Buck Voltage Regulator Module',
    spec: 'Blue LM2596 DC-DC step-down converter modules (12V to regulated 5V)',
    qtyLabel: '3 units',
    minPricePhp: 990,
    maxPricePhp: 3360,
    notes: 'Isolated clean 5V rails inside IP65 box for sensors, relays, and LCD',
  },
  {
    id: 'bom-13',
    itemNo: 13,
    figureRef: 'Fig. 11',
    category: 'Smart Control & Sensing',
    name: 'ESP32 Development Board + 12V-to-5V Buck Converter',
    spec: 'ESP32-WROOM-32 black dev board with expansion headers & 5V buck',
    qtyLabel: '1 unit',
    minPricePhp: 500,
    maxPricePhp: 1500,
    notes: 'Core microcontroller running Arduino IDE / C++ firmware & NVS logging',
  },
  {
    id: 'bom-14',
    itemNo: 14,
    figureRef: 'Fig. 12',
    category: 'Smart Control & Sensing',
    name: 'YF-S201 Hall-Effect Water Flow Sensor',
    spec: 'Compact black turbine flow meter with 3-wire Hall pulse output',
    qtyLabel: '1 unit',
    minPricePhp: 135,
    maxPricePhp: 715,
    notes: 'Measures Q (L/min) via interrupts and integrates Vtotal toward 1,000 L limit',
  },
  {
    id: 'bom-15',
    itemNo: 15,
    figureRef: 'Fig. 13',
    category: 'Smart Control & Sensing',
    name: 'Analog Turbidity Sensor Module',
    spec: 'Translucent white/light-blue optical U-fork probe + black signal PCB',
    qtyLabel: '1 unit',
    minPricePhp: 690,
    maxPricePhp: 700,
    notes: 'Monitors water clarity in real time against 5.0 NTU cutoff threshold',
  },
  {
    id: 'bom-16',
    itemNo: 16,
    figureRef: 'Fig. 14',
    category: 'Smart Control & Sensing',
    name: '12V Normally-Closed Solenoid Valve',
    spec: 'White nylon valve body with metal coil bracket (N/C fail-safe)',
    qtyLabel: '1 unit',
    minPricePhp: 300,
    maxPricePhp: 800,
    notes: 'Blocks swept Tank 2 delivery pipe if turbidity exceeds 5.0 NTU',
  },
  {
    id: 'bom-17',
    itemNo: 17,
    figureRef: 'Fig. 15',
    category: 'Smart Control & Sensing',
    name: 'Channel Relay Module',
    spec: 'Blue PCB with bright blue Songle electromechanical relays',
    qtyLabel: '2 units',
    minPricePhp: 150,
    maxPricePhp: 450,
    notes: 'Isolates 3.3V ESP32 logic from 12V pump and solenoid inductive loads',
  },
  {
    id: 'bom-18',
    itemNo: 18,
    figureRef: 'Figs. 16–17',
    category: 'Hybrid Solar-AC Power',
    name: 'Panel-Mount Female DC Jack, Terminal Block & Inline Fuses',
    spec: 'Blue screw terminal block + waterproof black inline blade fuse holders',
    qtyLabel: '1 pack',
    minPricePhp: 200,
    maxPricePhp: 600,
    notes: 'Overcurrent protection and clean serviceable 12V/5V power distribution',
  },
  {
    id: 'bom-19',
    itemNo: 19,
    figureRef: 'Figs. 17b–19 + Shopee',
    category: 'Storage, Frame & Lab',
    name: '3-Tier Cabinet Frame, Blue Tarp Catcher (₱323), Anti-Seepage Seals, IP65 Box & 2× 45L Barrels',
    spec: 'Shopee 2-in-1 Blue Catcher (₱323), 3-tier tower w/ 10° pitched shed roof & open Tank 1 cradle, EPDM gaskets, silicone bulkheads, PG13.5 glands & 2× 45L barrels',
    qtyLabel: '1 set',
    minPricePhp: 600,
    maxPricePhp: 1800,
    notes: 'Includes 10° pitched corrugated shed roof (zero pooling beside Tank 1), EPDM door gaskets, silicone bulkheads & IP68 cable glands with drip loops',
  },
  {
    id: 'bom-20',
    itemNo: 20,
    figureRef: 'Lab QA',
    category: 'Storage, Frame & Lab',
    name: 'Accredited Water Laboratory Testing Fees (PNSDW Parameters)',
    spec: 'Pre- and post-filtration clarity/physical-chemical validation samples',
    qtyLabel: '1–2 samples',
    minPricePhp: 2500,
    maxPricePhp: 4500,
    notes: 'External lab verification of paired raw vs. filtered non-potable water trials',
  },
];

export const ACTIVITY_CALENDAR: ActivityMonth[] = [
  {
    month: 1,
    phase: 'Planning & System Design',
    lead: 'All Proponents',
    deliverable: 'Finalized 3-tier vertical tower, Shopee blue rain catcher, enclosed middle filter box, and separate solar stand.',
    tasks: [
      'Finalize 3-tier stacked footprint (Top Tank 1 → Middle 2+Pump+2 Box → Bottom Tank 2 & ⚡ Power Bay).',
      'Lock 5-stage filtration sequence (Pleated → 5 µm PP → SEAFLO 12V → CTO Carbon → 0.01 µm UF).',
      'Specify ESP32 pinout, 5.0 NTU shutoff protocol, and 1,000 L NVS maintenance counter.',
    ],
  },
  {
    month: 2,
    phase: 'Procurement & Mechanical Fabrication',
    lead: 'Ramon Elleri Banzuela (Mechanical & Plumbing)',
    deliverable: 'Fabricated 3-tier steel tower, mounted Shopee blue rain catcher w/ corrugated hose, and enclosed cabinets.',
    tasks: [
      'Procure all 20 BOM line items including the Shopee 2-in-1 Blue Rain Catcher (₱323).',
      'Fabricate rainproof middle filtration box & bottom-right ⚡ power box on locking casters.',
      'Plumb 2-left / center-pump / 2-right filtration array and swept delivery pipe into bottom-left Tank 2.',
    ],
  },
  {
    month: 3,
    phase: 'Electronics & Firmware Build',
    lead: 'Ren Ronan Grabillo & Raphael Beringuela',
    deliverable: 'Wired IP65 box, bottom-right ⚡ hybrid power bay, standalone solar link, and calibrated ESP32 firmware.',
    tasks: [
      'Wire separate 50W PV stand → MC4 cable → Orange 12V SCC → Motolite 12V 12Ah + ZJW 12V 10A AC.',
      'Assemble ESP32-WROOM-32, 3× LM2596 bucks, 2-Ch relays, terminal block, and inline fuses inside IP65 box.',
      'Program Arduino IDE / C++ interrupts for YF-S201 flow, turbidity averaging, 16×2 LCD, and N/C solenoid.',
    ],
  },
  {
    month: 4,
    phase: 'System Integration & Bench Testing',
    lead: 'All Proponents',
    deliverable: 'Verified rainproof 3-tier prototype passing 5.0 NTU fail-safe and brownout switchover tests.',
    tasks: [
      'Verify rain-tight middle and bottom-right enclosures under simulated rain into the overhead blue catcher.',
      'Inject controlled turbid water (>5.0 NTU) to confirm automatic N/C solenoid shutoff and LCD alert.',
      'Test Solar-only, Battery-only (simulated brownout), and AC-assisted operation cycles.',
    ],
  },
  {
    month: 5,
    phase: 'Community Survey & Paired Water Trials',
    lead: 'Dainielle Fredrick L. Llamasares (Testing & Docs)',
    deliverable: 'Paired raw vs. filtered rainwater clarity dataset and accredited laboratory sample submission.',
    tasks: [
      'Collect paired rainwater samples (top Tank 1 vs. bottom Tank 2) across multiple Legazpi rain events.',
      'Log flow rate Q (L/min), cumulative volume Vtotal, and optical turbidity readings vs. reference meter.',
      'Submit paired water samples to an accredited water testing laboratory (PNSDW parameters).',
    ],
  },
  {
    month: 6,
    phase: 'Field Deployment & Evaluation',
    lead: 'All Proponents',
    deliverable: 'On-site household evaluation report in Barangay 25 - Lapu-Lapu, Legazpi City.',
    tasks: [
      'Deploy 3-tier collector + standalone solar stand at partner residence in Barangay 25 - Lapu-Lapu.',
      'Evaluate usability for bathing/hygiene, toilet flushing, laundry, and dishwashing.',
      'Verify maintenance ergonomics (blue catcher mesh rinse, door inspection, 1,000 L counter reset).',
    ],
  },
  {
    month: 7,
    phase: 'Data Analysis & Manuscript Finalization',
    lead: 'Dainielle Fredrick L. Llamasares & Team',
    deliverable: 'Complete thesis chapters 1–5 with statistical clarity, throughput, and autonomy results.',
    tasks: [
      'Compute turbidity reduction percentage, battery runtime hours, and cost-benefit summary.',
      'Complete technical documentation, schematic appendices, and adviser review with Ralph Joseph Antones.',
    ],
  },
  {
    month: 8,
    phase: 'Revisions, Final Defense & Turnover',
    lead: 'All Proponents',
    deliverable: 'Approved final thesis defense, polished prototype, and community demonstration.',
    tasks: [
      'Present final defense before panel (M. D. Martinez, H. Napay, K. A. Espinosa) using connected deck & live prototype.',
      'Incorporate panel revisions and finalize STI College Legazpi turnover documentation.',
    ],
  },
];
