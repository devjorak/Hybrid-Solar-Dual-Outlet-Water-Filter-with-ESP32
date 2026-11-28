import * as THREE from 'three';
import { ComponentId } from '../data/systemData';
import { ProceduralTextureSet } from './textures';

export interface ExplodableEntry {
  object: THREE.Object3D;
  basePos: THREE.Vector3;
  explodeOffset: THREE.Vector3;
}

export interface FlowChannel {
  curve: THREE.CatmullRomCurve3;
  mesh: THREE.InstancedMesh;
  count: number;
  offsets: Float32Array;
}

export interface SystemModelHandle {
  root: THREE.Group;
  interactables: THREE.Object3D[];
  explodables: ExplodableEntry[];
  materials: {
    drumShell: THREE.MeshPhysicalMaterial;
    filterClear: THREE.MeshPhysicalMaterial;
    sideCover: THREE.MeshStandardMaterial;
    solenoidIndicator: THREE.MeshStandardMaterial;
    waterSurface: THREE.MeshPhysicalMaterial;
  };
  dynamicParts: {
    frontDoorPivot: THREE.Group;
    cylinderShellMesh: THREE.Mesh;
    waterConeMesh: THREE.Mesh;
    waterUpperMesh: THREE.Mesh;
    utilityHandle: THREE.Group;
    potableHandle: THREE.Group;
    utilityStream: THREE.Mesh;
    potableStream: THREE.Mesh;
    solarSlideFlow: FlowChannel;
    solarSlideStream: THREE.Mesh;
    leavesGroup: THREE.Group;
    rainMesh: THREE.InstancedMesh;
    rainData: Float32Array;
    dripMesh: THREE.InstancedMesh;
    dripData: Float32Array;
    utilityFlow: FlowChannel;
    potableFlow: FlowChannel;
    solarFlow: FlowChannel;
    pumpGroup: THREE.Group;
  };
  componentGroups: Record<ComponentId, THREE.Group>;
  dispose: () => void;
}

function tagComponent(obj: THREE.Object3D, id: ComponentId) {
  obj.userData.componentId = id;
  obj.traverse((child) => {
    child.userData.componentId = id;
  });
}

function createFlowChannel(
  points: THREE.Vector3[],
  count: number,
  radius: number,
  color: number,
): FlowChannel {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.SphereGeometry(radius, 8, 8);
  const mat = new THREE.MeshBasicMaterial({ color });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;
  const offsets = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    offsets[i] = i / count;
  }
  return { curve, mesh, count, offsets };
}

export function buildSystemModel(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): SystemModelHandle {
  const root = new THREE.Group();
  const explodables: ExplodableEntry[] = [];
  const geometriesToDispose: THREE.BufferGeometry[] = [];
  const materialsToDispose: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometriesToDispose.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materialsToDispose.push(m);
    return m;
  };

  // --- Calibrated PBR Materials ---
  const frameSteelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.42,
      metalness: 0.72,
    }),
  );

  const darkTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.36,
      metalness: 0.68,
    }),
  );

  const sheetMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.sheetMetalAlbedo,
      bumpMap: textures.sheetMetalBump,
      bumpScale: 0.003,
      color: 0xe2e8f0,
      roughness: 0.34,
      metalness: 0.56,
      side: THREE.DoubleSide,
    }),
  );

  const sideCoverMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.sheetMetalAlbedo,
      bumpMap: textures.sheetMetalBump,
      bumpScale: 0.003,
      color: 0xe2e8f0,
      roughness: 0.34,
      metalness: 0.56,
      transparent: false,
      opacity: 1,
      side: THREE.DoubleSide,
    }),
  );

  const galvanizedSteelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x9aa4b0,
      roughness: 0.34,
      metalness: 0.84,
    }),
  );

  const brushedStainlessMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd8e0e8,
      roughness: 0.22,
      metalness: 0.9,
    }),
  );

  const funnelSteelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe6edf4,
      roughness: 0.26,
      metalness: 0.78,
      side: THREE.DoubleSide,
    }),
  );

  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc89d47,
      roughness: 0.28,
      metalness: 0.88,
    }),
  );

  const rubberMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e242c,
      roughness: 0.88,
      metalness: 0.05,
    }),
  );

  const darkPolymerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x252e3a,
      roughness: 0.5,
      metalness: 0.14,
    }),
  );

  const quickFitBlueMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.36,
      metalness: 0.08,
    }),
  );

  const pcbGreenMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.45,
      metalness: 0.15,
    }),
  );

  const relayBlueMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      roughness: 0.35,
      metalness: 0.1,
    }),
  );

  const redAccentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc92a2a,
      roughness: 0.4,
      metalness: 0.1,
    }),
  );

  const blackWireMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x181c22,
      roughness: 0.65,
      metalness: 0.08,
    }),
  );

  const redWireMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd63636,
      roughness: 0.55,
      metalness: 0.08,
    }),
  );

  const conduitMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.62,
      metalness: 0.15,
    }),
  );

  const rawPipeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x6ba7d4,
      roughness: 0.24,
      metalness: 0.05,
      transparent: true,
      opacity: 0.78,
    }),
  );

  const potablePipeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      roughness: 0.34,
      metalness: 0.04,
    }),
  );

  const drumShellMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1c5ea8,
      roughness: 0.34,
      metalness: 0.04,
      clearcoat: 0.28,
      clearcoatRoughness: 0.4,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  const waterSurfaceMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      roughness: 0.12,
      metalness: 0.02,
      transmission: isSoftwareGl ? 0 : 0.35,
      transparent: true,
      opacity: 0.58,
      ior: 1.33,
      depthWrite: false,
    }),
  );

  const filterClearMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      roughness: 0.12,
      metalness: 0.04,
      transmission: isSoftwareGl ? 0 : 0.52,
      transparent: true,
      opacity: isSoftwareGl ? 0.44 : 0.6,
      ior: 1.49,
      depthWrite: false,
    }),
  );

  const solenoidIndicatorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0.85,
      roughness: 0.2,
      metalness: 0.1,
    }),
  );

  // Cylindrical Water-Dispenser Tower + 360° Conical Rain Skirt (ZERO flat top surface!):
  // Casters: y = 0.00 -> 0.12
  // Cylindrical Sheet-Metal Body: y = 0.12 -> 1.44 (height 1.32 m, diameter 0.84 m -> BODY_R = 0.42 m)
  // 360° Conical Encircling Rain Skirt: hugs drum wall at (r = 0.366, y = 1.54) -> slopes steeply 24° down-out to (r = 0.76, y = 1.36)
  // Open 208L Drum + 400µm Debris Mesh: y = 1.44 -> 2.53 (100% wide open to sky!)
  // Right-Side 50W Solar Panel Rain-Slide Wing: lower-left lip at (x = 0.39, y = 2.56) -> outer-right at (x = 1.35, y = 2.99)
  const DECK_TOP_Y = 1.44;
  const BODY_R = 0.42;
  const BODY_H = 1.29;
  const BODY_MID_Y = 0.145 + BODY_H / 2; // 0.79

  // =========================================================================
  // 1. CYLINDRICAL SHEET-METAL DISPENSER COLUMN, 360° CONICAL RAIN SKIRT & CASTERS
  // =========================================================================
  const cabinetGroup = new THREE.Group();
  cabinetGroup.name = 'cabinet';

  // Four radial caster & structural post coordinates tucked cleanly inside the cylindrical base (r = 0.35 m)
  const casterCoords: [number, number, boolean][] = [
    [-0.25, 0.25, true],
    [0.25, 0.25, true],
    [-0.25, -0.25, false],
    [0.25, -0.25, false],
  ];

  // 1A. Four Heavy-Duty 4" Locking Swivel Caster Wheels (flush on y = 0)
  const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.044, 0.044, 0.032, 24));
  wheelGeo.rotateZ(Math.PI / 2);
  const hubGeo = trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.036, 16));
  hubGeo.rotateZ(Math.PI / 2);
  const plateGeo = trackGeo(new THREE.BoxGeometry(0.092, 0.01, 0.092));
  const collarGeo = trackGeo(new THREE.CylinderGeometry(0.024, 0.028, 0.018, 16));
  const forkLegGeo = trackGeo(new THREE.BoxGeometry(0.008, 0.068, 0.032));
  const brakeGeo = trackGeo(new THREE.BoxGeometry(0.036, 0.01, 0.046));

  for (const [cx, cz, isFront] of casterCoords) {
    const caster = new THREE.Group();
    caster.position.set(cx, 0, cz);

    const plate = new THREE.Mesh(plateGeo, galvanizedSteelMat);
    plate.position.y = 0.12;
    caster.add(plate);

    const collar = new THREE.Mesh(collarGeo, galvanizedSteelMat);
    collar.position.y = 0.106;
    caster.add(collar);

    for (const fx of [-0.022, 0.022]) {
      const fork = new THREE.Mesh(forkLegGeo, galvanizedSteelMat);
      fork.position.set(fx, 0.068, -0.008);
      fork.rotation.x = 0.18;
      caster.add(fork);
    }

    const wheel = new THREE.Mesh(wheelGeo, rubberMat);
    wheel.position.set(0, 0.044, -0.014);
    wheel.castShadow = true;
    wheel.receiveShadow = true;
    caster.add(wheel);

    const hub = new THREE.Mesh(hubGeo, brushedStainlessMat);
    hub.position.set(0, 0.044, -0.014);
    caster.add(hub);

    if (isFront) {
      const brake = new THREE.Mesh(brakeGeo, redAccentMat);
      brake.position.set(0, 0.072, 0.026);
      brake.rotation.x = 0.25;
      caster.add(brake);
    }

    cabinetGroup.add(caster);
  }

  // 1B. Internal Cylindrical Steel Ring Skeleton (4 vertical posts + 3 rolled steel hoop rings)
  const postGeo = trackGeo(new THREE.CylinderGeometry(0.019, 0.019, 1.28, 12));
  for (const [px, pz] of casterCoords) {
    const post = new THREE.Mesh(postGeo, frameSteelMat);
    post.position.set(px, 0.13 + 1.28 / 2, pz);
    post.castShadow = true;
    cabinetGroup.add(post);
  }

  const ringGeo = trackGeo(new THREE.TorusGeometry(BODY_R - 0.022, 0.016, 10, 48));
  for (const ry of [0.152, 0.72, 1.405]) {
    const ring = new THREE.Mesh(ringGeo, frameSteelMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = ry;
    cabinetGroup.add(ring);
  }

  // Circular steel bottom floor pan (supports 12V battery, AC brick, SEAFLO pump)
  const bottomTray = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(BODY_R - 0.014, BODY_R - 0.014, 0.022, 48)),
    frameSteelMat,
  );
  bottomTray.position.set(0, 0.165, 0);
  bottomTray.receiveShadow = true;
  cabinetGroup.add(bottomTray);

  // Semicircular rear mid-shelf (keeps upper filters & ESP32 elevated & dry)
  const midShelf = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(BODY_R - 0.028, BODY_R - 0.028, 0.014, 32, 1, false, Math.PI * 0.55, Math.PI * 0.9)),
    frameSteelMat,
  );
  midShelf.position.set(0, 0.725, 0);
  cabinetGroup.add(midShelf);

  // Structural circular drum-support load plate directly under the 208L drum (with center hole for V-funnel apex)
  const drumDeckRing = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(0.065, BODY_R - 0.01, 48)),
    frameSteelMat,
  );
  drumDeckRing.rotation.x = -Math.PI / 2;
  drumDeckRing.position.set(0, DECK_TOP_Y - 0.008, 0);
  cabinetGroup.add(drumDeckRing);

  // 1C. 360° CONICAL ENCIRCLING RAIN-SHEDDING ROOF SKIRT (ZERO STAGNANT WATER AT TOP!)
  // Tightly seals against the cylindrical blue drum wall (r = 0.366, y = 1.54) and flares steeply
  // downward & outward at ~24° all around 360° to r = 0.76 (34 cm overhang past cylinder body!),
  // sheltering both faucets, signage plates, drip trays, front 16×2 LCD, curved door seam & power ports!
  const skirtProfile = [
    new THREE.Vector2(0.366, 1.545), // tight collar against blue drum wall
    new THREE.Vector2(0.374, 1.545),
    new THREE.Vector2(0.758, 1.364), // continuous steep 24° outward conical rain slide (zero flat spots!)
    new THREE.Vector2(0.764, 1.356),
    new THREE.Vector2(0.764, 1.334), // rolled vertical anti-drip skirt lip
    new THREE.Vector2(0.752, 1.334),
    new THREE.Vector2(0.750, 1.352),
    new THREE.Vector2(0.418, 1.498), // solid underside tapering cleanly into cylinder top
    new THREE.Vector2(0.366, 1.442),
  ];
  const conicalSkirtGeo = trackGeo(new THREE.LatheGeometry(skirtProfile, 64));
  const conicalSkirtMesh = new THREE.Mesh(conicalSkirtGeo, darkTrimMat);
  conicalSkirtMesh.castShadow = true;
  conicalSkirtMesh.receiveShadow = true;
  cabinetGroup.add(conicalSkirtMesh);

  // Waterproof black EPDM rubber compression collar sealing the conical roof top tightly to the blue drum wall
  const drumCollarSeal = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.369, 0.013, 14, 64)),
    rubberMat,
  );
  drumCollarSeal.rotation.x = Math.PI / 2;
  drumCollarSeal.position.set(0, 1.552, 0);
  cabinetGroup.add(drumCollarSeal);

  // Stainless steel circular clamp band right above the EPDM collar
  const drumClampCollar = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.376, 0.376, 0.022, 64, 1, true)),
    brushedStainlessMat,
  );
  drumClampCollar.position.set(0, 1.568, 0);
  cabinetGroup.add(drumClampCollar);

  // Rolled brushed-stainless 360° outer drip-edge trim ring around the perimeter of the conical roof
  const outerDripRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.762, 0.011, 12, 64)),
    brushedStainlessMat,
  );
  outerDripRing.rotation.x = Math.PI / 2;
  outerDripRing.position.set(0, 1.342, 0);
  cabinetGroup.add(outerDripRing);

  // Six radial 45° steel support gussets under the conical roof skirt (placed away from taps at ±90° & front LCD at 0°)
  const gussetAnglesDeg = [38, 132, 165, -165, -132, -38];
  for (const deg of gussetAnglesDeg) {
    const rad = (deg * Math.PI) / 180;
    const sinA = Math.sin(rad);
    const cosA = Math.cos(rad);
    const gussetPts = [
      new THREE.Vector3(sinA * (BODY_R - 0.005), 1.24, cosA * (BODY_R - 0.005)),
      new THREE.Vector3(sinA * 0.685, 1.385, cosA * 0.685),
    ];
    const gusset = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(gussetPts), 8, 0.012, 8, false)),
      frameSteelMat,
    );
    gusset.castShadow = true;
    cabinetGroup.add(gusset);
  }

  // Lower dark-slate circular plinth collar around bottom of cylindrical tower
  const lowerPlinthRing = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(BODY_R + 0.006, BODY_R + 0.006, 0.06, 64, 1, true)),
    darkTrimMat,
  );
  lowerPlinthRing.position.set(0, 0.16, 0);
  cabinetGroup.add(lowerPlinthRing);

  // 1D. Sleek Rolled Cylindrical Sheet-Metal Outer Shell (244° rear + left + right stationary body)
  const DOOR_HALF_ARC = Math.PI * 0.33; // 118.8° front curved service door opening
  const cylinderShellGeo = trackGeo(
    new THREE.CylinderGeometry(
      BODY_R,
      BODY_R,
      BODY_H,
      56,
      1,
      true,
      DOOR_HALF_ARC,
      Math.PI * 2 - DOOR_HALF_ARC * 2,
    ),
  );
  const cylinderShellMesh = new THREE.Mesh(cylinderShellGeo, sideCoverMat);
  cylinderShellMesh.position.set(0, BODY_MID_Y, 0);
  cylinderShellMesh.castShadow = true;
  cylinderShellMesh.receiveShadow = true;
  cabinetGroup.add(cylinderShellMesh);

  // Weatherproof Recessed DC Jack + 220V AC Inlet Box on Rear-Right Curved Wall (angle = +124°)
  const portAngle = (124 * Math.PI) / 180;
  const portGroup = new THREE.Group();
  portGroup.position.set(
    Math.sin(portAngle) * (BODY_R + 0.014),
    0.42,
    Math.cos(portAngle) * (BODY_R + 0.014),
  );
  portGroup.rotation.y = portAngle;

  const powerPortHood = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.115, 0.16, 0.042)),
    darkTrimMat,
  );
  portGroup.add(powerPortHood);

  const dcJackRim = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.014, 16)),
    brushedStainlessMat,
  );
  dcJackRim.rotation.x = Math.PI / 2;
  dcJackRim.position.set(0, 0.035, 0.022);
  portGroup.add(dcJackRim);

  const acInletBox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.056, 0.044, 0.014)),
    rubberMat,
  );
  acInletBox.position.set(0, -0.042, 0.022);
  portGroup.add(acInletBox);
  cabinetGroup.add(portGroup);

  // Downward-angled rainproof rear ventilation louvers (curved around -Z back of cylinder)
  for (let i = 0; i < 6; i++) {
    const louver = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(BODY_R + 0.012, BODY_R + 0.004, 0.018, 24, 1, true, Math.PI * 0.86, Math.PI * 0.28)),
      frameSteelMat,
    );
    louver.position.set(0, 0.42 + i * 0.055, 0);
    cabinetGroup.add(louver);
  }

  // 1E. Hinged Curved Front Cylindrical Service Door (pivots on left seam at theta = -DOOR_HALF_ARC)
  const hingeAngle = -DOOR_HALF_ARC;
  const hingeX = Math.sin(hingeAngle) * BODY_R;
  const hingeZ = Math.cos(hingeAngle) * BODY_R;

  const frontDoorPivot = new THREE.Group();
  frontDoorPivot.position.set(hingeX, BODY_MID_Y, hingeZ);

  // Offset inner container back to cylinder origin (0, 0, 0) so curved door wraps seamlessly when closed
  const doorInner = new THREE.Group();
  doorInner.position.set(-hingeX, 0, -hingeZ);
  frontDoorPivot.add(doorInner);

  const frontDoorArcGeo = trackGeo(
    new THREE.CylinderGeometry(
      BODY_R + 0.002,
      BODY_R + 0.002,
      BODY_H - 0.02,
      36,
      1,
      true,
      -DOOR_HALF_ARC,
      DOOR_HALF_ARC * 2,
    ),
  );
  const frontDoorPanel = new THREE.Mesh(frontDoorArcGeo, sheetMetalMat);
  frontDoorPanel.castShadow = true;
  frontDoorPanel.receiveShadow = true;
  doorInner.add(frontDoorPanel);

  // Dark-slate curved upper dispenser bezel band across front door
  const frontUpperAccent = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        BODY_R + 0.006,
        BODY_R + 0.006,
        0.24,
        32,
        1,
        true,
        -DOOR_HALF_ARC + 0.03,
        (DOOR_HALF_ARC - 0.03) * 2,
      ),
    ),
    darkTrimMat,
  );
  frontUpperAccent.position.y = 0.43;
  doorInner.add(frontUpperAccent);

  // Stainless barrel hinges along left door seam
  for (const hy of [-0.46, 0.46]) {
    const hinge = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.075, 12)),
      brushedStainlessMat,
    );
    hinge.position.set(0, hy, 0.008);
    frontDoorPivot.add(hinge);
  }

  // Vertical stainless pull handle near right latch seam
  const handleAngle = DOOR_HALF_ARC - 0.11;
  const doorHandleBar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.018, 0.22, 0.024)),
    brushedStainlessMat,
  );
  doorHandleBar.position.set(
    Math.sin(handleAngle) * (BODY_R + 0.016),
    0.05,
    Math.cos(handleAngle) * (BODY_R + 0.016),
  );
  doorHandleBar.rotation.y = handleAngle;
  doorInner.add(doorHandleBar);

  // Flush-Mounted 16×2 I2C LCD Display Bezel + Master Power Switch on Front Center of Cylinder
  const lcdBezel = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.285, 0.122, 0.028)),
    darkPolymerMat,
  );
  lcdBezel.position.set(-0.035, 0.43, BODY_R + 0.005);
  doorInner.add(lcdBezel);

  const lcdScreen = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.252, 0.095)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: textures.lcdDisplay,
      }),
    ),
  );
  lcdScreen.position.set(-0.035, 0.43, BODY_R + 0.02);
  doorInner.add(lcdScreen);

  const masterSwitch = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.034, 0.048, 0.022)),
    redAccentMat,
  );
  masterSwitch.position.set(0.16, 0.43, BODY_R - 0.012);
  masterSwitch.rotation.y = 0.38;
  doorInner.add(masterSwitch);

  // Curved Front Directional Signage Plate ("<- NOT FOR DRINKING (WASHING ONLY) | POTABLE WATER ->")
  const frontBannerBack = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        BODY_R + 0.007,
        BODY_R + 0.007,
        0.16,
        32,
        1,
        true,
        -0.25 * Math.PI,
        0.5 * Math.PI,
      ),
    ),
    darkTrimMat,
  );
  frontBannerBack.position.y = 0.19;
  doorInner.add(frontBannerBack);

  const frontBannerFace = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        BODY_R + 0.01,
        BODY_R + 0.01,
        0.148,
        32,
        1,
        true,
        -0.242 * Math.PI,
        0.484 * Math.PI,
      ),
    ),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.frontBannerLabel,
        roughness: 0.32,
        metalness: 0.08,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    ),
  );
  frontBannerFace.position.y = 0.19;
  doorInner.add(frontBannerFace);

  cabinetGroup.add(frontDoorPivot);

  tagComponent(cabinetGroup, 'cabinet');
  root.add(cabinetGroup);

  // =========================================================================
  // 2. 208L BLUE HDPE RAINWATER DRUM (sits flush on tall dispenser deck y = 1.44)
  // =========================================================================
  const drumGroup = new THREE.Group();
  drumGroup.name = 'drum';

  const drumProfile = [
    new THREE.Vector2(0.05, 0.0),
    new THREE.Vector2(0.34, 0.0),
    new THREE.Vector2(0.362, 0.022),
    new THREE.Vector2(0.365, 0.28),
    new THREE.Vector2(0.382, 0.305),
    new THREE.Vector2(0.382, 0.335),
    new THREE.Vector2(0.365, 0.355),
    new THREE.Vector2(0.365, 0.62),
    new THREE.Vector2(0.382, 0.645),
    new THREE.Vector2(0.382, 0.675),
    new THREE.Vector2(0.365, 0.695),
    new THREE.Vector2(0.365, 0.945),
    new THREE.Vector2(0.376, 0.965),
    new THREE.Vector2(0.376, 0.98),
    new THREE.Vector2(0.352, 0.98),
    new THREE.Vector2(0.352, 0.94),
  ];
  const drumGeo = trackGeo(new THREE.LatheGeometry(drumProfile, 48));
  const drumMesh = new THREE.Mesh(drumGeo, drumShellMat);
  drumMesh.castShadow = true;
  drumMesh.receiveShadow = true;
  drumMesh.renderOrder = 4;
  drumGroup.add(drumMesh);

  const labelMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.drumLabel,
      transparent: true,
      roughness: 0.45,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const labelGeo = trackGeo(
    new THREE.CylinderGeometry(0.368, 0.368, 0.22, 36, 1, true, -Math.PI * 0.35, Math.PI * 0.7),
  );
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = 0.56;
  labelMesh.renderOrder = 5;
  drumGroup.add(labelMesh);

  const waterConeGeo = trackGeo(new THREE.CylinderGeometry(0.336, 0.024, 0.3, 36));
  waterConeGeo.translate(0, 0.15, 0);
  const waterConeMesh = new THREE.Mesh(waterConeGeo, waterSurfaceMat);
  waterConeMesh.position.y = 0.035;
  waterConeMesh.renderOrder = 2;
  drumGroup.add(waterConeMesh);

  const waterUpperGeo = trackGeo(new THREE.CylinderGeometry(0.34, 0.34, 0.56, 36));
  waterUpperGeo.translate(0, 0.28, 0);
  const waterUpperMesh = new THREE.Mesh(waterUpperGeo, waterSurfaceMat);
  waterUpperMesh.position.y = 0.335;
  waterUpperMesh.renderOrder = 2;
  drumGroup.add(waterUpperMesh);

  const overflowGroup = new THREE.Group();
  const ovBulkhead = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.06, 16)),
    darkPolymerMat,
  );
  ovBulkhead.rotation.z = Math.PI / 2;
  overflowGroup.add(ovBulkhead);
  const ovElbow = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.042, 0.022, 12, 18, Math.PI / 2)),
    darkPolymerMat,
  );
  ovElbow.position.set(-0.025, -0.042, 0);
  ovElbow.rotation.z = Math.PI / 2;
  overflowGroup.add(ovElbow);
  const ovScreen = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.023, 0.023, 0.014, 16)),
    brushedStainlessMat,
  );
  ovScreen.position.set(-0.067, -0.048, 0);
  overflowGroup.add(ovScreen);
  overflowGroup.position.set(-0.368, 0.86, -0.08);
  drumGroup.add(overflowGroup);

  drumGroup.position.set(0, DECK_TOP_Y, 0);
  tagComponent(drumGroup, 'drum');
  root.add(drumGroup);
  explodables.push({
    object: drumGroup,
    basePos: drumGroup.position.clone(),
    explodeOffset: new THREE.Vector3(0, 0.35, 0),
  });

  // =========================================================================
  // 2B. INTERNAL 35° V-SHAPED FULL-DRAIN FUNNEL (y = 1.44)
  // =========================================================================
  const funnelGroup = new THREE.Group();
  funnelGroup.name = 'funnel';

  const funnelProfile = [
    new THREE.Vector2(0.026, -0.015),
    new THREE.Vector2(0.026, 0.028),
    new THREE.Vector2(0.346, 0.335),
    new THREE.Vector2(0.354, 0.348),
    new THREE.Vector2(0.354, 0.362),
  ];
  const funnelGeo = trackGeo(new THREE.LatheGeometry(funnelProfile, 48));
  const funnelMesh = new THREE.Mesh(funnelGeo, funnelSteelMat);
  funnelMesh.castShadow = true;
  funnelMesh.receiveShadow = true;
  funnelMesh.renderOrder = 1;
  funnelGroup.add(funnelMesh);

  const funnelSealRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.349, 0.011, 12, 48)),
    rubberMat,
  );
  funnelSealRing.rotation.x = Math.PI / 2;
  funnelSealRing.position.y = 0.354;
  funnelGroup.add(funnelSealRing);

  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    const ribPts = [
      new THREE.Vector3(Math.cos(angle) * 0.032, 0.032, Math.sin(angle) * 0.032),
      new THREE.Vector3(Math.cos(angle) * 0.342, 0.332, Math.sin(angle) * 0.342),
    ];
    const rib = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribPts), 8, 0.0045, 6, false)),
      brushedStainlessMat,
    );
    funnelGroup.add(rib);
  }

  const apexBulkhead = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.034, 0.034, 0.085, 6)),
    brassMat,
  );
  apexBulkhead.position.set(0, -0.028, 0);
  funnelGroup.add(apexBulkhead);

  const apexTeeBar = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.13, 16)),
    brassMat,
  );
  apexTeeBar.rotation.z = Math.PI / 2;
  apexTeeBar.position.set(0, -0.088, 0);
  funnelGroup.add(apexTeeBar);

  for (const vx of [-0.075, 0.075]) {
    const valveBody = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 0.035, 14)),
      brassMat,
    );
    valveBody.rotation.z = Math.PI / 2;
    valveBody.position.set(vx, -0.088, 0);
    funnelGroup.add(valveBody);

    const vHandle = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.036, 0.008, 0.012)),
      redAccentMat,
    );
    vHandle.position.set(vx, -0.065, 0.015);
    funnelGroup.add(vHandle);
  }

  funnelGroup.position.set(0, DECK_TOP_Y, 0);
  tagComponent(funnelGroup, 'funnel');
  root.add(funnelGroup);
  explodables.push({
    object: funnelGroup,
    basePos: funnelGroup.position.clone(),
    explodeOffset: new THREE.Vector3(0, 0.12, 0.56),
  });

  // =========================================================================
  // 3. WIDE-OPEN CROWNED DUAL-LAYER FINE DEBRIS MESH SCREEN (y = 2.42 — 100% OPEN TO SKY!)
  // =========================================================================
  const meshGroup = new THREE.Group();
  meshGroup.name = 'mesh';

  const gasket = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.372, 0.016, 14, 48)),
    rubberMat,
  );
  gasket.rotation.x = Math.PI / 2;
  gasket.position.y = 0.008;
  meshGroup.add(gasket);

  const clampBand = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.386, 0.386, 0.046, 48, 1, true)),
    brushedStainlessMat,
  );
  clampBand.position.y = 0.014;
  clampBand.castShadow = true;
  meshGroup.add(clampBand);

  const topLip = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.382, 0.011, 12, 48)),
    brushedStainlessMat,
  );
  topLip.rotation.x = Math.PI / 2;
  topLip.position.y = 0.036;
  meshGroup.add(topLip);

  for (const sx of [-1, 1]) {
    const latch = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.028, 0.038, 0.056)),
      galvanizedSteelMat,
    );
    latch.position.set(sx * 0.395, 0.014, 0);
    meshGroup.add(latch);
  }

  const domePts: THREE.Vector2[] = [];
  const domeRadius = 0.376;
  const domeHeight = 0.088;
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const r = t * domeRadius;
    const y = 0.03 + domeHeight * (1 - t * t);
    domePts.push(new THREE.Vector2(r, y));
  }
  const fineMeshGeo = trackGeo(new THREE.LatheGeometry(domePts, 48));
  const fineMeshMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.meshColor,
      alphaMap: textures.meshAlpha,
      bumpMap: textures.meshBump,
      bumpScale: 0.006,
      roughness: 0.32,
      metalness: 0.85,
      transparent: true,
      alphaTest: 0.14,
      side: THREE.DoubleSide,
    }),
  );
  const fineMeshDome = new THREE.Mesh(fineMeshGeo, fineMeshMat);
  fineMeshDome.castShadow = true;
  fineMeshDome.receiveShadow = true;
  meshGroup.add(fineMeshDome);

  const ribOffsets = [-0.24, -0.08, 0.08, 0.24];
  for (const off of ribOffsets) {
    const maxSpan = Math.sqrt(Math.max(0.01, domeRadius * domeRadius - off * off));
    const ptsX: THREE.Vector3[] = [];
    const ptsZ: THREE.Vector3[] = [];
    for (let s = 0; s <= 12; s++) {
      const u = -maxSpan + (s / 12) * maxSpan * 2;
      const rSq = u * u + off * off;
      const tSq = Math.min(1, rSq / (domeRadius * domeRadius));
      const y = 0.036 + (domeHeight + 0.005) * (1 - tSq);
      ptsX.push(new THREE.Vector3(u, y, off));
      ptsZ.push(new THREE.Vector3(off, y, u));
    }
    meshGroup.add(
      new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsX), 16, 0.0045, 6, false)),
        brushedStainlessMat,
      ),
      new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsZ), 16, 0.0045, 6, false)),
        brushedStainlessMat,
      ),
    );
  }

  const leavesGroup = new THREE.Group();
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, -0.04);
  leafShape.bezierCurveTo(0.032, -0.015, 0.028, 0.022, 0, 0.045);
  leafShape.bezierCurveTo(-0.028, 0.022, -0.032, -0.015, 0, -0.04);
  const leafGeo = trackGeo(
    new THREE.ExtrudeGeometry(leafShape, { depth: 0.004, bevelEnabled: false }),
  );
  leafGeo.rotateX(Math.PI / 2);

  const leafColors = [0xb45309, 0x854d0e, 0x65a30d, 0x9a3412, 0xa16207, 0x4d7c0f];
  const leafCoords: [number, number, number][] = [
    [-0.14, 0.11, 0.4],
    [0.16, -0.09, 1.9],
    [-0.04, -0.18, 2.7],
    [0.09, 0.16, 0.9],
    [-0.22, -0.05, 1.2],
    [0.21, 0.05, 3.8],
  ];
  leafCoords.forEach(([lx, lz, rot], idx) => {
    const rSq = lx * lx + lz * lz;
    const tSq = Math.min(1, rSq / (domeRadius * domeRadius));
    const ly = 0.045 + domeHeight * (1 - tSq);
    const leafMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: leafColors[idx % leafColors.length],
        roughness: 0.78,
        metalness: 0.02,
      }),
    );
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.set(lx, ly, lz);
    leaf.rotation.set(lz * 0.45, rot, -lx * 0.45);
    leaf.castShadow = true;
    leavesGroup.add(leaf);
  });
  meshGroup.add(leavesGroup);

  meshGroup.position.set(0, DECK_TOP_Y + 0.98, 0);
  tagComponent(meshGroup, 'mesh');
  root.add(meshGroup);
  explodables.push({
    object: meshGroup,
    basePos: meshGroup.position.clone(),
    explodeOffset: new THREE.Vector3(0, 0.72, 0),
  });

  // =========================================================================
  // 4. LEFT CYLINDER FAUCET — "NOT FOR DRINKING / WASHING HANDS & UTILITY ONLY" + DRIP TRAY
  // =========================================================================
  const utilityTapGroup = new THREE.Group();
  utilityTapGroup.name = 'utility-tap';

  const TAP_Y = 0.96;
  const TAP_Z = 0.0;

  // Curved Waterproof Amber Safety Label Plate wrapped cleanly onto Left Cylinder Wall (under conical skirt!)
  const washSignBack = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        BODY_R + 0.006,
        BODY_R + 0.006,
        0.168,
        24,
        1,
        true,
        Math.PI * 1.375,
        Math.PI * 0.25,
      ),
    ),
    darkTrimMat,
  );
  washSignBack.position.set(0, TAP_Y + 0.21, 0);
  utilityTapGroup.add(washSignBack);

  const washSignFace = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        BODY_R + 0.009,
        BODY_R + 0.009,
        0.156,
        24,
        1,
        true,
        Math.PI * 1.382,
        Math.PI * 0.236,
      ),
    ),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.washingLabel,
        roughness: 0.32,
        metalness: 0.06,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    ),
  );
  washSignFace.position.set(0, TAP_Y + 0.21, 0);
  utilityTapGroup.add(washSignFace);

  const uEscutcheon = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 0.016, 24)),
    brushedStainlessMat,
  );
  uEscutcheon.rotation.z = Math.PI / 2;
  uEscutcheon.position.set(-BODY_R - 0.006, TAP_Y, TAP_Z);
  utilityTapGroup.add(uEscutcheon);

  const uStem = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.135, 16)),
    brassMat,
  );
  uStem.rotation.z = Math.PI / 2;
  uStem.position.set(-BODY_R - 0.072, TAP_Y, TAP_Z);
  uStem.castShadow = true;
  utilityTapGroup.add(uStem);

  const uNozzleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-BODY_R - 0.132, TAP_Y, TAP_Z),
    new THREE.Vector3(-BODY_R - 0.172, TAP_Y - 0.005, TAP_Z),
    new THREE.Vector3(-BODY_R - 0.192, TAP_Y - 0.045, TAP_Z),
    new THREE.Vector3(-BODY_R - 0.192, TAP_Y - 0.085, TAP_Z),
  ]);
  const uNozzle = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(uNozzleCurve, 16, 0.0135, 12, false)),
    brassMat,
  );
  uNozzle.castShadow = true;
  utilityTapGroup.add(uNozzle);

  const utilityHandle = new THREE.Group();
  utilityHandle.position.set(-BODY_R - 0.092, TAP_Y + 0.028, TAP_Z);
  utilityHandle.add(
    new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.036, 12)), brassMat),
  );
  const uLeverBar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.072, 0.014, 0.018)),
    redAccentMat,
  );
  uLeverBar.position.y = 0.018;
  utilityHandle.add(uLeverBar);
  utilityTapGroup.add(utilityHandle);

  const uDripTray = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.24, 0.038, 0.26)),
    brushedStainlessMat,
  );
  uDripTray.position.set(-BODY_R - 0.118, 0.69, TAP_Z);
  uDripTray.castShadow = true;
  uDripTray.receiveShadow = true;
  utilityTapGroup.add(uDripTray);

  const uDripGrate = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.21, 0.006, 0.23)),
    darkTrimMat,
  );
  uDripGrate.position.set(-BODY_R - 0.118, 0.711, TAP_Z);
  utilityTapGroup.add(uDripGrate);

  const utilityStream = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.009, 0.014, 0.175, 12)),
    waterSurfaceMat,
  );
  utilityStream.position.set(-BODY_R - 0.192, 0.795, TAP_Z);
  utilityStream.visible = false;
  utilityTapGroup.add(utilityStream);

  tagComponent(utilityTapGroup, 'utility-tap');
  root.add(utilityTapGroup);
  explodables.push({
    object: utilityTapGroup,
    basePos: utilityTapGroup.position.clone(),
    explodeOffset: new THREE.Vector3(-0.34, 0, 0),
  });

  // =========================================================================
  // 5. RIGHT CYLINDER FAUCET — "POTABLE WATER (SAFE FOR DRINKING)" + CUP DRIP TRAY
  // =========================================================================
  const potableTapGroup = new THREE.Group();
  potableTapGroup.name = 'potable-tap';

  // Curved Waterproof Blue Potable Label Plate wrapped cleanly onto Right Cylinder Wall (under conical skirt!)
  const potSignBack = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        BODY_R + 0.006,
        BODY_R + 0.006,
        0.168,
        24,
        1,
        true,
        Math.PI * 0.375,
        Math.PI * 0.25,
      ),
    ),
    darkTrimMat,
  );
  potSignBack.position.set(0, TAP_Y + 0.23, 0);
  potableTapGroup.add(potSignBack);

  const potSignFace = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        BODY_R + 0.009,
        BODY_R + 0.009,
        0.156,
        24,
        1,
        true,
        Math.PI * 0.382,
        Math.PI * 0.236,
      ),
    ),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.potableLabel,
        roughness: 0.32,
        metalness: 0.06,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    ),
  );
  potSignFace.position.set(0, TAP_Y + 0.23, 0);
  potableTapGroup.add(potSignFace);

  const pEscutcheon = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 0.016, 24)),
    brushedStainlessMat,
  );
  pEscutcheon.rotation.z = Math.PI / 2;
  pEscutcheon.position.set(BODY_R + 0.006, TAP_Y, TAP_Z);
  potableTapGroup.add(pEscutcheon);

  const pArm = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.105, 16)),
    brushedStainlessMat,
  );
  pArm.rotation.z = Math.PI / 2;
  pArm.position.set(BODY_R + 0.056, TAP_Y, TAP_Z);
  potableTapGroup.add(pArm);

  const pBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.022, 0.024, 0.068, 20)),
    brushedStainlessMat,
  );
  pBase.position.set(BODY_R + 0.108, TAP_Y + 0.015, TAP_Z);
  pBase.castShadow = true;
  potableTapGroup.add(pBase);

  const gooseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(BODY_R + 0.108, TAP_Y + 0.045, TAP_Z),
    new THREE.Vector3(BODY_R + 0.108, TAP_Y + 0.155, TAP_Z),
    new THREE.Vector3(BODY_R + 0.141, TAP_Y + 0.21, TAP_Z),
    new THREE.Vector3(BODY_R + 0.194, TAP_Y + 0.21, TAP_Z),
    new THREE.Vector3(BODY_R + 0.224, TAP_Y + 0.16, TAP_Z),
    new THREE.Vector3(BODY_R + 0.224, TAP_Y + 0.105, TAP_Z),
  ]);
  const gooseNeck = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(gooseCurve, 28, 0.0105, 12, false)),
    brushedStainlessMat,
  );
  gooseNeck.castShadow = true;
  potableTapGroup.add(gooseNeck);

  const potableHandle = new THREE.Group();
  potableHandle.position.set(BODY_R + 0.108, TAP_Y + 0.018, TAP_Z + 0.025);
  const pKnob = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.007, 0.007, 0.062, 12)),
    brushedStainlessMat,
  );
  pKnob.rotation.z = Math.PI / 2;
  pKnob.position.x = 0.028;
  potableHandle.add(pKnob);
  potableTapGroup.add(potableHandle);

  const pDripTray = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.25, 0.038, 0.26)),
    brushedStainlessMat,
  );
  pDripTray.position.set(BODY_R + 0.124, 0.69, TAP_Z);
  pDripTray.castShadow = true;
  pDripTray.receiveShadow = true;
  potableTapGroup.add(pDripTray);

  const pDripGrate = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.22, 0.006, 0.23)),
    darkTrimMat,
  );
  pDripGrate.position.set(BODY_R + 0.124, 0.711, TAP_Z);
  potableTapGroup.add(pDripGrate);

  const potableStream = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0075, 0.011, 0.36, 12)),
    waterSurfaceMat,
  );
  potableStream.position.set(BODY_R + 0.224, 0.888, TAP_Z);
  potableStream.visible = false;
  potableTapGroup.add(potableStream);

  tagComponent(potableTapGroup, 'potable-tap');
  root.add(potableTapGroup);
  explodables.push({
    object: potableTapGroup,
    basePos: potableTapGroup.position.clone(),
    explodeOffset: new THREE.Vector3(0.34, 0, 0),
  });

  // =========================================================================
  // 6. MODULAR QUICK-CONNECT MULTI-STAGE FILTER RAIL (COMPACT INSIDE CYLINDER)
  // =========================================================================
  const filtersGroup = new THREE.Group();
  filtersGroup.name = 'filters';

  const railBar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.56, 0.022, 0.05)),
    galvanizedSteelMat,
  );
  railBar.position.set(-0.04, 1.24, 0.08);
  filtersGroup.add(railBar);

  const canisters: { x: number; coreColor: number; pleated: boolean }[] = [
    { x: -0.20, coreColor: 0xf1f5f9, pleated: true },
    { x: -0.04, coreColor: 0xf8fafc, pleated: false },
    { x: 0.12, coreColor: 0x1e293b, pleated: false },
  ];

  const capGeo = trackGeo(new THREE.CylinderGeometry(0.054, 0.054, 0.046, 22));
  const sumpGeo = trackGeo(new THREE.CylinderGeometry(0.048, 0.044, 0.25, 22));
  const coreGeo = trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.205, 18));
  const pleatedGeo = trackGeo(new THREE.CylinderGeometry(0.033, 0.033, 0.205, 12));
  const qfCollarGeo = trackGeo(new THREE.CylinderGeometry(0.013, 0.013, 0.02, 12));
  qfCollarGeo.rotateZ(Math.PI / 2);

  for (const c of canisters) {
    const cap = new THREE.Mesh(capGeo, darkPolymerMat);
    cap.position.set(c.x, 1.18, 0.09);
    cap.castShadow = true;
    filtersGroup.add(cap);

    for (const qx of [-0.06, 0.06]) {
      const qf = new THREE.Mesh(qfCollarGeo, quickFitBlueMat);
      qf.position.set(c.x + qx, 1.18, 0.09);
      filtersGroup.add(qf);
    }

    const coreMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: c.coreColor,
        roughness: 0.82,
        metalness: 0.02,
      }),
    );
    const core = new THREE.Mesh(c.pleated ? pleatedGeo : coreGeo, coreMat);
    core.position.set(c.x, 1.025, 0.09);
    filtersGroup.add(core);

    const sump = new THREE.Mesh(sumpGeo, filterClearMat);
    sump.position.set(c.x, 1.025, 0.09);
    sump.castShadow = true;
    filtersGroup.add(sump);
  }

  const ufGroup = new THREE.Group();
  ufGroup.position.set(-0.07, 0.78, 0.10);
  const ufBody = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.033, 0.033, 0.26, 22)),
    brushedStainlessMat,
  );
  ufBody.rotation.z = Math.PI / 2;
  ufBody.castShadow = true;
  ufGroup.add(ufBody);

  for (const ux of [-0.138, 0.138]) {
    const qfCap = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.017, 0.021, 0.024, 14)),
      quickFitBlueMat,
    );
    qfCap.rotation.z = Math.PI / 2;
    qfCap.position.x = ux;
    ufGroup.add(qfCap);
  }
  filtersGroup.add(ufGroup);

  tagComponent(filtersGroup, 'filters');
  root.add(filtersGroup);
  explodables.push({
    object: filtersGroup,
    basePos: filtersGroup.position.clone(),
    explodeOffset: new THREE.Vector3(0, -0.02, 0.62),
  });

  // =========================================================================
  // 7. SEAFLO 21-SERIES 12V DC DIAPHRAGM PUMP (LOWER-RIGHT MODULAR MOUNT)
  // =========================================================================
  const pumpGroup = new THREE.Group();
  pumpGroup.name = 'pump';

  const pumpBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.21, 0.02, 0.13)),
    rubberMat,
  );
  pumpBase.position.y = 0.01;
  pumpGroup.add(pumpBase);

  const motorBarrel = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.052, 0.052, 0.145, 24)),
    darkPolymerMat,
  );
  motorBarrel.rotation.z = Math.PI / 2;
  motorBarrel.position.set(-0.02, 0.076, 0);
  motorBarrel.castShadow = true;
  pumpGroup.add(motorBarrel);

  const motorBell = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.048, 0.052, 0.024, 24)),
    galvanizedSteelMat,
  );
  motorBell.rotation.z = Math.PI / 2;
  motorBell.position.set(-0.10, 0.076, 0);
  pumpGroup.add(motorBell);

  const pumpHead = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.058, 0.055, 0.068, 12)),
    rubberMat,
  );
  pumpHead.rotation.z = Math.PI / 2;
  pumpHead.position.set(0.082, 0.076, 0);
  pumpHead.castShadow = true;
  pumpGroup.add(pumpHead);

  const pressureSwitch = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.034, 0.048, 0.048)),
    redAccentMat,
  );
  pressureSwitch.position.set(0.125, 0.076, 0);
  pumpGroup.add(pressureSwitch);

  for (const pz of [-0.03, 0.03]) {
    const qf = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.034, 12)),
      quickFitBlueMat,
    );
    qf.position.set(0.082, 0.132, pz);
    pumpGroup.add(qf);
  }

  pumpGroup.position.set(0.16, 0.18, 0.06);
  tagComponent(pumpGroup, 'pump');
  root.add(pumpGroup);
  explodables.push({
    object: pumpGroup,
    basePos: pumpGroup.position.clone(),
    explodeOffset: new THREE.Vector3(0.45, -0.02, 0.48),
  });

  // =========================================================================
  // 8. SMART DIGITAL MONITORING MODULE (ESP32, 2-CH RELAY, YF-S201, TURBIDITY, N/C SOLENOID)
  // =========================================================================
  const smartGroup = new THREE.Group();
  smartGroup.name = 'smart-control';

  const espTray = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.20, 0.17, 0.025)),
    darkPolymerMat,
  );
  espTray.position.set(0.19, 1.07, -0.10);
  smartGroup.add(espTray);

  const espPcb = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.072, 0.042, 0.012)),
    pcbGreenMat,
  );
  espPcb.position.set(0.15, 1.10, -0.08);
  smartGroup.add(espPcb);

  const espShield = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.024, 0.026, 0.008)),
    brushedStainlessMat,
  );
  espShield.position.set(0.135, 1.10, -0.072);
  smartGroup.add(espShield);

  for (const rx of [0.22, 0.255]) {
    const relay = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.026, 0.032, 0.024)),
      relayBlueMat,
    );
    relay.position.set(rx, 1.10, -0.075);
    smartGroup.add(relay);
  }

  const buck5v = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.068, 0.036, 0.018)),
    pcbGreenMat,
  );
  buck5v.position.set(0.19, 1.02, -0.078);
  smartGroup.add(buck5v);

  const flowSensor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.064, 0.042, 0.042)),
    rubberMat,
  );
  flowSensor.position.set(0.12, 0.78, 0.10);
  smartGroup.add(flowSensor);

  const turbTee = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.021, 0.021, 0.07, 16)),
    darkPolymerMat,
  );
  turbTee.position.set(0.21, 0.79, 0.10);
  smartGroup.add(turbTee);

  const solBody = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.021, 0.021, 0.07, 16)),
    brassMat,
  );
  solBody.rotation.z = Math.PI / 2;
  solBody.position.set(0.30, 0.88, 0.03);
  smartGroup.add(solBody);

  const solCoil = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.044, 0.05, 0.044)),
    darkPolymerMat,
  );
  solCoil.position.set(0.30, 0.925, 0.03);
  smartGroup.add(solCoil);

  const solLed = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.016, 0.016, 0.01)),
    solenoidIndicatorMat,
  );
  solLed.position.set(0.30, 0.925, 0.055);
  smartGroup.add(solLed);

  tagComponent(smartGroup, 'smart-control');
  root.add(smartGroup);
  explodables.push({
    object: smartGroup,
    basePos: smartGroup.position.clone(),
    explodeOffset: new THREE.Vector3(0.42, 0.04, 0.22),
  });

  // =========================================================================
  // 9. HYBRID SOLAR-AC 12V POWER & BATTERY BAY (COMPACT INSIDE CYLINDER)
  // =========================================================================
  const powerGroup = new THREE.Group();
  powerGroup.name = 'power-bay';

  const batTray = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.28, 0.024, 0.18)),
    darkPolymerMat,
  );
  batTray.position.set(-0.16, 0.193, 0.04);
  powerGroup.add(batTray);

  const batBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.25, 0.18, 0.155)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.44,
        metalness: 0.12,
      }),
    ),
  );
  batBody.position.set(-0.16, 0.205 + 0.18 / 2, 0.04);
  batBody.castShadow = true;
  powerGroup.add(batBody);

  const batPlate = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.215, 0.11)),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.batteryLabel,
        roughness: 0.38,
        metalness: 0.05,
      }),
    ),
  );
  batPlate.position.set(-0.16, 0.295, 0.119);
  powerGroup.add(batPlate);

  const posBoot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.03, 0.02, 0.03)), redAccentMat);
  posBoot.position.set(-0.08, 0.396, 0.01);
  powerGroup.add(posBoot);
  const negBoot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.03, 0.02, 0.03)), blackWireMat);
  negBoot.position.set(-0.24, 0.396, 0.01);
  powerGroup.add(negBoot);

  const acBrick = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.17, 0.055, 0.085)),
    rubberMat,
  );
  acBrick.position.set(0.04, 0.208, -0.19);
  acBrick.castShadow = true;
  powerGroup.add(acBrick);

  const ctrlCase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.165, 0.124, 0.04)),
    darkPolymerMat,
  );
  ctrlCase.position.set(-0.11, 1.09, -0.21);
  powerGroup.add(ctrlCase);

  const ctrlFace = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.152, 0.112)),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.controllerScreen,
        roughness: 0.3,
        metalness: 0.05,
      }),
    ),
  );
  ctrlFace.position.set(-0.11, 1.09, -0.189);
  powerGroup.add(ctrlFace);

  const buck12v = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.085, 0.058, 0.034)),
    galvanizedSteelMat,
  );
  buck12v.position.set(0.03, 1.11, -0.21);
  powerGroup.add(buck12v);

  const fuse10a = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.046, 0.034, 0.026)),
    redAccentMat,
  );
  fuse10a.position.set(0.01, 1.03, -0.21);
  powerGroup.add(fuse10a);

  const fuse5a = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.046, 0.034, 0.026)),
    quickFitBlueMat,
  );
  fuse5a.position.set(0.065, 1.03, -0.21);
  powerGroup.add(fuse5a);

  tagComponent(powerGroup, 'power-bay');
  root.add(powerGroup);
  explodables.push({
    object: powerGroup,
    basePos: powerGroup.position.clone(),
    explodeOffset: new THREE.Vector3(-0.42, -0.02, -0.45),
  });

  // =========================================================================
  // 10. 50W 18V SOLAR PANEL RAINWATER CATCHMENT SLIDE WING (DOES NOT COVER DRUM!)
  //     Mounts cleanly through EPDM-grommeted collar flanges on the conical roof!
  //     Tilted 24° downward toward the wide-open 400µm mesh so water slides right in!
  // =========================================================================
  const solarGroup = new THREE.Group();
  solarGroup.name = 'solar';

  // Two angled galvanized steel support arms anchored to the upper steel ring through waterproof EPDM roof boots
  for (const sz of [-0.18, 0.18]) {
    const strutPts = [
      new THREE.Vector3(0.40, 1.40, sz),
      new THREE.Vector3(0.54, 1.56, sz),
      new THREE.Vector3(0.68, 2.12, sz),
      new THREE.Vector3(0.88, 2.74, sz),
    ];
    const arm = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strutPts), 18, 0.018, 10, false)),
      frameSteelMat,
    );
    arm.castShadow = true;
    solarGroup.add(arm);

    // Waterproof EPDM grommet boot where strut emerges through the conical rain skirt
    const grommetBoot = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.026, 0.034, 0.04, 16)),
      rubberMat,
    );
    grommetBoot.position.set(0.48, 1.475, sz);
    grommetBoot.rotation.z = -0.38;
    solarGroup.add(grommetBoot);

    // Upper diagonal tension brace for wind stability
    const bracePts = [
      new THREE.Vector3(0.63, 1.94, sz),
      new THREE.Vector3(0.98, 2.78, sz),
    ];
    const brace = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bracePts), 8, 0.012, 8, false)),
      galvanizedSteelMat,
    );
    solarGroup.add(brace);
  }

  // Horizontal spreader rail between the two solar support struts
  const spreader = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.032, 0.032, 0.44)),
    frameSteelMat,
  );
  spreader.position.set(0.88, 2.74, 0);
  solarGroup.add(spreader);

  // Angled 50W 18V Solar Panel acting as a Rainwater Slide!
  // Centered at (0.87, 2.78, 0), rotated +0.42 rad (24°) around Z:
  // -> Lower-left edge sits at x = +0.395, y = 2.568 (just outside drum rim x = +0.376, ZERO coverage over hole!)
  // -> Upper-right edge sits at x = +1.345, y = 2.992
  const panelPivot = new THREE.Group();
  panelPivot.position.set(0.87, 2.78, 0);
  panelPivot.rotation.set(0, 0, 0.42);

  const panelLen = 1.04; // along X (slope direction)
  const panelDepth = 0.72; // along Z
  const panelThick = 0.036;

  const frameBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(panelLen, panelThick, panelDepth)),
    brushedStainlessMat,
  );
  frameBody.castShadow = true;
  frameBody.receiveShadow = true;
  panelPivot.add(frameBody);

  // Tempered glass PV array facing UPWARD (+Y in local space) to catch both sun & rain!
  const pvFace = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(panelLen - 0.044, panelDepth - 0.044)),
    trackMat(
      new THREE.MeshPhysicalMaterial({
        map: textures.solarPanel,
        roughness: 0.14,
        metalness: 0.12,
        clearcoat: 0.95,
        clearcoatRoughness: 0.06,
      }),
    ),
  );
  pvFace.rotation.x = -Math.PI / 2;
  pvFace.position.y = panelThick / 2 + 0.002;
  panelPivot.add(pvFace);

  // Raised stainless side rain-guide rails along front & back edges of solar panel so sliding water funnels cleanly onto the mesh!
  const sideGuideGeo = trackGeo(new THREE.BoxGeometry(panelLen + 0.02, 0.024, 0.012));
  for (const gz of [-panelDepth / 2 + 0.006, panelDepth / 2 - 0.006]) {
    const guide = new THREE.Mesh(sideGuideGeo, brushedStainlessMat);
    guide.position.set(0, panelThick / 2 + 0.012, gz);
    panelPivot.add(guide);
  }

  // Tapered stainless water-slide drip lip on the lower-left edge feeding straight onto the 400µm mesh!
  const slideLip = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.085, 0.008, 0.46)),
    brushedStainlessMat,
  );
  slideLip.position.set(-panelLen / 2 - 0.038, 0.002, 0);
  slideLip.rotation.z = 0.18;
  panelPivot.add(slideLip);

  const jBox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.11, 0.032, 0.09)),
    rubberMat,
  );
  jBox.position.set(0.14, -panelThick / 2 - 0.016, -0.14);
  panelPivot.add(jBox);

  solarGroup.add(panelPivot);

  // Animated translucent water sheet pouring off the lower-left solar slide lip onto the 400µm mesh during Rain Test
  const solarSlideStream = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.018, 0.14, 0.36)),
    waterSurfaceMat,
  );
  solarSlideStream.position.set(0.35, 2.49, 0);
  solarSlideStream.rotation.z = -0.35;
  solarSlideStream.visible = false;
  solarGroup.add(solarSlideStream);

  tagComponent(solarGroup, 'solar');
  root.add(solarGroup);
  explodables.push({
    object: solarGroup,
    basePos: solarGroup.position.clone(),
    explodeOffset: new THREE.Vector3(0.45, 0.22, 0),
  });

  // =========================================================================
  // 11. MODULAR PE TUBING PLUMBING & HYBRID 12V WIRING + FLOW CHANNELS
  // =========================================================================
  const routingGroup = new THREE.Group();
  routingGroup.name = 'routing';

  const makeTube = (
    pts: THREE.Vector3[],
    radius: number,
    mat: THREE.Material,
    id: ComponentId,
  ) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(curve, 36, radius, 10, false)),
      mat,
    );
    tube.castShadow = true;
    tagComponent(tube, id);
    routingGroup.add(tube);
    return pts;
  };

  // Plumbing Line A: Gravity Utility Path (V-Funnel Apex Tee -> Pleated Pre-Filter -> Left Cylinder Tap)
  const utilityPathPts = makeTube(
    [
      new THREE.Vector3(0.0, 1.40, 0.0),
      new THREE.Vector3(-0.08, 1.35, 0.0),
      new THREE.Vector3(-0.20, 1.24, 0.08),
      new THREE.Vector3(-0.31, 1.09, 0.04),
      new THREE.Vector3(-BODY_R, TAP_Y, TAP_Z),
    ],
    0.012,
    rawPipeMat,
    'utility-tap',
  );

  // Plumbing Line B: Exact Thesis Potable Sequence (snugly routed inside cylindrical column)
  const potablePathPts = makeTube(
    [
      new THREE.Vector3(0.0, 1.40, 0.0),
      new THREE.Vector3(0.06, 1.35, 0.0),
      new THREE.Vector3(-0.04, 1.22, 0.09),
      new THREE.Vector3(0.02, 0.88, 0.05),
      new THREE.Vector3(0.24, 0.32, 0.08),
      new THREE.Vector3(0.24, 0.35, 0.10),
      new THREE.Vector3(0.14, 1.18, 0.09),
      new THREE.Vector3(0.10, 0.88, 0.09),
      new THREE.Vector3(-0.18, 0.78, 0.10),
      new THREE.Vector3(0.06, 0.78, 0.10),
      new THREE.Vector3(0.21, 0.78, 0.10),
      new THREE.Vector3(0.30, 0.88, 0.03),
      new THREE.Vector3(BODY_R, TAP_Y, TAP_Z),
    ],
    0.0095,
    potablePipeMat,
    'filters',
  );

  // Solar PV Weatherproof Conduit tucked neatly down rear solar arm into rear-right DC Jack
  const solarCablePts = makeTube(
    [
      new THREE.Vector3(0.98, 2.79, -0.14),
      new THREE.Vector3(0.72, 2.26, -0.18),
      new THREE.Vector3(0.50, 1.54, -0.18),
      new THREE.Vector3(
        Math.sin(portAngle) * (BODY_R + 0.022),
        0.455,
        Math.cos(portAngle) * (BODY_R + 0.022),
      ),
    ],
    0.01,
    conduitMat,
    'solar',
  );

  // Internal +12V Red Bus
  makeTube(
    [
      new THREE.Vector3(-0.08, 0.40, 0.01),
      new THREE.Vector3(-0.11, 1.03, -0.20),
      new THREE.Vector3(0.04, 1.03, -0.20),
      new THREE.Vector3(0.19, 1.07, -0.10),
      new THREE.Vector3(0.16, 0.28, 0.05),
    ],
    0.006,
    redWireMat,
    'power-bay',
  );

  // Internal GND Black Bus
  makeTube(
    [
      new THREE.Vector3(-0.24, 0.40, 0.01),
      new THREE.Vector3(-0.14, 1.02, -0.21),
      new THREE.Vector3(0.04, 0.24, -0.19),
      new THREE.Vector3(0.14, 0.26, 0.05),
    ],
    0.006,
    blackWireMat,
    'power-bay',
  );

  root.add(routingGroup);

  const utilityFlow = createFlowChannel(utilityPathPts, 14, 0.015, 0x0284c7);
  const potableFlow = createFlowChannel(potablePathPts, 28, 0.013, 0x06b6d4);
  const solarFlow = createFlowChannel(solarCablePts, 10, 0.014, 0xf59e0b);

  // Water beads sliding down the tilted 50W solar panel face straight onto the open 400µm mesh during Rain Test!
  const solarSlideFlow = createFlowChannel(
    [
      new THREE.Vector3(1.26, 2.98, 0.0),
      new THREE.Vector3(0.86, 2.80, 0.0),
      new THREE.Vector3(0.41, 2.60, 0.0),
      new THREE.Vector3(0.32, 2.48, 0.0),
    ],
    14,
    0.013,
    0x38bdf8,
  );
  utilityFlow.mesh.visible = false;
  potableFlow.mesh.visible = false;
  solarSlideFlow.mesh.visible = false;
  root.add(utilityFlow.mesh, potableFlow.mesh, solarFlow.mesh, solarSlideFlow.mesh);

  // --- Rain Falling Straight onto Wide-Open 400µm Mesh AND onto the Tilted Solar Rain-Slide! ---
  const rainCount = 110;
  const rainGeo = trackGeo(new THREE.CylinderGeometry(0.004, 0.004, 0.085, 5));
  const rainMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.72,
    }),
  );
  const rainMesh = new THREE.InstancedMesh(rainGeo, rainMat, rainCount);
  rainMesh.frustumCulled = false;
  rainMesh.visible = false;
  const rainData = new Float32Array(rainCount * 4);
  for (let i = 0; i < rainCount; i++) {
    // 55% falls directly onto the wide-open circular 400µm drum mesh; 45% falls onto the solar rain-slide wing!
    if (i < 60) {
      const ang = Math.random() * Math.PI * 2;
      const rad = Math.sqrt(Math.random()) * 0.37;
      rainData[i * 4 + 0] = Math.cos(ang) * rad;
      rainData[i * 4 + 1] = 2.65 + Math.random() * 1.4;
      rainData[i * 4 + 2] = Math.sin(ang) * rad;
    } else {
      rainData[i * 4 + 0] = 0.42 + Math.random() * 0.90;
      rainData[i * 4 + 1] = 2.95 + Math.random() * 1.25;
      rainData[i * 4 + 2] = (Math.random() - 0.5) * 0.66;
    }
    rainData[i * 4 + 3] = 1.65 + Math.random() * 0.9;
  }
  root.add(rainMesh);

  const dripCount = 36;
  const dripGeo = trackGeo(new THREE.SphereGeometry(0.0085, 6, 6));
  const dripMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.85,
    }),
  );
  const dripMesh = new THREE.InstancedMesh(dripGeo, dripMat, dripCount);
  dripMesh.frustumCulled = false;
  dripMesh.visible = false;
  const dripData = new Float32Array(dripCount * 4);
  for (let i = 0; i < dripCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = Math.sqrt(Math.random()) * 0.29;
    dripData[i * 4 + 0] = Math.cos(ang) * rad;
    dripData[i * 4 + 1] = 1.9 + Math.random() * 0.5;
    dripData[i * 4 + 2] = Math.sin(ang) * rad;
    dripData[i * 4 + 3] = 0.85 + Math.random() * 0.45;
  }
  root.add(dripMesh);

  const componentGroups: Record<ComponentId, THREE.Group> = {
    mesh: meshGroup,
    drum: drumGroup,
    funnel: funnelGroup,
    cabinet: cabinetGroup,
    'utility-tap': utilityTapGroup,
    'potable-tap': potableTapGroup,
    filters: filtersGroup,
    pump: pumpGroup,
    'smart-control': smartGroup,
    'power-bay': powerGroup,
    solar: solarGroup,
  };

  const interactables: THREE.Object3D[] = Object.values(componentGroups);

  return {
    root,
    interactables,
    explodables,
    materials: {
      drumShell: drumShellMat,
      filterClear: filterClearMat,
      sideCover: sideCoverMat,
      solenoidIndicator: solenoidIndicatorMat,
      waterSurface: waterSurfaceMat,
    },
    dynamicParts: {
      frontDoorPivot,
      cylinderShellMesh,
      waterConeMesh,
      waterUpperMesh,
      utilityHandle,
      potableHandle,
      utilityStream,
      potableStream,
      solarSlideFlow,
      solarSlideStream,
      leavesGroup,
      rainMesh,
      rainData,
      dripMesh,
      dripData,
      utilityFlow,
      potableFlow,
      solarFlow,
      pumpGroup,
    },
    componentGroups,
    dispose: () => {
      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      utilityFlow.mesh.geometry.dispose();
      (utilityFlow.mesh.material as THREE.Material).dispose();
      potableFlow.mesh.geometry.dispose();
      (potableFlow.mesh.material as THREE.Material).dispose();
      solarFlow.mesh.geometry.dispose();
      (solarFlow.mesh.material as THREE.Material).dispose();
      solarSlideFlow.mesh.geometry.dispose();
      (solarSlideFlow.mesh.material as THREE.Material).dispose();
    },
  };
}
