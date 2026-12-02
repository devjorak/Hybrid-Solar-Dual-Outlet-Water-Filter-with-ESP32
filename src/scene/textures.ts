import * as THREE from 'three';

export interface ProceduralTextureSet {
  solarPanel: THREE.CanvasTexture;
  motoliteLabel: THREE.CanvasTexture;
  sccFace: THREE.CanvasTexture;
  ufMembraneLabel: THREE.CanvasTexture;
  rawTankLabel: THREE.CanvasTexture;
  cleanTankLabel: THREE.CanvasTexture;
  nonPotableSign: THREE.CanvasTexture;
  powerBoxDoor: THREE.CanvasTexture;
  meshColor: THREE.CanvasTexture;
  meshAlpha: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  lcdTexture: THREE.CanvasTexture;
  updateLcd: (line1: string, line2: string, alert: boolean) => void;
  dispose: () => void;
}

function createSolarTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0c1b36';
  ctx.fillRect(0, 0, 512, 512);

  const cols = 6;
  const rows = 6;
  const pad = 12;
  const cellW = (512 - pad * 2) / cols;
  const cellH = (512 - pad * 2) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = pad + c * cellW;
      const y = pad + r * cellH;
      const grad = ctx.createLinearGradient(x, y, x + cellW, y + cellH);
      grad.addColorStop(0, '#10254b');
      grad.addColorStop(0.5, '#173262');
      grad.addColorStop(1, '#0d1f3f');
      ctx.fillStyle = grad;
      ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);

      ctx.fillStyle = '#d9e3f0';
      const cut = 7;
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 2);
      ctx.lineTo(x + 2 + cut, y + 2);
      ctx.lineTo(x + 2, y + 2 + cut);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(x + cellW - 2, y + 2);
      ctx.lineTo(x + cellW - 2 - cut, y + 2);
      ctx.lineTo(x + cellW - 2, y + 2 + cut);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(205, 224, 248, 0.28)';
      ctx.lineWidth = 1;
      for (let f = 1; f < 5; f++) {
        const fy = y + (cellH / 5) * f;
        ctx.beginPath();
        ctx.moveTo(x + 3, fy);
        ctx.lineTo(x + cellW - 3, fy);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(226, 236, 248, 0.72)';
      ctx.fillRect(x + cellW * 0.3, y + 2, 2, cellH - 4);
      ctx.fillRect(x + cellW * 0.7, y + 2, 2, cellH - 4);
    }
  }

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(pad, pad, 512 - pad * 2, 512 - pad * 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createMotoliteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#181a1f';
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = '#facc15';
  ctx.fillRect(24, 28, 464, 72);
  ctx.fillStyle = '#111827';
  ctx.font = '900 44px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MOTOLITE', 256, 65);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText('DM12-12  ·  12V 12AH', 256, 138);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SEALED RECHARGEABLE VRLA BATTERY', 256, 176);

  ctx.fillStyle = '#facc15';
  ctx.fillRect(24, 212, 464, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSccFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f97316';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#1e242c';
  ctx.fillRect(20, 20, 216, 216);

  ctx.fillStyle = '#94a890';
  ctx.fillRect(42, 42, 172, 68);
  ctx.fillStyle = '#101914';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('12.8V', 128, 76);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SOLAR CHARGE CTRL 12V', 128, 132);

  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = '#334155';
    ctx.fillRect(46 + i * 60, 158, 44, 28);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.strokeRect(46 + i * 60, 158, 44, 28);
  }

  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(62, 210, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(128, 210, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(194, 210, 6, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createUfMembraneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 145, 512, 220);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 42px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('UF MEMBRANE', 256, 224);

  ctx.fillStyle = '#e0f2fe';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText('0.01 MICRON · STAGE 5', 256, 286);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTankLabelTexture(
  tag: string,
  title: string,
  subtitle: string,
  accent: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 220;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 512, 220);

  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 512, 46);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tag, 256, 24);

  ctx.fillStyle = '#0f172a';
  ctx.font = '800 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(title, 256, 102);

  ctx.fillStyle = '#475569';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subtitle, 256, 152);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 504, 212);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNonPotableSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(0, 0, 512, 160);

  ctx.fillStyle = '#b45309';
  ctx.fillRect(0, 0, 512, 48);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('NON-POTABLE DOMESTIC WATER', 256, 25);

  ctx.fillStyle = '#78350f';
  ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('DO NOT DRINK OR USE FOR COOKING', 256, 86);

  ctx.fillStyle = '#92400e';
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('FLUSHING · LAUNDRY · BATHING · CLEANING', 256, 126);

  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 506, 154);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Matches the lightning-bolt bottom-right power bay drawn in the user's pencil sketch! */
function createPowerBoxDoorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 12;
  ctx.strokeRect(14, 14, 484, 484);

  // Bold High-Contrast Lightning Bolt Emblem (from pencil sketch!)
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(286, 86);
  ctx.lineTo(176, 260);
  ctx.lineTo(256, 260);
  ctx.lineTo(220, 396);
  ctx.lineTo(344, 212);
  ctx.lineTo(262, 212);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 26px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HYBRID 12V POWER BAY', 256, 440);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 17px "JetBrains Mono", monospace';
  ctx.fillText('MOTOLITE · SCC · ZJW AC', 256, 474);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMeshTextures(): { color: THREE.CanvasTexture; alpha: THREE.CanvasTexture } {
  const size = 256;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const cCtx = colCanvas.getContext('2d')!;

  const alpCanvas = document.createElement('canvas');
  alpCanvas.width = size;
  alpCanvas.height = size;
  const aCtx = alpCanvas.getContext('2d')!;

  cCtx.fillStyle = '#94a3b8';
  cCtx.fillRect(0, 0, size, size);
  aCtx.fillStyle = '#202020';
  aCtx.fillRect(0, 0, size, size);

  const step = 12;
  cCtx.strokeStyle = '#e2e8f0';
  cCtx.lineWidth = 3;
  aCtx.strokeStyle = '#ffffff';
  aCtx.lineWidth = 4;

  for (let i = 0; i <= size; i += step) {
    cCtx.beginPath();
    cCtx.moveTo(i, 0);
    cCtx.lineTo(i, size);
    cCtx.stroke();
    cCtx.beginPath();
    cCtx.moveTo(0, i);
    cCtx.lineTo(size, i);
    cCtx.stroke();

    aCtx.beginPath();
    aCtx.moveTo(i, 0);
    aCtx.lineTo(i, size);
    aCtx.stroke();
    aCtx.beginPath();
    aCtx.moveTo(0, i);
    aCtx.lineTo(size, i);
    aCtx.stroke();
  }

  const color = new THREE.CanvasTexture(colCanvas);
  color.colorSpace = THREE.SRGBColorSpace;
  color.wrapS = color.wrapT = THREE.RepeatWrapping;
  color.repeat.set(3, 3);

  const alpha = new THREE.CanvasTexture(alpCanvas);
  alpha.wrapS = alpha.wrapT = THREE.RepeatWrapping;
  alpha.repeat.set(3, 3);

  return { color, alpha };
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 240);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.34)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.14)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  return new THREE.CanvasTexture(canvas);
}

export function createProceduralTextures(): ProceduralTextureSet {
  const solarPanel = createSolarTexture();
  const motoliteLabel = createMotoliteTexture();
  const sccFace = createSccFaceTexture();
  const ufMembraneLabel = createUfMembraneTexture();
  const rawTankLabel = createTankLabelTexture(
    'TANK 1 · TOP TIER',
    '45L RAW RAINWATER',
    'GRAVITY FEED TO STAGE 1',
    '#0284c7'
  );
  const cleanTankLabel = createTankLabelTexture(
    'TANK 2 · BOTTOM TIER',
    '45L FILTERED STORAGE',
    'VERIFIED ≤ 5.0 NTU · NON-POTABLE',
    '#0f766e'
  );
  const nonPotableSign = createNonPotableSignTexture();
  const powerBoxDoor = createPowerBoxDoorTexture();
  const { color: meshColor, alpha: meshAlpha } = createMeshTextures();
  const contactShadow = createContactShadowTexture();

  const lcdCanvas = document.createElement('canvas');
  lcdCanvas.width = 512;
  lcdCanvas.height = 176;
  const lcdCtx = lcdCanvas.getContext('2d')!;
  const lcdTexture = new THREE.CanvasTexture(lcdCanvas);
  lcdTexture.colorSpace = THREE.SRGBColorSpace;

  const updateLcd = (line1: string, line2: string, alert: boolean) => {
    lcdCtx.fillStyle = alert ? '#7f1d1d' : '#0b4fa3';
    lcdCtx.fillRect(0, 0, 512, 176);

    lcdCtx.fillStyle = alert ? 'rgba(255,255,255,0.06)' : 'rgba(186, 230, 253, 0.08)';
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 16; col++) {
        lcdCtx.fillRect(18 + col * 30, 22 + row * 72, 24, 56);
      }
    }

    lcdCtx.strokeStyle = '#0f172a';
    lcdCtx.lineWidth = 10;
    lcdCtx.strokeRect(5, 5, 502, 166);

    lcdCtx.fillStyle = '#f0f9ff';
    lcdCtx.font = '700 32px "JetBrains Mono", monospace';
    lcdCtx.textAlign = 'left';
    lcdCtx.textBaseline = 'middle';
    lcdCtx.fillText(line1.slice(0, 16).padEnd(16, ' '), 20, 54);
    lcdCtx.fillText(line2.slice(0, 16).padEnd(16, ' '), 20, 124);

    lcdTexture.needsUpdate = true;
  };

  updateLcd('NTU:1.8  Q:2.4L', 'REM:842L  VAL:ON', false);

  return {
    solarPanel,
    motoliteLabel,
    sccFace,
    ufMembraneLabel,
    rawTankLabel,
    cleanTankLabel,
    nonPotableSign,
    powerBoxDoor,
    meshColor,
    meshAlpha,
    contactShadow,
    lcdTexture,
    updateLcd,
    dispose: () => {
      solarPanel.dispose();
      motoliteLabel.dispose();
      sccFace.dispose();
      ufMembraneLabel.dispose();
      rawTankLabel.dispose();
      cleanTankLabel.dispose();
      nonPotableSign.dispose();
      powerBoxDoor.dispose();
      meshColor.dispose();
      meshAlpha.dispose();
      contactShadow.dispose();
      lcdTexture.dispose();
    },
  };
}
