import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CAMERA_PRESETS,
  CameraPresetId,
  ComponentId,
  PowerSourceMode,
} from '../data/systemData';
import { buildSystemModel, FlowChannel } from '../scene/buildSystemModel';
import { createProceduralTextures } from '../scene/textures';

export interface SimulationState {
  exploded: number; // 0 to 1
  xray: boolean;
  coversOpen: boolean;
  utilityTapOpen: boolean;
  potableTapOpen: boolean;
  rainActive: boolean;
  sunlight: number; // 0 to 100
  waterLevel: number; // 0.02 to 0.95
  turbidityNtu: number; // 0.5 to 7.5 (PNSDW shutoff > ntuThreshold)
  ntuThreshold?: number; // Configurable cutoff (default 5.0 NTU)
  powerMode: PowerSourceMode;
  totalLiters: number; // ESP32 cumulative filter life counter (alert >= 1000 L)
  cameraPreset: CameraPresetId;
  cameraRequestNonce: number;
  selectedComponent: ComponentId | null;
}

interface Viewport3DProps {
  simState: SimulationState;
  onSelectComponent: (id: ComponentId | null) => void;
  onWaterLevelStep: (delta: number) => void;
  onFilteredVolumeStep: (litersDelta: number) => void;
}

// Module-scoped reusable helpers (zero GC inside animation loop)
const _dummy = new THREE.Object3D();
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _targetGoal = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _pointer = new THREE.Vector2();

const INTERIOR_COMPONENTS: ReadonlySet<ComponentId> = new Set([
  'filters',
  'pump',
  'smart-control',
  'power-bay',
]);

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function Viewport3D({
  simState,
  onSelectComponent,
  onWaterLevelStep,
  onFilteredVolumeStep,
}: Viewport3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<SimulationState>(simState);
  const onSelectRef = useRef(onSelectComponent);
  const onWaterStepRef = useRef(onWaterLevelStep);
  const onFilteredVolRef = useRef(onFilteredVolumeStep);
  const [contextLost, setContextLost] = useState(false);
  const [hoveredId, setHoveredId] = useState<ComponentId | null>(null);

  stateRef.current = simState;
  onSelectRef.current = onSelectComponent;
  onWaterStepRef.current = onWaterLevelStep;
  onFilteredVolRef.current = onFilteredVolumeStep;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    // --- Renderer ---
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setContextLost(true);
      return;
    }

    const initW = Math.max(container.clientWidth || window.innerWidth, 320);
    const initH = Math.max(container.clientHeight || window.innerHeight - 56, 320);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(initW, initH, false);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // --- Scene & Environment ---
    const scene = new THREE.Scene();
    const bgColor = 0xeef2f6;
    scene.background = new THREE.Color(bgColor);
    scene.fog = new THREE.FogExp2(bgColor, 0.048);

    let envRT: THREE.WebGLRenderTarget | null = null;
    try {
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
      pmremGenerator.dispose();
    } catch {
      // Fallback: 3-point rig still illuminates scene cleanly
    }

    // --- Camera & Controls ---
    const camera = new THREE.PerspectiveCamera(40, initW / initH, 0.1, 45);
    const initialPreset = CAMERA_PRESETS[0];
    camera.position.set(...initialPreset.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialPreset.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.15;
    controls.maxDistance = 9.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.update();

    // --- 3-Point Warm/Cool Studio Lighting Rig ---
    const hemiLight = new THREE.HemisphereLight(0xeef6ff, 0xcbd5e1, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.85);
    keyLight.position.set(4.5, 6.8, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    const d = 3.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.72);
    rimLight.position.set(-4.5, 3.6, -4.0);
    scene.add(rimLight);

    // --- Procedural Textures & Model ---
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createProceduralTextures(maxAniso);
    const model = buildSystemModel(textures, isSoftwareGl);
    scene.add(model.root);

    // --- Architectural Studio Floor & Contact Grounding ---
    const floorGeo = new THREE.PlaneGeometry(28, 28);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xe6ebf0,
      roughness: 0.92,
      metalness: 0.02,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const gridHelper = new THREE.GridHelper(16, 32, 0xcbd5e1, 0xd8e0e8);
    gridHelper.position.y = 0.004;
    scene.add(gridHelper);

    const shadowPlaneGeo = new THREE.PlaneGeometry(1.65, 1.65);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    const standShadow = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    standShadow.rotation.x = -Math.PI / 2;
    standShadow.position.set(0, 0.006, 0);
    scene.add(standShadow);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // --- Camera Preset Transition State ---
    let camTransitionActive = false;
    let lastCameraNonce = stateRef.current.cameraRequestNonce;

    controls.addEventListener('start', () => {
      camTransitionActive = false;
    });

    // --- Raycasting (Hover & Click Selection) ---
    let pointerDownX = 0;
    let pointerDownY = 0;
    let lastHoverTime = 0;

    const findComponentId = (obj: THREE.Object3D | null): ComponentId | null => {
      let cur: THREE.Object3D | null = obj;
      while (cur) {
        if (cur.userData && cur.userData.componentId) {
          return cur.userData.componentId as ComponentId;
        }
        cur = cur.parent;
      }
      return null;
    };

    const pickAtEvent = (ev: PointerEvent): ComponentId | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      _pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObjects(model.interactables, true);
      if (hits.length > 0) {
        const firstId = findComponentId(hits[0].object);
        // When Cutaway is ON and ray hits outer translucent drum first, click through to internal V-funnel
        if (stateRef.current.xray && firstId === 'drum') {
          const funnelHit = hits.find((h) => findComponentId(h.object) === 'funnel');
          if (funnelHit) return 'funnel';
        }
        // When metal door is open & cutaway is ON, allow clicking through translucent side covers into modular bay
        if (stateRef.current.coversOpen && stateRef.current.xray && firstId === 'cabinet') {
          const interiorHit = hits.find((h) => {
            const cid = findComponentId(h.object);
            return cid !== null && INTERIOR_COMPONENTS.has(cid);
          });
          if (interiorHit) return findComponentId(interiorHit.object);
        }
        return firstId;
      }
      return null;
    };

    const onPointerDown = (ev: PointerEvent) => {
      pointerDownX = ev.clientX;
      pointerDownY = ev.clientY;
    };

    const onPointerUp = (ev: PointerEvent) => {
      const dist = Math.hypot(ev.clientX - pointerDownX, ev.clientY - pointerDownY);
      if (dist > 6) return;
      const picked = pickAtEvent(ev);
      onSelectRef.current(picked);
    };

    const onPointerMove = (ev: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverTime < 65) return;
      lastHoverTime = now;
      const picked = pickAtEvent(ev);
      setHoveredId((prev) => (prev === picked ? prev : picked));
      renderer.domElement.style.cursor = picked ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    // --- Resize Observer + Window Resize ---
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w < 10 || h < 10) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);
    handleResize();

    // --- Animation State ---
    let currentExploded = 0;
    let currentDoorAngle = 0;
    let currentWaterLevel = stateRef.current.waterLevel;
    let currentUtilityAngle = 0;
    let currentPotableAngle = 0;
    let appliedXray: boolean | null = null;
    let appliedSideCoverXray: boolean | null = null;
    let lastLcdKey = '';
    let lastTime = performance.now();
    let waterSyncAccumulator = 0;
    let disposed = false;
    let frameId = 0;

    const updateFlowChannel = (ch: FlowChannel, dt: number, speed: number, visible: boolean) => {
      ch.mesh.visible = visible;
      if (!visible) return;
      for (let i = 0; i < ch.count; i++) {
        ch.offsets[i] = (ch.offsets[i] + dt * speed) % 1;
        ch.curve.getPointAt(ch.offsets[i], _vecA);
        _dummy.position.copy(_vecA);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.setScalar(1);
        _dummy.updateMatrix();
        ch.mesh.setMatrixAt(i, _dummy.matrix);
      }
      ch.mesh.instanceMatrix.needsUpdate = true;
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const st = stateRef.current;

      // 1. Trigger camera preset glide when requested
      if (st.cameraRequestNonce !== lastCameraNonce) {
        lastCameraNonce = st.cameraRequestNonce;
        const preset = CAMERA_PRESETS.find((p) => p.id === st.cameraPreset) || CAMERA_PRESETS[0];
        _camGoal.set(...preset.position);
        _targetGoal.set(...preset.target);
        camTransitionActive = true;
      }

      if (camTransitionActive) {
        const lambda = 6.5;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, lambda, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, lambda, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, lambda, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetGoal.x, lambda, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetGoal.y, lambda, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetGoal.z, lambda, dt);

        if (
          camera.position.distanceToSquared(_camGoal) < 0.0005 &&
          controls.target.distanceToSquared(_targetGoal) < 0.0005
        ) {
          camTransitionActive = false;
        }
      }

      // 2. Smooth Exploded View & Hinged Front Sheet-Metal Door Interpolation
      currentExploded = THREE.MathUtils.damp(currentExploded, st.exploded, 7.0, dt);
      for (const entry of model.explodables) {
        _vecB.copy(entry.explodeOffset).multiplyScalar(currentExploded);
        entry.object.position.copy(entry.basePos).add(_vecB);
      }

      const targetDoorAngle = st.coversOpen || currentExploded > 0.12 ? -Math.PI * 0.62 : 0;
      currentDoorAngle = THREE.MathUtils.damp(currentDoorAngle, targetDoorAngle, 7.5, dt);
      model.dynamicParts.frontDoorPivot.rotation.y = currentDoorAngle;

      // 3. Cutaway / X-Ray Material Sync (Drum shell + side sheet-metal covers)
      if (appliedXray !== st.xray) {
        appliedXray = st.xray;
        const drumMat = model.materials.drumShell;
        drumMat.transparent = st.xray;
        drumMat.opacity = st.xray ? 0.3 : 1.0;
        drumMat.depthWrite = !st.xray;
        drumMat.needsUpdate = true;
      }

      const sideCoversTranslucent = st.coversOpen && st.xray;
      if (appliedSideCoverXray !== sideCoversTranslucent) {
        appliedSideCoverXray = sideCoversTranslucent;
        const sideMat = model.materials.sideCover;
        sideMat.transparent = sideCoversTranslucent;
        sideMat.opacity = sideCoversTranslucent ? 0.22 : 1.0;
        sideMat.depthWrite = !sideCoversTranslucent;
        sideMat.needsUpdate = true;
      }

      // 4. V-Funnel Conical Water Level & Valve Handles
      currentWaterLevel = THREE.MathUtils.damp(currentWaterLevel, st.waterLevel, 6, dt);
      const coneFill = THREE.MathUtils.clamp(currentWaterLevel / 0.3, 0.02, 1);
      const upperFill = THREE.MathUtils.clamp((currentWaterLevel - 0.3) / 0.7, 0, 1);

      model.dynamicParts.waterConeMesh.visible = currentWaterLevel > 0.015;
      model.dynamicParts.waterConeMesh.scale.set(coneFill, coneFill, coneFill);

      model.dynamicParts.waterUpperMesh.visible = upperFill > 0.005;
      model.dynamicParts.waterUpperMesh.scale.set(1, Math.max(0.001, upperFill), 1);

      const uTargetAngle = st.utilityTapOpen ? Math.PI / 2 : 0;
      currentUtilityAngle = THREE.MathUtils.damp(currentUtilityAngle, uTargetAngle, 12, dt);
      model.dynamicParts.utilityHandle.rotation.y = currentUtilityAngle;

      const pTargetAngle = st.potableTapOpen ? -Math.PI / 2.2 : 0;
      currentPotableAngle = THREE.MathUtils.damp(currentPotableAngle, pTargetAngle, 12, dt);
      model.dynamicParts.potableHandle.rotation.z = currentPotableAngle;

      // 5. ESP32 Automated NTU Turbidity Shutoff, Solenoid Indicator & Live 16×2 LCD
      const hasWater = st.waterLevel > 0.025;
      const ntuLimit = st.ntuThreshold ?? 5.0;
      const turbidityShutoff = st.turbidityNtu > ntuLimit;
      const utilityFlowing = st.utilityTapOpen && hasWater;
      const potableFlowing = st.potableTapOpen && hasWater && !turbidityShutoff;
      const flowLpm = potableFlowing ? 4.1 : 0.0;
      const filterAlert = st.totalLiters >= 1000;

      // Update 12V N/C Solenoid Valve status LED
      const solMat = model.materials.solenoidIndicator;
      if (turbidityShutoff) {
        solMat.color.setHex(0xef4444);
        solMat.emissive.setHex(0xef4444);
        solMat.emissiveIntensity = 1.6;
      } else if (potableFlowing) {
        solMat.color.setHex(0x10b981);
        solMat.emissive.setHex(0x10b981);
        solMat.emissiveIntensity = 1.3;
      } else {
        solMat.color.setHex(0x64748b);
        solMat.emissive.setHex(0x334155);
        solMat.emissiveIntensity = 0.2;
      }

      // Redraw 16×2 I2C LCD CanvasTexture only when displayed values change
      const lcdKey = `${st.turbidityNtu.toFixed(1)}|${flowLpm.toFixed(1)}|${Math.round(
        st.totalLiters,
      )}|${st.powerMode}|${turbidityShutoff}|${filterAlert}`;
      if (lcdKey !== lastLcdKey) {
        lastLcdKey = lcdKey;
        textures.updateLcdDisplay({
          ntu: st.turbidityNtu,
          flowLpm,
          totalLiters: st.totalLiters,
          powerMode: st.powerMode,
          shutoff: turbidityShutoff,
          filterAlert,
        });
      }

      model.dynamicParts.utilityStream.visible = utilityFlowing;
      model.dynamicParts.potableStream.visible = potableFlowing;
      if (utilityFlowing) {
        const pulse = 0.92 + Math.sin(now * 0.025) * 0.08;
        model.dynamicParts.utilityStream.scale.set(pulse, 1, pulse);
      }
      if (potableFlowing) {
        const pulse = 0.92 + Math.cos(now * 0.032) * 0.08;
        model.dynamicParts.potableStream.scale.set(pulse, 1, pulse);
        const buzz = Math.sin(now * 0.09) * 0.0018;
        model.dynamicParts.pumpGroup.position.x += buzz;
      }

      // 6. Animated Pipe & Solar Flow Particles
      const hidePipes = currentExploded > 0.2;
      updateFlowChannel(model.dynamicParts.utilityFlow, dt, 0.35, utilityFlowing && !hidePipes);
      updateFlowChannel(model.dynamicParts.potableFlow, dt, 0.42, potableFlowing && !hidePipes);
      const solarCharging = st.powerMode === 'hybrid-solar' && st.sunlight > 8;
      updateFlowChannel(
        model.dynamicParts.solarFlow,
        dt,
        0.18 + (st.sunlight / 100) * 0.38,
        solarCharging && !hidePipes,
      );

      // 7. Rain Test: Direct Rainfall into Wide-Open 400µm Mesh + Runoff Sliding Off Tilted 50W Solar Panel
      const rainOn = st.rainActive;
      model.dynamicParts.rainMesh.visible = rainOn;
      model.dynamicParts.dripMesh.visible = rainOn;
      model.dynamicParts.solarSlideStream.visible = rainOn && currentExploded < 0.15;
      updateFlowChannel(
        model.dynamicParts.solarSlideFlow,
        dt,
        0.58,
        rainOn && currentExploded < 0.15,
      );
      if (rainOn) {
        const rData = model.dynamicParts.rainData;
        const rCount = model.dynamicParts.rainMesh.count;
        const meshY = 2.50 + currentExploded * 0.72;
        for (let i = 0; i < rCount; i++) {
          const rx = rData[i * 4 + 0];
          const hitY =
            i < 60
              ? meshY
              : 2.58 + Math.max(0, rx - 0.395) * 0.445 + currentExploded * 0.22;
          rData[i * 4 + 1] -= rData[i * 4 + 3] * dt;
          if (rData[i * 4 + 1] < hitY) {
            rData[i * 4 + 1] = hitY + 1.1 + Math.random() * 0.45;
          }
          _dummy.position.set(rx, rData[i * 4 + 1], rData[i * 4 + 2]);
          _dummy.rotation.set(0, 0, 0);
          _dummy.scale.setScalar(1);
          _dummy.updateMatrix();
          model.dynamicParts.rainMesh.setMatrixAt(i, _dummy.matrix);
        }
        model.dynamicParts.rainMesh.instanceMatrix.needsUpdate = true;

        if (model.dynamicParts.solarSlideStream.visible) {
          const pulse = 0.88 + Math.sin(now * 0.03) * 0.12;
          model.dynamicParts.solarSlideStream.scale.set(pulse, 1, 1);
        }

        const dData = model.dynamicParts.dripData;
        const dCount = model.dynamicParts.dripMesh.count;
        const topDripY = 2.40 + currentExploded * 0.35;
        const floorDripY = 1.48 + st.waterLevel * 0.78 + currentExploded * 0.35;
        for (let i = 0; i < dCount; i++) {
          dData[i * 4 + 1] -= dData[i * 4 + 3] * dt;
          if (dData[i * 4 + 1] < floorDripY) {
            dData[i * 4 + 1] = topDripY;
          }
          _dummy.position.set(dData[i * 4 + 0], dData[i * 4 + 1], dData[i * 4 + 2]);
          _dummy.rotation.set(0, 0, 0);
          _dummy.scale.setScalar(1);
          _dummy.updateMatrix();
          model.dynamicParts.dripMesh.setMatrixAt(i, _dummy.matrix);
        }
        model.dynamicParts.dripMesh.instanceMatrix.needsUpdate = true;

        model.dynamicParts.leavesGroup.rotation.y = Math.sin(now * 0.008) * 0.015;
      }

      waterSyncAccumulator += dt;
      if (waterSyncAccumulator >= 0.25) {
        let deltaWater = 0;
        if (rainOn) deltaWater += 0.014;
        if (utilityFlowing) deltaWater -= 0.01;
        if (potableFlowing) {
          deltaWater -= 0.008;
          onFilteredVolRef.current(0.25);
        }
        if (Math.abs(deltaWater) > 0.0001) {
          onWaterStepRef.current(deltaWater);
        }
        waterSyncAccumulator = 0;
      }

      keyLight.intensity = 1.3 + (st.sunlight / 100) * 0.7;

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      model.dispose();
      textures.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      shadowPlaneGeo.dispose();
      shadowPlaneMat.dispose();
      if (envRT) envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (contextLost) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-[#eef2f6] p-8 text-center">
        <div className="max-w-md bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-2">
            3D Viewport Unavailable
          </h2>
          <p className="text-sm text-slate-600">
            WebGL rendering was interrupted on this device. Switch to the 2D Blueprint tab to inspect the full hydraulic and ESP32 schematic.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 w-full h-full select-none">
      {/* Isolated WebGL Canvas Mount */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Subtle Hover Component Label (non-blocking, below top-left title) */}
      {hoveredId && (
        <div className="pointer-events-none absolute top-24 left-6 z-20 px-2.5 py-1 rounded-md border border-slate-200 bg-white/95 text-xs font-medium text-slate-800 shadow-xs">
          Inspect: {hoveredId.replace('-', ' ')}
        </div>
      )}
    </div>
  );
}
