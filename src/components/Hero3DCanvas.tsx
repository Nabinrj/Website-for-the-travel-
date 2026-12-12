import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { isReducedMotionPreferred } from '../utils/formatters';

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

function ridgeNoise(x: number, z: number): number {
  const n1 = Math.sin(x * 0.28 + 0.4) * Math.cos(z * 0.24 - 0.3);
  const n2 = Math.sin(x * 0.56 - z * 0.42) * 0.55;
  const n3 = Math.cos(x * 1.15 + z * 0.95) * 0.24;
  const ridge = 1 - Math.abs(n1);
  return ridge * ridge * 2.8 + n2 + n3;
}

interface Hero3DCanvasProps {
  sectionRef: React.RefObject<HTMLElement | null>;
}

export default function Hero3DCanvas({ sectionRef }: Hero3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [supported, setSupported] = useState(true);
  const isVisibleRef = useRef(true);

  useEffect(() => {
    const target = sectionRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    obs.observe(target);
    return () => obs.disconnect();
  }, [sectionRef]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || isReducedMotionPreferred()) {
      setSupported(false);
      return;
    }

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setSupported(false);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x161f2b, 0.036);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(0, 3.6, 13.5);
    camera.lookAt(0, 0.8, 0);

    // 3D Sculpted Topographic Ridge Wireframe
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    const segsX = 64;
    const segsZ = 42;
    const terrainGeo = new THREE.PlaneGeometry(34, 22, segsX, segsZ);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(posAttr.count * 3);
    const baseColor = new THREE.Color(0x52c878);
    const midColor = new THREE.Color(0x9a8064);
    const crestColor = new THREE.Color(0xf4efe6);
    const tmpColor = new THREE.Color();

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const distCenter = Math.abs(vx) * 0.08;
      const h = ridgeNoise(vx, vz) * (0.72 + distCenter * 0.22) - 1.1;
      posAttr.setY(i, h);

      const t = THREE.MathUtils.clamp((h + 0.8) / 3.4, 0, 1);
      if (t < 0.45) {
        tmpColor.copy(baseColor).lerp(midColor, t / 0.45);
      } else {
        tmpColor.copy(midColor).lerp(crestColor, (t - 0.45) / 0.55);
      }
      colors[i * 3] = tmpColor.r;
      colors[i * 3 + 1] = tmpColor.g;
      colors[i * 3 + 2] = tmpColor.b;
    }
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();

    const wireMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      wireframe: true,
      transparent: true,
      opacity: 0.19,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, wireMat);
    terrainMesh.position.set(0, -1.2, -2);
    worldGroup.add(terrainMesh);

    // Atmospheric Summit Star/Ice Dust Particles
    const particleCount = 140;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 28;
      pPositions[i * 3 + 1] = Math.random() * 7.5 - 0.5;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 2;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xdfcba8,
      size: 0.075,
      transparent: true,
      opacity: 0.55,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    worldGroup.add(particles);

    // Pointer + Scroll State
    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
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
      const elapsed = clock.getElapsedTime();

      if (isVisibleRef.current) {
        currentMouseX = THREE.MathUtils.damp(currentMouseX, targetMouseX, 3.2, delta);
        currentMouseY = THREE.MathUtils.damp(currentMouseY, targetMouseY, 3.2, delta);

        const scrollFactor = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.4);

        worldGroup.rotation.y = currentMouseX * 0.08 + Math.sin(elapsed * 0.14) * 0.025;
        worldGroup.rotation.x = currentMouseY * 0.04 + scrollFactor * 0.08;
        camera.position.z = 13.5 - scrollFactor * 2.6;
        camera.position.y = 3.6 + scrollFactor * 0.9 - currentMouseY * 0.35;
        camera.lookAt(currentMouseX * 0.45, 0.75, -1.5);

        particles.rotation.y = elapsed * 0.02;
        particles.position.y = Math.sin(elapsed * 0.4) * 0.18;

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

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
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      terrainGeo.dispose();
      wireMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (!supported) return null;

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="absolute inset-0 z-15 pointer-events-none opacity-85"
    />
  );
}
