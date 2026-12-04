import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {
  FurnitureModelKey,
  FURNITURE_MODELS_META,
  BuiltFurnitureAssembly,
  buildFurnitureAssembly
} from '../three/threeModels';
import { FINISH_PALETTES } from '../three/threeTextures';
import { ChevronDown, ChevronUp, RotateCw, Layers, Camera, Compass } from 'lucide-react';

interface CameraPreset {
  id: 'hero' | 'front' | 'top' | 'side';
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'hero', label: '3/4 Studio', position: [3.25, 2.05, 3.65], target: [0, 0.55, 0] },
  { id: 'front', label: 'Front', position: [0, 1.35, 4.15], target: [0, 0.58, 0] },
  { id: 'side', label: 'Profile', position: [4.05, 1.45, 0.35], target: [0, 0.55, 0] },
  { id: 'top', label: 'Plan View', position: [0.05, 4.75, 0.95], target: [0, 0.4, 0] }
];

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      (probeCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
    const isSoft = /swiftshader|llvmpipe|softpipe|mesa/i.test(renderer);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return isSoft;
  } catch {
    return true;
  }
}

interface Furniture3DViewerProps {
  initialModel?: FurnitureModelKey;
  showModelSelector?: boolean;
  heightClass?: string;
  productTitle?: string;
  productSubtitle?: string;
}

export const Furniture3DViewer: React.FC<Furniture3DViewerProps> = ({
  initialModel = 'sectional',
  showModelSelector = true,
  heightClass = 'h-[470px] sm:h-[540px] lg:h-[580px]',
  productTitle,
  productSubtitle
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [activeModel, setActiveModel] = useState<FurnitureModelKey>(initialModel);
  const [activeFinishId, setActiveFinishId] = useState<string>(FINISH_PALETTES[0].id);
  const [explodeTarget, setExplodeTarget] = useState<number>(0);
  const [activePreset, setActivePreset] = useState<CameraPreset['id']>('hero');
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [webglError, setWebglError] = useState<boolean>(false);

  // Sync external initialModel changes (e.g., navigating between Product Detail pages)
  useEffect(() => {
    setActiveModel(initialModel);
    setExplodeTarget(0);
    setActivePreset('hero');
  }, [initialModel]);

  // Live imperative refs so Three.js loop reads without re-mounting WebGL context
  const explodeTargetRef = useRef<number>(explodeTarget);
  const explodeCurrentRef = useRef<number>(0);
  const autoRotateRef = useRef<boolean>(autoRotate);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const assemblyRef = useRef<BuiltFurnitureAssembly | null>(null);
  const camTransitionRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(3.25, 2.05, 3.65),
    target: new THREE.Vector3(0, 0.55, 0)
  });

  useEffect(() => {
    explodeTargetRef.current = explodeTarget;
    requestRenderRef.current?.();
  }, [explodeTarget]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    requestRenderRef.current?.();
  }, [autoRotate]);

  // Apply palette updates smoothly without tearing down the WebGL context
  useEffect(() => {
    const palette = FINISH_PALETTES.find((p) => p.id === activeFinishId) || FINISH_PALETTES[0];
    if (assemblyRef.current) {
      assemblyRef.current.applyPalette(palette);
      requestRenderRef.current?.();
    }
  }, [activeFinishId]);

  const handleSelectPreset = (presetId: CameraPreset['id']) => {
    const found = CAMERA_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setActivePreset(presetId);
    camTransitionRef.current.pos.set(...found.position);
    camTransitionRef.current.target.set(...found.target);
    camTransitionRef.current.active = true;
    requestRenderRef.current?.();
  };

  // Core Three.js Lifecycle (rebuilds scene objects cleanly when model changes, disposes everything strictly)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    if (isSoftwareGl && autoRotate) {
      setAutoRotate(false);
      autoRotateRef.current = false;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false
      });
    } catch {
      setWebglError(true);
      return;
    }

    const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = !isSoftwareGl;
    if (!isSoftwareGl) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const maxAniso = isSoftwareGl ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // Architectural Cream Showroom Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F3EFE7');
    scene.fog = new THREE.Fog('#F3EFE7', 10, 22);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.72;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(3.25, 2.05, 3.65);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.55, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    controls.minDistance = 2.0;
    controls.maxDistance = 6.8;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.autoRotate = !isSoftwareGl && autoRotateRef.current;
    controls.autoRotateSpeed = 0.85;
    controls.update();

    const onControlStart = () => {
      camTransitionRef.current.active = false;
    };
    controls.addEventListener('start', onControlStart);

    // 3-Point Warm-Cool Showroom Lighting
    const hemi = new THREE.HemisphereLight(0xfefaf2, 0xd8cfc2, 0.75);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.05);
    keyLight.position.set(4.5, 6.2, 4.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 18;
      keyLight.shadow.camera.left = -3.5;
      keyLight.shadow.camera.right = 3.5;
      keyLight.shadow.camera.top = 3.5;
      keyLight.shadow.camera.bottom = -3.5;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbe6f6, 0.75);
    fillLight.position.set(-4.2, 3.2, -3.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf5ddb7, 0.8);
    rimLight.position.set(-2.5, 4.0, 4.8);
    scene.add(rimLight);

    let overheadAreaLight: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      overheadAreaLight = new THREE.RectAreaLight(0xfff5e4, 2.0, 5.2, 4.2);
      overheadAreaLight.position.set(0, 4.2, 0);
      overheadAreaLight.lookAt(0, 0, 0);
      scene.add(overheadAreaLight);
    }

    // Showroom Floor Stage Disc & Brass Accent Plinth Ring
    const floorGeo = new THREE.CircleGeometry(9.5, 48);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xf0ebe1,
      roughness: 0.86,
      metalness: 0.02
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    const ringGeo = new THREE.RingGeometry(2.15, 2.18, 64);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc5a880,
      transparent: true,
      opacity: 0.35
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.y = 0.002;
    scene.add(ringMesh);

    // Build Procedural Furniture Model
    const palette = FINISH_PALETTES.find((p) => p.id === activeFinishId) || FINISH_PALETTES[0];
    const assembly = buildFurnitureAssembly(activeModel, palette, maxAniso, !isSoftwareGl);
    assemblyRef.current = assembly;
    explodeCurrentRef.current = explodeTargetRef.current;
    assembly.setExplode(explodeCurrentRef.current);
    scene.add(assembly.root);

    // Subtle GPU-clean WebGL sync & coalesced demand render loop
    let rafId: number | null = null;
    let cancelled = false;
    let lastTime = performance.now();

    const afterDraw = (cb: () => void) => {
      if (!isSoftwareGl) {
        cb();
        return;
      }
      const gl2 = renderer.getContext() as WebGL2RenderingContext;
      if (!gl2 || typeof gl2.fenceSync !== 'function') {
        requestAnimationFrame(cb);
        return;
      }
      const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        requestAnimationFrame(cb);
        return;
      }
      const poll = () => {
        if (cancelled) {
          gl2.deleteSync(sync);
          return;
        }
        const status = gl2.clientWaitSync(sync, 0, 0);
        if (status === gl2.WAIT_FAILED || status === gl2.CONDITION_SATISFIED || status === gl2.ALREADY_SIGNALED) {
          gl2.deleteSync(sync);
          cb();
        } else {
          requestAnimationFrame(poll);
        }
      };
      requestAnimationFrame(poll);
    };

    const drawFrame = () => {
      if (cancelled) return;
      rafId = null;

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      let needsMoreFrames = false;

      // Damped Explode Assembly Morph
      if (Math.abs(explodeTargetRef.current - explodeCurrentRef.current) > 0.001) {
        explodeCurrentRef.current = THREE.MathUtils.damp(
          explodeCurrentRef.current,
          explodeTargetRef.current,
          8.5,
          dt
        );
        assembly.setExplode(explodeCurrentRef.current);
        needsMoreFrames = true;
      } else if (explodeCurrentRef.current !== explodeTargetRef.current) {
        explodeCurrentRef.current = explodeTargetRef.current;
        assembly.setExplode(explodeCurrentRef.current);
      }

      // Damped Preset Camera Transition
      if (camTransitionRef.current.active) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, camTransitionRef.current.pos.x, 7.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, camTransitionRef.current.pos.y, 7.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, camTransitionRef.current.pos.z, 7.5, dt);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, camTransitionRef.current.target.x, 7.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, camTransitionRef.current.target.y, 7.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, camTransitionRef.current.target.z, 7.5, dt);

        if (
          camera.position.distanceTo(camTransitionRef.current.pos) < 0.015 &&
          controls.target.distanceTo(camTransitionRef.current.target) < 0.015
        ) {
          camera.position.copy(camTransitionRef.current.pos);
          controls.target.copy(camTransitionRef.current.target);
          camTransitionRef.current.active = false;
        } else {
          needsMoreFrames = true;
        }
      }

      controls.autoRotate = !isSoftwareGl && autoRotateRef.current;
      const controlsMoving = controls.update();
      if (controlsMoving || controls.autoRotate) {
        needsMoreFrames = true;
      }

      renderer.render(scene, camera);

      if (needsMoreFrames) {
        if (isSoftwareGl) {
          afterDraw(() => requestRender());
        } else {
          requestRender();
        }
      }
    };

    const requestRender = () => {
      if (cancelled || rafId !== null) return;
      rafId = requestAnimationFrame(drawFrame);
    };
    requestRenderRef.current = requestRender;

    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('change', onControlChange);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const cw = Math.max(entry.contentRect.width, 280);
      const ch = Math.max(entry.contentRect.height, 280);
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch, false);
      requestRender();
    });
    resizeObserver.observe(container);

    // Kick initial frame cleanly
    requestRender();

    return () => {
      cancelled = true;
      requestRenderRef.current = null;
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      assembly.dispose();
      assemblyRef.current = null;
      floorGeo.dispose();
      floorMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // activeModel rebuilds the procedural group; finish/explode/autoRotate update imperatively via refs/effects
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeModel]);

  const currentMeta = FURNITURE_MODELS_META.find((m) => m.key === activeModel) || FURNITURE_MODELS_META[0];
  const currentPalette = FINISH_PALETTES.find((p) => p.id === activeFinishId) || FINISH_PALETTES[0];

  return (
    <div className="relative rounded-lg overflow-hidden border border-[#E3D9C8] bg-[#F3EFE7] shadow-[0_14px_40px_rgba(47,45,42,0.08)]">
      {/* Subtle Top-Left Architectural Header Label */}
      <div className="pointer-events-none absolute top-3.5 left-4 z-10 max-w-xs sm:max-w-md">
        <div className="inline-block bg-[#FAF8F4] border border-[#E3D9C8] rounded-[4px] px-3 py-2 shadow-xs">
          <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B4925A]">
            NORTH HAVEN 3D STUDIO
          </div>
          <div className="font-serif text-sm sm:text-base text-[#2F2D2A] leading-tight mt-0.5">
            {productTitle || currentMeta.label}
          </div>
          <div className="text-[11px] text-[#6D655C] mt-0.5 hidden sm:block">
            {productSubtitle || currentMeta.specs}
          </div>
        </div>
      </div>

      {/* Top-Right Compact Interaction Hint */}
      <div className="pointer-events-none absolute top-3.5 right-4 z-10 hidden md:flex items-center gap-1.5 bg-[#FAF8F4] border border-[#E3D9C8] rounded-[4px] px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-wider text-[#5C554C]">
        <Compass className="w-3.5 h-3.5 text-[#B4925A]" />
        <span>Drag to Rotate · Scroll to Zoom</span>
      </div>

      {/* Isolated 3D WebGL Viewport */}
      {webglError ? (
        <div className={`${heightClass} w-full flex flex-col items-center justify-center p-8 text-center space-y-2`}>
          <p className="font-serif text-lg text-[#2F2D2A]">Interactive 3D Preview Unavailable</p>
          <p className="text-xs text-[#6D655C] max-w-sm">
            Please enable WebGL graphics in your browser to inspect North Haven furniture in 3D.
          </p>
        </div>
      ) : (
        <div ref={mountRef} className={`${heightClass} w-full cursor-grab active:cursor-grabbing`} />
      )}

      {/* Single Collapsible Bottom Control Dock (Zero Side Cards, Zero Blur) */}
      <div className="border-t border-[#E3D9C8] bg-[#FAF8F4] px-3.5 py-2.5 sm:px-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#2F2D2A] truncate">
              {currentMeta.label}
            </span>
            <span className="hidden sm:inline text-[11px] text-[#8A8073]">·</span>
            <span className="hidden sm:inline text-[11px] text-[#6D655C] truncate">
              {currentPalette.label}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAutoRotate((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border text-[10px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                autoRotate
                  ? 'bg-[#2F2D2A] text-white border-[#2F2D2A]'
                  : 'bg-white text-[#5C554C] border-[#DDD3C3] hover:border-[#B4925A]'
              }`}
            >
              <RotateCw className="w-3 h-3" />
              <span>{autoRotate ? 'Spin On' : 'Spin Off'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDockCollapsed((c) => !c)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[4px] border border-[#DDD3C3] bg-white hover:border-[#B4925A] text-[10px] font-semibold uppercase tracking-wider text-[#2F2D2A] cursor-pointer"
            >
              <span>{dockCollapsed ? 'Studio Controls' : 'Hide Controls'}</span>
              {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {!dockCollapsed && (
          <div className="mt-3 pt-3 border-t border-[#EAE3D7] space-y-3">
            {/* Furniture Model Switcher Row */}
            {showModelSelector && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {FURNITURE_MODELS_META.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setActiveModel(item.key);
                      setExplodeTarget(0);
                    }}
                    className={`px-3 py-1.5 rounded-[4px] text-[11px] font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                      activeModel === item.key
                        ? 'bg-[#B4925A] text-white border-[#B4925A]'
                        : 'bg-white text-[#4A453E] border-[#E3D9C8] hover:border-[#B4925A]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}

            {/* Controls Strip: Finish Swatches + Explode Anatomy Slider + Camera Angles */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              {/* Material Finish Swatches */}
              <div className="md:col-span-4 flex items-center gap-2.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6D655C] shrink-0">
                  Finish:
                </span>
                <div className="flex items-center gap-1.5">
                  {FINISH_PALETTES.map((pal) => (
                    <button
                      key={pal.id}
                      type="button"
                      onClick={() => setActiveFinishId(pal.id)}
                      title={pal.label}
                      aria-label={pal.label}
                      className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                        activeFinishId === pal.id
                          ? 'border-[#2F2D2A] scale-110 ring-2 ring-[#B4925A]/40'
                          : 'border-[#D8CFC2] hover:scale-105'
                      }`}
                      style={{ backgroundColor: pal.swatchHex }}
                    />
                  ))}
                </div>
              </div>

              {/* Structural Explode / Cutaway Inspection Slider */}
              <div className="md:col-span-4 flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#6D655C] shrink-0">
                  <Layers className="w-3.5 h-3.5 text-[#B4925A]" />
                  <span>Layers:</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={explodeTarget}
                  onChange={(e) => setExplodeTarget(parseFloat(e.target.value))}
                  aria-label="Inspect internal furniture layers"
                  className="w-full accent-[#B4925A] cursor-pointer h-1.5 bg-[#E3D9C8] rounded-lg"
                />
                <span className="text-[10px] font-mono text-[#4A453E] w-8 text-right tabular-nums">
                  {Math.round(explodeTarget * 100)}%
                </span>
              </div>

              {/* Camera Viewpoints */}
              <div className="md:col-span-4 flex items-center md:justify-end gap-1 flex-wrap">
                <Camera className="w-3.5 h-3.5 text-[#B4925A] mr-1 hidden sm:inline" />
                {CAMERA_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`px-2 py-1 rounded-[4px] text-[10px] font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                      activePreset === preset.id
                        ? 'bg-[#2F2D2A] text-white border-[#2F2D2A]'
                        : 'bg-white text-[#5C554C] border-[#DDD3C3] hover:border-[#B4925A]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
