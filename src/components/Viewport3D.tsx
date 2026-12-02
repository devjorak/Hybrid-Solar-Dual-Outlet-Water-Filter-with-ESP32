import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CAMERA_PRESETS, CameraPresetId, ComponentId } from '../data/systemData';
import { createProceduralTextures } from '../scene/textures';
import { AnimatedAssemblyRefs, buildRainwaterSystem } from '../scene/buildSystemModel';

export interface SimulationState {
  rawLevel: number; // 0..1 (Top-Left 45L Tank 1)
  cleanLevel: number; // 0..1 (Bottom-Left 45L Tank 2)
  rainActive: boolean;
  filtrationActive: boolean; // SEAFLO Pump + 5-Stage Filtration -> Bottom Tank 2
  utilityTapOpen: boolean; // External gravity bucket tap on Tank 2
  doorsOpen: boolean; // Swings open Middle Filtration Door, Power Box ⚡ Door & IP65 Lid
  exploded: boolean;
  xray: boolean;
  turbidityNtu: number;
  powerMode: 'solar' | 'battery' | 'ac';
  totalLiters: number; // Cumulative toward 1,000 L filter limit
  batteryPct: number;
}

interface Viewport3DProps {
  sim: SimulationState;
  cameraPreset: CameraPresetId;
  cameraTrigger: number;
  selectedComponent: ComponentId | null;
  onSelectComponent: (id: ComponentId | null) => void;
}

export const Viewport3D: React.FC<Viewport3DProps> = ({
  sim,
  cameraPreset,
  cameraTrigger,
  selectedComponent,
  onSelectComponent,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const simRef = useRef(sim);
  simRef.current = sim;
  const selectedRef = useRef<ComponentId | null>(selectedComponent);
  selectedRef.current = selectedComponent;

  const cameraAnimRef = useRef<{
    active: boolean;
    targetPos: THREE.Vector3;
    targetLook: THREE.Vector3;
  }>({
    active: false,
    targetPos: new THREE.Vector3(...CAMERA_PRESETS.overview.position),
    targetLook: new THREE.Vector3(...CAMERA_PRESETS.overview.target),
  });

  useEffect(() => {
    const preset = CAMERA_PRESETS[cameraPreset];
    if (!preset) return;
    cameraAnimRef.current = {
      active: true,
      targetPos: new THREE.Vector3(...preset.position),
      targetLook: new THREE.Vector3(...preset.target),
    };
  }, [cameraPreset, cameraTrigger]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#eaeef4');

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.08, 45);
    camera.position.set(...CAMERA_PRESETS.overview.position);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.minDistance = 0.85;
    controls.maxDistance = 6.8;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.target.set(...CAMERA_PRESETS.overview.target);
    controls.update();

    const stopCamAnim = () => {
      cameraAnimRef.current.active = false;
    };
    controls.addEventListener('start', stopCamAnim);

    const hemi = new THREE.HemisphereLight('#ffffff', '#94a3b8', 0.96);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fffbf5', 1.48);
    keyLight.position.set(3.4, 5.6, 3.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 18;
    const d = 3.0;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#dbeafe', 0.56);
    fillLight.position.set(-3.2, 2.8, -2.4);
    scene.add(fillLight);

    const grid = new THREE.GridHelper(7, 28, '#cbd5e1', '#dde3ec');
    grid.position.y = 0.001;
    scene.add(grid);

    const floorMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.ShadowMaterial({ opacity: 0.14 })
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const textures = createProceduralTextures();
    const assembly: AnimatedAssemblyRefs = buildRainwaterSystem(textures);
    scene.add(assembly.root);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(assembly.hitMeshes, false);
      if (hits.length > 0) {
        const compId = hits[0].object.userData.componentId as ComponentId | undefined;
        if (compId) {
          onSelectComponent(compId);
          return;
        }
      }
      onSelectComponent(null);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(100, entry.contentRect.width);
      const h = Math.max(100, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const dummyObj = new THREE.Object3D();
    const tempVec = new THREE.Vector3();
    let explodeFactor = 0;
    let doorProgress = 0;
    let lastLcdKey = '';
    let clockTime = 0;
    let lastFrameTime = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.max(0, Math.min(0.05, (now - lastFrameTime) / 1000));
      lastFrameTime = now;
      clockTime += dt;

      const s = simRef.current;
      const isTurbidAlert = s.turbidityNtu > 5.0;
      const pumpFlowing = s.filtrationActive && !isTurbidAlert && s.rawLevel > 0.04;
      const filterRem = Math.max(0, Math.round(1000 - s.totalLiters));

      // 1. Camera preset transition
      if (cameraAnimRef.current.active) {
        camera.position.lerp(cameraAnimRef.current.targetPos, Math.min(1, dt * 6));
        controls.target.lerp(cameraAnimRef.current.targetLook, Math.min(1, dt * 6));
        if (
          camera.position.distanceTo(cameraAnimRef.current.targetPos) < 0.015 &&
          controls.target.distanceTo(cameraAnimRef.current.targetLook) < 0.015
        ) {
          cameraAnimRef.current.active = false;
        }
      }
      controls.update();

      // 2. Exploded assembly offsets
      const targetExplode = s.exploded ? 1 : 0;
      explodeFactor += (targetExplode - explodeFactor) * Math.min(1, dt * 6);
      assembly.componentGroups.forEach((group, id) => {
        const base = assembly.basePositions.get(id)!;
        const off = assembly.explodeOffsets.get(id)!;
        group.position.set(
          base.x + off.x * explodeFactor,
          base.y + off.y * explodeFactor,
          base.z + off.z * explodeFactor
        );
      });

      // 3. Weatherproof Middle Cabinet Door, Bottom-Right ⚡ Power Door & IP65 Cover Swing
      const targetDoors = s.doorsOpen || s.exploded ? 1 : 0;
      doorProgress += (targetDoors - doorProgress) * Math.min(1, dt * 6.5);
      assembly.midDoorPivot.rotation.y = -Math.PI * 0.7 * doorProgress;
      assembly.powerDoorPivot.rotation.y = Math.PI * 0.72 * doorProgress;
      assembly.ip65LidPivot.rotation.y = -Math.PI * 0.56 * doorProgress;

      // 4. X-Ray transparency for Cabinet Shells (supports both single and multi-material meshes) & Barrels
      const cabOpacityTarget = s.xray ? 0.16 : 1.0;
      for (let i = 0; i < assembly.cabinetShellMeshes.length; i++) {
        const matOrArr = assembly.cabinetShellMeshes[i].material;
        const mats = Array.isArray(matOrArr) ? matOrArr : [matOrArr];
        for (let k = 0; k < mats.length; k++) {
          const m = mats[k] as THREE.MeshStandardMaterial;
          if (m.transparent) {
            m.opacity += (cabOpacityTarget - m.opacity) * Math.min(1, dt * 8);
            m.depthWrite = m.opacity > 0.85;
          }
        }
      }

      const rawShellMat = assembly.rawBarrelShell.material as THREE.MeshPhysicalMaterial;
      const cleanShellMat = assembly.cleanBarrelShell.material as THREE.MeshPhysicalMaterial;
      const barrelOpacityTarget = s.xray ? 0.34 : 0.92;
      rawShellMat.opacity += (barrelOpacityTarget - rawShellMat.opacity) * Math.min(1, dt * 8);
      cleanShellMat.opacity += (barrelOpacityTarget - cleanShellMat.opacity) * Math.min(1, dt * 8);

      // 5. Two 45L Barrel Water Levels (Top-Left Tank 1 on elevated cradle at y=1.530, Bottom-Left Tank 2 at y=0.123)
      const maxWaterH = 0.41;
      const rawH = Math.max(0.02, s.rawLevel * maxWaterH);
      assembly.rawWaterMesh.scale.y = rawH;
      assembly.rawWaterMesh.position.y = 1.53 + rawH / 2;

      const cleanH = Math.max(0.02, s.cleanLevel * maxWaterH);
      assembly.cleanWaterMesh.scale.y = cleanH;
      assembly.cleanWaterMesh.position.y = 0.123 + cleanH / 2;

      // 6. Solenoid Valve LED & External Bucket Tap Stream
      if (isTurbidAlert) {
        assembly.solenoidLedMat.color.set('#ef4444');
        assembly.solenoidLedMat.emissive.set('#ef4444');
      } else if (pumpFlowing) {
        assembly.solenoidLedMat.color.set('#22c55e');
        assembly.solenoidLedMat.emissive.set('#22c55e');
      } else {
        assembly.solenoidLedMat.color.set('#f59e0b');
        assembly.solenoidLedMat.emissive.set('#f59e0b');
      }
      assembly.utilityStream.visible = s.utilityTapOpen && s.cleanLevel > 0.03;

      // 7. PE Tubing Flow Pulses
      const curves = assembly.flowCurves;
      const particles = assembly.flowParticles;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!pumpFlowing || curves.length === 0) {
          p.visible = false;
          continue;
        }
        p.visible = true;
        const curveIdx = i % curves.length;
        const rawPhase = (clockTime * 0.62 + i * 0.23) % 1;
        const phase = Math.min(0.9999, Math.max(0, rawPhase < 0 ? rawPhase + 1 : rawPhase));
        curves[curveIdx].getPointAt(phase, tempVec);
        p.position.copy(tempVec);
      }

      // 8. Raindrops falling into Open Blue Tarp Catcher
      assembly.rainDrops.visible = s.rainActive;
      if (s.rainActive) {
        for (let i = 0; i < assembly.rainData.length; i++) {
          const r = assembly.rainData[i];
          r.y -= r.speed * dt;
          if (r.y < 2.26) {
            r.y = 3.22 + (i % 5) * 0.08;
          }
          dummyObj.position.set(r.x, r.y, r.z);
          dummyObj.rotation.set(0, 0, 0.06);
          dummyObj.updateMatrix();
          assembly.rainDrops.setMatrixAt(i, dummyObj.matrix);
        }
        assembly.rainDrops.instanceMatrix.needsUpdate = true;
      }

      // 9. Live 16×2 I2C LCD Texture
      const flowLpm = pumpFlowing ? '2.4' : '0.0';
      const line1 = `NTU:${s.turbidityNtu.toFixed(1).padEnd(4)} Q:${flowLpm}L`;
      const line2 = isTurbidAlert
        ? 'ALERT:>5NTU SHUT'
        : filterRem <= 50
          ? `MAINT! REM:${String(filterRem).padStart(3)}L`
          : `REM:${String(filterRem).padStart(4)}L ${pumpFlowing ? 'ON ' : 'RDY'}`;
      const lcdKey = `${line1}|${line2}|${isTurbidAlert}`;
      if (lcdKey !== lastLcdKey) {
        lastLcdKey = lcdKey;
        assembly.textures.updateLcd(line1, line2, isTurbidAlert);
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', stopCamAnim);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      assembly.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onSelectComponent]);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full cursor-grab active:cursor-grabbing select-none"
      aria-label="Interactive 3D 3-Tier Rainwater Collector with Blue Tarp Funnel and Separate Solar Stand"
    />
  );
};
