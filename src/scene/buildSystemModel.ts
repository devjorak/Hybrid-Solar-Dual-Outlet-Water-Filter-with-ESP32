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
    rearHatchPivot: THREE.Group;
    acReelSpool: THREE.Group;
    acCoilWrapGroup: THREE.Group;
    acCordMesh: THREE.InstancedMesh;
    acPlugGroup: THREE.Group;
    cylinderShellMesh: THREE.Mesh;
    waterConeMesh: THREE.Mesh;
    waterUpperMesh: THREE.Mesh;
    reserveWaterMesh: THREE.Mesh;
    utilityHandle: THREE.Group;
    potableHandle: THREE.Group;
    utilityStream: THREE.Mesh;
    potableStream: THREE.Mesh;
    solarOrbitPivot: THREE.Group;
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

  // Extended Cylindrical Water-Dispenser Tower (+0.34 m taller to house 20L Blackout Drinking Reserve Jug!):
  // Casters: y = 0.00 -> 0.14
  // Cylindrical Sheet-Metal Body: y = 0.145 -> 1.775 (height 1.63 m, diameter 0.84 m -> BODY_R = 0.42 m)
  // Internal 20L Blackout Drinking Reserve Jug: y = 0.94 -> 1.33 (above right faucet y = 0.88 for 0W gravity dispensing!)
  // 360° Conical Encircling Rain Skirt: hugs drum wall at (r = 0.366, y = 1.885) -> slopes 24° down-out to (r = 0.764, y = 1.68)
  // 208L Drum: y = 1.78 -> 2.76 · 360° Revolving Solar Slew Ring: y = 2.65 · Ø1.56m Funnel Umbrella + Mesh: y = 2.76 -> 3.13
  const EXT = 0.34;
  const DECK_TOP_Y = 1.44 + EXT; // 1.78
  const BODY_R = 0.42;
  const BODY_H = 1.29 + EXT; // 1.63
  const BODY_MID_Y = 0.145 + BODY_H / 2; // 0.96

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

  // 1B. Internal Cylindrical Steel Ring Skeleton (4 vertical posts + 4 rolled steel hoop rings)
  const postGeo = trackGeo(new THREE.CylinderGeometry(0.019, 0.019, 1.28 + EXT, 12));
  for (const [px, pz] of casterCoords) {
    const post = new THREE.Mesh(postGeo, frameSteelMat);
    post.position.set(px, 0.13 + (1.28 + EXT) / 2, pz);
    post.castShadow = true;
    cabinetGroup.add(post);
  }

  const ringGeo = trackGeo(new THREE.TorusGeometry(BODY_R - 0.022, 0.016, 10, 48));
  for (const ry of [0.152, 0.92, 1.355, 1.405 + EXT]) {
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

  // Elevated circular stainless reserve-tank shelf (y = 0.93 — directly above right faucet y = 0.88 for 0W blackout gravity flow!)
  const reserveShelf = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(BODY_R - 0.026, BODY_R - 0.026, 0.016, 48)),
    brushedStainlessMat,
  );
  reserveShelf.position.set(0, 0.928, 0);
  reserveShelf.receiveShadow = true;
  cabinetGroup.add(reserveShelf);

  // Semicircular upper rear electronics shelf (keeps ESP32 & charge controller elevated & dry)
  const midShelf = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(BODY_R - 0.028, BODY_R - 0.028, 0.014, 32, 1, false, Math.PI * 0.55, Math.PI * 0.9)),
    frameSteelMat,
  );
  midShelf.position.set(0, 1.36, 0);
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
  const skirtProfile = [
    new THREE.Vector2(0.366, 1.545 + EXT),
    new THREE.Vector2(0.374, 1.545 + EXT),
    new THREE.Vector2(0.758, 1.364 + EXT),
    new THREE.Vector2(0.764, 1.356 + EXT),
    new THREE.Vector2(0.764, 1.334 + EXT),
    new THREE.Vector2(0.752, 1.334 + EXT),
    new THREE.Vector2(0.750, 1.352 + EXT),
    new THREE.Vector2(0.418, 1.498 + EXT),
    new THREE.Vector2(0.366, 1.442 + EXT),
  ];
  const conicalSkirtGeo = trackGeo(new THREE.LatheGeometry(skirtProfile, 64));
  const conicalSkirtMesh = new THREE.Mesh(conicalSkirtGeo, darkTrimMat);
  conicalSkirtMesh.castShadow = true;
  conicalSkirtMesh.receiveShadow = true;
  cabinetGroup.add(conicalSkirtMesh);

  const drumCollarSeal = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.369, 0.013, 14, 64)),
    rubberMat,
  );
  drumCollarSeal.rotation.x = Math.PI / 2;
  drumCollarSeal.position.set(0, 1.552 + EXT, 0);
  cabinetGroup.add(drumCollarSeal);

  const drumClampCollar = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.376, 0.376, 0.022, 64, 1, true)),
    brushedStainlessMat,
  );
  drumClampCollar.position.set(0, 1.568 + EXT, 0);
  cabinetGroup.add(drumClampCollar);

  const outerDripRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.762, 0.011, 12, 64)),
    brushedStainlessMat,
  );
  outerDripRing.rotation.x = Math.PI / 2;
  outerDripRing.position.set(0, 1.342 + EXT, 0);
  cabinetGroup.add(outerDripRing);

  const gussetAnglesDeg = [38, 132, 165, -165, -132, -38];
  for (const deg of gussetAnglesDeg) {
    const rad = (deg * Math.PI) / 180;
    const sinA = Math.sin(rad);
    const cosA = Math.cos(rad);
    const gussetPts = [
      new THREE.Vector3(sinA * (BODY_R - 0.005), 1.24 + EXT, cosA * (BODY_R - 0.005)),
      new THREE.Vector3(sinA * 0.685, 1.385 + EXT, cosA * 0.685),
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

  // 1D. Sleek Rolled Cylindrical Sheet-Metal Outer Shell (with real cutout at rear -Z for IP65 AC Cord Reel Hatch!)
  const DOOR_HALF_ARC = Math.PI * 0.33; // 118.8° front curved service door opening
  const HATCH_HALF_ARC = 0.31; // Rear recessed hatch opening centered at theta = PI (-Z)
  const HATCH_Y_MIN = 0.30;
  const HATCH_Y_MAX = 0.68;
  const HATCH_H = HATCH_Y_MAX - HATCH_Y_MIN; // 0.38 m
  const BODY_Y_MIN = 0.145;
  const BODY_Y_MAX = BODY_Y_MIN + BODY_H; // 1.775

  // Right-to-rear stationary wall segment (theta: DOOR_HALF_ARC -> PI - HATCH_HALF_ARC)
  const shellRightGeo = trackGeo(
    new THREE.CylinderGeometry(
      BODY_R,
      BODY_R,
      BODY_H,
      28,
      1,
      true,
      DOOR_HALF_ARC,
      Math.PI - HATCH_HALF_ARC - DOOR_HALF_ARC,
    ),
  );
  const cylinderShellMesh = new THREE.Mesh(shellRightGeo, sideCoverMat);
  cylinderShellMesh.position.set(0, BODY_MID_Y, 0);
  cylinderShellMesh.castShadow = true;
  cylinderShellMesh.receiveShadow = true;
  cabinetGroup.add(cylinderShellMesh);

  // Rear-to-left stationary wall segment (theta: PI + HATCH_HALF_ARC -> 2*PI - DOOR_HALF_ARC)
  const shellLeftMesh = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        BODY_R,
        BODY_R,
        BODY_H,
        28,
        1,
        true,
        Math.PI + HATCH_HALF_ARC,
        Math.PI - HATCH_HALF_ARC - DOOR_HALF_ARC,
      ),
    ),
    sideCoverMat,
  );
  shellLeftMesh.position.set(0, BODY_MID_Y, 0);
  shellLeftMesh.castShadow = true;
  shellLeftMesh.receiveShadow = true;
  cabinetGroup.add(shellLeftMesh);

  // Rear wall above the AC cord hatch (y: HATCH_Y_MAX -> BODY_Y_MAX)
  const rearUpperH = BODY_Y_MAX - HATCH_Y_MAX;
  const shellRearUpper = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        BODY_R,
        BODY_R,
        rearUpperH,
        16,
        1,
        true,
        Math.PI - HATCH_HALF_ARC,
        HATCH_HALF_ARC * 2,
      ),
    ),
    sideCoverMat,
  );
  shellRearUpper.position.set(0, HATCH_Y_MAX + rearUpperH / 2, 0);
  shellRearUpper.castShadow = true;
  shellRearUpper.receiveShadow = true;
  cabinetGroup.add(shellRearUpper);

  // Rear wall below the AC cord hatch (y: BODY_Y_MIN -> HATCH_Y_MIN)
  const rearLowerH = HATCH_Y_MIN - BODY_Y_MIN;
  const shellRearLower = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        BODY_R,
        BODY_R,
        rearLowerH,
        16,
        1,
        true,
        Math.PI - HATCH_HALF_ARC,
        HATCH_HALF_ARC * 2,
      ),
    ),
    sideCoverMat,
  );
  shellRearLower.position.set(0, BODY_Y_MIN + rearLowerH / 2, 0);
  shellRearLower.castShadow = true;
  shellRearLower.receiveShadow = true;
  cabinetGroup.add(shellRearLower);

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

  // Downward-angled rainproof rear ventilation louvers (upper rear electronics zone, clear above AC cord hatch!)
  for (let i = 0; i < 6; i++) {
    const louver = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(BODY_R + 0.012, BODY_R + 0.004, 0.018, 24, 1, true, Math.PI * 0.86, Math.PI * 0.28)),
      frameSteelMat,
    );
    louver.position.set(0, 1.05 + i * 0.055, 0);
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
  frontUpperAccent.position.y = 0.58;
  doorInner.add(frontUpperAccent);

  // Stainless barrel hinges along left door seam
  for (const hy of [-0.62, 0.62]) {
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
    trackGeo(new THREE.BoxGeometry(0.018, 0.24, 0.024)),
    brushedStainlessMat,
  );
  doorHandleBar.position.set(
    Math.sin(handleAngle) * (BODY_R + 0.016),
    0.08,
    Math.cos(handleAngle) * (BODY_R + 0.016),
  );
  doorHandleBar.rotation.y = handleAngle;
  doorInner.add(doorHandleBar);

  // Flush-Mounted 16×2 I2C LCD Display Bezel + Master Power Switch on Front Center of Cylinder
  const lcdBezel = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.285, 0.122, 0.028)),
    darkPolymerMat,
  );
  lcdBezel.position.set(-0.035, 0.58, BODY_R + 0.005);
  doorInner.add(lcdBezel);

  const lcdScreen = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.252, 0.095)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: textures.lcdDisplay,
      }),
    ),
  );
  lcdScreen.position.set(-0.035, 0.58, BODY_R + 0.02);
  doorInner.add(lcdScreen);

  const masterSwitch = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.034, 0.048, 0.022)),
    redAccentMat,
  );
  masterSwitch.position.set(0.16, 0.58, BODY_R - 0.012);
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
  frontBannerBack.position.y = 0.34;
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
  frontBannerFace.position.y = 0.34;
  doorInner.add(frontBannerFace);

  // Recessed Vertical Sight-Glass Reserve Level Window on Front Door (lets users check 20L blackout drinking jug!)
  const sightFrame = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.095, 0.27, 0.022)),
    darkTrimMat,
  );
  sightFrame.position.set(0, 0.08, BODY_R + 0.003);
  doorInner.add(sightFrame);

  const sightGlass = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.056, 0.22)),
    trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x0369a1,
        emissiveIntensity: 0.35,
        roughness: 0.12,
        metalness: 0.05,
        clearcoat: 1.0,
      }),
    ),
  );
  sightGlass.position.set(0, 0.08, BODY_R + 0.016);
  doorInner.add(sightGlass);

  // Stainless graduation tick marks beside the blackout reserve sight-glass
  for (const ty of [-0.07, 0.0, 0.07]) {
    const tick = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.018, 0.004, 0.006)),
      brushedStainlessMat,
    );
    tick.position.set(0.035, 0.08 + ty, BODY_R + 0.016);
    doorInner.add(tick);
  }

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
  overflowGroup.position.set(-0.368, 0.72, -0.08);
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
  // 3. WIDE Ø1.56m INVERTED-UMBRELLA CATCHMENT FUNNEL + INTEGRATED 400µm MESH CANOPY
  //    Sits atop the 208L drum (y = 2.42): catches 4.3× more rain while the crowned
  //    removable 400µm stainless mesh canopy on the funnel umbrella sheds dry leaves!
  // =========================================================================
  const meshGroup = new THREE.Group();
  meshGroup.name = 'mesh';

  const UMBRELLA_R = 0.78;
  const UMBRELLA_RIM_Y = 0.285;
  const MESH_CROWN_H = 0.082;

  // EPDM compression gasket & heavy stainless drum-neck clamp band
  const gasket = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.372, 0.015, 14, 48)),
    rubberMat,
  );
  gasket.rotation.x = Math.PI / 2;
  gasket.position.y = 0.008;
  meshGroup.add(gasket);

  const clampBand = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.386, 0.386, 0.048, 48, 1, true)),
    brushedStainlessMat,
  );
  clampBand.position.y = 0.015;
  clampBand.castShadow = true;
  meshGroup.add(clampBand);

  for (const sx of [-1, 1]) {
    const latch = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.028, 0.038, 0.056)),
      galvanizedSteelMat,
    );
    latch.position.set(sx * 0.396, 0.016, 0);
    meshGroup.add(latch);
  }

  // 3A. Wide Flared Inverted-Umbrella Rainwater Catchment Funnel Cone (Ø1.56 m!)
  const umbrellaInnerProfile = [
    new THREE.Vector2(0.362, 0.0),
    new THREE.Vector2(0.372, 0.032),
    new THREE.Vector2(0.555, 0.148),
    new THREE.Vector2(0.768, 0.274),
    new THREE.Vector2(UMBRELLA_R + 0.006, UMBRELLA_RIM_Y + 0.012),
    new THREE.Vector2(UMBRELLA_R + 0.012, UMBRELLA_RIM_Y + 0.002),
  ];
  const umbrellaInnerGeo = trackGeo(new THREE.LatheGeometry(umbrellaInnerProfile, 64));
  const umbrellaInnerMesh = new THREE.Mesh(umbrellaInnerGeo, funnelSteelMat);
  umbrellaInnerMesh.castShadow = true;
  umbrellaInnerMesh.receiveShadow = true;
  meshGroup.add(umbrellaInnerMesh);

  // Sleek dark-slate outer umbrella underside shell matching the lower 360° conical rain skirt
  const umbrellaOuterProfile = [
    new THREE.Vector2(0.384, 0.018),
    new THREE.Vector2(0.568, 0.132),
    new THREE.Vector2(UMBRELLA_R + 0.002, UMBRELLA_RIM_Y - 0.016),
    new THREE.Vector2(UMBRELLA_R + 0.012, UMBRELLA_RIM_Y + 0.002),
  ];
  const umbrellaOuterGeo = trackGeo(new THREE.LatheGeometry(umbrellaOuterProfile, 64));
  const umbrellaOuterMesh = new THREE.Mesh(umbrellaOuterGeo, darkTrimMat);
  umbrellaOuterMesh.castShadow = true;
  umbrellaOuterMesh.receiveShadow = true;
  meshGroup.add(umbrellaOuterMesh);

  // Rolled brushed-stainless perimeter rim hoop encircling the inverted umbrella funnel
  const umbrellaRimHoop = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(UMBRELLA_R + 0.008, 0.013, 14, 64)),
    brushedStainlessMat,
  );
  umbrellaRimHoop.rotation.x = Math.PI / 2;
  umbrellaRimHoop.position.y = UMBRELLA_RIM_Y + 0.008;
  meshGroup.add(umbrellaRimHoop);

  // 8 Structural Radial Brushed-Stainless Umbrella Support Ribs bracing the funnel underside
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const ribPts = [
      new THREE.Vector3(cosA * 0.386, 0.016, sinA * 0.386),
      new THREE.Vector3(cosA * 0.58, 0.134, sinA * 0.58),
      new THREE.Vector3(cosA * (UMBRELLA_R - 0.005), UMBRELLA_RIM_Y - 0.01, sinA * (UMBRELLA_R - 0.005)),
    ];
    const rib = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribPts), 14, 0.009, 8, false)),
      brushedStainlessMat,
    );
    rib.castShadow = true;
    meshGroup.add(rib);
  }

  // 3B. Crowned Removable 400µm Stainless Debris Mesh Canopy Mounted Directly on the Funnel Umbrella
  const meshCanopyPts: THREE.Vector2[] = [];
  const meshCanopyR = UMBRELLA_R - 0.004;
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const r = t * meshCanopyR;
    const y = UMBRELLA_RIM_Y + 0.006 + MESH_CROWN_H * (1 - t * t);
    meshCanopyPts.push(new THREE.Vector2(r, y));
  }
  const fineMeshGeo = trackGeo(new THREE.LatheGeometry(meshCanopyPts, 64));
  const fineMeshMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.meshColor,
      alphaMap: textures.meshAlpha,
      bumpMap: textures.meshBump,
      bumpScale: 0.006,
      roughness: 0.3,
      metalness: 0.86,
      transparent: true,
      alphaTest: 0.14,
      side: THREE.DoubleSide,
    }),
  );
  const fineMeshDome = new THREE.Mesh(fineMeshGeo, fineMeshMat);
  fineMeshDome.castShadow = true;
  fineMeshDome.receiveShadow = true;
  meshGroup.add(fineMeshDome);

  // Secondary 400µm Fine Stainless Throat Basket Strainer inside the drum neck (visible through outer umbrella mesh)
  const throatPts: THREE.Vector2[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    throatPts.push(new THREE.Vector2(t * 0.352, 0.02 + 0.036 * (1 - t * t)));
  }
  const throatMesh = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(throatPts, 36)), fineMeshMat);
  meshGroup.add(throatMesh);

  // 8 Radial Stainless Mesh-Frame Tension Ribs + Concentric Mid Ring + Center Quick-Lift Handle
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const topRibPts: THREE.Vector3[] = [];
    for (let s = 0; s <= 10; s++) {
      const t = s / 10;
      const r = 0.04 + t * (meshCanopyR - 0.04);
      const frac = r / meshCanopyR;
      const y = UMBRELLA_RIM_Y + 0.011 + MESH_CROWN_H * (1 - frac * frac);
      topRibPts.push(new THREE.Vector3(cosA * r, y, sinA * r));
    }
    meshGroup.add(
      new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(topRibPts), 14, 0.0055, 6, false)),
        brushedStainlessMat,
      ),
    );
  }

  const midMeshRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.41, 0.006, 8, 48)),
    brushedStainlessMat,
  );
  midMeshRing.rotation.x = Math.PI / 2;
  midMeshRing.position.y = UMBRELLA_RIM_Y + 0.01 + MESH_CROWN_H * (1 - (0.41 / meshCanopyR) ** 2);
  meshGroup.add(midMeshRing);

  // Center brushed-stainless quick-lift knob to lift the mesh off the umbrella funnel for rinsing
  const centerHub = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.046, 0.052, 0.016, 20)),
    brushedStainlessMat,
  );
  centerHub.position.y = UMBRELLA_RIM_Y + 0.01 + MESH_CROWN_H;
  meshGroup.add(centerHub);

  const liftStem = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.01, 0.012, 0.048, 12)),
    brushedStainlessMat,
  );
  liftStem.position.y = UMBRELLA_RIM_Y + 0.036 + MESH_CROWN_H;
  meshGroup.add(liftStem);

  const liftRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.026, 0.006, 10, 20)),
    darkTrimMat,
  );
  liftRing.position.y = UMBRELLA_RIM_Y + 0.068 + MESH_CROWN_H;
  meshGroup.add(liftRing);

  // Realistic dry leaves caught safely atop the wide umbrella mesh canopy
  const leavesGroup = new THREE.Group();
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, -0.042);
  leafShape.bezierCurveTo(0.034, -0.016, 0.03, 0.024, 0, 0.048);
  leafShape.bezierCurveTo(-0.03, 0.024, -0.034, -0.016, 0, -0.042);
  const leafGeo = trackGeo(
    new THREE.ExtrudeGeometry(leafShape, { depth: 0.004, bevelEnabled: false }),
  );
  leafGeo.rotateX(Math.PI / 2);

  const leafColors = [0xb45309, 0x854d0e, 0x65a30d, 0x9a3412, 0xa16207, 0x4d7c0f, 0xb45309];
  const leafCoords: [number, number, number][] = [
    [-0.36, 0.24, 0.5],
    [0.44, -0.22, 1.9],
    [-0.14, -0.46, 2.7],
    [0.22, 0.42, 0.9],
    [-0.52, -0.14, 1.2],
    [0.50, 0.16, 3.8],
    [-0.18, 0.22, 2.1],
  ];
  leafCoords.forEach(([lx, lz, rot], idx) => {
    const rSq = lx * lx + lz * lz;
    const tSq = Math.min(1, rSq / (meshCanopyR * meshCanopyR));
    const ly = UMBRELLA_RIM_Y + 0.016 + MESH_CROWN_H * (1 - tSq);
    const leafMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: leafColors[idx % leafColors.length],
        roughness: 0.78,
        metalness: 0.02,
      }),
    );
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.set(lx, ly, lz);
    leaf.rotation.set(lz * 0.28, rot, -lx * 0.28);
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

  const TAP_Y = 0.88;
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
  uDripTray.position.set(-BODY_R - 0.118, 0.61, TAP_Z);
  uDripTray.castShadow = true;
  uDripTray.receiveShadow = true;
  utilityTapGroup.add(uDripTray);

  const uDripGrate = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.21, 0.006, 0.23)),
    darkTrimMat,
  );
  uDripGrate.position.set(-BODY_R - 0.118, 0.631, TAP_Z);
  utilityTapGroup.add(uDripGrate);

  const utilityStream = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.009, 0.014, 0.175, 12)),
    waterSurfaceMat,
  );
  utilityStream.position.set(-BODY_R - 0.192, 0.715, TAP_Z);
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
  pDripTray.position.set(BODY_R + 0.124, 0.61, TAP_Z);
  pDripTray.castShadow = true;
  pDripTray.receiveShadow = true;
  potableTapGroup.add(pDripTray);

  const pDripGrate = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.22, 0.006, 0.23)),
    darkTrimMat,
  );
  pDripGrate.position.set(BODY_R + 0.124, 0.631, TAP_Z);
  potableTapGroup.add(pDripGrate);

  const potableStream = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0075, 0.011, 0.36, 12)),
    waterSurfaceMat,
  );
  potableStream.position.set(BODY_R + 0.224, 0.808, TAP_Z);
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
  // 6. MODULAR QUICK-CONNECT MULTI-STAGE FILTER RAIL (UPPER BAY ABOVE RESERVE JUG)
  // =========================================================================
  const filtersGroup = new THREE.Group();
  filtersGroup.name = 'filters';

  const railBar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.56, 0.022, 0.05)),
    galvanizedSteelMat,
  );
  railBar.position.set(-0.04, 1.69, 0.08);
  filtersGroup.add(railBar);

  const canisters: { x: number; coreColor: number; pleated: boolean }[] = [
    { x: -0.20, coreColor: 0xf1f5f9, pleated: true },
    { x: -0.04, coreColor: 0xf8fafc, pleated: false },
    { x: 0.12, coreColor: 0x1e293b, pleated: false },
  ];

  const capGeo = trackGeo(new THREE.CylinderGeometry(0.054, 0.054, 0.042, 22));
  const sumpGeo = trackGeo(new THREE.CylinderGeometry(0.048, 0.044, 0.205, 22));
  const coreGeo = trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.17, 18));
  const pleatedGeo = trackGeo(new THREE.CylinderGeometry(0.033, 0.033, 0.17, 12));
  const qfCollarGeo = trackGeo(new THREE.CylinderGeometry(0.013, 0.013, 0.02, 12));
  qfCollarGeo.rotateZ(Math.PI / 2);

  for (const c of canisters) {
    const cap = new THREE.Mesh(capGeo, darkPolymerMat);
    cap.position.set(c.x, 1.635, 0.09);
    cap.castShadow = true;
    filtersGroup.add(cap);

    for (const qx of [-0.06, 0.06]) {
      const qf = new THREE.Mesh(qfCollarGeo, quickFitBlueMat);
      qf.position.set(c.x + qx, 1.635, 0.09);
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
    core.position.set(c.x, 1.505, 0.09);
    filtersGroup.add(core);

    const sump = new THREE.Mesh(sumpGeo, filterClearMat);
    sump.position.set(c.x, 1.505, 0.09);
    sump.castShadow = true;
    filtersGroup.add(sump);
  }

  const ufGroup = new THREE.Group();
  ufGroup.position.set(-0.07, 1.365, 0.12);
  const ufBody = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.031, 0.031, 0.26, 22)),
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
    explodeOffset: new THREE.Vector3(0, 0.04, 0.62),
  });

  // =========================================================================
  // 6B. INTERNAL 20L BLACKOUT SAFE DRINKING WATER RESERVE JUG (0W GRAVITY TANK!)
  //     Sits on the stainless mid-shelf at y = 0.935 (above right potable faucet y = 0.88)
  //     Stores 20L of pre-verified ≤5.0 NTU UF potable water for power-out dispensing!
  // =========================================================================
  const reserveGroup = new THREE.Group();
  reserveGroup.name = 'reserve-jug';

  // Sculpted 5-gallon / 20L food-grade clear polycarbonate ribbed water jug shell
  const jugProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.142, 0.0),
    new THREE.Vector2(0.154, 0.018),
    new THREE.Vector2(0.154, 0.115),
    new THREE.Vector2(0.146, 0.125),
    new THREE.Vector2(0.154, 0.138),
    new THREE.Vector2(0.154, 0.228),
    new THREE.Vector2(0.146, 0.238),
    new THREE.Vector2(0.154, 0.252),
    new THREE.Vector2(0.152, 0.285),
    new THREE.Vector2(0.112, 0.335),
    new THREE.Vector2(0.046, 0.362),
    new THREE.Vector2(0.046, 0.388),
    new THREE.Vector2(0.036, 0.388),
  ];
  const jugShellGeo = trackGeo(new THREE.LatheGeometry(jugProfile, 40));
  const jugShellMesh = new THREE.Mesh(jugShellGeo, filterClearMat);
  jugShellMesh.castShadow = true;
  jugShellMesh.receiveShadow = true;
  jugShellMesh.renderOrder = 3;
  reserveGroup.add(jugShellMesh);

  // Shimmering crystal-clear potable drinking water stored inside the 20L reserve jug (85% full = 17L)
  const reserveWaterGeo = trackGeo(new THREE.CylinderGeometry(0.142, 0.142, 0.255, 32));
  reserveWaterGeo.translate(0, 0.1275, 0);
  const reserveWaterMesh = new THREE.Mesh(
    reserveWaterGeo,
    trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x22d3ee,
        roughness: 0.1,
        metalness: 0.02,
        transmission: isSoftwareGl ? 0 : 0.42,
        transparent: true,
        opacity: 0.66,
        ior: 1.33,
        depthWrite: false,
      }),
    ),
  );
  reserveWaterMesh.position.y = 0.012;
  reserveWaterMesh.renderOrder = 2;
  reserveGroup.add(reserveWaterMesh);

  // Internal white food-grade mechanical float shutoff ball (prevents overflow when pump tops up jug)
  const floatBall = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.024, 16, 16)),
    potablePipeMat,
  );
  floatBall.position.set(0.04, 0.28, 0.02);
  reserveGroup.add(floatBall);

  // Hygienic blue threaded cap + top 3/8" filtered inlet fitting + sterile air breather vent
  const jugCap = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.052, 0.052, 0.036, 24)),
    quickFitBlueMat,
  );
  jugCap.position.y = 0.392;
  reserveGroup.add(jugCap);

  const jugInletFit = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.013, 0.013, 0.032, 12)),
    brushedStainlessMat,
  );
  jugInletFit.position.set(0.018, 0.42, 0);
  reserveGroup.add(jugInletFit);

  const jugBreather = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.024, 12)),
    darkPolymerMat,
  );
  jugBreather.position.set(-0.02, 0.416, 0);
  reserveGroup.add(jugBreather);

  // Curved "20L POTABLE RESERVE · BLACKOUT GRAVITY TANK" badge wrapped around front of jug
  const jugLabelMesh = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(0.157, 0.157, 0.095, 28, 1, true, -Math.PI * 0.34, Math.PI * 0.68),
    ),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.reserveJugLabel,
        roughness: 0.34,
        metalness: 0.04,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    ),
  );
  jugLabelMesh.position.y = 0.18;
  jugLabelMesh.renderOrder = 4;
  reserveGroup.add(jugLabelMesh);

  // Bottom-right stainless gravity bulkhead outlet feeding straight to Right Potable Tap (0W during blackouts!)
  const jugOutBulkhead = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.038, 16)),
    brushedStainlessMat,
  );
  jugOutBulkhead.rotation.z = Math.PI / 2;
  jugOutBulkhead.position.set(0.158, 0.042, 0);
  reserveGroup.add(jugOutBulkhead);

  const jugOutCollar = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.022, 12)),
    quickFitBlueMat,
  );
  jugOutCollar.rotation.z = Math.PI / 2;
  jugOutCollar.position.set(0.182, 0.042, 0);
  reserveGroup.add(jugOutCollar);

  // Stainless retaining cradle ring holding the 20L jug steady when rolling the mobile cart
  const jugCradle = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.16, 0.008, 10, 36)),
    brushedStainlessMat,
  );
  jugCradle.rotation.x = Math.PI / 2;
  jugCradle.position.y = 0.085;
  reserveGroup.add(jugCradle);

  reserveGroup.position.set(0.02, 0.936, 0.04);
  tagComponent(reserveGroup, 'reserve-jug');
  root.add(reserveGroup);
  explodables.push({
    object: reserveGroup,
    basePos: reserveGroup.position.clone(),
    explodeOffset: new THREE.Vector3(0.04, 0, 0.72),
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
  espTray.position.set(0.19, 1.54, -0.10);
  smartGroup.add(espTray);

  const espPcb = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.072, 0.042, 0.012)),
    pcbGreenMat,
  );
  espPcb.position.set(0.15, 1.57, -0.08);
  smartGroup.add(espPcb);

  const espShield = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.024, 0.026, 0.008)),
    brushedStainlessMat,
  );
  espShield.position.set(0.135, 1.57, -0.072);
  smartGroup.add(espShield);

  for (const rx of [0.22, 0.255]) {
    const relay = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.026, 0.032, 0.024)),
      relayBlueMat,
    );
    relay.position.set(rx, 1.57, -0.075);
    smartGroup.add(relay);
  }

  const buck5v = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.068, 0.036, 0.018)),
    pcbGreenMat,
  );
  buck5v.position.set(0.19, 1.49, -0.078);
  smartGroup.add(buck5v);

  const flowSensor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.064, 0.042, 0.042)),
    rubberMat,
  );
  flowSensor.position.set(0.12, 1.365, 0.12);
  smartGroup.add(flowSensor);

  const turbTee = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.021, 0.021, 0.064, 16)),
    darkPolymerMat,
  );
  turbTee.position.set(0.21, 1.37, 0.12);
  smartGroup.add(turbTee);

  const solBody = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.021, 0.021, 0.07, 16)),
    brassMat,
  );
  solBody.rotation.z = Math.PI / 2;
  solBody.position.set(0.27, 1.37, 0.04);
  smartGroup.add(solBody);

  const solCoil = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.044, 0.05, 0.044)),
    darkPolymerMat,
  );
  solCoil.position.set(0.27, 1.415, 0.04);
  smartGroup.add(solCoil);

  const solLed = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.016, 0.016, 0.01)),
    solenoidIndicatorMat,
  );
  solLed.position.set(0.27, 1.415, 0.065);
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
  ctrlCase.position.set(-0.11, 1.56, -0.21);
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
  ctrlFace.position.set(-0.11, 1.56, -0.189);
  powerGroup.add(ctrlFace);

  const buck12v = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.085, 0.058, 0.034)),
    galvanizedSteelMat,
  );
  buck12v.position.set(0.03, 1.58, -0.21);
  powerGroup.add(buck12v);

  const fuse10a = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.046, 0.034, 0.026)),
    redAccentMat,
  );
  fuse10a.position.set(0.01, 1.50, -0.21);
  powerGroup.add(fuse10a);

  const fuse5a = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.046, 0.034, 0.026)),
    quickFitBlueMat,
  );
  fuse5a.position.set(0.065, 1.50, -0.21);
  powerGroup.add(fuse5a);

  tagComponent(powerGroup, 'power-bay');
  root.add(powerGroup);
  explodables.push({
    object: powerGroup,
    basePos: powerGroup.position.clone(),
    explodeOffset: new THREE.Vector3(-0.42, -0.02, -0.45),
  });

  // =========================================================================
  // 9B. INTERNAL VACUUM-STYLE 5M RETRACTABLE AC GRID CORD REEL & IP65 REAR HATCH
  //     Concealed completely inside the lower-rear bay behind a top-hinged weatherproof
  //     hatch. Open the hatch to pull out the long 3-prong cord; rolls smoothly back inside!
  // =========================================================================
  const acReelGroup = new THREE.Group();
  acReelGroup.name = 'ac-reel';

  const cordOrangeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xea580c,
      roughness: 0.46,
      metalness: 0.06,
    }),
  );

  const plugYellowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.42,
      metalness: 0.05,
    }),
  );

  // Recessed weatherproof hatch surround & EPDM perimeter rubber seal around rear opening
  const hatchTrimTop = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        BODY_R + 0.01,
        BODY_R + 0.01,
        0.022,
        18,
        1,
        true,
        Math.PI - HATCH_HALF_ARC - 0.025,
        (HATCH_HALF_ARC + 0.025) * 2,
      ),
    ),
    darkTrimMat,
  );
  hatchTrimTop.position.set(0, HATCH_Y_MAX + 0.008, 0);
  acReelGroup.add(hatchTrimTop);

  const hatchTrimBot = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        BODY_R + 0.008,
        BODY_R + 0.008,
        0.018,
        18,
        1,
        true,
        Math.PI - HATCH_HALF_ARC - 0.025,
        (HATCH_HALF_ARC + 0.025) * 2,
      ),
    ),
    rubberMat,
  );
  hatchTrimBot.position.set(0, HATCH_Y_MIN - 0.006, 0);
  acReelGroup.add(hatchTrimBot);

  for (const side of [-1, 1]) {
    const a = Math.PI + side * (HATCH_HALF_ARC + 0.012);
    const jamb = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.018, HATCH_H + 0.02, 0.026)),
      rubberMat,
    );
    jamb.position.set(Math.sin(a) * BODY_R, (HATCH_Y_MIN + HATCH_Y_MAX) / 2, Math.cos(a) * BODY_R);
    jamb.rotation.y = a;
    acReelGroup.add(jamb);
  }

  // Dark recessed internal cord-reel bay box (walls + floor + top inside back of tower so opening hatch looks deep & watertight)
  const bayFloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.24, 0.014, 0.28)),
    darkTrimMat,
  );
  bayFloor.position.set(0, HATCH_Y_MIN + 0.007, -0.27);
  acReelGroup.add(bayFloor);

  const bayRoof = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.24, 0.014, 0.28)),
    darkTrimMat,
  );
  bayRoof.position.set(0, HATCH_Y_MAX - 0.007, -0.27);
  acReelGroup.add(bayRoof);

  for (const sx of [-0.118, 0.118]) {
    const bayWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.012, HATCH_H - 0.014, 0.27)),
      darkTrimMat,
    );
    bayWall.position.set(sx, (HATCH_Y_MIN + HATCH_Y_MAX) / 2, -0.27);
    acReelGroup.add(bayWall);
  }

  // Stationary U-shaped steel reel mounting cradle + clock-spring rewind cartridge housing
  for (const sx of [-0.088, 0.088]) {
    const yokeArm = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.012, 0.19, 0.032)),
      galvanizedSteelMat,
    );
    yokeArm.position.set(sx, 0.41, -0.23);
    acReelGroup.add(yokeArm);
  }

  const clockSpringCap = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.068, 0.068, 0.028, 24)),
    brushedStainlessMat,
  );
  clockSpringCap.rotation.z = Math.PI / 2;
  clockSpringCap.position.set(0.094, 0.495, -0.23);
  acReelGroup.add(clockSpringCap);

  // Red vacuum-style auto-rewind push lever right inside lower-left hatch mouth
  const rewindPedal = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.036, 0.028, 0.052)),
    redAccentMat,
  );
  rewindPedal.position.set(-0.082, 0.345, -0.355);
  rewindPedal.rotation.x = 0.22;
  acReelGroup.add(rewindPedal);

  // Twin stainless horizontal guide fairlead rollers inside hatch threshold
  for (const ry of [0.398, 0.452]) {
    const guideRoller = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.14, 12)),
      brushedStainlessMat,
    );
    guideRoller.rotation.z = Math.PI / 2;
    guideRoller.position.set(0, ry, -0.365);
    acReelGroup.add(guideRoller);
  }

  // Internal armored 220V AC feed cable dropping from rotary brush hub straight to ZJW 12V 10A AC Brick
  const reelToBrickPts = [
    new THREE.Vector3(-0.082, 0.495, -0.23),
    new THREE.Vector3(-0.082, 0.32, -0.21),
    new THREE.Vector3(-0.02, 0.22, -0.19),
    new THREE.Vector3(0.04, 0.21, -0.19),
  ];
  const reelToBrickCable = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(reelToBrickPts), 16, 0.009, 8, false)),
    blackWireMat,
  );
  acReelGroup.add(reelToBrickCable);

  // ROTATING INTERNAL REEL SPOOL (spins dynamically as cord pulls out or auto-rewinds!)
  const acReelSpool = new THREE.Group();
  acReelSpool.position.set(0, 0.495, -0.23);

  const spoolAxle = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.18, 16)),
    brushedStainlessMat,
  );
  spoolAxle.rotation.z = Math.PI / 2;
  acReelSpool.add(spoolAxle);

  for (const fx of [-0.072, 0.072]) {
    const flange = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.118, 0.118, 0.012, 32)),
      darkPolymerMat,
    );
    flange.rotation.z = Math.PI / 2;
    flange.position.x = fx;
    acReelSpool.add(flange);

    // Visual spoke stripe on flange so rotation is unmistakably readable when unwinding/rewinding!
    const spoke = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.015, 0.21, 0.016)),
      brushedStainlessMat,
    );
    spoke.position.x = fx;
    acReelSpool.add(spoke);
  }

  // Coiled heavy-duty safety-orange 5m SJT cord wraps wound around the internal spool
  const acCoilWrapGroup = new THREE.Group();
  const coilGeo = trackGeo(new THREE.TorusGeometry(0.086, 0.0125, 10, 32));
  for (let i = 0; i < 6; i++) {
    const wrap = new THREE.Mesh(coilGeo, i % 2 === 0 ? cordOrangeMat : blackWireMat);
    wrap.rotation.y = Math.PI / 2;
    wrap.position.x = -0.052 + i * 0.0208;
    acCoilWrapGroup.add(wrap);
  }
  acReelSpool.add(acCoilWrapGroup);
  acReelGroup.add(acReelSpool);

  // TOP-HINGED WEATHERPROOF REAR HATCH DOOR (must open to pull out the cord!)
  const rearHatchPivot = new THREE.Group();
  rearHatchPivot.position.set(0, HATCH_Y_MAX, -BODY_R);

  // Stainless piano hinge barrel across top of rear hatch
  const rearHingePin = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0085, 0.0085, 0.24, 12)),
    brushedStainlessMat,
  );
  rearHingePin.rotation.z = Math.PI / 2;
  rearHingePin.position.set(0, 0, -0.006);
  rearHatchPivot.add(rearHingePin);

  // Inner container offset back to cylinder center so curved hatch wraps flush against -Z cylinder wall when closed
  const hatchInner = new THREE.Group();
  hatchInner.position.set(0, -HATCH_Y_MAX, BODY_R);
  rearHatchPivot.add(hatchInner);

  const rearHatchDoor = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        BODY_R + 0.005,
        BODY_R + 0.005,
        HATCH_H,
        20,
        1,
        true,
        Math.PI - HATCH_HALF_ARC - 0.01,
        (HATCH_HALF_ARC + 0.01) * 2,
      ),
    ),
    sheetMetalMat,
  );
  rearHatchDoor.position.set(0, (HATCH_Y_MIN + HATCH_Y_MAX) / 2, 0);
  rearHatchDoor.castShadow = true;
  rearHatchDoor.receiveShadow = true;
  hatchInner.add(rearHatchDoor);

  // Curved "220V AC GRID CORD · OPEN HATCH TO PULL" faceplate on outside of rear hatch
  const rearHatchDecal = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        BODY_R + 0.009,
        BODY_R + 0.009,
        0.16,
        20,
        1,
        true,
        Math.PI - HATCH_HALF_ARC + 0.04,
        (HATCH_HALF_ARC - 0.04) * 2,
      ),
    ),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.rearHatchLabel,
        roughness: 0.34,
        metalness: 0.08,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    ),
  );
  rearHatchDecal.position.set(0, 0.515, 0);
  hatchInner.add(rearHatchDecal);

  // Flush bottom stainless pull handle & latch tab on rear hatch
  const hatchPullHandle = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.095, 0.018, 0.026)),
    brushedStainlessMat,
  );
  hatchPullHandle.position.set(0, HATCH_Y_MIN + 0.042, -(BODY_R + 0.018));
  hatchInner.add(hatchPullHandle);

  acReelGroup.add(rearHatchPivot);

  // DYNAMIC EXTENDABLE / RETRACTABLE 5M HEAVY-DUTY AC CORD (56 smooth instanced segments, zero GC!)
  const acCordSegCount = 56;
  const acCordSegGeo = trackGeo(new THREE.CylinderGeometry(0.0095, 0.0095, 1, 8));
  const acCordMesh = new THREE.InstancedMesh(acCordSegGeo, cordOrangeMat, acCordSegCount);
  acCordMesh.frustumCulled = false;
  acCordMesh.castShadow = true;
  acReelGroup.add(acCordMesh);

  // DETAILED MOLDED 3-PRONG GROUNDED AC PLUG (tucks cleanly inside closed hatch when retracted!)
  const acPlugGroup = new THREE.Group();
  acPlugGroup.name = 'ac-plug';

  // Yellow flexible strain-relief collar
  const strainRelief = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.013, 0.017, 0.036, 12)),
    plugYellowMat,
  );
  strainRelief.rotation.x = Math.PI / 2;
  strainRelief.position.set(0, 0, -0.028);
  acPlugGroup.add(strainRelief);

  // Heavy-duty molded rubber plug head
  const plugBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.042, 0.032, 0.056)),
    darkPolymerMat,
  );
  plugBody.position.set(0, 0, 0.018);
  plugBody.castShadow = true;
  acPlugGroup.add(plugBody);

  // Molded finger-grip ring
  const plugCollar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.048, 0.038, 0.012)),
    plugYellowMat,
  );
  plugCollar.position.set(0, 0, 0.042);
  acPlugGroup.add(plugCollar);

  // Two flat brass live/neutral blades + one round brass grounding prong
  for (const bx of [-0.011, 0.011]) {
    const blade = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.003, 0.012, 0.026)),
      brassMat,
    );
    blade.position.set(bx, 0.004, 0.058);
    acPlugGroup.add(blade);
  }
  const groundPin = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0035, 0.0035, 0.028, 10)),
    brassMat,
  );
  groundPin.rotation.x = Math.PI / 2;
  groundPin.position.set(0, -0.008, 0.059);
  acPlugGroup.add(groundPin);

  acPlugGroup.position.set(0, 0.425, -0.365);
  acReelGroup.add(acPlugGroup);

  tagComponent(acReelGroup, 'ac-reel');
  root.add(acReelGroup);
  explodables.push({
    object: acReelGroup,
    basePos: acReelGroup.position.clone(),
    explodeOffset: new THREE.Vector3(0, 0, -0.58),
  });

  // =========================================================================
  // 10. 360° REVOLVING SOLAR PANEL RING & COUNTERBALANCED 50W SOLAR WING
  //     Revolves smoothly 360° around the funnel umbrella on a stainless slew-bearing
  //     collar with rotary slip-ring power transfer + 180° opposite counterweight handle!
  // =========================================================================
  const solarGroup = new THREE.Group();
  solarGroup.name = 'solar';

  const SLEW_Y = 2.31 + EXT;

  // 10A. Stationary Inner Slew-Bearing Track clamped tightly around the upper blue drum neck
  const innerBearingRace = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.382, 0.382, 0.068, 56, 1, true)),
    brushedStainlessMat,
  );
  innerBearingRace.position.set(0, SLEW_Y, 0);
  solarGroup.add(innerBearingRace);

  for (const fy of [-0.032, 0.032]) {
    const raceLip = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.394, 0.008, 10, 56)),
      frameSteelMat,
    );
    raceLip.rotation.x = Math.PI / 2;
    raceLip.position.set(0, SLEW_Y + fy, 0);
    solarGroup.add(raceLip);
  }

  // 12 Machined Stainless Steel Guide Rollers between stationary inner race & outer revolving ring
  const rollerGeo = trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.044, 12));
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12;
    const roller = new THREE.Mesh(rollerGeo, brushedStainlessMat);
    roller.position.set(Math.cos(a) * 0.404, SLEW_Y, Math.sin(a) * 0.404);
    solarGroup.add(roller);
  }

  // Weatherproof Stationary Rotary Slip-Ring Junction Box (aligned to rear-right DC portAngle)
  const slipRingBox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.064, 0.072, 0.056)),
    darkPolymerMat,
  );
  slipRingBox.position.set(
    Math.sin(portAngle) * 0.415,
    SLEW_Y - 0.062,
    Math.cos(portAngle) * 0.415,
  );
  slipRingBox.rotation.y = portAngle;
  solarGroup.add(slipRingBox);

  // 10B. REVOLVING 360° SOLAR ORBIT PIVOT (rotates smoothly around Y axis around the funnel umbrella!)
  const solarOrbitPivot = new THREE.Group();
  solarOrbitPivot.name = 'solar-orbit-pivot';

  const outerSlewRing = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.424, 0.424, 0.058, 56, 1, true)),
    brushedStainlessMat,
  );
  outerSlewRing.position.set(0, SLEW_Y, 0);
  outerSlewRing.castShadow = true;
  solarOrbitPivot.add(outerSlewRing);

  const gearTrackBand = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.431, 0.431, 0.022, 48, 1, true)),
    darkTrimMat,
  );
  gearTrackBand.position.set(0, SLEW_Y, 0);
  solarOrbitPivot.add(gearTrackBand);

  for (const sz of [-0.165, 0.165]) {
    const armPts = [
      new THREE.Vector3(0.422, SLEW_Y, sz),
      new THREE.Vector3(0.68, 2.38 + EXT, sz),
      new THREE.Vector3(0.89, 2.55 + EXT, sz),
      new THREE.Vector3(1.06, 2.86 + EXT, sz),
    ];
    const arm = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(armPts), 22, 0.017, 10, false)),
      frameSteelMat,
    );
    arm.castShadow = true;
    solarOrbitPivot.add(arm);

    const bracePts = [
      new THREE.Vector3(0.422, SLEW_Y - 0.026, sz),
      new THREE.Vector3(0.85, 2.51 + EXT, sz),
    ];
    const brace = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bracePts), 10, 0.011, 8, false)),
      galvanizedSteelMat,
    );
    solarOrbitPivot.add(brace);
  }

  const spreader = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.032, 0.032, 0.40)),
    frameSteelMat,
  );
  spreader.position.set(1.06, 2.86 + EXT, 0);
  solarOrbitPivot.add(spreader);

  const revolvingJumperPts = [
    new THREE.Vector3(1.22, 2.91 + EXT, -0.13),
    new THREE.Vector3(0.90, 2.54 + EXT, -0.15),
    new THREE.Vector3(0.66, 2.36 + EXT, -0.15),
    new THREE.Vector3(0.43, SLEW_Y - 0.01, -0.08),
  ];
  const revolvingJumper = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(revolvingJumperPts), 20, 0.0085, 8, false)),
    conduitMat,
  );
  solarOrbitPivot.add(revolvingJumper);

  const panelPivot = new THREE.Group();
  panelPivot.position.set(1.16, 2.94 + EXT, 0);
  panelPivot.rotation.set(0, 0, 0.42);

  const panelLen = 0.94;
  const panelDepth = 0.66;
  const panelThick = 0.034;

  const frameBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(panelLen, panelThick, panelDepth)),
    brushedStainlessMat,
  );
  frameBody.castShadow = true;
  frameBody.receiveShadow = true;
  panelPivot.add(frameBody);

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

  const sideGuideGeo = trackGeo(new THREE.BoxGeometry(panelLen + 0.02, 0.022, 0.011));
  for (const gz of [-panelDepth / 2 + 0.006, panelDepth / 2 - 0.006]) {
    const guide = new THREE.Mesh(sideGuideGeo, brushedStainlessMat);
    guide.position.set(0, panelThick / 2 + 0.011, gz);
    panelPivot.add(guide);
  }

  const slideLip = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.082, 0.008, 0.44)),
    brushedStainlessMat,
  );
  slideLip.position.set(-panelLen / 2 - 0.036, 0.002, 0);
  slideLip.rotation.z = 0.18;
  panelPivot.add(slideLip);

  const jBox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.11, 0.032, 0.09)),
    rubberMat,
  );
  jBox.position.set(0.10, -panelThick / 2 - 0.016, -0.13);
  panelPivot.add(jBox);

  solarOrbitPivot.add(panelPivot);

  for (const cz of [-0.088, 0.088]) {
    const cwArmPts = [
      new THREE.Vector3(-0.422, SLEW_Y, cz),
      new THREE.Vector3(-0.64, SLEW_Y - 0.015, cz),
      new THREE.Vector3(-0.82, SLEW_Y + 0.005, cz),
    ];
    const cwArm = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cwArmPts), 14, 0.014, 8, false)),
      frameSteelMat,
    );
    cwArm.castShadow = true;
    solarOrbitPivot.add(cwArm);
  }

  const counterweightPod = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.044, 0.044, 0.24, 20)),
    darkTrimMat,
  );
  counterweightPod.rotation.x = Math.PI / 2;
  counterweightPod.position.set(-0.84, SLEW_Y + 0.005, 0);
  counterweightPod.castShadow = true;
  solarOrbitPivot.add(counterweightPod);

  for (const ez of [-0.125, 0.125]) {
    const endCap = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.046, 0.046, 0.014, 20)),
      brushedStainlessMat,
    );
    endCap.rotation.x = Math.PI / 2;
    endCap.position.set(-0.84, SLEW_Y + 0.005, ez);
    solarOrbitPivot.add(endCap);
  }

  const revolveGripPts = [
    new THREE.Vector3(-0.86, SLEW_Y, -0.09),
    new THREE.Vector3(-0.94, SLEW_Y - 0.09, -0.09),
    new THREE.Vector3(-0.94, SLEW_Y - 0.09, 0.09),
    new THREE.Vector3(-0.86, SLEW_Y, 0.09),
  ];
  const revolveGrip = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(revolveGripPts), 18, 0.01, 8, false)),
    brushedStainlessMat,
  );
  solarOrbitPivot.add(revolveGrip);

  const lockLever = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.068, 0.018, 0.022)),
    redAccentMat,
  );
  lockLever.position.set(-0.78, SLEW_Y + 0.056, 0.09);
  lockLever.rotation.z = -0.25;
  solarOrbitPivot.add(lockLever);

  const solarSlideStream = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.018, 0.11, 0.34)),
    waterSurfaceMat,
  );
  solarSlideStream.position.set(0.68, 2.71 + EXT, 0);
  solarSlideStream.rotation.z = -0.32;
  solarSlideStream.visible = false;
  solarOrbitPivot.add(solarSlideStream);

  const solarSlideFlow = createFlowChannel(
    [
      new THREE.Vector3(1.52, 3.13 + EXT, 0.0),
      new THREE.Vector3(1.16, 2.96 + EXT, 0.0),
      new THREE.Vector3(0.75, 2.78 + EXT, 0.0),
      new THREE.Vector3(0.65, 2.72 + EXT, 0.0),
    ],
    14,
    0.013,
    0x38bdf8,
  );
  solarSlideFlow.mesh.visible = false;
  solarOrbitPivot.add(solarSlideFlow.mesh);

  solarGroup.add(solarOrbitPivot);

  tagComponent(solarGroup, 'solar');
  root.add(solarGroup);
  explodables.push({
    object: solarGroup,
    basePos: solarGroup.position.clone(),
    explodeOffset: new THREE.Vector3(0, 0.38, 0),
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
      new THREE.Vector3(0.0, 1.74, 0.0),
      new THREE.Vector3(-0.08, 1.69, 0.0),
      new THREE.Vector3(-0.20, 1.64, 0.08),
      new THREE.Vector3(-0.31, 1.24, 0.04),
      new THREE.Vector3(-BODY_R, TAP_Y, TAP_Z),
    ],
    0.012,
    rawPipeMat,
    'utility-tap',
  );

  // Plumbing Line B: Exact Thesis Potable Sequence -> 20L Blackout Reserve Jug -> Gravity Right Potable Faucet!
  const potablePathPts = makeTube(
    [
      new THREE.Vector3(0.0, 1.74, 0.0),
      new THREE.Vector3(0.06, 1.69, 0.0),
      new THREE.Vector3(-0.04, 1.63, 0.09),
      new THREE.Vector3(0.04, 1.18, 0.16),
      new THREE.Vector3(0.24, 0.32, 0.08),
      new THREE.Vector3(0.24, 0.35, 0.10),
      new THREE.Vector3(0.14, 1.63, 0.09),
      new THREE.Vector3(-0.18, 1.365, 0.12),
      new THREE.Vector3(0.12, 1.365, 0.12),
      new THREE.Vector3(0.27, 1.37, 0.04),
      new THREE.Vector3(0.04, 1.355, 0.04), // Verified <= 5.0 NTU inlet into top of 20L Blackout Reserve Jug!
      new THREE.Vector3(0.20, 0.978, 0.04), // Bottom gravity outlet from 20L Blackout Reserve Jug!
      new THREE.Vector3(BODY_R, TAP_Y, TAP_Z),
    ],
    0.0095,
    potablePipeMat,
    'filters',
  );

  // Stationary Solar PV Conduit dropping cleanly from Rotary Slip-Ring Box down rear-right drum wall into DC Jack
  const sinP = Math.sin(portAngle);
  const cosP = Math.cos(portAngle);
  const solarCablePts = makeTube(
    [
      new THREE.Vector3(sinP * 0.415, SLEW_Y - 0.08, cosP * 0.415),
      new THREE.Vector3(sinP * 0.398, 2.22, cosP * 0.398),
      new THREE.Vector3(sinP * 0.435, 1.82, cosP * 0.435),
      new THREE.Vector3(sinP * (BODY_R + 0.022), 0.455, cosP * (BODY_R + 0.022)),
    ],
    0.01,
    conduitMat,
    'solar',
  );

  // Internal +12V Red Bus
  makeTube(
    [
      new THREE.Vector3(-0.08, 0.40, 0.01),
      new THREE.Vector3(-0.11, 1.50, -0.20),
      new THREE.Vector3(0.04, 1.50, -0.20),
      new THREE.Vector3(0.19, 1.54, -0.10),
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
      new THREE.Vector3(-0.14, 1.49, -0.21),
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

  utilityFlow.mesh.visible = false;
  potableFlow.mesh.visible = false;
  root.add(utilityFlow.mesh, potableFlow.mesh, solarFlow.mesh);

  // --- Rain Falling Across Wide Ø1.56m Funnel Umbrella Mesh AND Onto the Revolving 50W Solar Panel! ---
  const rainCount = 120;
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
    if (i < 72) {
      const ang = Math.random() * Math.PI * 2;
      const rad = Math.sqrt(Math.random()) * 0.75;
      rainData[i * 4 + 0] = Math.cos(ang) * rad;
      rainData[i * 4 + 1] = 2.85 + EXT + Math.random() * 1.4;
      rainData[i * 4 + 2] = Math.sin(ang) * rad;
    } else {
      rainData[i * 4 + 0] = 0.74 + Math.random() * 0.82;
      rainData[i * 4 + 1] = 3.05 + EXT + Math.random() * 1.25;
      rainData[i * 4 + 2] = (Math.random() - 0.5) * 0.60;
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
    dripData[i * 4 + 1] = 1.9 + EXT + Math.random() * 0.5;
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
    'reserve-jug': reserveGroup,
    pump: pumpGroup,
    'smart-control': smartGroup,
    'power-bay': powerGroup,
    'ac-reel': acReelGroup,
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
      rearHatchPivot,
      acReelSpool,
      acCoilWrapGroup,
      acCordMesh,
      acPlugGroup,
      cylinderShellMesh,
      waterConeMesh,
      waterUpperMesh,
      reserveWaterMesh,
      utilityHandle,
      potableHandle,
      utilityStream,
      potableStream,
      solarOrbitPivot,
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
