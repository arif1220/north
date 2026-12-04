import * as THREE from 'three';

export interface FinishPalette {
  id: string;
  label: string;
  swatchHex: string;
  fabricHex: string;
  woodHex: string;
  stoneHex: string;
  accentMetalHex: string;
}

export const FINISH_PALETTES: FinishPalette[] = [
  {
    id: 'oatmeal',
    label: 'Oatmeal Boucle & Oak',
    swatchHex: '#E6DEC8',
    fabricHex: '#E5DCCB',
    woodHex: '#8C6843',
    stoneHex: '#F3F0EA',
    accentMetalHex: '#C5A059'
  },
  {
    id: 'stone',
    label: 'Warm Stone & Walnut',
    swatchHex: '#A79E92',
    fabricHex: '#A9A094',
    woodHex: '#593F2B',
    stoneHex: '#EAE5DD',
    accentMetalHex: '#B68E4C'
  },
  {
    id: 'champagne',
    label: 'Champagne Velvet & Brass',
    swatchHex: '#CBB89D',
    fabricHex: '#CDB89B',
    woodHex: '#463325',
    stoneHex: '#F6F2EB',
    accentMetalHex: '#D0AE67'
  },
  {
    id: 'espresso',
    label: 'Espresso & Charcoal',
    swatchHex: '#4B443E',
    fabricHex: '#5A534D',
    woodHex: '#3B281B',
    stoneHex: '#DFDAD2',
    accentMetalHex: '#9C8253'
  }
];

function createCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

// Deterministic pseudo-random helper so procedural textures look organic and crisp
function hash2d(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function createBoucleFabricTexture(hexColor: string, maxAniso = 4): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256);
  ctx.fillStyle = hexColor;
  ctx.fillRect(0, 0, 256, 256);

  // Fine cross-woven warp & weft boucle threads
  for (let y = 0; y < 256; y += 2) {
    const shade = hash2d(y) > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(40,32,22,0.06)';
    ctx.fillStyle = shade;
    ctx.fillRect(0, y, 256, 1);
  }
  for (let x = 0; x < 256; x += 2) {
    const shade = hash2d(x + 99) > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(35,28,20,0.05)';
    ctx.fillStyle = shade;
    ctx.fillRect(x, 0, 1, 256);
  }

  // Subtle nubby boucle flecks
  for (let i = 0; i < 900; i++) {
    const rx = Math.floor(hash2d(i * 3.1) * 256);
    const ry = Math.floor(hash2d(i * 7.3) * 256);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(50,42,32,0.08)';
    ctx.fillRect(rx, ry, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.anisotropy = maxAniso;
  return tex;
}

export function createWoodGrainTexture(hexColor: string, maxAniso = 4): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256);
  ctx.fillStyle = hexColor;
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y++) {
    const wave = Math.sin(y * 0.14) * 0.5 + Math.sin(y * 0.043) * 0.5;
    const alpha = Math.abs(wave) * 0.12 + hash2d(y * 1.7) * 0.04;
    ctx.fillStyle = wave > 0 ? `rgba(25,14,6,${alpha.toFixed(3)})` : `rgba(255,232,205,${(alpha * 0.55).toFixed(3)})`;
    ctx.fillRect(0, y, 256, 1.5);
  }

  // Fine pore lines along grain direction
  for (let i = 0; i < 180; i++) {
    const x = hash2d(i * 11.7) * 240;
    const y = hash2d(i * 5.9) * 254;
    const len = 14 + hash2d(i * 2.3) * 38;
    ctx.fillStyle = 'rgba(22,12,5,0.14)';
    ctx.fillRect(x, y, len, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = maxAniso;
  return tex;
}

export function createCalacattaMarbleTexture(baseHex: string, maxAniso = 4): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Soft cloudy mineral wash
  for (let i = 0; i < 24; i++) {
    const cx = hash2d(i * 4.1) * 512;
    const cy = hash2d(i * 8.9) * 512;
    const rad = 45 + hash2d(i * 2.7) * 90;
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
    grad.addColorStop(0, 'rgba(195,186,172,0.12)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }

  // Flowing Calacatta taupe-gold veins
  for (let v = 0; v < 7; v++) {
    ctx.beginPath();
    let x = 0;
    let y = 40 + v * 65 + (hash2d(v * 3.1) - 0.5) * 40;
    ctx.moveTo(x, y);
    while (x <= 512) {
      x += 18;
      y += Math.sin(x * 0.025 + v) * 9 + (hash2d(x + v * 31) - 0.5) * 14;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = v % 2 === 0 ? 'rgba(138, 122, 102, 0.28)' : 'rgba(180, 146, 90, 0.22)';
    ctx.lineWidth = v % 3 === 0 ? 2.4 : 1.1;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

export function createQuiltedMattressTexture(maxAniso = 4): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256);
  ctx.fillStyle = '#FBF9F5';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(170, 158, 142, 0.34)';
  ctx.lineWidth = 1.4;
  const step = 32;
  for (let offset = -256; offset <= 512; offset += step) {
    ctx.beginPath();
    ctx.moveTo(offset, 0);
    ctx.lineTo(offset + 256, 256);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(offset, 256);
    ctx.lineTo(offset + 256, 0);
    ctx.stroke();
  }

  // Tuft pin highlights at intersections
  ctx.fillStyle = 'rgba(140, 126, 108, 0.25)';
  for (let x = 0; x <= 256; x += step) {
    for (let y = 0; y <= 256; y += step) {
      ctx.beginPath();
      ctx.arc(x, y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 4);
  tex.anisotropy = maxAniso;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256);
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
  grad.addColorStop(0, 'rgba(38, 32, 26, 0.36)');
  grad.addColorStop(0.5, 'rgba(38, 32, 26, 0.14)');
  grad.addColorStop(1, 'rgba(38, 32, 26, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
