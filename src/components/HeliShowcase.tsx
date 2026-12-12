import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ArrowUpRight, Minus, Plus, RotateCcw } from 'lucide-react';
import { MEDIA } from '../data/siteData';
import { isReducedMotionPreferred } from '../utils/formatters';

interface HeliShowcaseProps {
  onOpenEnquiry: (packageSlug?: string) => void;
}

const MIN_CAMERA_DIST = 4.4;
const MAX_CAMERA_DIST = 10.5;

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

function canCreateWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function buildProceduralHelicopter(): {
  root: THREE.Group;
  mainRotor: THREE.Group;
  tailRotor: THREE.Group;
} {
  const root = new THREE.Group();

  // Calibrated PBR Materials
  const fuselageMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d2631,
    metalness: 0.65,
    roughness: 0.28,
    clearcoat: 0.75,
    clearcoatRoughness: 0.16,
  });

  const accentBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x9a8064,
    metalness: 0.78,
    roughness: 0.24,
  });

  const accentGreenMat = new THREE.MeshStandardMaterial({
    color: 0x1b7f4b,
    metalness: 0.35,
    roughness: 0.35,
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x2a3038,
    metalness: 0.85,
    roughness: 0.36,
  });

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x13171d,
    metalness: 0.45,
    roughness: 0.42,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x9ec5e6,
    metalness: 0.1,
    roughness: 0.08,
    transparent: true,
    opacity: 0.52,
    clearcoat: 1.0,
  });

  // 1. Primary Fuselage Profile (Extruded with bevels)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-1.35, 0.28);
  hullShape.quadraticCurveTo(-1.85, 0.32, -1.75, 0.72);
  hullShape.quadraticCurveTo(-1.35, 1.24, -0.5, 1.38);
  hullShape.lineTo(0.85, 1.36);
  hullShape.quadraticCurveTo(1.25, 1.24, 1.32, 0.85);
  hullShape.quadraticCurveTo(1.15, 0.3, 0.45, 0.26);
  hullShape.lineTo(-1.35, 0.28);

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    steps: 2,
    depth: 1.06,
    bevelEnabled: true,
    bevelThickness: 0.18,
    bevelSize: 0.16,
    bevelSegments: 4,
  });
  hullGeo.translate(0, 0, -0.53);
  const fuselage = new THREE.Mesh(hullGeo, fuselageMat);
  fuselage.castShadow = true;
  fuselage.receiveShadow = true;
  root.add(fuselage);

  // 2. Cockpit Wrap Canopy
  const canopyGeo = new THREE.SphereGeometry(0.66, 28, 20, 0, Math.PI);
  canopyGeo.scale(1.25, 0.88, 0.96);
  const canopy = new THREE.Mesh(canopyGeo, glassMat);
  canopy.position.set(-1.08, 0.78, 0);
  canopy.rotation.y = Math.PI / 2;
  canopy.rotation.z = -0.22;
  root.add(canopy);

  // 3. Bronze & Brand Green Livery Belt
  const stripeGeo = new THREE.BoxGeometry(2.25, 0.09, 1.41);
  const stripe = new THREE.Mesh(stripeGeo, accentBronzeMat);
  stripe.position.set(-0.18, 0.62, 0);
  root.add(stripe);

  const greenTrimGeo = new THREE.BoxGeometry(2.1, 0.045, 1.42);
  const greenTrim = new THREE.Mesh(greenTrimGeo, accentGreenMat);
  greenTrim.position.set(-0.15, 0.54, 0);
  root.add(greenTrim);

  // 4. Twin Turbine Nacelle Housing + Exhausts
  const cowlingGeo = new THREE.CapsuleGeometry(0.32, 1.35, 8, 18);
  cowlingGeo.rotateZ(Math.PI / 2);
  const cowling = new THREE.Mesh(cowlingGeo, fuselageMat);
  cowling.position.set(0.18, 1.56, 0);
  cowling.castShadow = true;
  root.add(cowling);

  [-0.22, 0.22].forEach((zOff) => {
    const exhaustGeo = new THREE.CylinderGeometry(0.1, 0.12, 0.42, 16);
    exhaustGeo.rotateZ(Math.PI / 2);
    const exhaust = new THREE.Mesh(exhaustGeo, darkMetalMat);
    exhaust.position.set(0.95, 1.56, zOff);
    root.add(exhaust);
  });

  // 5. Tail Boom + Stabilizers + Vertical Fin
  const boomGeo = new THREE.CylinderGeometry(0.11, 0.22, 2.75, 16);
  boomGeo.rotateZ(Math.PI / 2);
  const boom = new THREE.Mesh(boomGeo, fuselageMat);
  boom.position.set(2.35, 1.04, 0);
  boom.castShadow = true;
  root.add(boom);

  const hStabGeo = new THREE.BoxGeometry(0.32, 0.04, 1.15);
  const hStab = new THREE.Mesh(hStabGeo, accentBronzeMat);
  hStab.position.set(2.95, 1.05, 0);
  root.add(hStab);

  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.lineTo(0.45, 0);
  finShape.lineTo(0.7, 0.85);
  finShape.lineTo(0.32, 0.88);
  finShape.lineTo(0, 0);
  const finGeo = new THREE.ExtrudeGeometry(finShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  finGeo.translate(3.35, 0.98, -0.03);
  const vFin = new THREE.Mesh(finGeo, fuselageMat);
  vFin.castShadow = true;
  root.add(vFin);

  // 6. Tubular Landing Skids & Struts (grounded at y = 0)
  [-0.68, 0.68].forEach((zSide) => {
    const skidCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.42, 0.22, zSide),
      new THREE.Vector3(-1.18, 0.05, zSide),
      new THREE.Vector3(1.05, 0.05, zSide),
    ]);
    const skidGeo = new THREE.TubeGeometry(skidCurve, 24, 0.042, 12, false);
    const skid = new THREE.Mesh(skidGeo, darkMetalMat);
    skid.castShadow = true;
    root.add(skid);

    [-0.65, 0.55].forEach((xStrut) => {
      const strutCurve = new THREE.LineCurve3(
        new THREE.Vector3(xStrut, 0.06, zSide),
        new THREE.Vector3(xStrut + 0.05, 0.42, zSide * 0.65)
      );
      const strutGeo = new THREE.TubeGeometry(strutCurve, 4, 0.032, 10, false);
      const strut = new THREE.Mesh(strutGeo, darkMetalMat);
      strut.castShadow = true;
      root.add(strut);
    });
  });

  // 7. Main Rotor Hub & 4 Swept Blades
  const mainRotor = new THREE.Group();
  mainRotor.position.set(0.05, 1.92, 0);

  const mastGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.34, 16);
  const mast = new THREE.Mesh(mastGeo, darkMetalMat);
  mast.position.y = -0.1;
  mainRotor.add(mast);

  const hubGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.1, 20);
  const hub = new THREE.Mesh(hubGeo, accentBronzeMat);
  mainRotor.add(hub);

  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const arm = new THREE.Group();
    arm.rotation.y = angle;

    const bladeGeo = new THREE.BoxGeometry(3.25, 0.025, 0.18);
    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.position.set(1.75, 0.01, 0);
    blade.rotation.x = 0.05;
    blade.castShadow = true;
    arm.add(blade);

    const tipGeo = new THREE.BoxGeometry(0.22, 0.026, 0.185);
    const tip = new THREE.Mesh(tipGeo, accentBronzeMat);
    tip.position.set(3.3, 0.01, 0);
    arm.add(tip);

    mainRotor.add(arm);
  }
  root.add(mainRotor);

  // 8. Tail Rotor
  const tailRotor = new THREE.Group();
  tailRotor.position.set(3.62, 1.15, 0.14);

  const tailHubGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.08, 14);
  tailHubGeo.rotateX(Math.PI / 2);
  const tailHub = new THREE.Mesh(tailHubGeo, accentBronzeMat);
  tailRotor.add(tailHub);

  for (let i = 0; i < 2; i++) {
    const tBladeGeo = new THREE.BoxGeometry(0.08, 0.72, 0.018);
    const tBlade = new THREE.Mesh(tBladeGeo, bladeMat);
    tBlade.rotation.z = (i * Math.PI) / 2;
    tailRotor.add(tBlade);
  }
  root.add(tailRotor);

  // Center the assembly near origin
  root.position.set(-0.6, 0, 0);

  return { root, mainRotor, tailRotor };
}

export default function HeliShowcase({ onOpenEnquiry }: HeliShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const defaultCameraPos = useRef(new THREE.Vector3(-4.6, 2.35, 5.2));

  const [webglAvailable, setWebglAvailable] = useState<boolean>(() =>
    typeof window !== 'undefined' ? canCreateWebGL() : true
  );
  const [contextLost, setContextLost] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isVisibleRef = useRef(isVisible);
  useEffect(() => {
    isVisibleRef.current = isVisible;
  }, [isVisible]);

  useEffect(() => {
    if (!webglAvailable || !mountRef.current) return;

    const container = mountRef.current;
    const reduced = isReducedMotionPreferred();
    const isSoftwareGl = detectSoftwareGl();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c1b2a);
    scene.fog = new THREE.FogExp2(0x0c1b2a, 0.042);

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.copy(defaultCameraPos.current);
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglAvailable(false);
      return;
    }

    const isMobile = window.innerWidth < 768;
    const maxDpr = isSoftwareGl ? 1 : isMobile ? 1.25 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('aria-label', 'Interactive 3D illustrative helicopter model');
    container.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    // Studio Environment Reflection
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    // 3-Point Warm/Cool Studio Rig
    const hemiLight = new THREE.HemisphereLight(0x9ec5e6, 0x0c1b2a, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe9cc, 1.85);
    keyLight.position.set(-5, 8, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x52c878, 0.75);
    rimLight.position.set(6, 4, -5);
    scene.add(rimLight);

    // Helipad Ground Plane & Markings
    const padGroup = new THREE.Group();
    const padDiscGeo = new THREE.CircleGeometry(3.8, 48);
    padDiscGeo.rotateX(-Math.PI / 2);
    const padDiscMat = new THREE.MeshStandardMaterial({
      color: 0x112336,
      roughness: 0.88,
      metalness: 0.12,
    });
    const padDisc = new THREE.Mesh(padDiscGeo, padDiscMat);
    padDisc.receiveShadow = true;
    padGroup.add(padDisc);

    const ringGeo = new THREE.RingGeometry(2.75, 2.84, 64);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x9a8064,
      transparent: true,
      opacity: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = 0.02;
    padGroup.add(ring);
    scene.add(padGroup);

    // Helicopter Model
    const heli = buildProceduralHelicopter();
    scene.add(heli.root);

    // Controls
    const controls = new OrbitControls(camera, canvas);
    controls.target.set(0.25, 0.95, 0);
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = MIN_CAMERA_DIST;
    controls.maxDistance = MAX_CAMERA_DIST;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.autoRotate = !reduced && !isSoftwareGl;
    controls.autoRotateSpeed = 0.75;
    controls.update();
    controlsRef.current = controls;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);

      if (isVisibleRef.current) {
        if (!reduced) {
          heli.mainRotor.rotation.y += delta * 2.4;
          heli.tailRotor.rotation.z += delta * 6.8;
        }
        controls.update();
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    // Initial render
    renderer.render(scene, camera);
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      envTexture.dispose();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });

      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [webglAvailable]);

  const adjustZoom = (delta: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const offset = cam.position.clone().sub(ctrl.target);
    const currentDist = offset.length();
    const nextDist = THREE.MathUtils.clamp(
      currentDist + delta,
      MIN_CAMERA_DIST,
      MAX_CAMERA_DIST
    );
    offset.normalize().multiplyScalar(nextDist);
    cam.position.copy(ctrl.target).add(offset);
    ctrl.update();
  };

  const rotateHorizontal = (radians: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const offset = cam.position.clone().sub(ctrl.target);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), radians);
    cam.position.copy(ctrl.target).add(offset);
    ctrl.update();
  };

  const resetCamera = () => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    cam.position.copy(defaultCameraPos.current);
    ctrl.target.set(0.25, 0.95, 0);
    ctrl.update();
  };

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      adjustZoom(-0.8);
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      adjustZoom(0.8);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      rotateHorizontal(-0.22);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      rotateHorizontal(0.22);
    }
  };

  return (
    <section
      id="helicopter"
      ref={sectionRef}
      className="bg-aviation-navy text-canvas border-t border-white/10 py-20 sm:py-28 lg:py-32 px-5 sm:px-8 lg:px-12"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="flex items-center justify-between border-b border-white/15 pb-4 mb-12 sm:mb-16 font-mono text-[11px] tracking-[0.24em] uppercase text-canvas/65">
          <span>Nepal Heli Services · Aviation Division</span>
          <span>Mountain Flight Desk</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-6">
            <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-brand-green-light">
              Private Charter &amp; Shared Flights
            </p>
            <h2 className="font-display text-4xl sm:text-5xl text-canvas leading-[1.06]">
              See the Himalayas by helicopter
            </h2>
            <p className="text-sm sm:text-base text-canvas/80 leading-relaxed">
              For travellers short on trail days or seeking direct access into high amphitheatres, Nepal Heli Services coordinates morning sightseeing flights and base-camp excursions from our Kathmandu desk.
            </p>

            <dl className="divide-y divide-white/15 border-t border-b border-white/15">
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt className="font-mono text-[10px] tracking-[0.2em] uppercase text-canvas/60">
                  Signature Route
                </dt>
                <dd className="text-sm font-medium text-canvas text-right">
                  Annapurna &amp; Everest Regions
                </dd>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt className="font-mono text-[10px] tracking-[0.2em] uppercase text-canvas/60">
                  Booking Format
                </dt>
                <dd className="text-sm font-medium text-canvas text-right">
                  Private charter or seat enquiry
                </dd>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt className="font-mono text-[10px] tracking-[0.2em] uppercase text-canvas/60">
                  Tariff
                </dt>
                <dd className="text-sm font-medium text-bronze text-right">
                  Price on request (by group &amp; date)
                </dd>
              </div>
            </dl>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => onOpenEnquiry('annapurna-base-camp-helicopter-tour')}
                className="px-6 py-3.5 rounded-full bg-brand-green text-white text-sm font-medium hover:bg-brand-green-light hover:text-ink transition-colors inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>Enquire About a Flight</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Column: Framed 3D Stage */}
          <div className="lg:col-span-7">
            <div
              tabIndex={0}
              onKeyDown={handleStageKeyDown}
              aria-label="Interactive 3D helicopter stage. Drag to orbit, use plus and minus keys to zoom, and arrow keys to rotate."
              className="relative h-[380px] sm:h-[460px] lg:h-[520px] rounded-2xl overflow-hidden border border-white/15 bg-aviation-navy focus-visible:ring-2 focus-visible:ring-brand-green"
            >
              {webglAvailable && !contextLost ? (
                <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
              ) : (
                <div className="relative w-full h-full">
                  <img
                    src={MEDIA.annapurnaHeli}
                    alt="Helicopter flying above snow-covered Annapurna ridges"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-aviation-navy/85 via-transparent to-transparent" />
                </div>
              )}

              {/* Bottom Control Bar (Zero center occlusion, solid dark surface—no backdrop-blur over WebGL) */}
              <div className="absolute bottom-3 inset-x-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-canvas/75 bg-aviation-navy/90 border border-white/15 px-3 py-1.5 rounded-full pointer-events-auto">
                  Drag to orbit · Keys ← → + -
                </span>

                {webglAvailable && !contextLost && (
                  <div className="flex items-center gap-1.5 bg-aviation-navy/90 border border-white/15 p-1 rounded-full pointer-events-auto">
                    <button
                      type="button"
                      onClick={() => adjustZoom(-0.8)}
                      aria-label="Zoom in"
                      className="w-8 h-8 rounded-full flex items-center justify-center text-canvas hover:bg-white/15 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustZoom(0.8)}
                      aria-label="Zoom out"
                      className="w-8 h-8 rounded-full flex items-center justify-center text-canvas hover:bg-white/15 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={resetCamera}
                      aria-label="Reset camera view"
                      className="w-8 h-8 rounded-full flex items-center justify-center text-canvas hover:bg-white/15 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <p className="mt-3 font-mono text-[11px] tracking-[0.16em] text-canvas/60">
              Illustrative model, not the operator’s actual aircraft.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
