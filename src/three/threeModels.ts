import * as THREE from 'three';
import {
  FinishPalette,
  FINISH_PALETTES,
  createBoucleFabricTexture,
  createWoodGrainTexture,
  createCalacattaMarbleTexture,
  createQuiltedMattressTexture,
  createContactShadowTexture
} from './threeTextures';

export type FurnitureModelKey =
  | 'sectional'
  | 'bed'
  | 'bunk_bed'
  | 'mattress'
  | 'dining_set'
  | 'coffee_table'
  | 'accent_chair';

export interface FurnitureModelMeta {
  key: FurnitureModelKey;
  label: string;
  subtitle: string;
  specs: string;
  explodeHint: string;
}

export const FURNITURE_MODELS_META: FurnitureModelMeta[] = [
  {
    key: 'sectional',
    label: 'Sleeper Sectional',
    subtitle: 'Luna & Norfinch Pull-Out Series',
    specs: '112" W x 84" D • Solid Birch Frame • Reversible Chaise',
    explodeHint: 'Slide Explode to inspect sleeper frame & cushion core'
  },
  {
    key: 'bed',
    label: 'LED Halo Storage Bed',
    subtitle: 'Champagne Wingback & Chateau Series',
    specs: '68" W x 88" L • Birch Slat Deck • 2700K Ambient Halo',
    explodeHint: 'Slide Explode to reveal solid birch slat platform'
  },
  {
    key: 'bunk_bed',
    label: 'Staircase Bunk Bed',
    subtitle: 'Muskoka Twin-Over-Full Solid Pine',
    specs: '98" L x 58" W x 65" H • 4 Storage Drawers',
    explodeHint: 'Slide Explode to separate upper bunk & storage stairs'
  },
  {
    key: 'mattress',
    label: 'Hybrid Coil Mattress',
    subtitle: 'Royal Comfort & Cloud Plush Series',
    specs: '1,200+ Pocket Coils • Cooling Gel • 120-Night Trial',
    explodeHint: 'Slide Explode to reveal 4-layer pocket-coil anatomy'
  },
  {
    key: 'dining_set',
    label: 'Calacatta Dining Set',
    subtitle: 'Calacatta Stone & Montcalm Series',
    specs: '79" L x 39" W • 12mm Sintered Porcelain • 6 Chairs',
    explodeHint: 'Slide Explode to view chamfered top & pedestal base'
  },
  {
    key: 'coffee_table',
    label: '3-Pc Table Set',
    subtitle: 'Kensington Marble & Brass Trio',
    specs: '48" Oval Coffee + 2x 20" End Tables • Brass Legs',
    explodeHint: 'Slide Explode to elevate beveled stone tabletops'
  },
  {
    key: 'accent_chair',
    label: 'Sculptural Lounge',
    subtitle: 'Belgrave Walnut & Boucle Chair',
    specs: '31" W x 33" D • Mortise-and-Tenon American Walnut',
    explodeHint: 'Slide Explode to separate walnut cradle & boucle cushions'
  }
];

export function mapProductCategoryToModelKey(category = '', subcategory = '', name = ''): FurnitureModelKey {
  const haystack = `${category} ${subcategory} ${name}`.toLowerCase();
  if (haystack.includes('bunk')) return 'bunk_bed';
  if (haystack.includes('mattress')) return 'mattress';
  if (haystack.includes('coffee') || haystack.includes('occasional') || haystack.includes('console')) return 'coffee_table';
  if (haystack.includes('dining chair') || haystack.includes('accent chair') || haystack.includes('lounge chair') || haystack.includes('bench') || haystack.includes('ottoman')) return 'accent_chair';
  if (haystack.includes('dining')) return 'dining_set';
  if (haystack.includes('bedframe') || haystack.includes('bed') || haystack.includes('bedroom') || haystack.includes('duvet') || haystack.includes('bedding') || haystack.includes('atelier')) return 'bed';
  return 'sectional';
}

// Helper: beveled rounded rectangle extrude geometry laid flat on XZ or standing cleanly
function createRoundedBoxGeo(width: number, height: number, depth: number, radius = 0.04, bevel = 0.015): THREE.BufferGeometry {
  const w = Math.max(0.02, width - bevel * 2);
  const d = Math.max(0.02, depth - bevel * 2);
  const r = Math.min(radius, w * 0.45, d * 0.45);
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2 + r, -d / 2);
  shape.lineTo(w / 2 - r, -d / 2);
  shape.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
  shape.lineTo(w / 2, d / 2 - r);
  shape.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
  shape.lineTo(-w / 2 + r, d / 2);
  shape.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r);
  shape.lineTo(-w / 2, -d / 2 + r);
  shape.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);

  const extrudeDepth = Math.max(0.01, height - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: bevel > 0,
    bevelSegments: 3,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

function createOvalGeo(width: number, height: number, depth: number, bevel = 0.012): THREE.BufferGeometry {
  const rx = width / 2 - bevel;
  const rz = depth / 2 - bevel;
  const curve = new THREE.EllipseCurve(0, 0, rx, rz, 0, Math.PI * 2, false, 0);
  const shape = new THREE.Shape(curve.getPoints(48));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, height - bevel * 2),
    bevelEnabled: bevel > 0,
    bevelSegments: 3,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

export interface ExplodablePart {
  mesh: THREE.Object3D;
  basePos: THREE.Vector3;
  explodeOffset: THREE.Vector3;
}

export interface BuiltFurnitureAssembly {
  root: THREE.Group;
  parts: ExplodablePart[];
  materials: {
    fabric: THREE.MeshStandardMaterial;
    fabricAccent: THREE.MeshStandardMaterial;
    wood: THREE.MeshStandardMaterial;
    stone: THREE.MeshStandardMaterial;
    metal: THREE.MeshStandardMaterial;
    darkMetal: THREE.MeshStandardMaterial;
    mattressTop: THREE.MeshStandardMaterial;
    ledGlow: THREE.MeshStandardMaterial;
    ceramic: THREE.MeshStandardMaterial;
  };
  applyPalette: (palette: FinishPalette, maxAniso?: number) => void;
  setExplode: (amount: number) => void;
  dispose: () => void;
}

export function buildFurnitureAssembly(
  modelKey: FurnitureModelKey,
  initialPalette: FinishPalette = FINISH_PALETTES[0],
  maxAniso = 4,
  enableShadows = true
): BuiltFurnitureAssembly {
  const root = new THREE.Group();
  const parts: ExplodablePart[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const textures: THREE.Texture[] = [];

  const fabricTex = createBoucleFabricTexture(initialPalette.fabricHex, maxAniso);
  const woodTex = createWoodGrainTexture(initialPalette.woodHex, maxAniso);
  const stoneTex = createCalacattaMarbleTexture(initialPalette.stoneHex, maxAniso);
  const mattressTex = createQuiltedMattressTexture(maxAniso);
  const shadowTex = createContactShadowTexture();
  textures.push(fabricTex, woodTex, stoneTex, mattressTex, shadowTex);

  const materials = {
    fabric: new THREE.MeshStandardMaterial({
      map: fabricTex,
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0.02
    }),
    fabricAccent: new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialPalette.fabricHex).offsetHSL(0.01, 0.04, -0.09),
      roughness: 0.85,
      metalness: 0.02
    }),
    wood: new THREE.MeshStandardMaterial({
      map: woodTex,
      color: 0xffffff,
      roughness: 0.46,
      metalness: 0.04
    }),
    stone: new THREE.MeshStandardMaterial({
      map: stoneTex,
      color: 0xffffff,
      roughness: 0.18,
      metalness: 0.04
    }),
    metal: new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialPalette.accentMetalHex),
      roughness: 0.2,
      metalness: 0.9
    }),
    darkMetal: new THREE.MeshStandardMaterial({
      color: 0x2b2927,
      roughness: 0.34,
      metalness: 0.78
    }),
    mattressTop: new THREE.MeshStandardMaterial({
      map: mattressTex,
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.02
    }),
    ledGlow: new THREE.MeshStandardMaterial({
      color: 0xffe4ad,
      emissive: new THREE.Color(0xffbd59),
      emissiveIntensity: 1.35,
      roughness: 0.3
    }),
    ceramic: new THREE.MeshStandardMaterial({
      color: 0xeae2d6,
      roughness: 0.62,
      metalness: 0.02
    })
  };

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  const addPart = (
    mesh: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    ex = 0,
    ey = 0,
    ez = 0,
    parent: THREE.Object3D = root
  ) => {
    mesh.position.set(x, y, z);
    mesh.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = enableShadows;
        child.receiveShadow = enableShadows;
      }
    });
    parent.add(mesh);
    parts.push({
      mesh,
      basePos: new THREE.Vector3(x, y, z),
      explodeOffset: new THREE.Vector3(ex, ey, ez)
    });
    return mesh;
  };

  // Contact shadow disc grounded under every model
  const shadowGeo = trackGeo(new THREE.PlaneGeometry(3.8, 3.2));
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.85,
    depthWrite: false
  });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.position.y = 0.003;
  root.add(shadowPlane);

  if (modelKey === 'sectional') {
    // 1. Solid birch plinth base + tapered walnut legs + pull-out trundle rail
    const plinthGeo = trackGeo(createRoundedBoxGeo(2.75, 0.09, 0.96, 0.03, 0.01));
    const chaisePlinthGeo = trackGeo(createRoundedBoxGeo(0.95, 0.09, 1.72, 0.03, 0.01));
    addPart(new THREE.Mesh(plinthGeo, materials.wood), 0, 0.16, -0.35, 0, -0.05, 0);
    addPart(new THREE.Mesh(chaisePlinthGeo, materials.wood), 0.9, 0.16, 0.03, 0, -0.05, 0.1);

    const legGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.02, 0.12, 16));
    const brassShoeGeo = trackGeo(new THREE.CylinderGeometry(0.021, 0.019, 0.028, 16));
    [
      [-1.25, -0.74], [0.25, -0.74], [1.26, -0.74],
      [-1.25, 0.04], [0.48, 0.78], [1.26, 0.78]
    ].forEach(([lx, lz]) => {
      const legGroup = new THREE.Group();
      const woodLeg = new THREE.Mesh(legGeo, materials.wood);
      woodLeg.position.y = 0.06;
      const shoe = new THREE.Mesh(brassShoeGeo, materials.metal);
      shoe.position.y = 0.014;
      legGroup.add(woodLeg, shoe);
      addPart(legGroup, lx, 0, lz, 0, -0.08, 0);
    });

    // Pull-out sleeper frame sliding smoothly out on Explode!
    const pullOutDeck = new THREE.Group();
    const metalFrameGeo = trackGeo(createRoundedBoxGeo(1.56, 0.06, 0.85, 0.02, 0.005));
    const sleeperMattressGeo = trackGeo(createRoundedBoxGeo(1.48, 0.13, 0.82, 0.04, 0.015));
    pullOutDeck.add(
      new THREE.Mesh(metalFrameGeo, materials.darkMetal),
      (() => {
        const m = new THREE.Mesh(sleeperMattressGeo, materials.mattressTop);
        m.position.y = 0.09;
        return m;
      })()
    );
    addPart(pullOutDeck, -0.45, 0.25, -0.2, 0, 0.02, 0.82);

    // 2. Upholstered frame deck + Left & Right Armrests
    const deckGeo = trackGeo(createRoundedBoxGeo(2.72, 0.16, 0.94, 0.03, 0.015));
    addPart(new THREE.Mesh(deckGeo, materials.fabric), 0, 0.28, -0.35, 0, 0.06, 0);
    const armGeo = trackGeo(createRoundedBoxGeo(0.2, 0.5, 0.96, 0.04, 0.02));
    addPart(new THREE.Mesh(armGeo, materials.fabric), -1.28, 0.44, -0.35, -0.22, 0.1, 0);
    addPart(new THREE.Mesh(armGeo, materials.fabric), 1.28, 0.44, 0.03, 0.22, 0.1, 0);

    // 3. Sculpted Seat Cushions (3) & Chaise Longue Cushion
    const seatGeo = trackGeo(createRoundedBoxGeo(0.78, 0.19, 0.88, 0.05, 0.025));
    [-0.78, 0.04].forEach((sx, i) => {
      addPart(new THREE.Mesh(seatGeo, materials.fabric), sx, 0.44, -0.32, 0, 0.28 + i * 0.03, 0.05);
    });
    const chaiseGeo = trackGeo(createRoundedBoxGeo(0.86, 0.19, 1.62, 0.05, 0.025));
    addPart(new THREE.Mesh(chaiseGeo, materials.fabric), 0.88, 0.44, 0.04, 0.08, 0.3, 0.14);

    // 4. Back Frame + Plump Backrest Pillows + Accent Toss Cushions
    const backRailGeo = trackGeo(createRoundedBoxGeo(2.72, 0.56, 0.2, 0.035, 0.02));
    addPart(new THREE.Mesh(backRailGeo, materials.fabric), 0, 0.56, -0.74, 0, 0.15, -0.22);

    const backPillowGeo = trackGeo(createRoundedBoxGeo(0.76, 0.42, 0.22, 0.06, 0.03));
    [-0.78, 0.04, 0.86].forEach((bx) => {
      const p = new THREE.Mesh(backPillowGeo, materials.fabric);
      p.rotation.x = -0.14;
      addPart(p, bx, 0.72, -0.56, 0, 0.44, -0.16);
    });

    const tossGeo = trackGeo(createRoundedBoxGeo(0.36, 0.34, 0.13, 0.06, 0.03));
    const tossL = new THREE.Mesh(tossGeo, materials.fabricAccent);
    tossL.rotation.set(-0.2, 0.38, 0.08);
    addPart(tossL, -1.03, 0.68, -0.44, -0.12, 0.58, 0.08);
    const tossR = new THREE.Mesh(tossGeo, materials.fabricAccent);
    tossR.rotation.set(-0.2, -0.42, -0.06);
    addPart(tossR, 1.05, 0.68, -0.44, 0.12, 0.58, 0.08);
  } else if (modelKey === 'bed') {
    // 1. Tall Wingback Channel-Tufted Headboard + Warm 2700K LED Halo
    const hbBackingGeo = trackGeo(createRoundedBoxGeo(2.08, 1.32, 0.12, 0.04, 0.02));
    addPart(new THREE.Mesh(hbBackingGeo, materials.fabric), 0, 0.76, -1.08, 0, 0.12, -0.25);

    const ledStripGeo = trackGeo(createRoundedBoxGeo(2.13, 1.35, 0.03, 0.04, 0.005));
    addPart(new THREE.Mesh(ledStripGeo, materials.ledGlow), 0, 0.76, -1.14, 0, 0.14, -0.34);

    // 7 plush vertical upholstered channels
    const channelGeo = trackGeo(createRoundedBoxGeo(0.26, 1.24, 0.08, 0.04, 0.022));
    for (let i = -3; i <= 3; i++) {
      addPart(new THREE.Mesh(channelGeo, materials.fabricAccent), i * 0.28, 0.76, -1.01, i * 0.02, 0.18, -0.18);
    }

    // Wingback side ears
    const wingGeo = trackGeo(createRoundedBoxGeo(0.11, 1.32, 0.28, 0.03, 0.015));
    addPart(new THREE.Mesh(wingGeo, materials.fabric), -1.06, 0.76, -0.97, -0.22, 0.12, -0.15);
    addPart(new THREE.Mesh(wingGeo, materials.fabric), 1.06, 0.76, -0.97, 0.22, 0.12, -0.15);

    // 2. Upholstered Platform Frame + Solid Birch Slats (revealed when mattress lifts on explode!)
    const sideRailGeo = trackGeo(createRoundedBoxGeo(0.1, 0.26, 2.08, 0.02, 0.01));
    const footRailGeo = trackGeo(createRoundedBoxGeo(2.04, 0.26, 0.1, 0.02, 0.01));
    addPart(new THREE.Mesh(sideRailGeo, materials.fabric), -0.97, 0.2, 0, -0.14, 0, 0);
    addPart(new THREE.Mesh(sideRailGeo, materials.fabric), 0.97, 0.2, 0, 0.14, 0, 0);
    addPart(new THREE.Mesh(footRailGeo, materials.fabric), 0, 0.2, 1.02, 0, 0, 0.18);

    const slatGroup = new THREE.Group();
    const slatGeo = trackGeo(createRoundedBoxGeo(1.82, 0.026, 0.09, 0.008, 0.003));
    for (let s = 0; s < 10; s++) {
      const slat = new THREE.Mesh(slatGeo, materials.wood);
      slat.position.set(0, 0, -0.82 + s * 0.185);
      slatGroup.add(slat);
    }
    addPart(slatGroup, 0, 0.25, 0, 0, 0.22, 0);

    // 3. Mattress + Folded Linen Duvet + Layered Pillows
    const matGeo = trackGeo(createRoundedBoxGeo(1.82, 0.26, 1.96, 0.05, 0.02));
    addPart(new THREE.Mesh(matGeo, materials.mattressTop), 0, 0.39, 0.02, 0, 0.56, 0);

    const duvetGeo = trackGeo(createRoundedBoxGeo(1.88, 0.12, 1.24, 0.06, 0.025));
    addPart(new THREE.Mesh(duvetGeo, materials.fabricAccent), 0, 0.49, 0.36, 0, 0.72, 0.04);

    const pillowGeo = trackGeo(createRoundedBoxGeo(0.68, 0.15, 0.38, 0.06, 0.03));
    [-0.44, 0.44].forEach((px) => {
      const p1 = new THREE.Mesh(pillowGeo, materials.mattressTop);
      p1.rotation.x = 0.24;
      addPart(p1, px, 0.6, -0.72, 0, 0.85, -0.05);
    });
  } else if (modelKey === 'bunk_bed') {
    // 1. Four Solid Hardwood Corner Posts + Railings
    const postGeo = trackGeo(createRoundedBoxGeo(0.11, 1.88, 0.11, 0.015, 0.008));
    [[-1.08, -0.7], [1.08, -0.7], [-1.08, 0.7], [1.08, 0.7]].forEach(([x, z]) => {
      addPart(new THREE.Mesh(postGeo, materials.wood), x, 0.94, z, 0, 0, 0);
    });

    // Lower Full Bed Deck + Mattress
    const lowRailGeo = trackGeo(createRoundedBoxGeo(2.16, 0.14, 1.4, 0.02, 0.01));
    addPart(new THREE.Mesh(lowRailGeo, materials.wood), 0, 0.28, 0, 0, 0, 0);
    const lowMatGeo = trackGeo(createRoundedBoxGeo(1.98, 0.22, 1.28, 0.04, 0.02));
    addPart(new THREE.Mesh(lowMatGeo, materials.mattressTop), 0, 0.44, 0, 0, 0.18, 0.22);

    // Upper Twin Bunk Deck + Guardrails + Spindles
    const upGroup = new THREE.Group();
    const upFrame = new THREE.Mesh(trackGeo(createRoundedBoxGeo(2.16, 0.12, 1.02, 0.02, 0.01)), materials.wood);
    upGroup.add(upFrame);
    const topRail = new THREE.Mesh(trackGeo(createRoundedBoxGeo(2.16, 0.06, 0.06, 0.01, 0.005)), materials.wood);
    topRail.position.set(0, 0.36, 0.48);
    const backTopRail = topRail.clone();
    backTopRail.position.set(0, 0.36, -0.48);
    upGroup.add(topRail, backTopRail);

    const spindleGeo = trackGeo(createRoundedBoxGeo(0.035, 0.32, 0.035, 0.006, 0.003));
    for (let sp = -0.9; sp <= 0.9; sp += 0.22) {
      const fSpindle = new THREE.Mesh(spindleGeo, materials.wood);
      fSpindle.position.set(sp, 0.19, 0.48);
      const bSpindle = new THREE.Mesh(spindleGeo, materials.wood);
      bSpindle.position.set(sp, 0.19, -0.48);
      upGroup.add(fSpindle, bSpindle);
    }
    addPart(upGroup, 0, 1.28, -0.18, 0, 0.34, 0);

    const upMatGeo = trackGeo(createRoundedBoxGeo(1.98, 0.2, 0.92, 0.04, 0.02));
    addPart(new THREE.Mesh(upMatGeo, materials.mattressTop), 0, 1.42, -0.18, 0, 0.62, 0);

    // Storage Staircase with 4 Drawers + Brass Pulls
    const stairGroup = new THREE.Group();
    const knobGeo = trackGeo(new THREE.SphereGeometry(0.02, 12, 12));
    for (let st = 0; st < 4; st++) {
      const h = (st + 1) * 0.33;
      const stepBox = new THREE.Mesh(
        trackGeo(createRoundedBoxGeo(0.42, h, 0.32, 0.015, 0.006)),
        materials.wood
      );
      stepBox.position.set(0, h / 2, st * 0.31 - 0.45);
      stairGroup.add(stepBox);

      const drawerKnob = new THREE.Mesh(knobGeo, materials.metal);
      drawerKnob.position.set(0.22, h - 0.14, st * 0.31 - 0.45);
      stairGroup.add(drawerKnob);
    }
    addPart(stairGroup, 1.32, 0, 0.02, 0.45, 0, 0);
  } else if (modelKey === 'mattress') {
    // Architectural 4-Layer Cutaway Hybrid Mattress!
    // Layer 1: Encased High-Density Base Foam Tray
    const baseTrayGeo = trackGeo(createRoundedBoxGeo(1.88, 0.08, 2.18, 0.04, 0.012));
    addPart(new THREE.Mesh(baseTrayGeo, materials.darkMetal), 0, 0.06, 0, 0, -0.02, 0);

    // Layer 2: 35 Individual Tempered Steel Pocket Coils
    const coilGroup = new THREE.Group();
    const coilGeo = trackGeo(new THREE.CylinderGeometry(0.075, 0.075, 0.19, 14, 1, true));
    const coilCapGeo = trackGeo(new THREE.TorusGeometry(0.075, 0.009, 8, 18));
    coilCapGeo.rotateX(Math.PI / 2);

    for (let ix = -2; ix <= 2; ix++) {
      for (let iz = -3; iz <= 3; iz++) {
        const cx = ix * 0.31;
        const cz = iz * 0.27;
        const coilMesh = new THREE.Mesh(coilGeo, materials.metal);
        const capTop = new THREE.Mesh(coilCapGeo, materials.metal);
        capTop.position.y = 0.095;
        const capBot = new THREE.Mesh(coilCapGeo, materials.metal);
        capBot.position.y = -0.095;
        const single = new THREE.Group();
        single.add(coilMesh, capTop, capBot);
        single.position.set(cx, 0, cz);
        coilGroup.add(single);
      }
    }
    addPart(coilGroup, 0, 0.2, 0, 0, 0.16, 0);

    // Layer 3: Cooling Gel Transition Foam Slab
    const gelSlabGeo = trackGeo(createRoundedBoxGeo(1.84, 0.08, 2.14, 0.04, 0.012));
    const gelMat = new THREE.MeshStandardMaterial({
      color: 0xb7cad8,
      roughness: 0.72,
      metalness: 0.04
    });
    const gelMesh = new THREE.Mesh(gelSlabGeo, gelMat);
    addPart(gelMesh, 0, 0.34, 0, 0, 0.42, 0);

    // Layer 4: Quilted Eurotop Cushion Cap + Charcoal Border Piping
    const topQuiltGeo = trackGeo(createRoundedBoxGeo(1.88, 0.11, 2.18, 0.055, 0.02));
    addPart(new THREE.Mesh(topQuiltGeo, materials.mattressTop), 0, 0.44, 0, 0, 0.72, 0);

    const pipingGeo = trackGeo(createRoundedBoxGeo(1.9, 0.022, 2.2, 0.05, 0.006));
    addPart(new THREE.Mesh(pipingGeo, materials.fabricAccent), 0, 0.39, 0, 0, 0.62, 0);
  } else if (modelKey === 'dining_set') {
    // 1. Chamfered Calacatta Sintered Stone Tabletop + Bronze/Oak V-Pedestal
    const topGeo = trackGeo(createRoundedBoxGeo(2.46, 0.055, 1.18, 0.12, 0.015));
    addPart(new THREE.Mesh(topGeo, materials.stone), 0, 0.75, 0, 0, 0.38, 0);

    const subFrameGeo = trackGeo(createRoundedBoxGeo(1.86, 0.04, 0.76, 0.04, 0.008));
    addPart(new THREE.Mesh(subFrameGeo, materials.darkMetal), 0, 0.71, 0, 0, 0.18, 0);

    const pedWingGeo = trackGeo(createRoundedBoxGeo(0.14, 0.7, 0.62, 0.02, 0.008));
    [-0.68, 0.68].forEach((px) => {
      const legA = new THREE.Mesh(pedWingGeo, materials.darkMetal);
      legA.rotation.z = px < 0 ? 0.18 : -0.18;
      addPart(legA, px, 0.35, 0, px < 0 ? -0.15 : 0.15, 0, 0);
    });

    // Centerpiece ceramic vase on table
    const vaseGeo = trackGeo(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.01, 0),
          new THREE.Vector2(0.09, 0.01),
          new THREE.Vector2(0.11, 0.12),
          new THREE.Vector2(0.05, 0.24),
          new THREE.Vector2(0.07, 0.28)
        ],
        24
      )
    );
    addPart(new THREE.Mesh(vaseGeo, materials.ceramic), 0, 0.78, 0, 0, 0.56, 0);

    // 2. 6 Tailored Dining Chairs with Brass Taper Legs
    const chairSeatGeo = trackGeo(createRoundedBoxGeo(0.44, 0.08, 0.44, 0.05, 0.015));
    const chairBackGeo = trackGeo(createRoundedBoxGeo(0.44, 0.44, 0.08, 0.05, 0.015));
    const chairLegGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.011, 0.44, 12));

    const chairPlacements: Array<[number, number, number]> = [
      [-0.74, -0.78, 0],
      [0, -0.78, 0],
      [0.74, -0.78, 0],
      [-0.74, 0.78, Math.PI],
      [0, 0.78, Math.PI],
      [0.74, 0.78, Math.PI]
    ];

    chairPlacements.forEach(([cx, cz, rotY], idx) => {
      const chair = new THREE.Group();
      const cSeat = new THREE.Mesh(chairSeatGeo, materials.fabric);
      cSeat.position.y = 0.45;
      const cBack = new THREE.Mesh(chairBackGeo, materials.fabric);
      cBack.position.set(0, 0.68, -0.19);
      cBack.rotation.x = -0.1;
      chair.add(cSeat, cBack);

      [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(chairLegGeo, materials.metal);
        leg.position.set(lx, 0.22, lz);
        chair.add(leg);
      });
      chair.rotation.y = rotY;
      const zPush = cz < 0 ? -0.32 : 0.32;
      addPart(chair, cx, 0, cz, (idx % 3 - 1) * 0.12, 0, zPush);
    });
  } else if (modelKey === 'coffee_table') {
    // 3-Piece Oval Calacatta Coffee + Twin End Tables on Brushed Brass Legs
    const ovalTopGeo = trackGeo(createOvalGeo(1.52, 0.05, 0.86, 0.014));
    addPart(new THREE.Mesh(ovalTopGeo, materials.stone), 0, 0.45, 0.1, 0, 0.34, 0);

    const coffeeApronGeo = trackGeo(createOvalGeo(1.4, 0.03, 0.74, 0.008));
    addPart(new THREE.Mesh(coffeeApronGeo, materials.metal), 0, 0.415, 0.1, 0, 0.14, 0);

    const coffeeLegGeo = trackGeo(new THREE.CylinderGeometry(0.024, 0.014, 0.42, 14));
    [[-0.48, -0.18], [0.48, -0.18], [-0.48, 0.38], [0.48, 0.38]].forEach(([lx, lz]) => {
      addPart(new THREE.Mesh(coffeeLegGeo, materials.metal), lx, 0.21, lz, 0, 0, 0);
    });

    // Coffee table styling tray + bowl
    const bookGeo = trackGeo(createRoundedBoxGeo(0.32, 0.04, 0.24, 0.01, 0.004));
    addPart(new THREE.Mesh(bookGeo, materials.fabricAccent), -0.18, 0.49, 0.12, 0, 0.48, 0);

    // 2 Round End Tables flanking left & right
    const roundTopGeo = trackGeo(new THREE.CylinderGeometry(0.36, 0.36, 0.042, 36));
    const endLegGeo = trackGeo(new THREE.CylinderGeometry(0.019, 0.011, 0.54, 14));
    [-1.25, 1.25].forEach((tx, idx) => {
      const endTop = new THREE.Mesh(roundTopGeo, materials.stone);
      addPart(endTop, tx, 0.56, -0.25, idx === 0 ? -0.24 : 0.24, 0.3, -0.1);

      const legsGroup = new THREE.Group();
      for (let a = 0; a < 4; a++) {
        const ang = (a * Math.PI) / 2 + Math.PI / 4;
        const leg = new THREE.Mesh(endLegGeo, materials.metal);
        leg.position.set(Math.cos(ang) * 0.22, 0.27, Math.sin(ang) * 0.22);
        legsGroup.add(leg);
      }
      addPart(legsGroup, tx, 0, -0.25, idx === 0 ? -0.24 : 0.24, 0, -0.1);
    });
  } else if (modelKey === 'accent_chair') {
    // Sculptural Solid Walnut Cradle + Enveloping Boucle Cushions
    const cradleBaseGeo = trackGeo(createRoundedBoxGeo(0.92, 0.07, 0.94, 0.06, 0.014));
    addPart(new THREE.Mesh(cradleBaseGeo, materials.wood), 0, 0.3, 0, 0, 0, 0);

    const chairLegGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.02, 0.32, 16));
    [[-0.36, -0.36], [0.36, -0.36], [-0.36, 0.36], [0.36, 0.36]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(chairLegGeo, materials.wood);
      leg.rotation.z = lx < 0 ? 0.1 : -0.1;
      leg.rotation.x = lz < 0 ? -0.08 : 0.08;
      addPart(leg, lx, 0.15, lz, 0, -0.05, 0);
    });

    const armWoodGeo = trackGeo(createRoundedBoxGeo(0.07, 0.34, 0.88, 0.03, 0.012));
    addPart(new THREE.Mesh(armWoodGeo, materials.wood), -0.46, 0.49, -0.02, -0.26, 0.05, 0);
    addPart(new THREE.Mesh(armWoodGeo, materials.wood), 0.46, 0.49, -0.02, 0.26, 0.05, 0);

    const seatCushionGeo = trackGeo(createRoundedBoxGeo(0.78, 0.2, 0.82, 0.07, 0.03));
    addPart(new THREE.Mesh(seatCushionGeo, materials.fabric), 0, 0.44, 0.02, 0, 0.34, 0.08);

    const backCushionGeo = trackGeo(createRoundedBoxGeo(0.76, 0.56, 0.2, 0.07, 0.03));
    const backMesh = new THREE.Mesh(backCushionGeo, materials.fabric);
    backMesh.rotation.x = -0.22;
    addPart(backMesh, 0, 0.72, -0.34, 0, 0.48, -0.22);

    const lumbarGeo = trackGeo(createRoundedBoxGeo(0.46, 0.26, 0.12, 0.06, 0.025));
    const lumbar = new THREE.Mesh(lumbarGeo, materials.fabricAccent);
    lumbar.rotation.x = -0.26;
    addPart(lumbar, 0, 0.62, -0.16, 0, 0.64, 0.05);
  }

  const applyPalette = (palette: FinishPalette, aniso = maxAniso) => {
    const nextFabric = createBoucleFabricTexture(palette.fabricHex, aniso);
    const nextWood = createWoodGrainTexture(palette.woodHex, aniso);
    const nextStone = createCalacattaMarbleTexture(palette.stoneHex, aniso);
    textures.push(nextFabric, nextWood, nextStone);

    if (materials.fabric.map && materials.fabric.map !== nextFabric) {
      materials.fabric.map.dispose();
    }
    materials.fabric.map = nextFabric;
    materials.fabric.needsUpdate = true;

    materials.fabricAccent.color.set(palette.fabricHex).offsetHSL(0.01, 0.04, -0.09);

    if (materials.wood.map && materials.wood.map !== nextWood) {
      materials.wood.map.dispose();
    }
    materials.wood.map = nextWood;
    materials.wood.needsUpdate = true;

    if (materials.stone.map && materials.stone.map !== nextStone) {
      materials.stone.map.dispose();
    }
    materials.stone.map = nextStone;
    materials.stone.needsUpdate = true;

    materials.metal.color.set(palette.accentMetalHex);
  };

  const setExplode = (amount: number) => {
    const t = THREE.MathUtils.clamp(amount, 0, 1);
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      p.mesh.position.set(
        p.basePos.x + p.explodeOffset.x * t,
        p.basePos.y + p.explodeOffset.y * t,
        p.basePos.z + p.explodeOffset.z * t
      );
    }
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    textures.forEach((tx) => tx.dispose());
    Object.values(materials).forEach((m) => m.dispose());
    shadowMat.dispose();
  };

  return { root, parts, materials, applyPalette, setExplode, dispose };
}
