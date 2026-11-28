import * as THREE from 'three';
import { PowerSourceMode } from '../data/systemData';

export interface ProceduralTextureSet {
  meshColor: THREE.CanvasTexture;
  meshAlpha: THREE.CanvasTexture;
  meshBump: THREE.CanvasTexture;
  solarPanel: THREE.CanvasTexture;
  sheetMetalAlbedo: THREE.CanvasTexture;
  sheetMetalBump: THREE.CanvasTexture;
  drumLabel: THREE.CanvasTexture;
  batteryLabel: THREE.CanvasTexture;
  controllerScreen: THREE.CanvasTexture;
  potableLabel: THREE.CanvasTexture;
  washingLabel: THREE.CanvasTexture;
  frontBannerLabel: THREE.CanvasTexture;
  reserveJugLabel: THREE.CanvasTexture;
  rearHatchLabel: THREE.CanvasTexture;
  lcdDisplay: THREE.CanvasTexture;
  updateLcdDisplay: (params: {
    ntu: number;
    flowLpm: number;
    totalLiters: number;
    powerMode: PowerSourceMode;
    shutoff: boolean;
    filterAlert: boolean;
  }) => void;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function configureTexture(
  tex: THREE.CanvasTexture,
  maxAnisotropy: number,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
) {
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = maxAnisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  // 1. 400-Micron Woven 304 Stainless Fine Debris Mesh (Color + Alpha + Bump)
  const meshSize = 512;
  const meshColorCanvas = document.createElement('canvas');
  const meshAlphaCanvas = document.createElement('canvas');
  const meshBumpCanvas = document.createElement('canvas');
  meshColorCanvas.width = meshAlphaCanvas.width = meshBumpCanvas.width = meshSize;
  meshColorCanvas.height = meshAlphaCanvas.height = meshBumpCanvas.height = meshSize;

  const mcCtx = meshColorCanvas.getContext('2d')!;
  const maCtx = meshAlphaCanvas.getContext('2d')!;
  const mbCtx = meshBumpCanvas.getContext('2d')!;

  mcCtx.fillStyle = '#5a6470';
  mcCtx.fillRect(0, 0, meshSize, meshSize);
  maCtx.fillStyle = '#383838';
  maCtx.fillRect(0, 0, meshSize, meshSize);
  mbCtx.fillStyle = '#202020';
  mbCtx.fillRect(0, 0, meshSize, meshSize);

  const step = 16;
  const wireW = 5;

  for (let i = 0; i < meshSize; i += step) {
    const hGrad = mcCtx.createLinearGradient(0, i, 0, i + wireW);
    hGrad.addColorStop(0, '#9aa5b4');
    hGrad.addColorStop(0.5, '#e2e8f0');
    hGrad.addColorStop(1, '#7c8796');
    mcCtx.fillStyle = hGrad;
    mcCtx.fillRect(0, i, meshSize, wireW);
    maCtx.fillStyle = '#ffffff';
    maCtx.fillRect(0, i, meshSize, wireW);
    mbCtx.fillStyle = '#d4d4d4';
    mbCtx.fillRect(0, i, meshSize, wireW);

    const vGrad = mcCtx.createLinearGradient(i, 0, i + wireW, 0);
    vGrad.addColorStop(0, '#8d99a8');
    vGrad.addColorStop(0.5, '#f1f5f9');
    vGrad.addColorStop(1, '#717d8c');
    mcCtx.fillStyle = vGrad;
    mcCtx.fillRect(i, 0, wireW, meshSize);
    maCtx.fillStyle = '#ffffff';
    maCtx.fillRect(i, 0, wireW, meshSize);
    mbCtx.fillStyle = '#f5f5f5';
    mbCtx.fillRect(i, 0, wireW, meshSize);
  }

  for (let y = 0; y < meshSize; y += step) {
    for (let x = 0; x < meshSize; x += step) {
      if (((x + y) / step) % 2 === 0) {
        mcCtx.fillStyle = '#ffffff';
        mcCtx.fillRect(x + 1, y + 1, wireW - 2, wireW - 2);
        mbCtx.fillStyle = '#ffffff';
        mbCtx.fillRect(x, y, wireW, wireW);
      }
    }
  }

  const meshColor = configureTexture(new THREE.CanvasTexture(meshColorCanvas), maxAnisotropy, true, 10, 10);
  const meshAlpha = configureTexture(new THREE.CanvasTexture(meshAlphaCanvas), maxAnisotropy, false, 10, 10);
  const meshBump = configureTexture(new THREE.CanvasTexture(meshBumpCanvas), maxAnisotropy, false, 10, 10);

  // 2. 50W 18V Monocrystalline Solar PV Cell Array Texture
  const pvCanvas = document.createElement('canvas');
  pvCanvas.width = 1024;
  pvCanvas.height = 680;
  const pvCtx = pvCanvas.getContext('2d')!;
  pvCtx.fillStyle = '#e5ebf2';
  pvCtx.fillRect(0, 0, pvCanvas.width, pvCanvas.height);

  const cols = 6;
  const rows = 4;
  const pad = 20;
  const gap = 8;
  const cellW = (pvCanvas.width - pad * 2 - gap * (cols - 1)) / cols;
  const cellH = (pvCanvas.height - pad * 2 - gap * (rows - 1)) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = pad + c * (cellW + gap);
      const y = pad + r * (cellH + gap);
      const ch = 12;
      const grad = pvCtx.createLinearGradient(x, y, x + cellW, y + cellH);
      grad.addColorStop(0, '#0c1f3d');
      grad.addColorStop(0.5, '#132d57');
      grad.addColorStop(1, '#09172e');
      pvCtx.beginPath();
      pvCtx.moveTo(x + ch, y);
      pvCtx.lineTo(x + cellW - ch, y);
      pvCtx.lineTo(x + cellW, y + ch);
      pvCtx.lineTo(x + cellW, y + cellH - ch);
      pvCtx.lineTo(x + cellW - ch, y + cellH);
      pvCtx.lineTo(x + ch, y + cellH);
      pvCtx.lineTo(x, y + cellH - ch);
      pvCtx.lineTo(x, y + ch);
      pvCtx.closePath();
      pvCtx.fillStyle = grad;
      pvCtx.fill();

      pvCtx.strokeStyle = 'rgba(186, 210, 240, 0.22)';
      pvCtx.lineWidth = 1;
      for (let fy = y + 10; fy < y + cellH - 8; fy += 10) {
        pvCtx.beginPath();
        pvCtx.moveTo(x + 4, fy);
        pvCtx.lineTo(x + cellW - 4, fy);
        pvCtx.stroke();
      }

      pvCtx.fillStyle = 'rgba(215, 228, 244, 0.72)';
      for (const frac of [0.22, 0.5, 0.78]) {
        pvCtx.fillRect(x + cellW * frac - 1.5, y + 2, 3, cellH - 4);
      }
    }
  }
  const solarPanel = configureTexture(new THREE.CanvasTexture(pvCanvas), maxAnisotropy, true);

  // 3. Satin Brushed Powder-Coated Sheet Metal Texture (Thin Metal Dispenser Covers)
  const smCanvas = document.createElement('canvas');
  const smbCanvas = document.createElement('canvas');
  smCanvas.width = smbCanvas.width = 512;
  smCanvas.height = smbCanvas.height = 512;
  const smCtx = smCanvas.getContext('2d')!;
  const smbCtx = smbCanvas.getContext('2d')!;

  const smGrad = smCtx.createLinearGradient(0, 0, 512, 512);
  smGrad.addColorStop(0, '#d6dee8');
  smGrad.addColorStop(0.5, '#e5ebf2');
  smGrad.addColorStop(1, '#cbd4e0');
  smCtx.fillStyle = smGrad;
  smCtx.fillRect(0, 0, 512, 512);

  smbCtx.fillStyle = '#808080';
  smbCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 360; i++) {
    const y = (i / 360) * 512;
    smCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(51,65,85,0.045)';
    smCtx.fillRect(0, y, 512, 1.2);
    smbCtx.fillStyle = i % 2 === 0 ? 'rgba(210,210,210,0.16)' : 'rgba(70,70,70,0.16)';
    smbCtx.fillRect(0, y, 512, 1.2);
  }
  smCtx.strokeStyle = 'rgba(71, 85, 105, 0.24)';
  smCtx.lineWidth = 4;
  smCtx.strokeRect(6, 6, 500, 500);

  const sheetMetalAlbedo = configureTexture(new THREE.CanvasTexture(smCanvas), maxAnisotropy, true);
  const sheetMetalBump = configureTexture(new THREE.CanvasTexture(smbCanvas), maxAnisotropy, false);

  // 4. Drum Technical Spec Band Texture
  const dCanvas = document.createElement('canvas');
  dCanvas.width = 1024;
  dCanvas.height = 256;
  const dCtx = dCanvas.getContext('2d')!;
  dCtx.clearRect(0, 0, 1024, 256);
  dCtx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  dCtx.font = '600 32px "Plus Jakarta Sans", sans-serif';
  dCtx.textAlign = 'center';
  dCtx.fillText('208L RAINWATER HARVESTING DRUM', 512, 114);
  dCtx.fillStyle = 'rgba(226, 232, 240, 0.9)';
  dCtx.font = '500 20px "JetBrains Mono", monospace';
  dCtx.fillText('400µm DEBRIS MESH · 35° FULL-DRAIN V-FUNNEL', 512, 152);
  const drumLabel = configureTexture(new THREE.CanvasTexture(dCanvas), maxAnisotropy, true);

  // 5. 12V Battery Faceplate Texture
  const bCanvas = document.createElement('canvas');
  bCanvas.width = 512;
  bCanvas.height = 256;
  const bCtx = bCanvas.getContext('2d')!;
  bCtx.fillStyle = '#1e293b';
  bCtx.fillRect(0, 0, 512, 256);
  bCtx.fillStyle = '#0ea5e9';
  bCtx.fillRect(28, 30, 456, 8);
  bCtx.fillStyle = '#f8fafc';
  bCtx.font = '700 42px "Plus Jakarta Sans", sans-serif';
  bCtx.fillText('12V DC BATTERY', 32, 104);
  bCtx.fillStyle = '#94a3b8';
  bCtx.font = '600 22px "JetBrains Mono", monospace';
  bCtx.fillText('HYBRID SOLAR-AC BACKUP STORAGE', 32, 146);
  bCtx.fillStyle = '#cbd5e1';
  bCtx.font = '500 18px "JetBrains Mono", monospace';
  bCtx.fillText('10A MAIN FUSE · 5A PUMP FUSE', 32, 204);
  const batteryLabel = configureTexture(new THREE.CanvasTexture(bCanvas), maxAnisotropy, true);

  // 6. Solar Charge Controller Faceplate Texture
  const cCanvas = document.createElement('canvas');
  cCanvas.width = 256;
  cCanvas.height = 192;
  const cCtx = cCanvas.getContext('2d')!;
  cCtx.fillStyle = '#1e293b';
  cCtx.fillRect(0, 0, 256, 192);
  cCtx.fillStyle = '#0f2922';
  cCtx.fillRect(24, 22, 208, 86);
  cCtx.strokeStyle = '#334155';
  cCtx.lineWidth = 3;
  cCtx.strokeRect(24, 22, 208, 86);
  cCtx.fillStyle = '#34d399';
  cCtx.font = '600 30px "JetBrains Mono", monospace';
  cCtx.fillText('12.8V', 38, 64);
  cCtx.font = '500 15px "JetBrains Mono", monospace';
  cCtx.fillText('PV 18V -> 12V', 38, 92);
  cCtx.fillStyle = '#94a3b8';
  cCtx.font = '600 13px "Plus Jakarta Sans", sans-serif';
  cCtx.fillText('12V SOLAR CHARGE CTRL', 28, 142);
  cCtx.fillStyle = '#f59e0b';
  cCtx.fillRect(34, 158, 44, 10);
  cCtx.fillStyle = '#38bdf8';
  cCtx.fillRect(106, 158, 44, 10);
  cCtx.fillStyle = '#10b981';
  cCtx.fillRect(178, 158, 44, 10);
  const controllerScreen = configureTexture(new THREE.CanvasTexture(cCanvas), maxAnisotropy, true);

  // 7A. Waterproof Side Faucet Label Plate — RIGHT: POTABLE WATER (SAFE FOR DRINKING)
  const potCanvas = document.createElement('canvas');
  potCanvas.width = 512;
  potCanvas.height = 256;
  const potCtx = potCanvas.getContext('2d')!;
  potCtx.fillStyle = '#ffffff';
  potCtx.fillRect(0, 0, 512, 256);
  potCtx.fillStyle = '#0369a1';
  potCtx.fillRect(0, 0, 512, 86);
  potCtx.strokeStyle = '#0284c7';
  potCtx.lineWidth = 10;
  potCtx.strokeRect(5, 5, 502, 246);
  potCtx.fillStyle = '#ffffff';
  potCtx.font = '800 44px "Plus Jakarta Sans", sans-serif';
  potCtx.textAlign = 'center';
  potCtx.textBaseline = 'middle';
  potCtx.fillText('POTABLE WATER', 256, 45);
  potCtx.fillStyle = '#0f172a';
  potCtx.font = '700 34px "Plus Jakarta Sans", sans-serif';
  potCtx.fillText('SAFE FOR DRINKING', 256, 142);
  potCtx.fillStyle = '#0369a1';
  potCtx.font = '600 22px "JetBrains Mono", monospace';
  potCtx.fillText('0.01µm UF · ESP32 ≤ 5.0 NTU', 256, 202);
  const potableLabel = configureTexture(new THREE.CanvasTexture(potCanvas), maxAnisotropy, true);

  // 7B. Waterproof Side Faucet Label Plate — LEFT: NOT FOR DRINKING (WASHING HANDS & UTILITY ONLY)
  const washCanvas = document.createElement('canvas');
  washCanvas.width = 512;
  washCanvas.height = 256;
  const washCtx = washCanvas.getContext('2d')!;
  washCtx.fillStyle = '#fffbeb';
  washCtx.fillRect(0, 0, 512, 256);
  washCtx.fillStyle = '#b45309';
  washCtx.fillRect(0, 0, 512, 86);
  washCtx.strokeStyle = '#d97706';
  washCtx.lineWidth = 10;
  washCtx.strokeRect(5, 5, 502, 246);
  washCtx.fillStyle = '#ffffff';
  washCtx.font = '800 38px "Plus Jakarta Sans", sans-serif';
  washCtx.textAlign = 'center';
  washCtx.textBaseline = 'middle';
  washCtx.fillText('NOT FOR DRINKING', 256, 45);
  washCtx.fillStyle = '#0f172a';
  washCtx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  washCtx.fillText('WASHING HANDS &', 256, 130);
  washCtx.fillText('UTILITY ONLY', 256, 168);
  washCtx.fillStyle = '#92400e';
  washCtx.font = '600 20px "JetBrains Mono", monospace';
  washCtx.fillText('NON-POTABLE · 20–50µm PRE-FILTER', 256, 214);
  const washingLabel = configureTexture(new THREE.CanvasTexture(washCanvas), maxAnisotropy, true);

  // 7C. Front Dispenser Directional Signage Plate (below 16x2 LCD on front door)
  const fbCanvas = document.createElement('canvas');
  fbCanvas.width = 1024;
  fbCanvas.height = 220;
  const fbCtx = fbCanvas.getContext('2d')!;
  fbCtx.fillStyle = '#0f172a';
  fbCtx.fillRect(0, 0, 1024, 220);

  // Left half: Amber Non-Potable Washing
  fbCtx.fillStyle = '#b45309';
  fbCtx.fillRect(14, 14, 488, 192);
  fbCtx.fillStyle = '#ffffff';
  fbCtx.font = '800 34px "Plus Jakarta Sans", sans-serif';
  fbCtx.textAlign = 'center';
  fbCtx.textBaseline = 'middle';
  fbCtx.fillText('← NOT FOR DRINKING', 258, 72);
  fbCtx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  fbCtx.fillStyle = '#fef3c7';
  fbCtx.fillText('WASHING HANDS & UTILITY ONLY', 258, 142);

  // Right half: Blue Potable Drinking Water
  fbCtx.fillStyle = '#0369a1';
  fbCtx.fillRect(522, 14, 488, 192);
  fbCtx.fillStyle = '#ffffff';
  fbCtx.font = '800 34px "Plus Jakarta Sans", sans-serif';
  fbCtx.fillText('POTABLE WATER →', 766, 72);
  fbCtx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  fbCtx.fillStyle = '#e0f2fe';
  fbCtx.fillText('SAFE FOR DRINKING (≤ 5.0 NTU)', 766, 142);

  const frontBannerLabel = configureTexture(new THREE.CanvasTexture(fbCanvas), maxAnisotropy, true);

  // 7D. Internal 20L Blackout Safe Drinking Water Reserve Jug Label
  const rjCanvas = document.createElement('canvas');
  rjCanvas.width = 512;
  rjCanvas.height = 192;
  const rjCtx = rjCanvas.getContext('2d')!;
  rjCtx.fillStyle = 'rgba(240, 249, 255, 0.94)';
  rjCtx.fillRect(0, 0, 512, 192);
  rjCtx.fillStyle = '#0369a1';
  rjCtx.fillRect(0, 0, 512, 54);
  rjCtx.fillStyle = '#ffffff';
  rjCtx.font = '800 28px "Plus Jakarta Sans", sans-serif';
  rjCtx.textAlign = 'center';
  rjCtx.textBaseline = 'middle';
  rjCtx.fillText('20L POTABLE RESERVE', 256, 28);
  rjCtx.fillStyle = '#0f172a';
  rjCtx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  rjCtx.fillText('BLACKOUT GRAVITY TANK', 256, 98);
  rjCtx.fillStyle = '#0369a1';
  rjCtx.font = '600 18px "JetBrains Mono", monospace';
  rjCtx.fillText('SAFE DRINKING · 0W POWER-OUT', 256, 146);
  const reserveJugLabel = configureTexture(new THREE.CanvasTexture(rjCanvas), maxAnisotropy, true);

  // 7E. Rear Weatherproof AC Retractable Cord Hatch Plate
  const rhCanvas = document.createElement('canvas');
  rhCanvas.width = 512;
  rhCanvas.height = 256;
  const rhCtx = rhCanvas.getContext('2d')!;
  rhCtx.fillStyle = '#0f172a';
  rhCtx.fillRect(0, 0, 512, 256);
  rhCtx.fillStyle = '#d97706';
  rhCtx.fillRect(0, 0, 512, 74);
  rhCtx.strokeStyle = '#f59e0b';
  rhCtx.lineWidth = 8;
  rhCtx.strokeRect(4, 4, 504, 248);
  rhCtx.fillStyle = '#0f172a';
  rhCtx.font = '800 32px "Plus Jakarta Sans", sans-serif';
  rhCtx.textAlign = 'center';
  rhCtx.textBaseline = 'middle';
  rhCtx.fillText('220V AC GRID CORD', 256, 38);
  rhCtx.fillStyle = '#f8fafc';
  rhCtx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  rhCtx.fillText('OPEN HATCH TO PULL', 256, 134);
  rhCtx.fillStyle = '#fbbf24';
  rhCtx.font = '600 21px "JetBrains Mono", monospace';
  rhCtx.fillText('5M AUTO-REWIND REEL · IP65', 256, 198);
  const rearHatchLabel = configureTexture(new THREE.CanvasTexture(rhCanvas), maxAnisotropy, true);

  // 8. Live 16×2 I2C LCD Display (Flush on Front Thin-Metal Cabinet Door!)
  const lcdCanvas = document.createElement('canvas');
  lcdCanvas.width = 512;
  lcdCanvas.height = 192;
  const lcdCtx = lcdCanvas.getContext('2d')!;
  const lcdDisplay = configureTexture(new THREE.CanvasTexture(lcdCanvas), maxAnisotropy, true);

  const updateLcdDisplay = ({
    ntu,
    flowLpm,
    totalLiters,
    powerMode,
    shutoff,
    filterAlert,
  }: {
    ntu: number;
    flowLpm: number;
    totalLiters: number;
    powerMode: PowerSourceMode;
    shutoff: boolean;
    filterAlert: boolean;
  }) => {
    lcdCtx.fillStyle = '#0f172a';
    lcdCtx.fillRect(0, 0, 512, 192);

    lcdCtx.fillStyle = shutoff ? '#7f1d1d' : '#0b3d2e';
    lcdCtx.fillRect(16, 16, 480, 160);
    lcdCtx.strokeStyle = shutoff ? '#ef4444' : '#10b981';
    lcdCtx.lineWidth = 4;
    lcdCtx.strokeRect(16, 16, 480, 160);

    const line1 = shutoff
      ? `!! ${ntu.toFixed(1)}NTU > 5.0 !!`
      : `NTU:${ntu.toFixed(1).padStart(4, ' ')}  ${flowLpm.toFixed(1)}L/m`;

    const modeTag =
      powerMode === 'ac-grid' ? 'AC' : powerMode === 'battery-only' ? 'BAT' : 'SOL';
    const line2 = shutoff
      ? 'VALVE CLOSED-OFF'
      : filterAlert
        ? `SERV FILTER ${Math.round(totalLiters)}L`
        : `VOL:${Math.round(totalLiters).toString().padStart(4, ' ')}L  [${modeTag}]`;

    lcdCtx.fillStyle = shutoff ? '#fecaca' : '#6ee7b7';
    lcdCtx.font = '700 34px "JetBrains Mono", monospace';
    lcdCtx.textBaseline = 'middle';
    lcdCtx.textAlign = 'left';
    lcdCtx.fillText(line1, 34, 68);
    lcdCtx.fillText(line2, 34, 128);

    lcdDisplay.needsUpdate = true;
  };

  updateLcdDisplay({
    ntu: 1.2,
    flowLpm: 0.0,
    totalLiters: 248,
    powerMode: 'hybrid-solar',
    shutoff: false,
    filterAlert: false,
  });

  // 9. Soft Contact Shadow Radial Texture
  const sCanvas = document.createElement('canvas');
  sCanvas.width = 512;
  sCanvas.height = 512;
  const sCtx = sCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(256, 256, 24, 256, 256, 240);
  sGrad.addColorStop(0, 'rgba(15, 23, 42, 0.44)');
  sGrad.addColorStop(0.55, 'rgba(15, 23, 42, 0.16)');
  sGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 512, 512);
  const contactShadow = configureTexture(new THREE.CanvasTexture(sCanvas), maxAnisotropy, true);

  return {
    meshColor,
    meshAlpha,
    meshBump,
    solarPanel,
    sheetMetalAlbedo,
    sheetMetalBump,
    drumLabel,
    batteryLabel,
    controllerScreen,
    potableLabel,
    washingLabel,
    frontBannerLabel,
    reserveJugLabel,
    rearHatchLabel,
    lcdDisplay,
    updateLcdDisplay,
    contactShadow,
    dispose: () => {
      meshColor.dispose();
      meshAlpha.dispose();
      meshBump.dispose();
      solarPanel.dispose();
      sheetMetalAlbedo.dispose();
      sheetMetalBump.dispose();
      drumLabel.dispose();
      batteryLabel.dispose();
      controllerScreen.dispose();
      potableLabel.dispose();
      washingLabel.dispose();
      frontBannerLabel.dispose();
      reserveJugLabel.dispose();
      rearHatchLabel.dispose();
      lcdDisplay.dispose();
      contactShadow.dispose();
    },
  };
}
