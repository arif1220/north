import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { HomepageSection } from '../types';
import { useCMS } from '../context/CMSContext';
import { resolvePromoSettings } from '../utils/pricing';
import {
  createBoucleFabricTexture,
  createContactShadowTexture,
  createWoodGrainTexture
} from '../three/threeTextures';
import { ArrowRight, Compass, RotateCw, Gift } from 'lucide-react';

interface Christmas3DBannerProps {
  section: HomepageSection;
}

type HolidayPaletteKey = 'ivory_gold' | 'espresso_brass';

const _dummy = new THREE.Object3D();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      (probeCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
    const isSoft = /swiftshader|llvmpipe|softpipe|software|basic render|mesa/i.test(renderer);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return isSoft;
  } catch {
    return true;
  }
}

function createStarShape(outerRadius: number, innerRadius: number, points = 5): THREE.Shape {
  const shape = new THREE.Shape();
  const step = Math.PI / points;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = i * step - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * -r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function drawHolidayMedallionCanvas(
  canvas: HTMLCanvasElement,
  discountPercent: number,
  promoTitle: string
) {
  const ctx = canvas.getContext('2d')!;

  // Espresso satin background matching website dark surface (#2F2D2A)
  const bgGrad = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
  bgGrad.addColorStop(0, '#3C3934');
  bgGrad.addColorStop(1, '#262421');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Outer brushed gold hairline rings (#B4925A / #D4B475)
  ctx.strokeStyle = '#C9A76A';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 256, 224, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(212, 180, 117, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 256, 202, 0, Math.PI * 2);
  ctx.stroke();

  // Top label
  ctx.fillStyle = '#D4B475';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(promoTitle.toUpperCase().slice(0, 20), 256, 152);

  // Hero percentage figure
  ctx.fillStyle = '#FAF8F4';
  ctx.font = '700 112px "Playfair Display", Georgia, serif';
  ctx.fillText(`${discountPercent}%`, 256, 272);

  // Sub-label
  ctx.fillStyle = '#D4B475';
  ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('OFF ALL PRODUCTS', 256, 330);

  ctx.fillStyle = '#C7BFAF';
  ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('NORTH HAVEN ATELIER', 256, 382);
}

function createHolidayMedallionTexture(
  maxAniso: number,
  discountPercent: number,
  promoTitle: string
): { texture: THREE.CanvasTexture; canvas: HTMLCanvasElement } {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  drawHolidayMedallionCanvas(canvas, discountPercent, promoTitle);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return { texture: tex, canvas };
}

export const Christmas3DBanner: React.FC<Christmas3DBannerProps> = ({ section }) => {
  const { settings } = useCMS();
  const resolvedPromo = resolvePromoSettings(settings.promo);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [paletteKey, setPaletteKey] = useState<HolidayPaletteKey>('ivory_gold');
  const [autoSpin, setAutoSpin] = useState<boolean>(true);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);

  const autoSpinRef = useRef(autoSpin);
  const paletteRef = useRef<HolidayPaletteKey>(paletteKey);
  const applyThemeMaterialsRef = useRef<((mode: HolidayPaletteKey) => void) | null>(null);
  const updateMedallionRef = useRef<((pct: number, title: string) => void) | null>(null);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    paletteRef.current = paletteKey;
    applyThemeMaterialsRef.current?.(paletteKey);
  }, [paletteKey]);

  useEffect(() => {
    updateMedallionRef.current?.(
      resolvedPromo.enabled ? resolvedPromo.discountPercent : 0,
      resolvedPromo.enabled ? resolvedPromo.title : 'Seasonal Atelier'
    );
  }, [resolvedPromo.enabled, resolvedPromo.discountPercent, resolvedPromo.title]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setAutoSpin(false);
      autoSpinRef.current = false;
    }

    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = !isSoftwareGl;
    if (!isSoftwareGl) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      setWebglUnavailable(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const maxAniso = isSoftwareGl ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // Scene matching North Haven's Warm Champagne Linen (#F3EFE7) palette
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F3EFE7');
    scene.fog = new THREE.Fog('#F3EFE7', 9.5, 20);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.8;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 50);
    camera.position.set(2.8, 2.25, 4.75);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0.18, 1.08, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 3.1;
    controls.maxDistance = 7.2;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.update();

    // 3-Point Warm-Cool Showroom Lighting
    const hemi = new THREE.HemisphereLight(0xfefaf2, 0xd4c8b8, 0.8);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.1);
    keyLight.position.set(4.4, 6.2, 4.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 16;
      keyLight.shadow.camera.left = -3.4;
      keyLight.shadow.camera.right = 3.4;
      keyLight.shadow.camera.top = 3.6;
      keyLight.shadow.camera.bottom = -2.2;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdce6f5, 0.72);
    fillLight.position.set(-4.2, 3.0, -3.4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf6dfb8, 0.9);
    rimLight.position.set(-2.2, 4.0, 4.6);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xfff6e8, 1.9, 4.8, 3.6);
      softbox.position.set(0, 4.4, 0.6);
      softbox.lookAt(0, 0.8, 0);
      scene.add(softbox);
    }

    // Track disposable resources cleanly
    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // Procedural Textures
    const walnutTex = track(createWoodGrainTexture('#463223', maxAniso));
    const creamLinenTex = track(createBoucleFabricTexture('#EFE8DC', maxAniso));
    const espressoLinenTex = track(createBoucleFabricTexture('#34302B', maxAniso));
    const { texture: medallionTex, canvas: medallionCanvas } = createHolidayMedallionTexture(
      maxAniso,
      resolvedPromo.enabled ? resolvedPromo.discountPercent : 0,
      resolvedPromo.enabled ? resolvedPromo.title : 'Seasonal Atelier'
    );
    track(medallionTex);
    updateMedallionRef.current = (pct: number, title: string) => {
      drawHolidayMedallionCanvas(medallionCanvas, pct, title);
      medallionTex.needsUpdate = true;
    };
    const shadowTex = track(createContactShadowTexture());

    // Showroom Floor Stage & Soft Grounded Contact Shadow
    const floorGeo = track(new THREE.CircleGeometry(10, 48));
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xefe9df,
        roughness: 0.88,
        metalness: 0.02
      })
    );
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    const floorRingGeo = track(new THREE.RingGeometry(1.92, 1.96, 64));
    floorRingGeo.rotateX(-Math.PI / 2);
    const floorRingMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xb4925a,
        transparent: true,
        opacity: 0.42
      })
    );
    const floorRing = new THREE.Mesh(floorRingGeo, floorRingMat);
    floorRing.position.set(0.1, 0.02, 0);
    scene.add(floorRing);

    const contactGeo = track(new THREE.PlaneGeometry(4.2, 3.6));
    contactGeo.rotateX(-Math.PI / 2);
    const contactMat = track(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.48
      })
    );
    const contactPlane = new THREE.Mesh(contactGeo, contactMat);
    contactPlane.position.set(0.1, 0.025, 0);
    scene.add(contactPlane);

    // Core Materials (with explicit metalness & roughness contrast >= 0.25)
    const brushedGoldMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xc5a059,
        metalness: 0.92,
        roughness: 0.17,
        clearcoat: 0.35,
        clearcoatRoughness: 0.18
      })
    );
    const champagneGoldMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xd9bb82,
        metalness: 0.88,
        roughness: 0.2,
        clearcoat: 0.4
      })
    );
    const walnutMat = track(
      new THREE.MeshStandardMaterial({
        map: walnutTex,
        roughness: 0.56,
        metalness: 0.06
      })
    );
    const primaryTierMat = track(
      new THREE.MeshStandardMaterial({
        map: creamLinenTex,
        roughness: 0.78,
        metalness: 0.04
      })
    );
    const secondaryTierMat = track(
      new THREE.MeshStandardMaterial({
        map: espressoLinenTex,
        roughness: 0.72,
        metalness: 0.08
      })
    );
    const pearlOrnamentMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xfaf6ee,
        metalness: 0.1,
        roughness: 0.18,
        clearcoat: 0.95,
        clearcoatRoughness: 0.08
      })
    );
    const espressoOrnamentMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x35312c,
        metalness: 0.25,
        roughness: 0.22,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12
      })
    );

    const showcaseRoot = new THREE.Group();
    scene.add(showcaseRoot);

    // 1. COMPOSITE SCULPTURAL CHRISTMAS TREE (multi-part architectural tiers + ornaments + extruded 3D star)
    const treeGroup = new THREE.Group();
    treeGroup.position.set(-0.35, 0, -0.08);
    showcaseRoot.add(treeGroup);

    // Turned walnut & brass plinth base (flush on ground y=0)
    const plinthBaseGeo = track(new THREE.CylinderGeometry(0.46, 0.52, 0.14, 32));
    const plinthBase = new THREE.Mesh(plinthBaseGeo, walnutMat);
    plinthBase.position.y = 0.07;
    plinthBase.castShadow = !isSoftwareGl;
    plinthBase.receiveShadow = !isSoftwareGl;
    treeGroup.add(plinthBase);

    const plinthCollarGeo = track(new THREE.CylinderGeometry(0.32, 0.42, 0.1, 32));
    const plinthCollar = new THREE.Mesh(plinthCollarGeo, brushedGoldMat);
    plinthCollar.position.y = 0.19;
    plinthCollar.castShadow = !isSoftwareGl;
    treeGroup.add(plinthCollar);

    const trunkGeo = track(new THREE.CylinderGeometry(0.085, 0.11, 0.34, 24));
    const trunkMesh = new THREE.Mesh(trunkGeo, walnutMat);
    trunkMesh.position.y = 0.41;
    trunkMesh.castShadow = !isSoftwareGl;
    treeGroup.add(trunkMesh);

    // 5 Architectural Fluted Tree Tiers alternating textures + gold rim rings + hanging ornaments
    const tierSpecs = [
      { bottomR: 0.84, topR: 0.34, h: 0.52, y: 0.72, mat: secondaryTierMat, ornaments: 6 },
      { bottomR: 0.70, topR: 0.26, h: 0.48, y: 1.08, mat: primaryTierMat, ornaments: 5 },
      { bottomR: 0.56, topR: 0.20, h: 0.44, y: 1.42, mat: secondaryTierMat, ornaments: 4 },
      { bottomR: 0.42, topR: 0.14, h: 0.38, y: 1.72, mat: primaryTierMat, ornaments: 3 },
      { bottomR: 0.27, topR: 0.03, h: 0.34, y: 1.98, mat: champagneGoldMat, ornaments: 0 }
    ];

    const ornamentSphereGeo = track(new THREE.SphereGeometry(0.056, 18, 16));
    const ornamentCapGeo = track(new THREE.CylinderGeometry(0.018, 0.018, 0.024, 12));

    tierSpecs.forEach((tier, tIdx) => {
      const coneGeo = track(new THREE.CylinderGeometry(tier.topR, tier.bottomR, tier.h, 12));
      const coneMesh = new THREE.Mesh(coneGeo, tier.mat);
      coneMesh.position.y = tier.y;
      coneMesh.rotation.y = tIdx * 0.26;
      coneMesh.castShadow = !isSoftwareGl;
      coneMesh.receiveShadow = !isSoftwareGl;
      treeGroup.add(coneMesh);

      // Brushed brass trim torus hugging the base edge of each tier
      const trimGeo = track(new THREE.TorusGeometry(tier.bottomR - 0.01, 0.016, 12, 36));
      trimGeo.rotateX(Math.PI / 2);
      const trimMesh = new THREE.Mesh(trimGeo, brushedGoldMat);
      trimMesh.position.y = tier.y - tier.h / 2 + 0.012;
      treeGroup.add(trimMesh);

      // Hanging ornaments evenly spaced around tier rim
      for (let o = 0; o < tier.ornaments; o++) {
        const angle = (o / tier.ornaments) * Math.PI * 2 + tIdx * 0.55;
        const r = tier.bottomR - 0.02;
        const ox = Math.cos(angle) * r;
        const oz = Math.sin(angle) * r;
        const oy = tier.y - tier.h / 2 - 0.055;

        const ordGroup = new THREE.Group();
        ordGroup.position.set(ox, oy, oz);

        const ornMat =
          (o + tIdx) % 3 === 0
            ? brushedGoldMat
            : (o + tIdx) % 3 === 1
            ? pearlOrnamentMat
            : espressoOrnamentMat;
        const sphere = new THREE.Mesh(ornamentSphereGeo, ornMat);
        sphere.castShadow = !isSoftwareGl;
        ordGroup.add(sphere);

        const cap = new THREE.Mesh(ornamentCapGeo, brushedGoldMat);
        cap.position.y = 0.058;
        ordGroup.add(cap);

        treeGroup.add(ordGroup);
      }
    });

    // Extruded Beveled 3D Star Topper
    const starShape = createStarShape(0.18, 0.078, 5);
    const starGeo = track(
      new THREE.ExtrudeGeometry(starShape, {
        depth: 0.045,
        bevelEnabled: true,
        bevelThickness: 0.016,
        bevelSize: 0.014,
        bevelSegments: 3
      })
    );
    starGeo.center();
    const starMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xe0be79,
        emissive: 0x4b3511,
        emissiveIntensity: 0.4,
        metalness: 0.94,
        roughness: 0.14,
        clearcoat: 0.6
      })
    );
    const starMesh = new THREE.Mesh(starGeo, starMat);
    starMesh.position.y = 2.31;
    starMesh.castShadow = !isSoftwareGl;
    treeGroup.add(starMesh);

    const starSpireGeo = track(new THREE.CylinderGeometry(0.018, 0.032, 0.14, 16));
    const starSpire = new THREE.Mesh(starSpireGeo, brushedGoldMat);
    starSpire.position.y = 2.16;
    treeGroup.add(starSpire);

    // 2. LUXURY WRAPPED FURNITURE GIFT BOXES (multi-part boxes + ribbons + bows)
    const buildGiftBox = (
      w: number,
      h: number,
      d: number,
      boxMat: THREE.Material,
      pos: [number, number, number],
      rotY: number
    ) => {
      const boxGroup = new THREE.Group();
      boxGroup.position.set(...pos);
      boxGroup.rotation.y = rotY;

      const bodyGeo = track(new THREE.BoxGeometry(w, h, d));
      const body = new THREE.Mesh(bodyGeo, boxMat);
      body.position.y = h / 2;
      body.castShadow = !isSoftwareGl;
      body.receiveShadow = !isSoftwareGl;
      boxGroup.add(body);

      // Overhanging lid lip for realistic parcel silhouette
      const lidGeo = track(new THREE.BoxGeometry(w + 0.03, 0.055, d + 0.03));
      const lid = new THREE.Mesh(lidGeo, boxMat);
      lid.position.y = h - 0.015;
      lid.castShadow = !isSoftwareGl;
      boxGroup.add(lid);

      // Crossed brushed gold ribbons
      const ribAGeo = track(new THREE.BoxGeometry(w + 0.04, h + 0.02, 0.055));
      const ribA = new THREE.Mesh(ribAGeo, brushedGoldMat);
      ribA.position.y = h / 2 + 0.004;
      boxGroup.add(ribA);

      const ribBGeo = track(new THREE.BoxGeometry(0.055, h + 0.02, d + 0.04));
      const ribB = new THREE.Mesh(ribBGeo, brushedGoldMat);
      ribB.position.y = h / 2 + 0.004;
      boxGroup.add(ribB);

      // Sculpted 4-loop ribbon bow on top
      const loopGeo = track(new THREE.TorusGeometry(0.055, 0.014, 10, 22));
      for (let l = 0; l < 4; l++) {
        const loop = new THREE.Mesh(loopGeo, champagneGoldMat);
        const angle = (l / 4) * Math.PI * 2 + Math.PI / 4;
        loop.position.set(Math.cos(angle) * 0.042, h + 0.048, Math.sin(angle) * 0.042);
        loop.rotation.y = -angle;
        loop.rotation.x = Math.PI / 3;
        boxGroup.add(loop);
      }

      const knotGeo = track(new THREE.SphereGeometry(0.028, 12, 12));
      const knot = new THREE.Mesh(knotGeo, brushedGoldMat);
      knot.position.y = h + 0.035;
      boxGroup.add(knot);

      showcaseRoot.add(boxGroup);
    };

    buildGiftBox(0.46, 0.34, 0.44, primaryTierMat, [-1.18, 0, 0.36], 0.38);
    buildGiftBox(0.36, 0.28, 0.36, secondaryTierMat, [-0.74, 0, 0.74], -0.25);

    // 3. ARCHITECTURAL "10% OFF" SCULPTED GOLD MEDALLION STAND
    const medallionGroup = new THREE.Group();
    medallionGroup.position.set(1.18, 0, 0.25);
    showcaseRoot.add(medallionGroup);

    // Plinth & brass stem
    const standBaseGeo = track(new THREE.CylinderGeometry(0.28, 0.34, 0.09, 32));
    const standBase = new THREE.Mesh(standBaseGeo, walnutMat);
    standBase.position.y = 0.045;
    standBase.castShadow = !isSoftwareGl;
    standBase.receiveShadow = !isSoftwareGl;
    medallionGroup.add(standBase);

    const standStemGeo = track(new THREE.CylinderGeometry(0.024, 0.032, 0.62, 16));
    const standStem = new THREE.Mesh(standStemGeo, brushedGoldMat);
    standStem.position.y = 0.38;
    standStem.castShadow = !isSoftwareGl;
    medallionGroup.add(standStem);

    // Pivoting double-faced 10% Off medallion + orbiting brass halo ring
    const medallionDiscGroup = new THREE.Group();
    medallionDiscGroup.position.set(0, 1.18, 0);
    medallionGroup.add(medallionDiscGroup);

    const discRimGeo = track(new THREE.TorusGeometry(0.58, 0.032, 16, 64));
    const discRim = new THREE.Mesh(discRimGeo, brushedGoldMat);
    discRim.castShadow = !isSoftwareGl;
    medallionDiscGroup.add(discRim);

    const faceGeo = track(new THREE.CircleGeometry(0.56, 64));
    const faceMat = track(
      new THREE.MeshStandardMaterial({
        map: medallionTex,
        roughness: 0.38,
        metalness: 0.22
      })
    );
    const frontFace = new THREE.Mesh(faceGeo, faceMat);
    frontFace.position.z = 0.026;
    medallionDiscGroup.add(frontFace);

    const backFace = new THREE.Mesh(faceGeo, faceMat);
    backFace.position.z = -0.026;
    backFace.rotation.y = Math.PI;
    medallionDiscGroup.add(backFace);

    const discCoreGeo = track(new THREE.CylinderGeometry(0.56, 0.56, 0.048, 48));
    discCoreGeo.rotateX(Math.PI / 2);
    const discCore = new THREE.Mesh(discCoreGeo, brushedGoldMat);
    medallionDiscGroup.add(discCore);

    // Outer architectural brass gyro halo around medallion
    const outerHaloGeo = track(new THREE.TorusGeometry(0.74, 0.012, 10, 64));
    const outerHalo = new THREE.Mesh(outerHaloGeo, champagneGoldMat);
    outerHalo.position.set(0, 1.18, 0);
    outerHalo.rotation.x = 0.42;
    outerHalo.rotation.y = -0.25;
    medallionGroup.add(outerHalo);

    // 4. INSTANCED CHAMPAGNE-GOLD GEOMETRIC SNOWFLAKE MOTES (44 instances, zero GC)
    const moteCount = 44;
    const moteGeo = track(new THREE.OctahedronGeometry(0.028, 0));
    const moteMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xdfc286,
        metalness: 0.85,
        roughness: 0.16,
        clearcoat: 0.6
      })
    );
    const moteMesh = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    moteMesh.frustumCulled = false;
    scene.add(moteMesh);

    const moteSeeds = Array.from({ length: moteCount }, (_, i) => {
      const a = (i / moteCount) * Math.PI * 2 + (i % 5) * 0.4;
      const rad = 0.85 + ((i * 37) % 100) / 100 * 1.9;
      return {
        angle: a,
        radius: rad,
        baseY: 0.35 + ((i * 53) % 100) / 100 * 2.2,
        speed: 0.18 + ((i * 19) % 100) / 100 * 0.25,
        phase: i * 0.71,
        scale: 0.65 + ((i * 29) % 100) / 100 * 0.75
      };
    });

    // Apply Theme Switcher without re-mounting WebGL context
    applyThemeMaterialsRef.current = (mode: HolidayPaletteKey) => {
      if (mode === 'ivory_gold') {
        primaryTierMat.map = creamLinenTex;
        primaryTierMat.needsUpdate = true;
        secondaryTierMat.map = espressoLinenTex;
        secondaryTierMat.needsUpdate = true;
      } else {
        primaryTierMat.map = espressoLinenTex;
        primaryTierMat.needsUpdate = true;
        secondaryTierMat.map = creamLinenTex;
        secondaryTierMat.needsUpdate = true;
      }
    };
    applyThemeMaterialsRef.current(paletteRef.current);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Animation loop with Software WebGL afterDraw GPU sync pacing
    let cancelled = false;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl2 = renderer.getContext() as WebGL2RenderingContext;
      if (!gl2 || typeof gl2.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl2.flush();
      const poll = () => {
        if (cancelled) {
          if (sync) gl2.deleteSync(sync);
          return;
        }
        const state = sync && gl2.getSyncParameter(sync, gl2.SYNC_STATUS);
        if (state === gl2.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl2.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (cancelled) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (autoSpinRef.current) {
        elapsed += dt;
        treeGroup.rotation.y = elapsed * 0.24;
        starMesh.rotation.y = elapsed * 0.55;
        medallionDiscGroup.rotation.y = Math.sin(elapsed * 0.9) * 0.42;
        outerHalo.rotation.z = elapsed * 0.35;
      }

      for (let i = 0; i < moteCount; i++) {
        const s = moteSeeds[i];
        const t = elapsed * s.speed + s.phase;
        _dummy.position.set(
          Math.cos(s.angle + t * 0.35) * s.radius,
          s.baseY + Math.sin(t * 1.4) * 0.16,
          Math.sin(s.angle + t * 0.35) * s.radius
        );
        _dummy.rotation.set(t, t * 1.3, 0);
        _dummy.scale.setScalar(s.scale);
        _dummy.updateMatrix();
        moteMesh.setMatrixAt(i, _dummy.matrix);
      }
      moteMesh.instanceMatrix.needsUpdate = true;

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const cw = Math.max(entry.contentRect.width, 280);
      const ch = Math.max(entry.contentRect.height, 280);
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch, false);
    });
    resizeObserver.observe(container);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      applyThemeMaterialsRef.current = null;
      updateMedallionRef.current = null;
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="bg-[#F3EFE7] border border-[#E3D9C8] rounded-xl overflow-hidden shadow-[0_14px_38px_rgba(47,45,42,0.06)] grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Editorial Copy & Holiday Pricing Summary */}
        <div className="lg:col-span-5 p-7 sm:p-10 lg:p-11 flex flex-col justify-between gap-6 border-b lg:border-b-0 lg:border-r border-[#E3D9C8] bg-[#FAF8F4]">
          <div className="space-y-4">
            <span className="inline-block text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9C7F52]">
              NORTH HAVEN HOLIDAY ATELIER · {resolvedPromo.enabled ? resolvedPromo.title.toUpperCase() : 'COLLECTION'}
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#2F2D2A] leading-[1.15] text-balance">
              {section.title || `${resolvedPromo.title} — ${resolvedPromo.discountPercent}% Off All Products`}
            </h2>

            <p className="text-[13.5px] sm:text-sm text-[#5C554C] leading-relaxed">
              {section.subtitle ||
                `Celebrate the season with an automatic ${resolvedPromo.discountPercent}% discount across all sofas, sleeper sectionals, orthopedic mattresses, bedroom suites, and dining sets.`}
            </p>

            {/* Unboxed Tabular Metrics Row matching website palette */}
            <div className="grid grid-cols-3 gap-4 pt-3 pb-2 border-y border-[#EAE3D7]">
              <div>
                <div className="font-serif text-xl sm:text-2xl font-semibold text-[#B4925A] tabular-nums">
                  {resolvedPromo.enabled ? `${resolvedPromo.discountPercent}% OFF` : 'ATELIER'}
                </div>
                <div className="text-[11px] text-[#6D655C] mt-0.5">
                  {resolvedPromo.enabled ? 'All Products' : 'Offer Paused'}
                </div>
              </div>
              <div className="border-l border-[#EAE3D7] pl-4">
                <div className="font-serif text-xl sm:text-2xl font-semibold text-[#2F2D2A] tabular-nums">
                  570+
                </div>
                <div className="text-[11px] text-[#6D655C] mt-0.5">Pieces Included</div>
              </div>
              <div className="border-l border-[#EAE3D7] pl-4">
                <div className="font-serif text-xl sm:text-2xl font-semibold text-[#2F2D2A] tabular-nums">
                  $0 CAD
                </div>
                <div className="text-[11px] text-[#6D655C] mt-0.5">GTA Delivery</div>
              </div>
            </div>

            {section.content && (
              <p className="text-xs text-[#6D655C] leading-relaxed">{section.content}</p>
            )}
          </div>

          <div className="space-y-4">
            {/* Material Palette Switcher for Interactive 3D Scene */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A7165]">
                3D Finish Theme
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPaletteKey('ivory_gold')}
                  className={`px-2.5 py-1 rounded-[4px] text-[11px] font-semibold transition-colors cursor-pointer border ${
                    paletteKey === 'ivory_gold'
                      ? 'bg-[#2F2D2A] text-[#FAF8F4] border-[#2F2D2A]'
                      : 'bg-white text-[#5C554C] border-[#DED5C7] hover:border-[#B4925A]'
                  }`}
                >
                  Ivory &amp; Gold
                </button>
                <button
                  type="button"
                  onClick={() => setPaletteKey('espresso_brass')}
                  className={`px-2.5 py-1 rounded-[4px] text-[11px] font-semibold transition-colors cursor-pointer border ${
                    paletteKey === 'espresso_brass'
                      ? 'bg-[#2F2D2A] text-[#FAF8F4] border-[#2F2D2A]'
                      : 'bg-white text-[#5C554C] border-[#DED5C7] hover:border-[#B4925A]'
                  }`}
                >
                  Espresso &amp; Brass
                </button>
              </div>
            </div>

            {/* Single Primary Accent CTA + Quiet Secondary Link */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={section.buttonUrl || '/shop'}
                className="inline-flex items-center gap-2 bg-[#B4925A] hover:bg-[#9D7D49] text-white font-semibold px-6 py-3.5 text-xs tracking-[0.12em] uppercase rounded-[4px] transition-all hover:-translate-y-0.5 shadow-xs"
              >
                <Gift className="w-4 h-4" />
                <span>{section.buttonText || `SHOP ${resolvedPromo.discountPercent}% OFF CATALOG`}</span>
              </Link>
              <Link
                to={section.secondaryButtonUrl || '/category/mattresses'}
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#2F2D2A] hover:text-[#B4925A] px-2 py-2 transition-colors"
              >
                <span>{section.secondaryButtonText || 'Shop Mattresses'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Right Interactive 3D WebGL Showcase Viewport */}
        <div className="lg:col-span-7 relative bg-[#F3EFE7] min-h-[340px] sm:min-h-[410px] lg:min-h-[450px]">
          {webglUnavailable ? (
            <div className="w-full h-full min-h-[340px] flex flex-col items-center justify-center p-8 text-center space-y-3 bg-[#F3EFE7]">
              <div className="w-16 h-16 rounded-full border border-[#B4925A] bg-[#FAF8F4] flex items-center justify-center">
                <Gift className="w-8 h-8 text-[#B4925A]" />
              </div>
              <div className="font-serif text-3xl text-[#2F2D2A]">
                {resolvedPromo.enabled ? `${resolvedPromo.discountPercent}% Off All Products` : resolvedPromo.title}
              </div>
              <p className="text-xs text-[#5C554C] max-w-sm">
                North Haven Atelier Event — {resolvedPromo.enabled ? `${resolvedPromo.discountPercent}% savings applied across our entire Canadian catalog.` : 'Website Cash on Delivery booking with Free Delivery GTA.'}
              </p>
            </div>
          ) : (
            <div
              ref={mountRef}
              className="w-full h-full min-h-[340px] sm:min-h-[410px] lg:min-h-[450px] cursor-grab active:cursor-grabbing"
              aria-label={`Interactive 3D ${resolvedPromo.title} Atelier Scene`}
            />
          )}

          {/* Bottom-Right Subtle Opaque Control Hint (Zero Backdrop-Filter over WebGL) */}
          <div className="absolute bottom-3.5 right-3.5 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoSpin((s) => !s)}
              className="inline-flex items-center gap-1.5 bg-[#FAF8F4] border border-[#DED5C7] hover:border-[#B4925A] text-[#2F2D2A] px-2.5 py-1.5 rounded-[4px] text-[10px] font-semibold uppercase tracking-wider cursor-pointer shadow-2xs"
            >
              <RotateCw className="w-3 h-3 text-[#B4925A]" />
              <span>{autoSpin ? 'Auto-Rotate On' : 'Paused'}</span>
            </button>
            <div className="hidden sm:inline-flex items-center gap-1.5 bg-[#FAF8F4] border border-[#DED5C7] text-[#5C554C] px-2.5 py-1.5 rounded-[4px] text-[10px] font-medium uppercase tracking-wider pointer-events-none">
              <Compass className="w-3 h-3 text-[#B4925A]" />
              <span>Drag to Rotate 3D</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
