import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createProceduralTextures } from '../scene/textures';
import { buildRainwaterSystem } from '../scene/buildSystemModel';
import { SimulationState } from '../components/Viewport3D';
import { THESIS_INFO } from '../data/systemData';

export interface CapturedVisuals {
  exteriorPng: string;
  interiorPng: string;
  explodedPng: string;
  blueprintPng: string;
}

/**
 * Renders 3 crisp studio-lit 1280×720 PNG snapshots of the 3-tier vertical prototype
 * (Exterior Blue Tarp Catcher + Weatherproof Tower + Separate Solar, Open-Doors Interior showing 2+Pump+2 & ⚡ Power Bay, and Exploded Cutaway).
 */
export function capture3DSnapshots(sim?: SimulationState): {
  exteriorPng: string;
  interiorPng: string;
  explodedPng: string;
} {
  const width = 1280;
  const height = 720;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#eef2f7');

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(38, width / height, 0.08, 45);

  scene.add(new THREE.HemisphereLight('#ffffff', '#94a3b8', 1.0));
  const key = new THREE.DirectionalLight('#fffbf5', 1.5);
  key.position.set(3.4, 5.8, 4.0);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  const d = 3.2;
  key.shadow.camera.left = -d;
  key.shadow.camera.right = d;
  key.shadow.camera.top = d;
  key.shadow.camera.bottom = -d;
  key.shadow.bias = -0.0005;
  scene.add(key);

  const fill = new THREE.DirectionalLight('#dbeafe', 0.58);
  fill.position.set(-3.2, 2.8, -2.0);
  scene.add(fill);

  const grid = new THREE.GridHelper(7, 28, '#cbd5e1', '#dde3ec');
  grid.position.y = 0.001;
  scene.add(grid);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.ShadowMaterial({ opacity: 0.14 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const textures = createProceduralTextures();
  const assembly = buildRainwaterSystem(textures);
  scene.add(assembly.root);

  const rawLvl = sim ? sim.rawLevel : 0.74;
  const cleanLvl = sim ? sim.cleanLevel : 0.62;
  const ntu = sim ? sim.turbidityNtu : 1.8;
  const remL = sim ? Math.max(0, Math.round(1000 - sim.totalLiters)) : 842;

  assembly.rawWaterMesh.scale.y = Math.max(0.05, rawLvl * 0.41);
  assembly.rawWaterMesh.position.y = 1.53 + assembly.rawWaterMesh.scale.y / 2;
  assembly.cleanWaterMesh.scale.y = Math.max(0.05, cleanLvl * 0.41);
  assembly.cleanWaterMesh.position.y = 0.123 + assembly.cleanWaterMesh.scale.y / 2;
  textures.updateLcd(
    `NTU:${ntu.toFixed(1).padEnd(4)} Q:2.4L`,
    ntu > 5.0 ? 'ALERT:>5NTU SHUT' : `REM:${String(remL).padStart(4)}L ON `,
    ntu > 5.0
  );

  // SHOT 1: Exterior Hero View (Doors Closed, Blue Tarp Catcher + Corrugated Hose on Top, Separate 50W Solar Stand)
  assembly.midDoorPivot.rotation.y = 0;
  assembly.powerDoorPivot.rotation.y = 0;
  assembly.ip65LidPivot.rotation.y = 0;
  assembly.utilityStream.visible = true;
  camera.position.set(2.68, 1.94, 3.58);
  camera.lookAt(0.08, 1.24, 0.0);
  renderer.render(scene, camera);
  const exteriorPng = renderer.domElement.toDataURL('image/png');

  // SHOT 2: Interior Open-Doors View (Middle Box 2-Left -> Pump -> 2-Right + IP65 Box + Bottom-Right ⚡ Power Bay Open!)
  assembly.midDoorPivot.rotation.y = -Math.PI * 0.72;
  assembly.powerDoorPivot.rotation.y = Math.PI * 0.75;
  assembly.ip65LidPivot.rotation.y = -Math.PI * 0.58;
  assembly.utilityStream.visible = false;
  camera.position.set(-0.22, 0.88, 1.98);
  camera.lookAt(-0.24, 0.76, 0.02);
  renderer.render(scene, camera);
  const interiorPng = renderer.domElement.toDataURL('image/png');

  // SHOT 3: Exploded Isometric Cutaway
  assembly.componentGroups.forEach((group, id) => {
    const base = assembly.basePositions.get(id)!;
    const off = assembly.explodeOffsets.get(id)!;
    group.position.set(base.x + off.x * 0.9, base.y + off.y * 0.9, base.z + off.z * 0.9);
  });
  for (const m of assembly.cabinetShellMeshes) {
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    for (const mat of mats) {
      const sm = mat as THREE.MeshStandardMaterial;
      if (sm.transparent) {
        sm.opacity = 0.22;
        sm.depthWrite = false;
      }
    }
  }
  camera.position.set(2.98, 2.22, 3.85);
  camera.lookAt(0.06, 1.28, 0.0);
  renderer.render(scene, camera);
  const explodedPng = renderer.domElement.toDataURL('image/png');

  assembly.dispose();
  envTex.dispose();
  pmrem.dispose();
  renderer.dispose();

  return { exteriorPng, interiorPng, explodedPng };
}

/**
 * Renders the crisp 1600×929 2D Fabrication Blueprint PNG matching the exact 3-Tier Sketch + Shopee Blue Rain Catcher + Separate Solar Stand.
 */
export async function renderBlueprintPng(): Promise<string> {
  const svgStr = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1240 720" width="1600" height="929">
  <defs>
    <pattern id="g" width="28" height="28" patternUnits="userSpaceOnUse">
      <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#e2e8f0" stroke-width="0.8"/>
    </pattern>
  </defs>
  <rect width="1240" height="720" fill="#ffffff"/>
  <rect width="1240" height="720" fill="url(#g)"/>
  <rect x="16" y="16" width="1208" height="688" fill="none" stroke="#0f172a" stroke-width="2.5"/>

  <!-- Top Dimension Lines -->
  <line x1="168" y1="48" x2="668" y2="48" stroke="#0f172a" stroke-width="1.4"/>
  <line x1="168" y1="38" x2="168" y2="58" stroke="#0f172a" stroke-width="1.4"/>
  <line x1="668" y1="38" x2="668" y2="58" stroke="#0f172a" stroke-width="1.4"/>
  <rect x="292" y="34" width="252" height="24" fill="#ffffff"/>
  <text x="418" y="51" text-anchor="middle" font-family="monospace" font-size="12.5" font-weight="bold" fill="#0f172a">3-TIER VERTICAL TOWER: 960 mm</text>

  <line x1="840" y1="48" x2="1150" y2="48" stroke="#0284c7" stroke-width="1.4"/>
  <line x1="840" y1="38" x2="840" y2="58" stroke="#0284c7" stroke-width="1.4"/>
  <line x1="1150" y1="38" x2="1150" y2="58" stroke="#0284c7" stroke-width="1.4"/>
  <rect x="890" y="34" width="210" height="24" fill="#ffffff"/>
  <text x="995" y="51" text-anchor="middle" font-family="monospace" font-size="12" font-weight="bold" fill="#0369a1">SEPARATE SOLAR: 720 mm</text>

  <!-- TIER 3 (TOP OPEN SKY): WIDE 1,440 mm SHOPEE BLUE WATERPROOF TARP RAIN CATCHER + WHITE CORRUGATED HOSE -->
  <polygon points="62,74 538,74 328,144 272,144" fill="#1d4ed8" stroke="#0f172a" stroke-width="2.2"/>
  <line x1="84" y1="84" x2="516" y2="84" stroke="#93c5fd" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="300" y="112" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="bold" fill="#ffffff">WIDE 1,440 mm BLUE TARP RAIN CATCHER (2.07 m²) + 400 µm MESH</text>
  <!-- Black drain hub + White corrugated vertical hose -->
  <rect x="282" y="144" width="36" height="14" fill="#1e293b"/>
  <rect x="292" y="158" width="16" height="40" fill="#f8fafc" stroke="#475569" stroke-width="2" stroke-dasharray="4 3"/>

  <!-- TANK 1 (TOP-LEFT EXPOSED 45L RAW WHITE BARREL ON ELEVATED OPEN CRADLE) -->
  <rect x="216" y="196" width="168" height="104" rx="8" fill="#ffffff" stroke="#0f172a" stroke-width="2.2"/>
  <rect x="220" y="230" width="160" height="66" fill="#bae6fd" opacity="0.65"/>
  <text x="300" y="218" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="bold" fill="#0f172a">TANK 1 · 45L RAW BARREL</text>
  <text x="300" y="268" text-anchor="middle" font-family="monospace" font-size="10" fill="#0369a1">OPEN CRADLE (ZERO POOLING)</text>
  <line x1="210" y1="300" x2="390" y2="300" stroke="#0f172a" stroke-width="4"/>
  <line x1="232" y1="300" x2="232" y2="314" stroke="#0f172a" stroke-width="4"/>
  <line x1="368" y1="300" x2="368" y2="322" stroke="#0f172a" stroke-width="4"/>

  <!-- TIER 2: 10° PITCHED CORRUGATED SHED ROOF (EXTRA PROTECTION FOR ELECTRONICS, ZERO POOLING!) -->
  <polygon points="168,308 668,336 668,338 168,338" fill="#334155"/>
  <polygon points="134,302 706,334 704,344 132,312" fill="#0f172a"/>
  <text x="530" y="316" text-anchor="middle" font-family="monospace" font-size="9.2" font-weight="bold" fill="#0369a1">10° PITCHED SHED ROOF (RUNOFF →)</text>
  <rect x="168" y="338" width="500" height="148" fill="#f8fafc" stroke="#1e293b" stroke-width="2.8"/>
  <rect x="174" y="344" width="488" height="136" fill="none" stroke="#0f172a" stroke-width="1.5" stroke-dasharray="5 3"/>
  <text x="418" y="357" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="bold" fill="#334155">MIDDLE WEATHERPROOF CABINET · PITCHED SHED ROOF + 6 mm EPDM GASKET + IP65 ESP32</text>

  <!-- Silicone-Gasketed Bulkhead Collars -->
  <rect x="214" y="302" width="20" height="16" rx="2" fill="#0f766e"/>
  <rect x="616" y="480" width="20" height="12" rx="2" fill="#0f766e"/>

  <!-- 5-Layer Anti-Seepage Engineering Callout Box -->
  <rect x="708" y="138" width="486" height="154" rx="6" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.6"/>
  <text x="724" y="160" font-family="monospace" font-size="11" font-weight="bold" fill="#0369a1">5-LAYER ANTI-SEEPAGE WATERPROOFING SPEC (3,593.1 mm/yr RAIN)</text>
  <text x="724" y="182" font-family="sans-serif" font-size="10.5" fill="#1e293b">1. 10° Pitched Shed Roof + Open Tank 1 Cradle (Zero Pooling Beside Gallon)</text>
  <text x="724" y="202" font-family="sans-serif" font-size="10.5" fill="#1e293b">2. 6 mm Closed-Cell EPDM Perimeter Door Gaskets + Toggle Latches</text>
  <text x="724" y="222" font-family="sans-serif" font-size="10.5" fill="#1e293b">3. Threaded Bulkhead Fittings + Neutral-Cure Silicone O-Ring Seals</text>
  <text x="724" y="242" font-family="sans-serif" font-size="10.5" fill="#1e293b">4. IP68 PG13.5 Cable Glands + Mandatory Bottom-Entry U-Drip Loops</text>
  <text x="724" y="262" font-family="sans-serif" font-size="10.5" fill="#1e293b">5. 25 mm Raised Anti-Splash ⚡ Plinth + Sloped Cap + IP65 ESP32 Core</text>
  <text x="724" y="282" font-family="monospace" font-size="9.2" fill="#0f766e">PAGASA (1991–2020): 195 rainy days/yr · Driest Apr: 152.0 mm / 12 rainy days</text>

  <!-- EXACT PENCIL-SKETCH PIPING: Tank 1 -> 2 Left Filters -> Center SEAFLO Pump -> 2 Right Filters -> Sweeps Down to Bottom-Left Tank 2! -->
  <path d="M 224 324 L 224 374 L 320 374 L 320 444 L 368 444" fill="none" stroke="#0284c7" stroke-width="4"/>
  <path d="M 468 444 L 502 444 L 502 374 L 626 374 L 626 496 L 288 496 L 288 518" fill="none" stroke="#0284c7" stroke-width="4"/>

  <!-- 2 LEFT FILTERS (S1 Pleated + S2 5µm PP in 10" Clear Housings) -->
  <rect x="200" y="380" width="44" height="68" rx="4" fill="#e0f2fe" stroke="#1d6fd6" stroke-width="2"/>
  <rect x="200" y="380" width="44" height="14" fill="#1d6fd6"/>
  <text x="222" y="424" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="bold" fill="#0f172a">S1</text>

  <rect x="262" y="380" width="44" height="68" rx="4" fill="#e0f2fe" stroke="#1d6fd6" stroke-width="2"/>
  <rect x="262" y="380" width="44" height="14" fill="#1d6fd6"/>
  <text x="284" y="424" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="bold" fill="#0f172a">S2 PP</text>

  <!-- CENTER SEAFLO 12V PUMP (Black Motor + Orange Head) -->
  <rect x="366" y="428" width="60" height="32" rx="4" fill="#1e293b"/>
  <rect x="426" y="425" width="36" height="38" rx="4" fill="#ea580c"/>
  <text x="414" y="449" text-anchor="middle" font-family="monospace" font-size="9" font-weight="bold" fill="#ffffff">SEAFLO 12V</text>

  <!-- IP65 ESP32 Box tucked cleanly above center pump -->
  <rect x="356" y="362" width="124" height="44" rx="4" fill="#cbd5e1" stroke="#334155" stroke-width="1.8"/>
  <rect x="372" y="369" width="92" height="19" rx="2" fill="#0b4fa3"/>
  <text x="418" y="382" text-anchor="middle" font-family="monospace" font-size="8.5" font-weight="bold" fill="#ffffff">ESP32 + 16x2 LCD</text>
  <text x="418" y="400" text-anchor="middle" font-family="monospace" font-size="8" font-weight="bold" fill="#1e293b">IP65 · RELAYS · BUCKS</text>

  <!-- 2 RIGHT FILTERS (S4 CTO Carbon + S5 Vertical 0.01µm UF Membrane) -->
  <rect x="516" y="380" width="44" height="68" rx="4" fill="#e0f2fe" stroke="#1d6fd6" stroke-width="2"/>
  <rect x="516" y="380" width="44" height="14" fill="#1d6fd6"/>
  <text x="538" y="424" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="bold" fill="#0f172a">S4 CTO</text>

  <rect x="578" y="378" width="44" height="72" rx="6" fill="#ffffff" stroke="#0284c7" stroke-width="2"/>
  <rect x="578" y="398" width="44" height="32" fill="#0284c7"/>
  <text x="600" y="418" text-anchor="middle" font-family="monospace" font-size="9" font-weight="bold" fill="#ffffff">S5 UF</text>

  <!-- Inline Sensors & Solenoid Badge on Swept Delivery Pipe -->
  <rect x="404" y="486" width="166" height="19" rx="4" fill="#0f172a"/>
  <text x="487" y="499" text-anchor="middle" font-family="monospace" font-size="8.5" font-weight="bold" fill="#38bdf8">YF-S201 · TURB · N/C VALVE</text>

  <!-- TIER 1 (BOTTOM): TANK 2 (LEFT) + ⚡ HYBRID POWER BOX (RIGHT) -->
  <rect x="168" y="486" width="12" height="118" fill="#334155"/>
  <rect x="656" y="486" width="12" height="118" fill="#334155"/>
  <rect x="168" y="594" width="500" height="12" fill="#334155"/>
  <circle cx="192" cy="616" r="10" fill="#1e293b"/>
  <circle cx="644" cy="616" r="10" fill="#1e293b"/>

  <!-- Bottom-Left Tank 2 (45L Filtered Barrel) + External Left Tap & Bucket -->
  <rect x="206" y="514" width="164" height="80" rx="8" fill="#ffffff" stroke="#0f172a" stroke-width="2.2"/>
  <rect x="210" y="538" width="156" height="52" fill="#99f6e4" opacity="0.7"/>
  <text x="288" y="534" text-anchor="middle" font-family="sans-serif" font-size="11.5" font-weight="bold" fill="#0f172a">TANK 2 · 45L CLEAN</text>
  <text x="288" y="568" text-anchor="middle" font-family="monospace" font-size="10" fill="#0f766e">VERIFIED ≤ 5.0 NTU</text>
  <!-- External Brass Utility Tap + Bucket on Left -->
  <path d="M 206 566 L 122 566 L 122 580" fill="none" stroke="#b45309" stroke-width="5"/>
  <polygon points="94,586 150,586 142,626 102,626" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
  <text x="122" y="611" text-anchor="middle" font-family="monospace" font-size="9" font-weight="bold" fill="#0369a1">BUCKET</text>

  <!-- Bottom-Right ⚡ Sheltered Hybrid Power Box on 25mm Anti-Splash Plinth + Drip Lip + IP68 Gland -->
  <rect x="434" y="586" width="198" height="8" fill="#0f766e"/>
  <rect x="418" y="508" width="230" height="7" rx="2" fill="#0f172a"/>
  <rect x="424" y="513" width="218" height="73" rx="5" fill="#1e293b" stroke="#0f172a" stroke-width="2.2"/>
  <rect x="642" y="556" width="12" height="12" rx="2" fill="#0f766e"/>
  <text x="533" y="534" text-anchor="middle" font-family="sans-serif" font-size="11.5" font-weight="bold" fill="#facc15">⚡ HYBRID 12V POWER BAY (RAISED)</text>
  <text x="533" y="554" text-anchor="middle" font-family="monospace" font-size="9.5" fill="#e2e8f0">MOTOLITE 12V 12Ah + EPDM SEAL</text>
  <text x="533" y="572" text-anchor="middle" font-family="monospace" font-size="9" fill="#fdba74">ORANGE SCC + ZJW 12V 10A AC</text>

  <!-- SEPARATE 50W MONOCRYSTALLINE SOLAR STAND (INDEPENDENT UNIT ON RIGHT) -->
  <g>
    <polygon points="846,458 1142,366 1150,388 854,480" fill="#10254b" stroke="#64748b" stroke-width="3.5"/>
    <text x="998" y="420" text-anchor="middle" font-family="monospace" font-size="11.5" font-weight="bold" fill="#e0f2fe" transform="rotate(-17 998 420)">FIG. 9B · 50W 18V PV PANEL</text>
    <line x1="896" y1="468" x2="896" y2="612" stroke="#475569" stroke-width="6"/>
    <line x1="1100" y1="404" x2="1100" y2="612" stroke="#475569" stroke-width="6"/>
    <line x1="854" y1="612" x2="1142" y2="612" stroke="#1e293b" stroke-width="8"/>
    <rect x="866" y="316" width="260" height="24" rx="4" fill="#0369a1"/>
    <text x="996" y="332" text-anchor="middle" font-family="monospace" font-size="11" font-weight="bold" fill="#ffffff">SEPARATE STANDALONE SOLAR UNIT</text>
    <!-- MC4 Solar Cable with Gravity U-Drip Loop entering IP68 Gland -->
    <path d="M 896 476 C 864 602, 740 622, 692 612 C 668 606, 668 564, 652 562" fill="none" stroke="#0f172a" stroke-width="4" stroke-dasharray="7 4"/>
    <text x="760" y="624" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="bold" fill="#0f766e">MC4 CABLE · U-DRIP LOOP → IP68 GLAND</text>
  </g>

  <!-- Title Block -->
  <rect x="16" y="636" width="1208" height="68" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
  <text x="36" y="662" font-family="sans-serif" font-size="13.5" font-weight="bold" fill="#0f172a">${THESIS_INFO.fullTitle.slice(0, 102)}...</text>
  <text x="36" y="684" font-family="monospace" font-size="11" fill="#475569">STI COLLEGE LEGAZPI · BS COMPUTER ENGINEERING · NON-POTABLE DOMESTIC USE ONLY (DO NOT DRINK OR COOK)</text>
  <text x="1202" y="684" text-anchor="end" font-family="monospace" font-size="11" font-weight="bold" fill="#0369a1">SCALE 1:10 · UNITS: mm · DEC 3, 2026</text>
</svg>`.trim();

  const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  return new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 929;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

export async function captureAllDefenseVisuals(sim?: SimulationState): Promise<CapturedVisuals> {
  const { exteriorPng, interiorPng, explodedPng } = capture3DSnapshots(sim);
  const blueprintPng = await renderBlueprintPng();
  return { exteriorPng, interiorPng, explodedPng, blueprintPng };
}
