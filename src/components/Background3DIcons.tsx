import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface FloatingIconSpec {
  group: THREE.Group;
  baseX: number;
  baseY: number;
  baseZ: number;
  rotSpeedX: number;
  rotSpeedY: number;
  rotSpeedZ: number;
  bobAmp: number;
  bobFreq: number;
  swayAmp: number;
  phase: number;
  scrollFactor: number;
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render|Mesa/i.test(gpu);
  } catch {
    return true;
  }
}

function createExtrudeBevelOptions(depth: number, bevel = 0.045) {
  return {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.85,
    bevelSegments: 2,
    curveSegments: 14
  };
}

function makeRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

interface PaletteMats {
  brass: THREE.MeshStandardMaterial;
  walnut: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  linen: THREE.MeshStandardMaterial;
}

/** 1. Composite 3D Sofa Emblem (6 parts: frame, backrest, seat cushions, left/right arms, legs) */
function createSofaEmblem(mats: PaletteMats, geometries: THREE.BufferGeometry[]): THREE.Group {
  const group = new THREE.Group();

  const baseGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(1.36, 0.22, 0.05), createExtrudeBevelOptions(0.56, 0.03));
  baseGeo.center();
  geometries.push(baseGeo);
  const base = new THREE.Mesh(baseGeo, mats.walnut);
  base.position.set(0, -0.18, 0);
  group.add(base);

  const backGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(1.32, 0.48, 0.08), createExtrudeBevelOptions(0.18, 0.04));
  backGeo.center();
  geometries.push(backGeo);
  const back = new THREE.Mesh(backGeo, mats.linen);
  back.position.set(0, 0.16, -0.2);
  group.add(back);

  const cushionGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(0.54, 0.16, 0.05), createExtrudeBevelOptions(0.46, 0.035));
  cushionGeo.center();
  geometries.push(cushionGeo);
  const cLeft = new THREE.Mesh(cushionGeo, mats.stone);
  cLeft.position.set(-0.29, -0.02, 0.05);
  const cRight = new THREE.Mesh(cushionGeo, mats.stone);
  cRight.position.set(0.29, -0.02, 0.05);
  group.add(cLeft, cRight);

  const armGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(0.16, 0.36, 0.05), createExtrudeBevelOptions(0.54, 0.03));
  armGeo.center();
  geometries.push(armGeo);
  const armL = new THREE.Mesh(armGeo, mats.linen);
  armL.position.set(-0.62, 0.04, 0);
  const armR = new THREE.Mesh(armGeo, mats.linen);
  armR.position.set(0.62, 0.04, 0);
  group.add(armL, armR);

  const legGeo = new THREE.CylinderGeometry(0.035, 0.02, 0.18, 10);
  geometries.push(legGeo);
  const offsets: [number, number][] = [
    [-0.56, -0.2],
    [0.56, -0.2],
    [-0.56, 0.2],
    [0.56, 0.2]
  ];
  offsets.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, mats.brass);
    leg.position.set(lx, -0.36, lz);
    group.add(leg);
  });

  return group;
}

/** 2. Composite 3D Tufted Bed Emblem (headboard, mattress deck, 2 pillows, brass inlay bar) */
function createBedEmblem(mats: PaletteMats, geometries: THREE.BufferGeometry[]): THREE.Group {
  const group = new THREE.Group();

  const headGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(1.18, 0.72, 0.1), createExtrudeBevelOptions(0.12, 0.035));
  headGeo.center();
  geometries.push(headGeo);
  const head = new THREE.Mesh(headGeo, mats.linen);
  head.position.set(0, 0.2, -0.38);
  group.add(head);

  const railGeo = new THREE.BoxGeometry(1.12, 0.035, 0.05);
  geometries.push(railGeo);
  const rail = new THREE.Mesh(railGeo, mats.brass);
  rail.position.set(0, 0.56, -0.38);
  group.add(rail);

  const plinthGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(1.14, 0.2, 0.04), createExtrudeBevelOptions(0.92, 0.025));
  plinthGeo.center();
  geometries.push(plinthGeo);
  const plinth = new THREE.Mesh(plinthGeo, mats.walnut);
  plinth.position.set(0, -0.22, 0.05);
  group.add(plinth);

  const mattressGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(1.04, 0.18, 0.06), createExtrudeBevelOptions(0.84, 0.03));
  mattressGeo.center();
  geometries.push(mattressGeo);
  const mattress = new THREE.Mesh(mattressGeo, mats.stone);
  mattress.position.set(0, -0.05, 0.05);
  group.add(mattress);

  const pillowGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(0.42, 0.12, 0.045), createExtrudeBevelOptions(0.22, 0.03));
  pillowGeo.center();
  geometries.push(pillowGeo);
  const pL = new THREE.Mesh(pillowGeo, mats.brass);
  pL.position.set(-0.25, 0.09, -0.2);
  pL.rotation.x = 0.22;
  const pR = new THREE.Mesh(pillowGeo, mats.brass);
  pR.position.set(0.25, 0.09, -0.2);
  pR.rotation.x = 0.22;
  group.add(pL, pR);

  return group;
}

/** 3. Composite 3D Sculpted Accent Chair Emblem (shell seat, backrest, brass swivel base) */
function createChairEmblem(mats: PaletteMats, geometries: THREE.BufferGeometry[]): THREE.Group {
  const group = new THREE.Group();

  const seatGeo = new THREE.CylinderGeometry(0.42, 0.38, 0.14, 20);
  geometries.push(seatGeo);
  const seat = new THREE.Mesh(seatGeo, mats.stone);
  seat.position.set(0, -0.06, 0.02);
  group.add(seat);

  const backShape = new THREE.Shape();
  backShape.absarc(0, 0, 0.44, Math.PI * 0.12, Math.PI * 0.88, false);
  backShape.absarc(0, 0, 0.34, Math.PI * 0.88, Math.PI * 0.12, true);
  backShape.closePath();
  const backGeo = new THREE.ExtrudeGeometry(backShape, createExtrudeBevelOptions(0.42, 0.025));
  geometries.push(backGeo);
  const back = new THREE.Mesh(backGeo, mats.linen);
  back.rotation.x = Math.PI / 2;
  back.position.set(0, 0.34, 0.02);
  group.add(back);

  const stemGeo = new THREE.CylinderGeometry(0.04, 0.06, 0.36, 12);
  geometries.push(stemGeo);
  const stem = new THREE.Mesh(stemGeo, mats.brass);
  stem.position.set(0, -0.3, 0.02);
  group.add(stem);

  const baseRingGeo = new THREE.TorusGeometry(0.28, 0.025, 10, 24);
  geometries.push(baseRingGeo);
  const baseRing = new THREE.Mesh(baseRingGeo, mats.brass);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.set(0, -0.47, 0.02);
  group.add(baseRing);

  return group;
}

/** 4. Composite 3D Coffee Table & Brass Pedestal Emblem */
function createTableEmblem(mats: PaletteMats, geometries: THREE.BufferGeometry[]): THREE.Group {
  const group = new THREE.Group();

  const topGeo = new THREE.CylinderGeometry(0.62, 0.6, 0.08, 28);
  geometries.push(topGeo);
  const top = new THREE.Mesh(topGeo, mats.stone);
  top.position.set(0, 0.18, 0);
  group.add(top);

  const rimGeo = new THREE.TorusGeometry(0.61, 0.02, 10, 32);
  geometries.push(rimGeo);
  const rim = new THREE.Mesh(rimGeo, mats.brass);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0, 0.18, 0);
  group.add(rim);

  const plinthPoints = [
    new THREE.Vector2(0.01, -0.32),
    new THREE.Vector2(0.28, -0.32),
    new THREE.Vector2(0.14, -0.04),
    new THREE.Vector2(0.18, 0.14),
    new THREE.Vector2(0.01, 0.14)
  ];
  const plinthGeo = new THREE.LatheGeometry(plinthPoints, 20);
  geometries.push(plinthGeo);
  const plinth = new THREE.Mesh(plinthGeo, mats.walnut);
  group.add(plinth);

  return group;
}

/** 5. Composite 3D Sleep Moon & North Star Crest (echoes North Haven logo emblem) */
function createMoonEmblem(mats: PaletteMats, geometries: THREE.BufferGeometry[]): THREE.Group {
  const group = new THREE.Group();

  const crescent = new THREE.Shape();
  crescent.absarc(0, 0, 0.46, Math.PI * 0.25, Math.PI * 1.75, false);
  crescent.absarc(0.18, 0.06, 0.34, Math.PI * 1.62, Math.PI * 0.38, true);
  crescent.closePath();

  const moonGeo = new THREE.ExtrudeGeometry(crescent, createExtrudeBevelOptions(0.1, 0.03));
  moonGeo.center();
  geometries.push(moonGeo);
  const moon = new THREE.Mesh(moonGeo, mats.brass);
  group.add(moon);

  const orbitGeo = new THREE.TorusGeometry(0.62, 0.016, 10, 36);
  geometries.push(orbitGeo);
  const orbit = new THREE.Mesh(orbitGeo, mats.stone);
  orbit.rotation.x = 0.45;
  orbit.rotation.y = 0.3;
  group.add(orbit);

  const starGeo = new THREE.OctahedronGeometry(0.12, 0);
  geometries.push(starGeo);
  const star = new THREE.Mesh(starGeo, mats.brass);
  star.position.set(0.32, 0.24, 0.08);
  group.add(star);

  return group;
}

/** 6. Composite 3D Faceted Architectural Compass / Star Emblem */
function createStarEmblem(mats: PaletteMats, geometries: THREE.BufferGeometry[]): THREE.Group {
  const group = new THREE.Group();

  const starShape = new THREE.Shape();
  const points = 6;
  const outerR = 0.48;
  const innerR = 0.21;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();

  const starGeo = new THREE.ExtrudeGeometry(starShape, createExtrudeBevelOptions(0.1, 0.035));
  starGeo.center();
  geometries.push(starGeo);
  const star = new THREE.Mesh(starGeo, mats.brass);
  group.add(star);

  const ringGeo = new THREE.TorusGeometry(0.56, 0.022, 10, 36);
  geometries.push(ringGeo);
  const ring = new THREE.Mesh(ringGeo, mats.walnut);
  group.add(ring);

  const coreGeo = new THREE.OctahedronGeometry(0.14, 0);
  geometries.push(coreGeo);
  const core = new THREE.Mesh(coreGeo, mats.stone);
  core.position.set(0, 0, 0.09);
  group.add(core);

  return group;
}

// Curated ambient placement emphasizing outer visual flanks & floating vertical depth bands
const ICON_PLACEMENTS: {
  kind: 'sofa' | 'bed' | 'chair' | 'table' | 'moon' | 'star';
  x: number;
  y: number;
  z: number;
  scale: number;
  speed: number;
}[] = [
  { kind: 'sofa', x: -7.6, y: 3.4, z: -3.2, scale: 0.95, speed: 0.34 },
  { kind: 'moon', x: 7.4, y: 3.6, z: -2.6, scale: 0.92, speed: 0.42 },
  { kind: 'chair', x: -6.8, y: 0.6, z: -2.0, scale: 0.95, speed: 0.38 },
  { kind: 'star', x: 6.9, y: 0.8, z: -1.8, scale: 0.88, speed: 0.46 },
  { kind: 'bed', x: -7.9, y: -2.6, z: -3.4, scale: 0.98, speed: 0.3 },
  { kind: 'table', x: 7.6, y: -2.4, z: -2.9, scale: 0.95, speed: 0.36 },
  { kind: 'star', x: -3.2, y: 4.1, z: -4.8, scale: 0.72, speed: 0.5 },
  { kind: 'table', x: 3.6, y: -3.8, z: -4.6, scale: 0.76, speed: 0.32 },
  { kind: 'moon', x: -3.5, y: -3.9, z: -4.4, scale: 0.74, speed: 0.44 },
  { kind: 'chair', x: 3.1, y: 4.0, z: -4.7, scale: 0.72, speed: 0.4 },
  { kind: 'sofa', x: 0.2, y: -4.4, z: -5.4, scale: 0.78, speed: 0.28 },
  { kind: 'bed', x: -0.4, y: 4.4, z: -5.6, scale: 0.76, speed: 0.26 }
];

export const Background3DIcons: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer | null = null;

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance'
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const activeRenderer = renderer;
    activeRenderer.outputColorSpace = THREE.SRGBColorSpace;
    activeRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    activeRenderer.toneMappingExposure = 1.05;
    activeRenderer.shadowMap.enabled = false;
    activeRenderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.75));
    activeRenderer.setSize(window.innerWidth, window.innerHeight);
    activeRenderer.setClearColor(0x000000, 0);

    container.innerHTML = '';
    container.appendChild(activeRenderer.domElement);
    activeRenderer.domElement.style.display = 'block';
    activeRenderer.domElement.style.width = '100%';
    activeRenderer.domElement.style.height = '100%';

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(activeRenderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.78;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 40);
    camera.position.set(0, 0, 12.5);

    const hemiLight = new THREE.HemisphereLight(0xf6f8fb, 0xd8cdb8, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.45);
    keyLight.position.set(6, 8, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe0e8f5, 0.65);
    rimLight.position.set(-6, -4, 4);
    scene.add(rimLight);

    const mats: PaletteMats = {
      brass: new THREE.MeshStandardMaterial({
        color: 0xc5a059,
        metalness: 0.78,
        roughness: 0.24,
        transparent: true,
        opacity: 0.36
      }),
      walnut: new THREE.MeshStandardMaterial({
        color: 0x8d6945,
        metalness: 0.12,
        roughness: 0.56,
        transparent: true,
        opacity: 0.28
      }),
      stone: new THREE.MeshStandardMaterial({
        color: 0xd8cebf,
        metalness: 0.08,
        roughness: 0.45,
        transparent: true,
        opacity: 0.34
      }),
      linen: new THREE.MeshStandardMaterial({
        color: 0xc7bba9,
        metalness: 0.04,
        roughness: 0.72,
        transparent: true,
        opacity: 0.32
      })
    };

    const geometries: THREE.BufferGeometry[] = [];
    const specs: FloatingIconSpec[] = [];

    ICON_PLACEMENTS.forEach((p, idx) => {
      let group: THREE.Group;
      switch (p.kind) {
        case 'sofa':
          group = createSofaEmblem(mats, geometries);
          break;
        case 'bed':
          group = createBedEmblem(mats, geometries);
          break;
        case 'chair':
          group = createChairEmblem(mats, geometries);
          break;
        case 'table':
          group = createTableEmblem(mats, geometries);
          break;
        case 'moon':
          group = createMoonEmblem(mats, geometries);
          break;
        case 'star':
        default:
          group = createStarEmblem(mats, geometries);
          break;
      }

      group.scale.setScalar(p.scale);
      group.position.set(p.x, p.y, p.z);
      group.rotation.set(idx * 0.45, idx * 0.7, idx * 0.22);
      scene.add(group);

      specs.push({
        group,
        baseX: p.x,
        baseY: p.y,
        baseZ: p.z,
        rotSpeedX: (idx % 2 === 0 ? 1 : -1) * p.speed * 0.32,
        rotSpeedY: (idx % 3 === 0 ? -1 : 1) * p.speed * 0.52,
        rotSpeedZ: (idx % 2 === 0 ? -1 : 1) * p.speed * 0.18,
        bobAmp: 0.28 + (idx % 3) * 0.08,
        bobFreq: 0.45 + (idx % 4) * 0.1,
        swayAmp: 0.18 + (idx % 2) * 0.1,
        phase: idx * 0.87,
        scrollFactor: 0.0014 + (idx % 3) * 0.0005
      });
    });

    if (!isSoftwareGl) {
      activeRenderer.compile(scene, camera);
    }

    let targetMouseX = 0;
    let targetMouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let targetScrollY = window.scrollY || 0;
    let smoothScrollY = targetScrollY;

    const handlePointerMove = (e: PointerEvent) => {
      targetMouseX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      targetMouseY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    const handleScroll = () => {
      targetScrollY = window.scrollY || 0;
    };

    const handleResize = () => {
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      activeRenderer.setSize(w, h);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    // Draw initial crisp frame immediately
    activeRenderer.render(scene, camera);

    if (prefersReducedMotion) {
      return () => {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('scroll', handleScroll);
        window.removeEventListener('resize', handleResize);
        geometries.forEach((g) => g.dispose());
        Object.values(mats).forEach((m) => m.dispose());
        envTex.dispose();
        activeRenderer.dispose();
        container.innerHTML = '';
      };
    }

    let frameId = 0;
    let isDisposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = activeRenderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function stepScene(now: number) {
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      elapsed += dt;

      const dampFactor = 1 - Math.exp(-4.5 * dt);
      smoothMouseX += (targetMouseX - smoothMouseX) * dampFactor;
      smoothMouseY += (targetMouseY - smoothMouseY) * dampFactor;
      smoothScrollY += (targetScrollY - smoothScrollY) * dampFactor;

      camera.position.x = smoothMouseX * 0.45;
      camera.position.y = -smoothMouseY * 0.28;
      camera.lookAt(0, 0, 0);

      for (let i = 0; i < specs.length; i++) {
        const s = specs[i];
        s.group.rotation.x += s.rotSpeedX * dt;
        s.group.rotation.y += s.rotSpeedY * dt;
        s.group.rotation.z += s.rotSpeedZ * dt;

        const scrollOffset = ((smoothScrollY * s.scrollFactor) % 10.5);
        let yPos = s.baseY + Math.sin(elapsed * s.bobFreq + s.phase) * s.bobAmp + scrollOffset * 0.35;
        if (yPos > 5.4) yPos -= 10.8;

        s.group.position.y = yPos;
        s.group.position.x = s.baseX + Math.cos(elapsed * 0.38 + s.phase) * s.swayAmp;
      }
    }

    function tick() {
      if (isDisposed) return;
      if (document.visibilityState === 'hidden') {
        lastTime = performance.now();
        frameId = window.setTimeout(tick, 220);
        return;
      }

      stepScene(performance.now());
      activeRenderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (isSoftwareGl) {
      frameId = window.setTimeout(tick, 80);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        lastTime = performance.now();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      geometries.forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
      envTex.dispose();
      activeRenderer.dispose();
      container.innerHTML = '';
    };
  }, []);

  if (webglFailed) {
    // Graceful lightweight CSS-3D ambient icon fallback if browser disables WebGL completely
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden opacity-25 select-none"
      >
        <div className="absolute top-[14%] left-[4%] w-16 h-16 border-2 border-[#C5A059] rounded-md rotate-12 animate-spin" style={{ animationDuration: '28s' }} />
        <div className="absolute top-[22%] right-[5%] w-14 h-14 border-2 border-[#9E764A] rounded-full -rotate-12 animate-spin" style={{ animationDuration: '34s' }} />
        <div className="absolute bottom-[18%] left-[6%] w-12 h-12 border-2 border-[#B4925A] rotate-45 animate-spin" style={{ animationDuration: '30s' }} />
        <div className="absolute bottom-[24%] right-[7%] w-16 h-10 border-2 border-[#C5A059] rounded-sm -rotate-6 animate-spin" style={{ animationDuration: '38s' }} />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
    />
  );
};
