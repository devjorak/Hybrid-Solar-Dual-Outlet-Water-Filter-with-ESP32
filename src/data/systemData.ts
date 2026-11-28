export type ComponentId =
  | 'mesh'
  | 'drum'
  | 'funnel'
  | 'cabinet'
  | 'utility-tap'
  | 'potable-tap'
  | 'filters'
  | 'pump'
  | 'smart-control'
  | 'power-bay'
  | 'solar';

export type CameraPresetId =
  | 'overview'
  | 'mesh'
  | 'funnel'
  | 'filters'
  | 'smart'
  | 'taps';

export type PowerSourceMode = 'hybrid-solar' | 'battery-only' | 'ac-grid';

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface ComponentSpec {
  id: ComponentId;
  name: string;
  subsystem:
    | 'Intake & Storage'
    | 'Modular Filtration'
    | 'Smart Monitoring (ESP32)'
    | 'Hybrid Solar-AC Power'
    | 'Enclosed Mobile Cabinet';
  sketchLabel: string;
  summary: string;
  specs: { label: string; value: string }[];
  maintenance: string;
  cameraPreset: CameraPresetId;
}

export interface BomItem {
  id: string;
  scope: 'thesis' | 'enclosure-addon';
  category:
    | 'Filtration Stages'
    | 'Smart Sensors & ESP32'
    | 'Hybrid Solar-AC & Battery'
    | 'Cabinet, V-Funnel & Mobility'
    | 'Lab Testing';
  name: string;
  specification: string;
  qty: number;
  unit: string;
  estPricePhp: number;
  notes: string;
}

export interface BuildStep {
  number: string;
  weeks: string;
  title: string;
  summary: string;
  instructions: string[];
  criticalNote: string;
}

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'overview',
    label: 'Overview',
    position: [3.35, 2.45, 4.15],
    target: [0.32, 1.45, 0],
  },
  {
    id: 'mesh',
    label: 'Mesh & Slide',
    position: [1.45, 3.18, 1.85],
    target: [0.18, 2.52, 0],
  },
  {
    id: 'funnel',
    label: 'V-Funnel',
    position: [1.35, 1.98, 1.6],
    target: [0, 1.65, 0],
  },
  {
    id: 'filters',
    label: 'Modular Bay',
    position: [0.12, 0.92, 2.25],
    target: [0, 0.82, 0.05],
  },
  {
    id: 'smart',
    label: 'LCD & Power',
    position: [1.85, 1.48, 2.55],
    target: [0.35, 1.15, 0.1],
  },
  {
    id: 'taps',
    label: 'Side Faucets',
    position: [-1.95, 1.28, 2.25],
    target: [0, 0.98, 0.14],
  },
];

export const COMPONENT_SPECS: Record<ComponentId, ComponentSpec> = {
  mesh: {
    id: 'mesh',
    name: 'Dual-Layer Fine Debris Mesh Screen',
    subsystem: 'Intake & Storage',
    sketchLabel: 'mesh / rainwater intake',
    summary:
      'Crowned 304 stainless steel double screen clamped over the open drum rim. The 4 mm outer leaf guard sheds leaves and twigs while the 400-micron (40-mesh) inner weave blocks insects and coarse grit before water enters the drum.',
    specs: [
      { label: 'Fine Screen Rating', value: '400 µm (40-Mesh 304 SS)' },
      { label: 'Leaf Guard Layer', value: '4 mm × 4 mm Stainless Grid' },
      { label: 'Seal & Clamp', value: 'EPDM Gasket + Lever Lock Ring' },
      { label: 'Crown Profile', value: '8° Self-Shedding Pitch' },
    ],
    maintenance: 'Brush dry leaves off weekly; unclamp and back-rinse with clean water monthly.',
    cameraPreset: 'mesh',
  },
  drum: {
    id: 'drum',
    name: '208L Food-Grade Rainwater Drum',
    subsystem: 'Intake & Storage',
    sketchLabel: 'drum',
    summary:
      'Opaque UV-stabilized blue HDPE reservoir (55 gal / 208L) mounted directly atop the enclosed steel cabinet. Houses the internal 35° V-shaped full-drain funnel cone and a screened 1-1/4" side overflow elbow.',
    specs: [
      { label: 'Capacity', value: '208 L (55 US Gallons)' },
      { label: 'Material', value: 'Food-Grade UV-Stabilized HDPE' },
      { label: 'Full Load Weight', value: '~220 kg (Supported by Steel Frame)' },
      { label: 'Overflow Port', value: '1-1/4" Screened 90° Elbow' },
    ],
    maintenance: 'Rinse drum walls and V-funnel slope every 6 months via the center drain tee.',
    cameraPreset: 'overview',
  },
  funnel: {
    id: 'funnel',
    name: 'Internal 35° V-Shaped Full-Drain Funnel',
    subsystem: 'Intake & Storage',
    sketchLabel: 'internal V-funnel',
    summary:
      'Steep 35° conical V-bottom liner sealed flush inside the lower drum with food-grade silicone. Directs 100% of collected rainwater into a single bottom-center 3/4" brass apex bulkhead and tee manifold so zero stagnant water is left behind.',
    specs: [
      { label: 'Cone Slope Angle', value: '35° Full-Drain V-Profile' },
      { label: 'Dead Water Volume', value: '0.0 L (100% Drainable)' },
      { label: 'Material', value: 'Food-Grade 304 SS / HDPE Cone' },
      { label: 'Apex Outlet', value: 'Center 3/4" Brass Bulkhead + Tee' },
    ],
    maintenance: 'Self-scouring during normal drawdown; flush center tee twice a year.',
    cameraPreset: 'funnel',
  },
  cabinet: {
    id: 'cabinet',
    name: 'Cylindrical Dispenser Body & 360° Conical Rain Skirt',
    subsystem: 'Enclosed Mobile Cabinet',
    sketchLabel: 'cylindrical body + 360° rain skirt',
    summary:
      'Space-efficient Ø0.84 m rolled sheet-metal cylindrical tower replacing bulky rectangular box walls, encircled at the top by a continuous 360° conical rain-shedding roof skirt sealed directly to the blue drum wall with an EPDM collar. Because the entire skirt slopes steeply downward at 24° all the way around (0 cm² flat top surface), zero rainwater can pool or stay stagnant at the top while both faucets, curved signage plates, drip trays, the front 16×2 LCD, and rear power ports stay fully sheltered underneath.',
    specs: [
      { label: 'Cylindrical Body', value: 'Ø0.84 m × 1.32 m Rolled Sheet Metal' },
      { label: '360° Conical Skirt', value: 'Ø1.52 m (34 cm Radial Overhang)' },
      { label: 'Anti-Stagnation Slope', value: '24° Continuous Cone (0 cm² Flat Top)' },
      { label: 'Drum Wall Seal', value: 'EPDM Compression Collar + SS Clamp' },
    ],
    maintenance: 'Lock front caster brakes before filling; wipe drip trays and inspect drum EPDM collar every 6 months.',
    cameraPreset: 'overview',
  },
  'utility-tap': {
    id: 'utility-tap',
    name: 'Left Cover Tap — NOT FOR DRINKING (Washing Only)',
    subsystem: 'Enclosed Mobile Cabinet',
    sketchLabel: 'for washing hands/and other stuff',
    summary:
      'Ergonomic waist-height 3/4" brass bibcock mounted through the left thin sheet-metal cover with a stainless drip tray underneath and a permanent amber "NOT FOR DRINKING — WASHING HANDS & UTILITY ONLY" metal signage plate bolted directly above it. Gravity-fed through the 20–50 µm pleated polyester pre-filter.',
    specs: [
      { label: 'Safety Signage', value: 'NOT FOR DRINKING · Washing Only' },
      { label: 'Mounting', value: 'Left Cover + Stainless Drip Tray' },
      { label: 'Pre-Filter', value: '20–50 µm Reusable Pleated Polyester' },
      { label: 'Feed Method', value: 'Gravity Head (0 W Power Draw)' },
    ],
    maintenance: 'Rinse the reusable pleated polyester intake pre-filter cartridge every 2–4 weeks.',
    cameraPreset: 'taps',
  },
  'potable-tap': {
    id: 'potable-tap',
    name: 'Right Cover Tap — POTABLE WATER (Safe for Drinking)',
    subsystem: 'Enclosed Mobile Cabinet',
    sketchLabel: 'potable water',
    summary:
      'Brushed 304 stainless gooseneck drinking faucet mounted at dispenser height on the right thin metal cover above a stainless cup/jug drip tray, clearly marked with a blue "POTABLE WATER — SAFE FOR DRINKING" metal plate. Protected by the ESP32-controlled 12V N/C solenoid that shuts off above 5.0 NTU.',
    specs: [
      { label: 'Safety Signage', value: 'POTABLE WATER · Safe for Drinking' },
      { label: 'Mounting', value: 'Right Cover + Stainless Drip Tray' },
      { label: 'Safety Interlock', value: '12V N/C Solenoid Cutoff > 5.0 NTU' },
      { label: 'Output Flow', value: '3.8 – 4.5 L/min via 3/8" PE Tubing' },
    ],
    maintenance: 'Sanitize stainless aerator quarterly; empty and rinse drip tray weekly.',
    cameraPreset: 'taps',
  },
  filters: {
    id: 'filters',
    name: 'Modular Quick-Connect Multi-Stage Filter Rail',
    subsystem: 'Modular Filtration',
    sketchLabel: 'filter (modular quick-connect)',
    summary:
      'Slide-out modular filtration rail inside the cabinet connected via food-grade PE tubing and push-to-connect quick fittings so every canister detaches cleanly in seconds. Follows the exact thesis barrier sequence: 20–50 µm Pleated Polyester → 10" 5 µm Spun PP → SEAFLO Pump → 10" Coconut Shell CTO Carbon → 10" 0.01 µm Hollow-Fiber UF Membrane.',
    specs: [
      { label: 'Intake Pre-Filter', value: '20–50 µm Reusable Pleated Polyester' },
      { label: 'Stage 1 (Clear 10")', value: '5 µm Spun Polypropylene (PP) Fiber' },
      { label: 'Stage 2 (Clear 10")', value: 'Coconut Shell Activated Carbon (CTO)' },
      { label: 'Stage 3 (Inline 10")', value: '0.01 µm Hollow-Fiber UF Membrane' },
    ],
    maintenance: 'ESP32 tracks cumulative flow and triggers filter service alert at 1,000 L processed.',
    cameraPreset: 'filters',
  },
  pump: {
    id: 'pump',
    name: 'SEAFLO 21-Series 12V DC Diaphragm Pump',
    subsystem: 'Modular Filtration',
    sketchLabel: 'pump',
    summary:
      'Self-priming SEAFLO 21-Series 12V DC diaphragm pressure pump mounted on quick-release vibration isolators between Stage 1 (5 µm PP) and Stage 2 (CTO Carbon) to maintain steady hydraulic pressure through the carbon block and 0.01 µm UF membrane.',
    specs: [
      { label: 'Model', value: 'SEAFLO 21-Series 12V DC Diaphragm' },
      { label: 'Flow Rate', value: '3.8 – 4.5 L/min (Auto Pressure Switch)' },
      { label: 'Protection', value: 'Dedicated 5A Inline Pump Fuse + Relay' },
      { label: 'Fittings', value: 'Modular 3/8" Quick-Connect Ports' },
    ],
    maintenance: 'Inspect intake pre-filter regularly so coarse grit never reaches the diaphragm valves.',
    cameraPreset: 'filters',
  },
  'smart-control': {
    id: 'smart-control',
    name: 'ESP32 Smart Digital Monitoring & Safety Module',
    subsystem: 'Smart Monitoring (ESP32)',
    sketchLabel: 'ESP32 + LCD + sensors',
    summary:
      'Modular DIN-rail smart monitoring bay powered by a 12V-to-5V buck converter. The ESP32 polls the analog optical turbidity sensor and YF-S201 Hall-effect flow sensor every 500 ms, updates the front-cover 16×2 I2C LCD, tracks the 1,000 L filter replacement counter, and trips the 2-channel relay + N/C solenoid above 5.0 NTU.',
    specs: [
      { label: 'Controller & Power', value: 'ESP32 Dev Board + 12V→5V Buck (5V DC)' },
      { label: 'Sensors (500 ms)', value: 'Optical Turbidity (NTU) + YF-S201 Flow' },
      { label: 'Display Interface', value: 'Flush-Mount 16×2 I2C LCD on Front Cover' },
      { label: 'Safety Automation', value: '2-Ch Relay + >5.0 NTU Shutoff + 1,000L Alert' },
    ],
    maintenance: 'Wipe optical turbidity sensor lens monthly and verify calibration against clear water.',
    cameraPreset: 'smart',
  },
  'power-bay': {
    id: 'power-bay',
    name: 'Hybrid Solar-AC 12V Power & Battery Module',
    subsystem: 'Hybrid Solar-AC Power',
    sketchLabel: 'battery + hybrid AC/solar bay',
    summary:
      'Dual-input 12V DC modular power bay combining the 12V rechargeable battery, 12V solar charge controller, 12V step-down buck voltage regulator, and ZJW 12V 10A AC-to-DC power adapter brick (220V grid backup) wired through a terminal block with 10A main and 5A pump inline fuses.',
    specs: [
      { label: 'Battery Storage', value: '12V DC Rechargeable Backup Battery' },
      { label: 'Grid AC Backup', value: 'ZJW 12V 10A AC-to-DC Adapter (220V)' },
      { label: 'Solar Regulation', value: '12V Solar Charge Controller + 12V Buck' },
      { label: 'Circuit Fusing', value: '10A Main Fuse + 5A Pump Inline Fuse' },
    ],
    maintenance: 'Check terminal block tightness, DC jack seal, and 10A/5A fuses every 3 months.',
    cameraPreset: 'smart',
  },
  solar: {
    id: 'solar',
    name: '50W 18V Solar Panel & Rainwater Catchment Slide',
    subsystem: 'Hybrid Solar-AC Power',
    sketchLabel: 'solar panel rain slide',
    summary:
      '50W 18V monocrystalline PV panel mounted on angled right-side dispenser struts pitched at 24° toward the open drum rim without covering the drum opening. Rain pours freely from the sky onto the wide-open 400 µm debris mesh while water hitting the smooth tempered solar glass slides down a stainless drip lip straight onto the mesh—doubling rainfall capture while keeping the panel self-rinsed.',
    specs: [
      { label: 'Rated Output', value: '50W · 18V Monocrystalline PV' },
      { label: 'Dual-Use Pitch', value: '24° Rainwater Slide → 400 µm Mesh' },
      { label: 'Drum Clearance', value: '100% Unobstructed Open Drum Top' },
      { label: 'Extra Catchment', value: '+0.75 m² Tempered Glass Rain Wing' },
    ],
    maintenance: 'Rain naturally washes dust off the tilted glass; wipe dry film monthly for peak solar yield.',
    cameraPreset: 'mesh',
  },
};

export const BOM_ITEMS: BomItem[] = [
  // === EXACT THESIS BUDGETARY ESTIMATE ITEMS (PAGES 20–21: TOTAL ₱11,448) ===
  {
    id: 'th-pump',
    scope: 'thesis',
    category: 'Filtration Stages',
    name: 'SEAFLO 21-Series 12V DC Diaphragm Water Pump',
    specification: 'Self-priming, 3.8–4.5 L/min, integrated automatic pressure switch',
    qty: 1,
    unit: 'unit',
    estPricePhp: 1431,
    notes: 'Drives water smoothly through Stage 2 CTO carbon & Stage 3 UF membrane.',
  },
  {
    id: 'th-prefilter',
    scope: 'thesis',
    category: 'Filtration Stages',
    name: 'Pleated Polyester Sheet Reusable Pre-Filter Strainer',
    specification: '20–50 micron washable pleated polyester intake cartridge',
    qty: 1,
    unit: 'unit',
    estPricePhp: 250,
    notes: 'Captures coarse sediment, sand, and organic solids before pump/utility tap.',
  },
  {
    id: 'th-housings',
    scope: 'thesis',
    category: 'Filtration Stages',
    name: '10-Inch Clear Filter Housings (3/8" Ports)',
    specification: 'Transparent modular 10" canisters for quick visual fouling checks',
    qty: 3,
    unit: 'units',
    estPricePhp: 939,
    notes: 'Clip onto modular slide-out rail with push-to-connect 3/8" fittings.',
  },
  {
    id: 'th-pp',
    scope: 'thesis',
    category: 'Filtration Stages',
    name: '10-Inch 5-Micron Spun Polypropylene (PP) Fiber Filter',
    specification: 'Stage 1 depth sediment cartridge (5 µm rating)',
    qty: 1,
    unit: 'unit',
    estPricePhp: 85,
    notes: 'Protects the SEAFLO diaphragm pump and carbon block from fine silt.',
  },
  {
    id: 'th-cto',
    scope: 'thesis',
    category: 'Filtration Stages',
    name: '10-Inch Coconut Shell CTO Carbon Block Filter',
    specification: 'Stage 2 activated carbon block for odor, color & chlorine removal',
    qty: 1,
    unit: 'unit',
    estPricePhp: 208,
    notes: 'Locally proven Philippine multi-barrier stage for clear, odor-free water.',
  },
  {
    id: 'th-uf',
    scope: 'thesis',
    category: 'Filtration Stages',
    name: '10-Inch Inline 0.01-Micron Ultrafiltration (UF) Membrane',
    specification: 'Stage 3 hollow-fiber 0.01 µm membrane (blocks bacteria & cysts)',
    qty: 1,
    unit: 'unit',
    estPricePhp: 632,
    notes: 'Final chemical-free microbial barrier for PNSDW 2017 compliance.',
  },
  {
    id: 'th-lcd',
    scope: 'thesis',
    category: 'Smart Sensors & ESP32',
    name: '16×2 I2C LCD Display Module',
    specification: 'Flush-mounted on front thin-metal cabinet cover (NTU, L/min, Total L)',
    qty: 1,
    unit: 'unit',
    estPricePhp: 180,
    notes: 'Displays real-time turbidity, flow rate, cumulative liters, and alerts.',
  },
  {
    id: 'th-esp32',
    scope: 'thesis',
    category: 'Smart Sensors & ESP32',
    name: 'ESP32 Development Board + 12V-to-5V Buck Converter',
    specification: 'Central MCU polling sensors every 500 ms + regulated 5V DC supply',
    qty: 1,
    unit: 'unit',
    estPricePhp: 350,
    notes: 'Runs C++ Arduino IDE firmware with 1,000L alert & 5.0 NTU cutoff.',
  },
  {
    id: 'th-flow',
    scope: 'thesis',
    category: 'Smart Sensors & ESP32',
    name: 'YF-S201 Hall-Effect Water Flow Sensor',
    specification: 'Inline pulse flow meter measuring L/min and cumulative volume (L)',
    qty: 1,
    unit: 'unit',
    estPricePhp: 150,
    notes: 'Tracks total filtered liters to trigger the 1,000 L filter service alert.',
  },
  {
    id: 'th-turbidity',
    scope: 'thesis',
    category: 'Smart Sensors & ESP32',
    name: 'Analog Optical Turbidity Sensor Module',
    specification: 'Outlet clarity probe calibrated to PNSDW 2017 5.0 NTU limit',
    qty: 1,
    unit: 'unit',
    estPricePhp: 892,
    notes: 'Triggers automatic pump + solenoid shutoff whenever clarity exceeds 5.0 NTU.',
  },
  {
    id: 'th-solenoid',
    scope: 'thesis',
    category: 'Smart Sensors & ESP32',
    name: '12V Normally-Closed Solenoid Valve + 2-Channel Relay Module',
    specification: 'Automated fail-safe potable outlet shutoff valve & relay board',
    qty: 1,
    unit: 'unit',
    estPricePhp: 320,
    notes: 'Closes immediately on power loss or >5.0 NTU turbidity alert.',
  },
  {
    id: 'th-battery',
    scope: 'thesis',
    category: 'Hybrid Solar-AC & Battery',
    name: '12V DC Rechargeable Battery',
    specification: '12V backup energy storage housed in modular lower slide-out tray',
    qty: 1,
    unit: 'unit',
    estPricePhp: 865,
    notes: 'Sustains pumping & ESP32 monitoring during brownouts, rain, and night.',
  },
  {
    id: 'th-acbrick',
    scope: 'thesis',
    category: 'Hybrid Solar-AC & Battery',
    name: 'ZJW 12V 10A AC-to-DC Power Adapter Brick',
    specification: '220V utility AC wall input → stabilized 12V 10A DC hybrid backup',
    qty: 1,
    unit: 'unit',
    estPricePhp: 350,
    notes: 'Guarantees continuous community operation during prolonged overcast days.',
  },
  {
    id: 'th-scc',
    scope: 'thesis',
    category: 'Hybrid Solar-AC & Battery',
    name: '12V Solar Charge Controller',
    specification: 'Manages safe battery charging from the 50W 18V PV solar panel',
    qty: 1,
    unit: 'unit',
    estPricePhp: 239,
    notes: 'Mounted inside upper dry electronics bay with terminal block.',
  },
  {
    id: 'th-solar',
    scope: 'thesis',
    category: 'Hybrid Solar-AC & Battery',
    name: '50W 18V Monocrystalline PV Solar Panel',
    specification: 'High-efficiency monocrystalline solar module on adjustable tilt mast',
    qty: 1,
    unit: 'unit',
    estPricePhp: 1800,
    notes: 'Primary daytime renewable power input for off-grid barangay resilience.',
  },
  {
    id: 'th-buck12',
    scope: 'thesis',
    category: 'Hybrid Solar-AC & Battery',
    name: '12V DC Step-Down Buck Voltage Regulator Module',
    specification: 'Regulates 18V solar output to stabilized 12V DC distribution bus',
    qty: 1,
    unit: 'unit',
    estPricePhp: 200,
    notes: 'Protects 12V pump, solenoid, and electronics bus from voltage spikes.',
  },
  {
    id: 'th-fuses',
    scope: 'thesis',
    category: 'Hybrid Solar-AC & Battery',
    name: 'Panel-Mount Female DC Jack, Terminal Block & Inline Fuses',
    specification: '10A main inline fuse, 5A pump inline fuse, 12V distribution block',
    qty: 1,
    unit: 'lot',
    estPricePhp: 250,
    notes: 'Panel-mount DC jack sits flush on the thin metal enclosure side wall.',
  },
  {
    id: 'th-chassis',
    scope: 'thesis',
    category: 'Cabinet, V-Funnel & Mobility',
    name: 'Enclosure Chassis Frame, PE Tubing & Quick-Connect Fittings',
    specification: 'Modular steel cabinet frame, food-grade PE tubing & push-fit couplers',
    qty: 1,
    unit: 'lot',
    estPricePhp: 1200,
    notes: 'Base thesis structural frame & modular quick-connect plumbing kit.',
  },
  {
    id: 'th-lab',
    scope: 'thesis',
    category: 'Lab Testing',
    name: 'Accredited Water Laboratory Testing Fees (PNSDW Parameters)',
    specification: '3 raw vs. filtered lab analyses against DOH AO 2017-0010 (PNSDW)',
    qty: 3,
    unit: 'tests',
    estPricePhp: 3600,
    notes: 'Validates physical & microbiological quality for Barangay 25 - Lapu-Lapu.',
  },

  // === MECHANICAL ENCLOSURE, V-FUNNEL, DEBRIS MESH & WHEELED CART UPGRADES ===
  {
    id: 'add-drum-mesh',
    scope: 'enclosure-addon',
    category: 'Cabinet, V-Funnel & Mobility',
    name: '208L HDPE Drum + Crowned 400µm Stainless Debris Mesh',
    specification: 'Food-grade 55-gal drum + 4mm leaf guard + 40-mesh 304 SS rim clamp',
    qty: 1,
    unit: 'set',
    estPricePhp: 1850,
    notes: 'Blocks leaves, twigs, and insects while allowing rapid rainfall capture.',
  },
  {
    id: 'add-vfunnel',
    scope: 'enclosure-addon',
    category: 'Cabinet, V-Funnel & Mobility',
    name: 'Internal 35° V-Funnel Cone Liner + Center 3/4" Brass Tee',
    specification: 'Food-grade cone liner + silicone wall seal + dual shut-off ball valves',
    qty: 1,
    unit: 'assembly',
    estPricePhp: 1150,
    notes: 'Channels 100% of drum water to the center apex so zero water is left behind.',
  },
  {
    id: 'add-sheetmetal',
    scope: 'enclosure-addon',
    category: 'Cabinet, V-Funnel & Mobility',
    name: 'Rolled Cylindrical Sheet-Metal Body + Curved Hinged Service Door',
    specification: '1.0 mm Ø0.84m rolled galvanized cylinder, magnetic latch, LCD & faucet ports',
    qty: 1,
    unit: 'set',
    estPricePhp: 1450,
    notes: 'Compact cylindrical body removes wasted box corners while hiding all modular internals.',
  },
  {
    id: 'add-casters',
    scope: 'enclosure-addon',
    category: 'Cabinet, V-Funnel & Mobility',
    name: 'Heavy-Duty 4" Locking Swivel Caster Wheels + Dual Faucets',
    specification: '4 × 100 kg polyurethane locking casters + brass utility & 304 SS potable taps',
    qty: 1,
    unit: 'kit',
    estPricePhp: 1250,
    notes: 'Makes the entire station mobile for barangay deployment; lock brakes before filling.',
  },
  {
    id: 'add-miniroof',
    scope: 'enclosure-addon',
    category: 'Cabinet, V-Funnel & Mobility',
    name: '360° Conical Rain Skirt, Solar Slide Mount, Drip Trays & Signage',
    specification: 'Ø1.52m 24° conical apron + EPDM drum collar, angled solar strut + SS lip, 2 drip trays & curved plates',
    qty: 1,
    unit: 'set',
    estPricePhp: 1250,
    notes: 'Encircles the drum with zero flat top so rain sheds off immediately while keeping the 400µm mesh wide open.',
  },
];

export const BUILD_STEPS: BuildStep[] = [
  {
    number: '01',
    weeks: 'Weeks 1–2',
    title: 'Fabricate the Wheeled Steel Chassis & Thin Sheet-Metal Covers',
    summary:
      'Weld the modular tubular steel cart frame, bolt on four heavy-duty locking swivel casters, and cut/bend the 1.0 mm thin sheet-metal enclosure panels with openings for the two side faucets and front 16×2 LCD bezel.',
    instructions: [
      'Weld the 112 × 90 cm steel frame with a Ø90 mm center top deck pass-through for the V-funnel apex bulkhead and a lower slide shelf for the 12V battery and pump.',
      'Bolt four 4" heavy-duty locking swivel caster wheels (rated ≥100 kg each) flush to reinforced corner plates so the station rolls smoothly and locks rigidly in place.',
      'Fabricate thin 1.0 mm galvanized sheet-metal wrap panels (left, right, rear louvered vent panel, and a front hinged service access door with handle and magnetic catch).',
      'Punch clean bulkhead holes on the left and right metal covers for the washing bibcock and stainless potable faucet, plus a rectangular cutout on the front door for the 16×2 I2C LCD.',
    ],
    criticalNote:
      'Always lock all caster brakes on flat ground before filling the 208L drum (~220 kg wet load). Keep the top frame joists directly supported over the four vertical corner posts.',
  },
  {
    number: '02',
    weeks: 'Week 3',
    title: 'Assemble Drum, Internal 35° V-Funnel & 400µm Debris Mesh',
    summary:
      'Install the internal V-shaped full-drain funnel inside the 208L HDPE drum so zero water gets left behind, and clamp the crowned dual-layer debris mesh screen over the top rim.',
    instructions: [
      'Hole-saw the center bottom of the 208L drum for the 3/4" brass apex bulkhead and mount a screened 1-1/4" overflow elbow 6 cm below the top rim.',
      'Seat the 35° food-grade V-funnel cone flush inside the lower drum, sealing the perimeter lip with NSF-51 food-grade silicone and clamping the center apex through the bulkhead.',
      'Thread the 3/4" brass Tee manifold and two shut-off ball valves underneath the stand deck to feed the left washing tap and right filtration train independently.',
      'Clamp the domed 4 mm stainless leaf guard + 400 µm (40-mesh) 304 SS fine screen over the drum rim with an EPDM gasket so leaves slide off while clean rainwater enters.',
    ],
    criticalNote:
      'Allow the food-grade silicone perimeter seal around the V-funnel rim to cure for 24 hours before water testing so zero water seeps behind the cone.',
  },
  {
    number: '03',
    weeks: 'Week 3',
    title: 'Mount the Modular Quick-Connect Multi-Stage Filter Rail & SEAFLO Pump',
    summary:
      'Build the removable quick-connect filtration rail inside the enclosed cabinet following the exact thesis barrier order with food-grade PE tubing.',
    instructions: [
      'Mount the reusable 20–50 µm pleated polyester intake pre-filter strainer after the center V-funnel tee (serving both the left cover-mounted utility tap and Stage 1 intake).',
      'Clip the three 10-inch clear housings onto a slide-out aluminum rail using 3/8" push-to-connect quick fittings: Stage 1 (5 µm Spun PP) → SEAFLO 21-Series 12V Pump → Stage 2 (Coconut Shell CTO Carbon) → Stage 3 (0.01 µm Inline UF Membrane).',
      'Inline-mount the YF-S201 Hall-effect flow sensor, analog optical turbidity probe tee, and 12V Normally-Closed (N/C) solenoid valve right after the UF membrane outlet.',
      'Connect the solenoid outlet via food-grade 3/8" PE tubing directly to the back of the right cover-mounted 304 stainless potable faucet.',
    ],
    criticalNote:
      'Use push-to-connect quick-fit bulkhead unions on every filter housing and pump port so any module can be snapped out in under 30 seconds for cartridge swaps.',
  },
  {
    number: '04',
    weeks: 'Week 4',
    title: 'Wire the Hybrid Solar-AC 12V Power Bay & ESP32 Monitoring Module',
    summary:
      'Install the dry upper electronics bay housing the hybrid solar/battery/AC power bus, 10A/5A inline fuses, 12V-to-5V buck converter, ESP32, and 2-channel relay.',
    instructions: [
      'Route the 50W 18V monocrystalline PV panel leads through the panel-mount female DC jack into the 12V solar charge controller and 12V step-down buck regulator.',
      'Place the 12V rechargeable battery in its lower slide tray and wire it alongside the ZJW 12V 10A AC-to-DC adapter brick onto the 12V distribution terminal block protected by a 10A main fuse.',
      'Wire the SEAFLO pump and 12V N/C solenoid valve through the 5A pump inline fuse and the 2-channel relay module controlled by the ESP32.',
      'Power the ESP32, optical turbidity sensor, YF-S201 flow sensor, and front-cover 16×2 I2C LCD cleanly from the regulated 12V-to-5V step-down buck converter.',
    ],
    criticalNote:
      'Always connect the 12V battery to the solar charge controller before connecting the 50W solar panel, and keep the dry electronics box mounted high inside the cabinet away from bottom fittings.',
  },
  {
    number: '05',
    weeks: 'Weeks 5–6',
    title: 'Flash ESP32 Firmware & Calibrate 5.0 NTU Automated Safety Shutoff',
    summary:
      'Program the ESP32 in C++ (Arduino IDE) to poll turbidity and flow every 500 ms, drive the front 16×2 I2C LCD, track the 1,000 L filter service counter, and enforce the 5.0 NTU PNSDW safety cutoff.',
    instructions: [
      'Implement the 500 ms non-blocking sensor loop reading analog voltage from the optical turbidity sensor (converted to NTU) and interrupt pulses from the YF-S201 flow meter (L/min & total L).',
      'Calibrate the turbidity threshold so any reading exceeding 5.0 NTU immediately de-energizes the 2-channel relay, stopping the SEAFLO pump and closing the 12V N/C solenoid valve.',
      'Store cumulative filtered liters in ESP32 NVS memory so the 16×2 LCD displays a filter replacement alert once 1,000 liters have been processed.',
      'Verify seamless power failover across sunny solar input, 12V battery backup, and 220V ZJW AC brick operation.',
    ],
    criticalNote:
      'Test the 5.0 NTU safety shutoff using a muddy calibration sample before closing the front metal service door to confirm fail-safe solenoid closure.',
  },
  {
    number: '06',
    weeks: 'Weeks 7–12',
    title: 'Bench Validation & Accredited PNSDW 2017 Laboratory Testing',
    summary:
      'Measure hydraulic flow stability (3.8–4.5 L/min), verify zero-dead-water V-funnel drainage, and submit raw vs. filtered rainwater samples for accredited PNSDW 2017 lab evaluation.',
    instructions: [
      'Flush new PP and CTO carbon cartridges for 3 minutes until effluent runs clear, then log baseline L/min flow and NTU clarity across all three power modes.',
      'Collect paired raw drum samples and filtered potable faucet samples in sterile bottles for accredited laboratory testing against DOH AO 2017-0010 (PNSDW 2017) physical and microbiological parameters.',
      'Verify full V-funnel drainage down to 0 L and check all sheet-metal door seals, caster brakes, and quick-connect unions for leaks.',
      'Document final hydraulic, power, and water clarity datasets for Barangay 25 - Lapu-Lapu deployment and final thesis defense.',
    ],
    criticalNote:
      'Close and latch the thin sheet-metal service door during community operation so residents only interact with the two exterior faucets and read the front 16×2 LCD status panel.',
  },
];
