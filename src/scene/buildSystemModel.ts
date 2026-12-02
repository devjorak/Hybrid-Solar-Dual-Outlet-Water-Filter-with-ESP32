import * as THREE from 'three';
import { ComponentId } from '../data/systemData';
import { ProceduralTextureSet } from './textures';

export interface AnimatedAssemblyRefs {
  root: THREE.Group;
  hitMeshes: THREE.Object3D[];
  componentGroups: Map<ComponentId, THREE.Group>;
  explodeOffsets: Map<ComponentId, THREE.Vector3>;
  basePositions: Map<ComponentId, THREE.Vector3>;
  rawWaterMesh: THREE.Mesh;
  cleanWaterMesh: THREE.Mesh;
  rawBarrelShell: THREE.Mesh;
  cleanBarrelShell: THREE.Mesh;
  cabinetShellMeshes: THREE.Mesh[];
  midDoorPivot: THREE.Group;
  powerDoorPivot: THREE.Group;
  ip65LidPivot: THREE.Group;
  utilityStream: THREE.Mesh;
  solenoidLedMat: THREE.MeshStandardMaterial;
  flowParticles: THREE.Mesh[];
  flowCurves: THREE.CatmullRomCurve3[];
  rainDrops: THREE.InstancedMesh;
  rainData: { x: number; y: number; z: number; speed: number }[];
  textures: ProceduralTextureSet;
  dispose: () => void;
}

function tagComponent(obj: THREE.Object3D, id: ComponentId, hitList: THREE.Object3D[]) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      m.userData.componentId = id;
      m.castShadow = true;
      m.receiveShadow = true;
      hitList.push(m);
    }
  });
}

function createPipeAlongPoints(
  points: THREE.Vector3[],
  radius: number,
  material: THREE.Material,
  tubularSegments = 26
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.14);
  const geom = new THREE.TubeGeometry(curve, tubularSegments, radius, 12, false);
  return new THREE.Mesh(geom, material);
}

/**
 * Builds the exact 3-Tier Vertical Stacked Non-Potable Rainwater Collector from the user's sketch & Shopee reference:
 *  - TOP (OUT IN THE OPEN): Royal-Blue Waterproof 4-Corner Tarp Rain Catcher Funnel (₱323 Shopee unit)
 *    with 4 angled corner support arms + central mesh hub + tall white corrugated flexible drain hose.
 *  - UPPER-LEFT TIER (EXPOSED ON ROOF DECK): Tank 1 — 45L White Plastic Raw Rainwater Barrel receiving hose.
 *  - MIDDLE TIER (SEALED WEATHERPROOF CABINET): Front hinged inspection door (with sealed 16×2 blue LCD window)
 *    protecting the exact sketch plumbing layout:
 *      [2 Left 10" Clear Filters (Pleated + 5µm PP)] -> drops to [Center SEAFLO 12V Orange-Head Pump]
 *      -> rises to [2 Right Filters (CTO Carbon + Vertical Blue-Band 0.01µm UF)] + [IP65 ESP32 Box]
 *      -> exits right side & sweeps down-left through [YF-S201 + Turbidity + 12V N/C Solenoid] into Bottom-Left Tank 2!
 *  - BOTTOM TIER (ON 4 LOCKING CASTERS):
 *      Left:  Tank 2 — 45L White Filtered Non-Potable Barrel + External Brass Utility Tap + Household Bucket
 *      Right: Sheltered Hybrid Power Box (⚡ Lightning-Bolt Emblem Door) hiding Motolite 12V 12Ah, Orange SCC & ZJW AC Brick!
 *  - SEPARATE UNIT BESIDE TOWER (x = +0.92):
 *      Standalone 50W 18V Monocrystalline PV Solar Panel on its own tilted stand linked by weatherproof MC4 cable!
 */
export function buildRainwaterSystem(textures: ProceduralTextureSet): AnimatedAssemblyRefs {
  const root = new THREE.Group();
  const hitMeshes: THREE.Object3D[] = [];
  const componentGroups = new Map<ComponentId, THREE.Group>();
  const explodeOffsets = new Map<ComponentId, THREE.Vector3>();
  const basePositions = new Map<ComponentId, THREE.Vector3>();
  const cabinetShellMeshes: THREE.Mesh[] = [];

  const registerGroup = (id: ComponentId, explodeVec: THREE.Vector3) => {
    const g = new THREE.Group();
    g.name = id;
    root.add(g);
    componentGroups.set(id, g);
    explodeOffsets.set(id, explodeVec);
    basePositions.set(id, g.position.clone());
    return g;
  };

  // Layout coordinates (Main 3-Tier Tower centered at CX = -0.26, Separate Solar Stand at x = +0.92)
  const CX = -0.26;
  const towerW = 0.94;
  const towerD = 0.56;
  const baseY = 0.085; // above 4 casters
  const midBotY = 0.66; // bottom of middle enclosed filtration box
  const midTopY = 1.30; // top roof of middle enclosed box (Tank 1 sits on top-left!)
  const midH = midTopY - midBotY; // 0.64 m tall middle box

  // Shared PBR Materials
  const steelFrameMat = new THREE.MeshStandardMaterial({
    color: '#232f3e',
    roughness: 0.44,
    metalness: 0.68,
  });
  const cabinetPanelMat = new THREE.MeshStandardMaterial({
    color: '#e2e8f0',
    roughness: 0.42,
    metalness: 0.22,
    transparent: true,
    opacity: 1.0,
  });
  const powerWallMat = new THREE.MeshStandardMaterial({
    color: '#1e293b',
    roughness: 0.48,
    metalness: 0.45,
    transparent: true,
    opacity: 1.0,
  });
  const aluminumMat = new THREE.MeshStandardMaterial({
    color: '#d8e0e8',
    roughness: 0.28,
    metalness: 0.84,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#c89d3c',
    roughness: 0.3,
    metalness: 0.86,
  });
  const shopeeBlueTarpMat = new THREE.MeshStandardMaterial({
    color: '#1452c7',
    roughness: 0.42,
    metalness: 0.06,
    side: THREE.DoubleSide,
  });
  const whiteBarrelMat = new THREE.MeshPhysicalMaterial({
    color: '#f4f7fa',
    roughness: 0.35,
    metalness: 0.0,
    transmission: 0.14,
    thickness: 0.03,
    transparent: true,
    opacity: 0.92,
  });
  const whiteBarrelLidMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.3,
    metalness: 0.02,
  });
  const clearBlueSumpMat = new THREE.MeshPhysicalMaterial({
    color: '#c8e9fb',
    roughness: 0.1,
    metalness: 0.0,
    transmission: 0.68,
    thickness: 0.04,
    transparent: true,
    opacity: 0.56,
  });
  const housingBlueCapMat = new THREE.MeshStandardMaterial({
    color: '#1d6fd6',
    roughness: 0.34,
    metalness: 0.05,
  });
  const peWhiteTubingMat = new THREE.MeshStandardMaterial({
    color: '#f1f5f9',
    roughness: 0.34,
    metalness: 0.02,
  });
  const blackPlasticMat = new THREE.MeshStandardMaterial({
    color: '#1c2026',
    roughness: 0.45,
    metalness: 0.12,
  });
  const seafloOrangeMat = new THREE.MeshStandardMaterial({
    color: '#ea580c',
    roughness: 0.36,
    metalness: 0.08,
  });
  const ip65GreyMat = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    roughness: 0.42,
    metalness: 0.05,
  });
  const bluePcbMat = new THREE.MeshStandardMaterial({
    color: '#1d4ed8',
    roughness: 0.38,
    metalness: 0.18,
  });
  const relayBlueMat = new THREE.MeshStandardMaterial({
    color: '#2563eb',
    roughness: 0.3,
    metalness: 0.05,
  });
  const rawWaterMat = new THREE.MeshPhysicalMaterial({
    color: '#76a59e',
    roughness: 0.16,
    transmission: 0.42,
    transparent: true,
    opacity: 0.8,
  });
  const cleanWaterMat = new THREE.MeshPhysicalMaterial({
    color: '#38bdf8',
    roughness: 0.08,
    transmission: 0.55,
    transparent: true,
    opacity: 0.78,
  });

  // Ground contact shadows
  const mainShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 1.3),
    new THREE.MeshBasicMaterial({ map: textures.contactShadow, transparent: true, depthWrite: false })
  );
  mainShadow.rotation.x = -Math.PI / 2;
  mainShadow.position.set(CX, 0.002, 0);
  root.add(mainShadow);

  const solarShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 1.05),
    new THREE.MeshBasicMaterial({ map: textures.contactShadow, transparent: true, depthWrite: false })
  );
  solarShadow.rotation.x = -Math.PI / 2;
  solarShadow.position.set(0.92, 0.002, -0.02);
  root.add(solarShadow);

  // =========================================================================
  // 1. 3-TIER TOWER FRAME + WEATHERPROOF MIDDLE CABINET + BOTTOM-RIGHT ⚡ BOX
  // =========================================================================
  const enclosureGroup = registerGroup('enclosure', new THREE.Vector3(0, -0.1, -0.34));

  // 4 Locking Casters (bottom of steel legs matching pencil sketch)
  [
    [-towerW / 2 + 0.05, -towerD / 2 + 0.05],
    [towerW / 2 - 0.05, -towerD / 2 + 0.05],
    [-towerW / 2 + 0.05, towerD / 2 - 0.05],
    [towerW / 2 - 0.05, towerD / 2 - 0.05],
  ].forEach(([ox, oz]) => {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.034, 0.024, 18),
      blackPlasticMat
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(CX + ox, 0.034, oz);
    enclosureGroup.add(wheel);
    const fork = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.04), aluminumMat);
    fork.position.set(CX + ox, 0.062, oz);
    enclosureGroup.add(fork);
  });

  // 4 Corner Steel Legs running from baseY up to midTopY
  [-towerW / 2 + 0.016, towerW / 2 - 0.016].forEach((ox) => {
    [-towerD / 2 + 0.016, towerD / 2 - 0.016].forEach((oz) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.03, midTopY - baseY, 0.03), steelFrameMat);
      leg.position.set(CX + ox, (baseY + midTopY) / 2, oz);
      enclosureGroup.add(leg);
    });
  });

  // Bottom Shelf Deck (holds Tank 2 on left & ⚡ Power Box on right)
  const bottomDeck = new THREE.Mesh(new THREE.BoxGeometry(towerW, 0.028, towerD), steelFrameMat);
  bottomDeck.position.set(CX, baseY + 0.014, 0);
  enclosureGroup.add(bottomDeck);

  // Middle Enclosed Filtration Box Floor & Overhanging Weatherproof Roof Cap
  const midFloor = new THREE.Mesh(new THREE.BoxGeometry(towerW + 0.02, 0.024, towerD + 0.02), steelFrameMat);
  midFloor.position.set(CX, midBotY, 0);
  enclosureGroup.add(midFloor);

  // Anti-Seepage Layer 1: Pitched Corrugated Shed Roof (10.3° slope, NO flat ledge or hanging lip!)
  // Sheds rain cleanly off the right/front eaves far past the electronics & eliminates water pooling beside Tank 1!
  const epdmRubberMat = new THREE.MeshStandardMaterial({
    color: '#0f172a',
    roughness: 0.92,
    metalness: 0.04,
  });
  const shedRoofMat = new THREE.MeshStandardMaterial({
    color: '#334155',
    roughness: 0.36,
    metalness: 0.72,
  });

  // Sealed flat ceiling deck of middle cabinet (dry structural top)
  const midCeiling = new THREE.Mesh(new THREE.BoxGeometry(towerW, 0.022, towerD), steelFrameMat);
  midCeiling.position.set(CX, midTopY + 0.011, 0);
  enclosureGroup.add(midCeiling);

  // Pitched Overhanging Corrugated Shed Roof sloping Left -> Right (high under Tank 1 cradle, low overhanging right eave!)
  const roofPitch = -0.18; // ~10.3° downward slope toward right eave
  const roofW = towerW + 0.24; // generous overhang on both sides (extra protection for middle box & ⚡ power bay!)
  const roofD = towerD + 0.20; // generous front/rear overhang past door seam
  const roofPivot = new THREE.Group();
  roofPivot.position.set(CX + 0.04, midTopY + 0.115, 0.01);
  roofPivot.rotation.z = roofPitch;
  enclosureGroup.add(roofPivot);

  const shedRoofPlate = new THREE.Mesh(new THREE.BoxGeometry(roofW, 0.018, roofD), shedRoofMat);
  roofPivot.add(shedRoofPlate);

  // Corrugated steel roof ribs running down the slope to channel water cleanly off the right eave
  for (let r = -3; r <= 3; r++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(roofW + 0.004, 0.014, 0.016), aluminumMat);
    rib.position.set(0, 0.014, r * 0.105);
    roofPivot.add(rib);
  }

  // Front & Rear triangular gable infill plates sealing the wedge space between middle cabinet & sloped shed roof
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-towerW / 2, 0);
  gableShape.lineTo(towerW / 2, 0);
  gableShape.lineTo(towerW / 2, 0.028);
  gableShape.lineTo(-towerW / 2, 0.195);
  gableShape.closePath();
  const gableGeom = new THREE.ExtrudeGeometry(gableShape, { depth: 0.014, bevelEnabled: false });
  [-towerD / 2 + 0.006, towerD / 2 - 0.02].forEach((gz) => {
    const gable = new THREE.Mesh(gableGeom, steelFrameMat);
    gable.position.set(CX, midTopY + 0.02, gz);
    enclosureGroup.add(gable);
  });

  // Left upright wall panel closing the high end of the pitched shed roof
  const leftGableWall = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.19, towerD - 0.02), steelFrameMat);
  leftGableWall.position.set(CX - towerW / 2 + 0.012, midTopY + 0.11, 0);
  enclosureGroup.add(leftGableWall);

  // Anti-Seepage Layer 2: Continuous Closed-Cell EPDM Rubber Perimeter Gasket on Middle Cabinet Opening
  const gasketZ = towerD / 2 - 0.018;
  const gTop = new THREE.Mesh(new THREE.BoxGeometry(towerW - 0.04, 0.014, 0.014), epdmRubberMat);
  gTop.position.set(CX, midTopY - 0.016, gasketZ);
  enclosureGroup.add(gTop);
  const gBot = new THREE.Mesh(new THREE.BoxGeometry(towerW - 0.04, 0.014, 0.014), epdmRubberMat);
  gBot.position.set(CX, midBotY + 0.018, gasketZ);
  enclosureGroup.add(gBot);
  [-1, 1].forEach((side) => {
    const gSide = new THREE.Mesh(new THREE.BoxGeometry(0.014, midH - 0.04, 0.014), epdmRubberMat);
    gSide.position.set(CX + side * (towerW / 2 - 0.024), midBotY + midH / 2, gasketZ);
    enclosureGroup.add(gSide);
  });

  // Anti-Seepage Layer 3: Silicone-Gasketed Bulkhead Penetration Collars (Roof Inlet & Floor Outlet)
  const roofBulkhead = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.04, 16), epdmRubberMat);
  roofBulkhead.position.set(CX - 0.42, midTopY + 0.195, 0.04);
  enclosureGroup.add(roofBulkhead);
  const floorBulkhead = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.026, 16), epdmRubberMat);
  floorBulkhead.position.set(CX + 0.41, midBotY - 0.006, 0.06);
  enclosureGroup.add(floorBulkhead);

  // Middle Cabinet Sealed Back, Left & Right Weatherproof Panels (hides filters & pump from rain!)
  const midBack = new THREE.Mesh(
    new THREE.BoxGeometry(towerW - 0.02, midH - 0.02, 0.016),
    cabinetPanelMat.clone()
  );
  midBack.position.set(CX, midBotY + midH / 2, -towerD / 2 + 0.012);
  enclosureGroup.add(midBack);
  cabinetShellMeshes.push(midBack);

  const midLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.016, midH - 0.02, towerD - 0.02),
    cabinetPanelMat.clone()
  );
  midLeft.position.set(CX - towerW / 2 + 0.012, midBotY + midH / 2, 0);
  enclosureGroup.add(midLeft);
  cabinetShellMeshes.push(midLeft);

  const midRight = new THREE.Mesh(
    new THREE.BoxGeometry(0.016, midH - 0.02, towerD - 0.02),
    cabinetPanelMat.clone()
  );
  midRight.position.set(CX + towerW / 2 - 0.012, midBotY + midH / 2, 0);
  enclosureGroup.add(midRight);
  cabinetShellMeshes.push(midRight);

  // Middle Cabinet Front Hinged Weatherproof Inspection Door (with recessed blue 16x2 LCD window!)
  const midDoorPivot = new THREE.Group();
  midDoorPivot.position.set(CX - towerW / 2 + 0.02, midBotY + midH / 2, towerD / 2 - 0.008);
  enclosureGroup.add(midDoorPivot);

  const midDoorW = towerW - 0.04;
  const midDoorH = midH - 0.03;
  const midDoorPanel = new THREE.Mesh(
    new THREE.BoxGeometry(midDoorW, midDoorH, 0.016),
    cabinetPanelMat.clone()
  );
  midDoorPanel.position.set(midDoorW / 2, 0, 0);
  midDoorPivot.add(midDoorPanel);
  cabinetShellMeshes.push(midDoorPanel);

  // Door Handle + Twin Stainless Compression Toggle Latches (presses door tight against EPDM seal)
  const midHandle = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.13, 0.024), steelFrameMat);
  midHandle.position.set(midDoorW - 0.04, 0, 0.018);
  midDoorPivot.add(midHandle);
  [-0.2, 0.2].forEach((ly) => {
    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.032, 0.016), aluminumMat);
    latch.position.set(midDoorW - 0.02, ly, 0.014);
    midDoorPivot.add(latch);
  });

  // Weather-Sealed Recessed Blue 16×2 I2C LCD Display on Front Door (visible while closed!)
  const doorLcdBezel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.014), steelFrameMat);
  doorLcdBezel.position.set(midDoorW * 0.72, 0.15, 0.012);
  midDoorPivot.add(doorLcdBezel);

  const doorLcdScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.195, 0.068),
    new THREE.MeshBasicMaterial({ map: textures.lcdTexture })
  );
  doorLcdScreen.position.set(midDoorW * 0.72, 0.15, 0.021);
  midDoorPivot.add(doorLcdScreen);

  // Non-Potable Domestic Use Warning Plate on Left of Middle Door
  const warnPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.115, 0.008),
    new THREE.MeshStandardMaterial({ map: textures.nonPotableSign, roughness: 0.35 })
  );
  warnPlate.position.set(midDoorW * 0.28, 0.15, 0.012);
  midDoorPivot.add(warnPlate);

  // Bottom-Right ⚡ Sheltered Weatherproof Power Box Shell (elevated on 25 mm anti-splash plinth!)
  const pBoxX = CX + 0.22;
  const pBoxW = 0.42;
  const pBoxH = 0.46;
  const pBoxD = 0.44;
  const pBoxBotY = baseY + 0.052; // raised 24 mm above bottom deck to block floor splash-back

  // Anti-Seepage Layer 5: Elevated Rubber-Footed Anti-Splash Plinth beneath ⚡ Power Box
  const powerPlinth = new THREE.Mesh(new THREE.BoxGeometry(pBoxW - 0.03, 0.024, pBoxD - 0.03), epdmRubberMat);
  powerPlinth.position.set(pBoxX, baseY + 0.04, 0);
  enclosureGroup.add(powerPlinth);

  const pFloor = new THREE.Mesh(new THREE.BoxGeometry(pBoxW, 0.014, pBoxD), steelFrameMat);
  pFloor.position.set(pBoxX, pBoxBotY, 0);
  enclosureGroup.add(pFloor);

  const pBack = new THREE.Mesh(new THREE.BoxGeometry(pBoxW, pBoxH, 0.014), powerWallMat.clone());
  pBack.position.set(pBoxX, pBoxBotY + pBoxH / 2, -pBoxD / 2);
  enclosureGroup.add(pBack);
  cabinetShellMeshes.push(pBack);

  // Sloped Shed Rain Cap on top of ⚡ Power Box (pitches forward/right so water runs off cleanly!)
  const pTop = new THREE.Mesh(new THREE.BoxGeometry(pBoxW + 0.06, 0.016, pBoxD + 0.06), shedRoofMat);
  pTop.position.set(pBoxX + 0.01, pBoxBotY + pBoxH + 0.014, 0.01);
  pTop.rotation.z = -0.09;
  enclosureGroup.add(pTop);

  const pLeft = new THREE.Mesh(new THREE.BoxGeometry(0.014, pBoxH, pBoxD), powerWallMat.clone());
  pLeft.position.set(pBoxX - pBoxW / 2, pBoxBotY + pBoxH / 2, 0);
  enclosureGroup.add(pLeft);
  cabinetShellMeshes.push(pLeft);

  const pRight = new THREE.Mesh(new THREE.BoxGeometry(0.014, pBoxH, pBoxD), powerWallMat.clone());
  pRight.position.set(pBoxX + pBoxW / 2, pBoxBotY + pBoxH / 2, 0);
  enclosureGroup.add(pRight);
  cabinetShellMeshes.push(pRight);

  // EPDM Rubber Perimeter Seal around ⚡ Power Box Opening + IP68 PG13.5 Cable Gland on Right Wall
  const pGasketTop = new THREE.Mesh(new THREE.BoxGeometry(pBoxW - 0.02, 0.012, 0.012), epdmRubberMat);
  pGasketTop.position.set(pBoxX, pBoxBotY + pBoxH - 0.01, pBoxD / 2 - 0.01);
  enclosureGroup.add(pGasketTop);
  const pGasketBot = new THREE.Mesh(new THREE.BoxGeometry(pBoxW - 0.02, 0.012, 0.012), epdmRubberMat);
  pGasketBot.position.set(pBoxX, pBoxBotY + 0.01, pBoxD / 2 - 0.01);
  enclosureGroup.add(pGasketBot);
  const pgGland = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.032, 16), epdmRubberMat);
  pgGland.rotation.z = Math.PI / 2;
  pgGland.position.set(pBoxX + pBoxW / 2 + 0.012, pBoxBotY + 0.14, -0.06);
  enclosureGroup.add(pgGland);

  // Hinged Front Door of Bottom-Right ⚡ Power Box with Yellow Lightning Bolt Emblem!
  const powerDoorPivot = new THREE.Group();
  powerDoorPivot.position.set(pBoxX + pBoxW / 2, pBoxBotY + pBoxH / 2, pBoxD / 2);
  enclosureGroup.add(powerDoorPivot);

  const powerDoorPanel = new THREE.Mesh(
    new THREE.BoxGeometry(pBoxW, pBoxH, 0.016),
    [
      steelFrameMat,
      steelFrameMat,
      steelFrameMat,
      steelFrameMat,
      new THREE.MeshStandardMaterial({
        map: textures.powerBoxDoor,
        roughness: 0.42,
        transparent: true,
        opacity: 1.0,
      }),
      steelFrameMat,
    ]
  );
  powerDoorPanel.position.set(-pBoxW / 2, 0, 0);
  powerDoorPivot.add(powerDoorPanel);
  cabinetShellMeshes.push(powerDoorPanel);

  // Open-Frame Elevated Steel Cradle holding Tank 1 ABOVE the pitched shed roof (ZERO water pooling beside gallon!)
  const rawX = CX - 0.21;
  const rawBaseY = midTopY + 0.22; // sits cleanly level above the sloped roof with open drainage clearance underneath!
  const cradleRing = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.011, 10, 28), steelFrameMat);
  cradleRing.rotation.x = Math.PI / 2;
  cradleRing.position.set(rawX, rawBaseY - 0.006, 0);
  enclosureGroup.add(cradleRing);

  // Cross support bars & 4 vertical steel cradle risers tying Tank 1 frame down to the roof ribs
  const cradleCrossA = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.014, 0.02), steelFrameMat);
  cradleCrossA.position.set(rawX, rawBaseY - 0.008, 0);
  enclosureGroup.add(cradleCrossA);
  const cradleCrossB = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.014, 0.32), steelFrameMat);
  cradleCrossB.position.set(rawX, rawBaseY - 0.008, 0);
  enclosureGroup.add(cradleCrossB);

  [
    [-0.14, -0.14],
    [0.14, -0.14],
    [-0.14, 0.14],
    [0.14, 0.14],
  ].forEach(([cx, cz]) => {
    const roofYAtPost = midTopY + 0.115 + (rawX + cx - (CX + 0.04)) * Math.tan(roofPitch);
    const postH = Math.max(0.03, rawBaseY - roofYAtPost);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.02, postH, 0.02), steelFrameMat);
    post.position.set(rawX + cx, roofYAtPost + postH / 2, cz);
    enclosureGroup.add(post);
  });

  // Upper guard collar around Tank 1
  const tank1Guard = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.01, 10, 28), steelFrameMat);
  tank1Guard.rotation.x = Math.PI / 2;
  tank1Guard.position.set(rawX, rawBaseY + 0.14, 0);
  enclosureGroup.add(tank1Guard);

  tagComponent(enclosureGroup, 'enclosure', hitMeshes);

  // =========================================================================
  // 2. TOP OPEN-SKY LARGE SHOPEE BLUE TARP RAIN CATCHER + CORRUGATED HOSE
  //    (Wide 1,440 mm × 1,440 mm Catchment Area — 2.07 m² for Heavy Legazpi Rain!)
  // =========================================================================
  const catchmentGroup = registerGroup('catchment', new THREE.Vector3(-0.08, 0.34, 0));
  const funnelHubY = 2.24;
  const funnelRimY = 2.66;
  const tarpHalf = 0.72; // 1,440 mm × 1,440 mm wide square blue tarp funnel (2.07 m² capture area!)

  // Twin rear upright aluminum masts terminating CLEANLY BELOW the funnel at the horizontal crossbar (zero poke-through!)
  const supportBarY = funnelHubY - 0.12; // 2.12 m — well below the funnel hub (2.24 m) and tarp underside (2.36 m)
  const mastBaseY = midTopY + 0.14;
  const mastH = supportBarY - mastBaseY;
  const mastZ = -towerD / 2 + 0.03;
  [-0.14, 0.14].forEach((mx) => {
    const mast = new THREE.Mesh(new THREE.BoxGeometry(0.026, mastH, 0.026), aluminumMat);
    mast.position.set(rawX + mx, mastBaseY + mastH / 2, mastZ);
    catchmentGroup.add(mast);

    // Horizontal cantilever support arm extending forward from each mast top to the central under-hub bracket
    const armLen = Math.abs(mastZ) + 0.02;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, armLen), steelFrameMat);
    arm.position.set(rawX + mx * 0.45, supportBarY, mastZ / 2);
    arm.rotation.y = mx > 0 ? -0.28 : 0.28;
    catchmentGroup.add(arm);
  });
  const mastCrossbar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.024, 0.026), steelFrameMat);
  mastCrossbar.position.set(rawX, supportBarY, mastZ);
  catchmentGroup.add(mastCrossbar);

  // Central steel collar ring sitting cleanly below the black drain hub (anchors all 4 radial under-tarp struts!)
  const hubSupportCollar = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 10, 20), steelFrameMat);
  hubSupportCollar.rotation.x = Math.PI / 2;
  hubSupportCollar.position.set(rawX, supportBarY, 0);
  catchmentGroup.add(hubSupportCollar);

  // 4-Sided Square Pyramidal Royal-Blue Waterproof Tarp Funnel (extra wide catchment!)
  const tarpGeom = new THREE.BufferGeometry();
  const hubR = 0.062;
  // Build 4 clean triangular/trapezoidal tarp panels sloping from 4 corners down to central hub
  const corners = [
    new THREE.Vector3(rawX - tarpHalf, funnelRimY, -tarpHalf),
    new THREE.Vector3(rawX + tarpHalf, funnelRimY, -tarpHalf),
    new THREE.Vector3(rawX + tarpHalf, funnelRimY, tarpHalf),
    new THREE.Vector3(rawX - tarpHalf, funnelRimY, tarpHalf),
  ];
  const hubCorners = [
    new THREE.Vector3(rawX - hubR, funnelHubY, -hubR),
    new THREE.Vector3(rawX + hubR, funnelHubY, -hubR),
    new THREE.Vector3(rawX + hubR, funnelHubY, hubR),
    new THREE.Vector3(rawX - hubR, funnelHubY, hubR),
  ];
  const positions: number[] = [];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const c1 = corners[i];
    const c2 = corners[j];
    const h1 = hubCorners[i];
    const h2 = hubCorners[j];
    // 2 triangles per face
    positions.push(c1.x, c1.y, c1.z, c2.x, c2.y, c2.z, h2.x, h2.y, h2.z);
    positions.push(c1.x, c1.y, c1.z, h2.x, h2.y, h2.z, h1.x, h1.y, h1.z);
  }
  tarpGeom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  tarpGeom.computeVertexNormals();
  const blueTarpMesh = new THREE.Mesh(tarpGeom, shopeeBlueTarpMat);
  catchmentGroup.add(blueTarpMesh);

  // Perimeter tension frame / rim + 4 radial corner ribs & under-tarp radial support struts (strictly BELOW tarp!)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    catchmentGroup.add(createPipeAlongPoints([corners[i], corners[j]], 0.011, steelFrameMat, 6));
    // Radial fold seam rib from corner to center hub
    catchmentGroup.add(createPipeAlongPoints([corners[i], hubCorners[i]], 0.008, blackPlasticMat, 6));
    // Diagonal aluminum strut radiating strictly underneath the tarp from the central under-hub collar to each corner
    const dx = Math.sign(corners[i].x - rawX);
    const dz = Math.sign(corners[i].z);
    const strutStart = new THREE.Vector3(rawX + dx * 0.04, supportBarY, dz * 0.04);
    const strutEnd = new THREE.Vector3(corners[i].x, funnelRimY - 0.014, corners[i].z);
    catchmentGroup.add(createPipeAlongPoints([strutStart, strutEnd], 0.011, aluminumMat, 6));
  }

  // Central Black Drain Coupler + Removable 400 µm Stainless Mesh Screen Disc
  const blackHub = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.03, 0.085, 22), blackPlasticMat);
  blackHub.position.set(rawX, funnelHubY - 0.025, 0);
  catchmentGroup.add(blackHub);

  const hubMeshScreen = new THREE.Mesh(
    new THREE.CircleGeometry(0.15, 24),
    new THREE.MeshStandardMaterial({
      map: textures.meshColor,
      alphaMap: textures.meshAlpha,
      transparent: true,
      roughness: 0.34,
      metalness: 0.82,
      side: THREE.DoubleSide,
    })
  );
  hubMeshScreen.rotation.x = -Math.PI / 2;
  hubMeshScreen.position.set(rawX, funnelHubY + 0.042, 0);
  catchmentGroup.add(hubMeshScreen);

  // Tall White Corrugated Flexible Drain Hose running straight down into Top-Left Tank 1!
  const tank1TopY = rawBaseY + 0.48;
  const hoseH = funnelHubY - 0.05 - tank1TopY;
  const mainHose = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, hoseH + 0.05, 16),
    peWhiteTubingMat
  );
  mainHose.position.set(rawX, tank1TopY + hoseH / 2, 0);
  catchmentGroup.add(mainHose);

  // Subtle corrugated rings along the white drain hose (authentic Shopee hose look!)
  const ringCount = 12;
  for (let i = 0; i < ringCount; i++) {
    const ry = tank1TopY + 0.02 + (i / ringCount) * hoseH;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.020, 0.0032, 6, 16), whiteBarrelLidMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(rawX, ry, 0);
    catchmentGroup.add(ring);
  }

  tagComponent(catchmentGroup, 'catchment', hitMeshes);

  // =========================================================================
  // 3. TANK 1 — TOP-LEFT 45L WHITE PLASTIC RAW BARREL (ELEVATED OPEN CRADLE)
  // =========================================================================
  const rawTankGroup = registerGroup('raw-tank', new THREE.Vector3(-0.3, 0.16, 0.1));
  const barrelH = 0.47;
  const barrelR = 0.165;

  const rawBarrelShell = new THREE.Mesh(
    new THREE.CylinderGeometry(barrelR, barrelR * 0.97, barrelH, 32),
    whiteBarrelMat.clone()
  );
  rawBarrelShell.position.set(rawX, rawBaseY + barrelH / 2, 0);
  rawTankGroup.add(rawBarrelShell);

  [0.12, 0.24, 0.36].forEach((ry) => {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(barrelR + 0.004, 0.007, 10, 32), whiteBarrelLidMat);
    rib.rotation.x = Math.PI / 2;
    rib.position.set(rawX, rawBaseY + ry, 0);
    rawTankGroup.add(rib);
  });

  const rawLid = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.03, 24), whiteBarrelLidMat);
  rawLid.position.set(rawX, rawBaseY + barrelH + 0.018, 0);
  rawTankGroup.add(rawLid);

  const rawWaterMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(barrelR - 0.014, barrelR - 0.016, 1, 24),
    rawWaterMat
  );
  rawWaterMesh.position.set(rawX, rawBaseY + 0.18, 0);
  rawWaterMesh.scale.y = 0.32;
  rawTankGroup.add(rawWaterMesh);

  const rawLabel = new THREE.Mesh(
    new THREE.CylinderGeometry(barrelR + 0.003, barrelR + 0.003, 0.125, 24, 1, true, -0.75, 1.5),
    new THREE.MeshStandardMaterial({ map: textures.rawTankLabel, roughness: 0.38 })
  );
  rawLabel.position.set(rawX, rawBaseY + 0.26, 0);
  rawTankGroup.add(rawLabel);

  tagComponent(rawTankGroup, 'raw-tank', hitMeshes);

  // =========================================================================
  // 4. TANK 2 — BOTTOM-LEFT 45L FILTERED BARREL (SHELTERED UNDER MIDDLE BOX)
  // =========================================================================
  const cleanTankGroup = registerGroup('clean-tank', new THREE.Vector3(-0.34, -0.04, 0.14));
  const cleanX = CX - 0.22;
  const cleanBaseY = baseY + 0.028;

  const cleanBarrelShell = new THREE.Mesh(
    new THREE.CylinderGeometry(barrelR, barrelR * 0.97, barrelH, 32),
    whiteBarrelMat.clone()
  );
  cleanBarrelShell.position.set(cleanX, cleanBaseY + barrelH / 2, 0.02);
  cleanTankGroup.add(cleanBarrelShell);

  [0.12, 0.24, 0.36].forEach((ry) => {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(barrelR + 0.004, 0.007, 10, 32), whiteBarrelLidMat);
    rib.rotation.x = Math.PI / 2;
    rib.position.set(cleanX, cleanBaseY + ry, 0.02);
    cleanTankGroup.add(rib);
  });

  const cleanLid = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.03, 24), whiteBarrelLidMat);
  cleanLid.position.set(cleanX, cleanBaseY + barrelH + 0.018, 0.02);
  cleanTankGroup.add(cleanLid);

  const cleanWaterMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(barrelR - 0.014, barrelR - 0.016, 1, 24),
    cleanWaterMat
  );
  cleanWaterMesh.position.set(cleanX, cleanBaseY + 0.18, 0.02);
  cleanWaterMesh.scale.y = 0.32;
  cleanTankGroup.add(cleanWaterMesh);

  const cleanLabel = new THREE.Mesh(
    new THREE.CylinderGeometry(barrelR + 0.003, barrelR + 0.003, 0.125, 24, 1, true, -0.75, 1.5),
    new THREE.MeshStandardMaterial({ map: textures.cleanTankLabel, roughness: 0.38 })
  );
  cleanLabel.position.set(cleanX, cleanBaseY + 0.26, 0.02);
  cleanTankGroup.add(cleanLabel);

  // External Brass Utility Tap protruding to the LEFT outside the bottom bay + Blue Bucket!
  const tapX = CX - towerW / 2 - 0.08;
  const tapFeed = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.20, 14), brassMat);
  tapFeed.rotation.z = Math.PI / 2;
  tapFeed.position.set(CX - towerW / 2 + 0.01, cleanBaseY + 0.16, 0.02);
  cleanTankGroup.add(tapFeed);

  const tapSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.009, 0.05, 12), brassMat);
  tapSpout.position.set(tapX, cleanBaseY + 0.14, 0.02);
  cleanTankGroup.add(tapSpout);

  const tapHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.014, 0.014),
    new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.35 })
  );
  tapHandle.position.set(tapX + 0.02, cleanBaseY + 0.185, 0.02);
  cleanTankGroup.add(tapHandle);

  const utilityStream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.009, 0.22, 12),
    new THREE.MeshPhysicalMaterial({
      color: '#38bdf8',
      roughness: 0.06,
      transmission: 0.72,
      transparent: true,
      opacity: 0.85,
    })
  );
  utilityStream.position.set(tapX, cleanBaseY + 0.02, 0.02);
  utilityStream.visible = false;
  cleanTankGroup.add(utilityStream);

  // Blue Household Bucket on ground right beneath external left tap
  const bucketMat = new THREE.MeshStandardMaterial({
    color: '#0284c7',
    roughness: 0.42,
    side: THREE.DoubleSide,
  });
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.088, 0.20, 24, 1, true), bucketMat);
  bucket.position.set(tapX - 0.01, 0.105, 0.02);
  cleanTankGroup.add(bucket);
  const bucketBot = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.012, 24), bucketMat);
  bucketBot.position.set(tapX - 0.01, 0.01, 0.02);
  cleanTankGroup.add(bucketBot);

  tagComponent(cleanTankGroup, 'clean-tank', hitMeshes);

  // =========================================================================
  // 5. MIDDLE BOX 5-STAGE FILTRATION ARRAY (EXACT 2-LEFT -> PUMP -> 2-RIGHT SKETCH!)
  // =========================================================================
  const filtersGroup = registerGroup('filters', new THREE.Vector3(0, 0.04, 0.38));
  const fZ = 0.04;
  const fY = midBotY + 0.24; // mid-height of the 4 vertical housings inside middle box

  const build10InchHousing = (x: number, y: number, z: number, coreType: 'pleated' | 'pp' | 'cto') => {
    const hGroup = new THREE.Group();
    hGroup.position.set(x, y, z);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.048, 0.044, 22), housingBlueCapMat);
    cap.position.y = 0.11;
    hGroup.add(cap);

    const sump = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.20, 22), clearBlueSumpMat);
    sump.position.y = -0.01;
    hGroup.add(sump);

    if (coreType === 'pleated') {
      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.028, 0.16, 16),
        new THREE.MeshStandardMaterial({ color: '#f3ead8', roughness: 0.78 })
      );
      core.position.y = -0.01;
      hGroup.add(core);
      [-0.088, 0.066].forEach((ey) => {
        const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.015, 18), housingBlueCapMat);
        endCap.position.y = ey;
        hGroup.add(endCap);
      });
    } else if (coreType === 'pp') {
      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.028, 0.165, 20),
        new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 })
      );
      core.position.y = -0.01;
      hGroup.add(core);
    } else {
      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(0.029, 0.029, 0.16, 18),
        new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.72 })
      );
      core.position.y = -0.01;
      hGroup.add(core);
      [-0.088, 0.066].forEach((ey) => {
        const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.015, 18), whiteBarrelLidMat);
        endCap.position.y = ey;
        hGroup.add(endCap);
      });
    }

    filtersGroup.add(hGroup);
  };

  // LEFT PAIR (Stages 1 & 2 — matching pencil sketch!)
  build10InchHousing(CX - 0.34, fY, fZ, 'pleated');
  build10InchHousing(CX - 0.21, fY, fZ, 'pp');

  // RIGHT PAIR (Stage 4 CTO Carbon + Stage 5 Vertical Blue-Band 0.01µm UF Membrane!)
  build10InchHousing(CX + 0.20, fY, fZ, 'cto');

  const ufVert = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.23, 24),
    new THREE.MeshStandardMaterial({ map: textures.ufMembraneLabel, roughness: 0.3 })
  );
  ufVert.position.set(CX + 0.33, fY, fZ);
  filtersGroup.add(ufVert);
  [-0.125, 0.125].forEach((uy) => {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.034, 0.026, 18), whiteBarrelLidMat);
    cap.position.set(CX + 0.33, fY + uy, fZ);
    filtersGroup.add(cap);
  });

  // EXACT SKETCH PIPE ROUTING (White PE Tubing — Fig. 18):
  // Top Tank 1 -> Left Filter 1 -> Left Filter 2 -> drops to Center SEAFLO Pump -> rises to Right CTO -> Right UF -> sweeps down & left into Bottom-Left Tank 2!
  const flowCurves: THREE.CatmullRomCurve3[] = [];
  const pipeRoutes: THREE.Vector3[][] = [
    // Tank 1 bottom gravity drop straight through pitched roof bulkhead collar into Stage 1 Pleated
    [
      new THREE.Vector3(rawX - 0.11, rawBaseY + 0.04, 0.04),
      new THREE.Vector3(CX - 0.42, rawBaseY + 0.04, fZ),
      new THREE.Vector3(CX - 0.42, midTopY + 0.19, fZ),
      new THREE.Vector3(CX - 0.42, fY + 0.11, fZ),
      new THREE.Vector3(CX - 0.34, fY + 0.11, fZ),
    ],
    // Stage 1 -> Stage 2
    [
      new THREE.Vector3(CX - 0.295, fY + 0.11, fZ),
      new THREE.Vector3(CX - 0.275, fY + 0.11, fZ),
      new THREE.Vector3(CX - 0.255, fY + 0.11, fZ),
    ],
    // Stage 2 -> drops down into Center SEAFLO 12V Pump!
    [
      new THREE.Vector3(CX - 0.165, fY + 0.11, fZ),
      new THREE.Vector3(CX - 0.12, fY + 0.11, fZ),
      new THREE.Vector3(CX - 0.12, midBotY + 0.12, fZ + 0.04),
      new THREE.Vector3(CX - 0.08, midBotY + 0.12, fZ + 0.04),
    ],
    // Center SEAFLO 12V Pump -> rises up into Stage 4 CTO Carbon!
    [
      new THREE.Vector3(CX + 0.08, midBotY + 0.12, fZ + 0.04),
      new THREE.Vector3(CX + 0.12, midBotY + 0.12, fZ + 0.04),
      new THREE.Vector3(CX + 0.12, fY + 0.11, fZ),
      new THREE.Vector3(CX + 0.16, fY + 0.11, fZ),
    ],
    // Stage 4 CTO -> Stage 5 UF Membrane
    [
      new THREE.Vector3(CX + 0.245, fY + 0.11, fZ),
      new THREE.Vector3(CX + 0.288, fY + 0.124, fZ),
      new THREE.Vector3(CX + 0.33, fY + 0.135, fZ),
    ],
    // Stage 5 UF outlet -> drops along right side -> sweeps horizontally across bottom of middle box -> into Bottom-Left Tank 2!
    [
      new THREE.Vector3(CX + 0.33, fY + 0.135, fZ),
      new THREE.Vector3(CX + 0.41, fY + 0.135, fZ),
      new THREE.Vector3(CX + 0.41, midBotY - 0.04, fZ + 0.02),
      new THREE.Vector3(cleanX, midBotY - 0.04, fZ + 0.02),
      new THREE.Vector3(cleanX, cleanBaseY + barrelH + 0.02, 0.02),
    ],
  ];

  pipeRoutes.forEach((pts) => {
    filtersGroup.add(createPipeAlongPoints(pts, 0.008, peWhiteTubingMat, 22));
    flowCurves.push(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.14));
  });

  const flowParticles: THREE.Mesh[] = [];
  const dropGeom = new THREE.SphereGeometry(0.011, 10, 10);
  const dropMat = new THREE.MeshBasicMaterial({ color: '#0ea5e9' });
  for (let i = 0; i < 18; i++) {
    const p = new THREE.Mesh(dropGeom, dropMat);
    p.visible = false;
    filtersGroup.add(p);
    flowParticles.push(p);
  }

  tagComponent(filtersGroup, 'filters', hitMeshes);

  // =========================================================================
  // 6. STAGE 3 — SEAFLO 12V PUMP (DEAD CENTER BETWEEN LEFT & RIGHT FILTERS!)
  // =========================================================================
  const pumpGroup = registerGroup('pump', new THREE.Vector3(0, -0.02, 0.48));
  const pumpY = midBotY + 0.08;
  const pumpZ = fZ + 0.04;

  const pumpMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.095, 22), blackPlasticMat);
  pumpMotor.rotation.z = Math.PI / 2;
  pumpMotor.position.set(CX - 0.036, pumpY, pumpZ);
  pumpGroup.add(pumpMotor);

  const pumpHead = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.046, 22), seafloOrangeMat);
  pumpHead.rotation.z = Math.PI / 2;
  pumpHead.position.set(CX + 0.032, pumpY, pumpZ);
  pumpGroup.add(pumpHead);

  const pumpSwitch = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.044, 0.044), blackPlasticMat);
  pumpSwitch.position.set(CX + 0.062, pumpY, pumpZ);
  pumpGroup.add(pumpSwitch);

  [-0.05, 0.01].forEach((fx) => {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.022, 0.085), blackPlasticMat);
    foot.position.set(CX + fx, midBotY + 0.024, pumpZ);
    pumpGroup.add(foot);
  });

  tagComponent(pumpGroup, 'pump', hitMeshes);

  // =========================================================================
  // 7. SENSORS & 12V N/C SOLENOID (Along Swept Outlet Pipe into Bottom Tank 2)
  // =========================================================================
  const sensorGroup = registerGroup('sensors-valve', new THREE.Vector3(0.18, 0.0, 0.44));
  const railY = midBotY - 0.04;
  const railZ = fZ + 0.02;

  const yfsBody = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.026, 18), blackPlasticMat);
  yfsBody.rotation.x = Math.PI / 2;
  yfsBody.position.set(CX + 0.24, railY, railZ);
  sensorGroup.add(yfsBody);

  const turbTee = new THREE.Mesh(
    new THREE.BoxGeometry(0.038, 0.032, 0.03),
    new THREE.MeshPhysicalMaterial({ color: '#e0f2fe', roughness: 0.2, transmission: 0.45, transparent: true, opacity: 0.85 })
  );
  turbTee.position.set(CX + 0.12, railY, railZ);
  sensorGroup.add(turbTee);

  const solBody = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.03, 0.032), whiteBarrelLidMat);
  solBody.position.set(CX - 0.01, railY, railZ);
  sensorGroup.add(solBody);

  const solCoil = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.036, 0.036), aluminumMat);
  solCoil.position.set(CX - 0.01, railY - 0.03, railZ);
  sensorGroup.add(solCoil);

  const solenoidLedMat = new THREE.MeshStandardMaterial({
    color: '#22c55e',
    emissive: '#22c55e',
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });
  const solLed = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 12), solenoidLedMat);
  solLed.position.set(CX - 0.01, railY + 0.02, railZ + 0.016);
  sensorGroup.add(solLed);

  tagComponent(sensorGroup, 'sensors-valve', hitMeshes);

  // =========================================================================
  // 8. IP65 SMART CONTROL BOX (Upper Dry Zone Inside Middle Cabinet)
  // =========================================================================
  const smartGroup = registerGroup('smart-box', new THREE.Vector3(0.06, 0.16, 0.36));
  const boxY = midBotY + 0.51;
  const boxZ = -0.08;
  const boxW = 0.32;
  const boxH = 0.16;
  const boxD = 0.10;

  const ipBack = new THREE.Mesh(new THREE.BoxGeometry(boxW, boxH, 0.012), ip65GreyMat);
  ipBack.position.set(CX, boxY, boxZ - boxD / 2);
  smartGroup.add(ipBack);
  const ipTop = new THREE.Mesh(new THREE.BoxGeometry(boxW, 0.01, boxD), ip65GreyMat);
  ipTop.position.set(CX, boxY + boxH / 2, boxZ);
  smartGroup.add(ipTop);
  const ipBot = new THREE.Mesh(new THREE.BoxGeometry(boxW, 0.01, boxD), ip65GreyMat);
  ipBot.position.set(CX, boxY - boxH / 2, boxZ);
  smartGroup.add(ipBot);

  // Black ESP32 (Fig. 11), Blue Relays (Fig. 15), 3× Blue LM2596 Bucks (Fig. 10)
  const espPcb = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.04, 0.008), blackPlasticMat);
  espPcb.position.set(CX - 0.095, boxY + 0.025, boxZ - 0.026);
  smartGroup.add(espPcb);
  const espShield = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.006), aluminumMat);
  espShield.position.set(CX - 0.11, boxY + 0.025, boxZ - 0.02);
  smartGroup.add(espShield);

  const relayPcb = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.046, 0.008), bluePcbMat);
  relayPcb.position.set(CX + 0.01, boxY + 0.025, boxZ - 0.026);
  smartGroup.add(relayPcb);
  [-0.015, 0.016].forEach((rx) => {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.02, 0.018), relayBlueMat);
    cube.position.set(CX + 0.01 + rx, boxY + 0.028, boxZ - 0.016);
    smartGroup.add(cube);
  });

  [-0.088, 0.0, 0.088].forEach((bx) => {
    const buck = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.024, 0.006), bluePcbMat);
    buck.position.set(CX + bx, boxY - 0.036, boxZ - 0.028);
    smartGroup.add(buck);
  });

  const ip65LidPivot = new THREE.Group();
  ip65LidPivot.position.set(CX - boxW / 2, boxY, boxZ + boxD / 2);
  smartGroup.add(ip65LidPivot);

  const lidPlate = new THREE.Mesh(new THREE.BoxGeometry(boxW, boxH, 0.012), ip65GreyMat);
  lidPlate.position.set(boxW / 2, 0, 0);
  ip65LidPivot.add(lidPlate);

  const intLcd = new THREE.Mesh(
    new THREE.PlaneGeometry(0.14, 0.048),
    new THREE.MeshBasicMaterial({ map: textures.lcdTexture })
  );
  intLcd.position.set(boxW / 2, 0.01, 0.008);
  ip65LidPivot.add(intLcd);

  tagComponent(smartGroup, 'smart-box', hitMeshes);

  // =========================================================================
  // 9. BOTTOM-RIGHT ⚡ HYBRID 12V POWER BAY (Motolite, Orange SCC, ZJW AC Brick)
  // =========================================================================
  const powerGroup = registerGroup('power-bay', new THREE.Vector3(0.28, -0.06, 0.34));

  // Fig. 8: Motolite DM12-12 12V 12Ah Black/Yellow VRLA Battery
  const batW = 0.21;
  const batH = 0.145;
  const batD = 0.135;
  const motoliteBattery = new THREE.Mesh(new THREE.BoxGeometry(batW, batH, batD), [
    blackPlasticMat,
    blackPlasticMat,
    blackPlasticMat,
    blackPlasticMat,
    new THREE.MeshStandardMaterial({ map: textures.motoliteLabel, roughness: 0.36 }),
    blackPlasticMat,
  ]);
  motoliteBattery.position.set(pBoxX - 0.06, pBoxBotY + batH / 2 + 0.01, 0.04);
  powerGroup.add(motoliteBattery);

  // Fig. 8b: Orange-Bumper 12V Solar Charge Controller (mounted upper back inside ⚡ box)
  const orangeBumperMat = new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.45 });
  const sccUnit = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.135, 0.042), [
    orangeBumperMat,
    orangeBumperMat,
    orangeBumperMat,
    orangeBumperMat,
    new THREE.MeshStandardMaterial({ map: textures.sccFace, roughness: 0.35 }),
    blackPlasticMat,
  ]);
  sccUnit.position.set(pBoxX, pBoxBotY + 0.34, -0.08);
  powerGroup.add(sccUnit);

  // Fig. 9: ZJW 12V 10A Ribbed Black AC-to-DC Power Brick (right side inside ⚡ box)
  const zjwBrick = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.056, 0.085), blackPlasticMat);
  zjwBrick.position.set(pBoxX + 0.09, pBoxBotY + 0.038, -0.06);
  powerGroup.add(zjwBrick);

  tagComponent(powerGroup, 'power-bay', hitMeshes);

  // =========================================================================
  // 10. SEPARATE 50W 18V MONOCRYSTALLINE PV SOLAR STAND (Independent Unit!)
  // =========================================================================
  const solarGroup = registerGroup('solar', new THREE.Vector3(0.32, 0.08, 0.06));
  const solarX = 0.92;
  const solarZ = -0.02;

  [-0.25, 0.25].forEach((ox) => {
    const footBar = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.028, 0.54), steelFrameMat);
    footBar.position.set(solarX + ox, 0.014, solarZ);
    solarGroup.add(footBar);

    const frontLeg = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.34, 0.024), aluminumMat);
    frontLeg.position.set(solarX + ox, 0.18, solarZ + 0.17);
    solarGroup.add(frontLeg);

    const rearLeg = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.62, 0.024), aluminumMat);
    rearLeg.position.set(solarX + ox, 0.32, solarZ - 0.17);
    solarGroup.add(rearLeg);
  });

  const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.53, 0.024, 0.024), steelFrameMat);
  crossBar.position.set(solarX, 0.22, solarZ - 0.17);
  solarGroup.add(crossBar);

  const pvPivot = new THREE.Group();
  pvPivot.position.set(solarX, 0.48, solarZ);
  pvPivot.rotation.x = 0.46;
  solarGroup.add(pvPivot);

  const pvW = 0.70;
  const pvD = 0.54;
  pvPivot.add(new THREE.Mesh(new THREE.BoxGeometry(pvW, 0.028, pvD), aluminumMat));

  const pvCells = new THREE.Mesh(
    new THREE.PlaneGeometry(pvW - 0.036, pvD - 0.036),
    new THREE.MeshStandardMaterial({
      map: textures.solarPanel,
      roughness: 0.16,
      metalness: 0.24,
    })
  );
  pvCells.rotation.x = -Math.PI / 2;
  pvCells.position.y = 0.015;
  pvPivot.add(pvCells);

  // Anti-Seepage Layer 4: Weatherproof MC4 Umbilical with Gravity U-Shaped Drip Loop into IP68 PG13.5 Gland!
  const solarCable = createPipeAlongPoints(
    [
      new THREE.Vector3(solarX - 0.18, 0.44, solarZ - 0.10),
      new THREE.Vector3(solarX - 0.34, 0.06, solarZ - 0.08),
      new THREE.Vector3(pBoxX + pBoxW / 2 + 0.17, 0.045, -0.06),
      new THREE.Vector3(pBoxX + pBoxW / 2 + 0.09, 0.032, -0.06), // Gravity drip-loop low point!
      new THREE.Vector3(pBoxX + pBoxW / 2 + 0.055, pBoxBotY + 0.07, -0.06),
      new THREE.Vector3(pBoxX + pBoxW / 2 + 0.015, pBoxBotY + 0.14, -0.06), // Enters IP68 PG13.5 gland upward!
    ],
    0.009,
    blackPlasticMat,
    30
  );
  solarGroup.add(solarCable);

  tagComponent(solarGroup, 'solar', hitMeshes);

  // =========================================================================
  // 11. RAIN PARTICLES FALLING INTO OPEN BLUE TARP RAIN CATCHER
  // =========================================================================
  const rainCount = 96;
  const rainGeom = new THREE.CylinderGeometry(0.0024, 0.0024, 0.07, 5);
  const rainMat = new THREE.MeshBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.72 });
  const rainDrops = new THREE.InstancedMesh(rainGeom, rainMat, rainCount);
  rainDrops.visible = false;
  const rainData: { x: number; y: number; z: number; speed: number }[] = [];
  for (let i = 0; i < rainCount; i++) {
    rainData.push({
      x: rawX - 0.82 + Math.random() * 1.64,
      y: 2.38 + Math.random() * 1.15,
      z: -0.78 + Math.random() * 1.56,
      speed: 1.55 + Math.random() * 1.1,
    });
  }
  root.add(rainDrops);

  const dispose = () => {
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else {
          m.material?.dispose();
        }
      }
    });
    textures.dispose();
  };

  return {
    root,
    hitMeshes,
    componentGroups,
    explodeOffsets,
    basePositions,
    rawWaterMesh,
    cleanWaterMesh,
    rawBarrelShell,
    cleanBarrelShell,
    cabinetShellMeshes,
    midDoorPivot,
    powerDoorPivot,
    ip65LidPivot,
    utilityStream,
    solenoidLedMat,
    flowParticles,
    flowCurves,
    rainDrops,
    rainData,
    textures,
    dispose,
  };
}
