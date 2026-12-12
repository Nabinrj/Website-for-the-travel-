import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { MEDIA } from '../data/siteData';
import { isReducedMotionPreferred } from '../utils/formatters';

interface HeliShowcaseProps {
  onOpenEnquiry: (packageSlug?: string) => void;
}

type CameraPresetKey = 'photo' | 'cabin' | 'top' | 'ridge' | 'orbit';
type CorridorKey = 'annapurna' | 'everest' | 'langtang';

interface CameraPreset {
  key: CameraPresetKey;
  label: string;
  pos: [number, number, number];
  target: [number, number, number];
}

interface FlightCorridor {
  key: CorridorKey;
  label: string;
  title: string;
  packageSlug: string;
  routeLabel: string;
  durationLabel: string;
  maxAltitudeLabel: string;
  photo: string;
  photoAlt: string;
  curvePoints: [number, number, number][];
}

const FLIGHT_CORRIDORS: FlightCorridor[] = [
  {
    key: 'annapurna',
    label: 'Annapurna',
    title: 'Annapurna Sanctuary Flight',
    packageSlug: 'annapurna-base-camp-helicopter-tour',
    routeLabel: 'Pokhara · Machhapuchhre · ABC (4,130 m)',
    durationLabel: '~45–60 min round trip',
    maxAltitudeLabel: '4,130 m Sanctuary Pad',
    photo: MEDIA.annapurnaHeli,
    photoAlt: 'Nepalese-registered helicopter (9N-AKB) flying over snow-covered Annapurna Sanctuary',
    curvePoints: [
      [-6.8, 1.8, 3.2],
      [-3.0, 1.55, 1.0],
      [0.0, 1.35, 0.0],
      [3.4, 1.9, -1.6],
      [7.0, 2.6, -3.8],
    ],
  },
  {
    key: 'everest',
    label: 'Everest',
    title: 'Everest & Kala Patthar Flight',
    packageSlug: 'everest-scenic-helicopter-tour',
    routeLabel: 'Kathmandu · Lukla · Kala Patthar (5,545 m)',
    durationLabel: '~3.5 hr morning window',
    maxAltitudeLabel: '5,545 m Khumbu Fly-Over',
    photo: MEDIA.everestTrek,
    photoAlt: 'Everest Khumbu glacier valley and Ama Dablam peaks in clear morning light',
    curvePoints: [
      [-7.2, 1.5, 2.4],
      [-3.6, 2.1, 0.4],
      [-0.4, 2.35, -0.5],
      [3.2, 2.8, -1.2],
      [7.4, 3.1, -2.5],
    ],
  },
  {
    key: 'langtang',
    label: 'Langtang',
    title: 'Langtang & Gosainkunda Flight',
    packageSlug: 'annapurna-base-camp-helicopter-tour',
    routeLabel: 'Kathmandu · Kyanjin · Gosainkunda (4,380 m)',
    durationLabel: '~1.5 hr return charter',
    maxAltitudeLabel: '4,380 m Alpine Basin',
    photo: MEDIA.heroMountains,
    photoAlt: 'Snow-covered Himalayan ridge catching early sunlight above Langtang corridor',
    curvePoints: [
      [-6.4, 1.4, -2.2],
      [-2.8, 1.95, -0.8],
      [0.2, 1.8, 0.2],
      [3.5, 2.2, 1.4],
      [6.8, 2.5, 2.9],
    ],
  },
];

const CAMERA_PRESETS: CameraPreset[] = [
  { key: 'photo', label: 'Photo Flight', pos: [0.1, 2.05, 6.4], target: [-0.2, 1.35, 0] },
  { key: 'cabin', label: 'Cabin View', pos: [-2.45, 1.72, 1.85], target: [-1.05, 1.36, -0.15] },
  { key: 'top', label: 'Top View', pos: [0.15, 7.8, 1.4], target: [0, 0.8, 0] },
  { key: 'ridge', label: 'Ridge View', pos: [4.9, 2.3, 4.9], target: [0, 1.25, 0] },
  { key: 'orbit', label: '360° Orbit', pos: [-5.4, 3.3, 5.6], target: [0, 1.25, 0] },
];

const MIN_CAMERA_DIST = 2.15;
const MAX_CAMERA_DIST = 13.5;

// Pre-allocated helpers for zero-GC render loop
const _desiredPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _curvePoint = new THREE.Vector3();
const _axisY = new THREE.Vector3(0, 1, 0);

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

function sampleFallbackTerrainHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const valleyClearance = THREE.MathUtils.smoothstep(r, 1.4, 6.2);
  const ridge = 1 - Math.abs(Math.sin(x * 0.35 + 0.5) * Math.cos(z * 0.3 - 0.25));
  const detail = Math.sin(x * 0.8 - z * 0.6) * 0.38;
  return (ridge * ridge * 2.9 + detail) * valleyClearance - 1.45;
}

function buildPhotoMappedTerrain(initialTex: THREE.Texture): {
  group: THREE.Group;
  setTexture: (tex: THREE.Texture) => void;
  applyImageElevation: (img: HTMLImageElement) => void;
} {
  const group = new THREE.Group();

  const segX = 72;
  const segZ = 54;
  const geo = new THREE.PlaneGeometry(18, 13.5, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);
    pos.setY(i, sampleFallbackTerrainHeight(vx, vz));
  }
  geo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    map: initialTex,
    roughness: 0.84,
    metalness: 0.08,
  });

  const terrainMesh = new THREE.Mesh(geo, terrainMat);
  terrainMesh.receiveShadow = true;
  terrainMesh.position.set(0, -0.35, -1.0);
  group.add(terrainMesh);

  // Curved Panoramic Sky & Peak Backdrop mapped with active Himalayan photograph
  const backdropGeo = new THREE.CylinderGeometry(
    11.5,
    11.5,
    8.2,
    48,
    1,
    true,
    Math.PI * 0.65,
    Math.PI * 0.7
  );
  backdropGeo.scale(-1, 1, 1);
  const backdropMat = new THREE.MeshBasicMaterial({
    map: initialTex,
    side: THREE.FrontSide,
    transparent: true,
    opacity: 0.92,
  });
  const backdropMesh = new THREE.Mesh(backdropGeo, backdropMat);
  backdropMesh.position.set(0, 2.35, -1.2);
  group.add(backdropMesh);

  // Subtle landing-pad beacon ring grounded below hover center
  const padRingGeo = new THREE.RingGeometry(1.15, 1.24, 48);
  padRingGeo.rotateX(-Math.PI / 2);
  const padRingMat = new THREE.MeshBasicMaterial({
    color: 0x9a8064,
    transparent: true,
    opacity: 0.35,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const padRing = new THREE.Mesh(padRingGeo, padRingMat);
  padRing.position.set(-0.55, -0.62, 0);
  group.add(padRing);

  const setTexture = (tex: THREE.Texture) => {
    terrainMat.map = tex;
    terrainMat.needsUpdate = true;
    backdropMat.map = tex;
    backdropMat.needsUpdate = true;
  };

  const applyImageElevation = (img: HTMLImageElement) => {
    try {
      const sampleCanvas = document.createElement('canvas');
      const w = 96;
      const h = 72;
      sampleCanvas.width = w;
      sampleCanvas.height = h;
      const ctx = sampleCanvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      const pixels = ctx.getImageData(0, 0, w, h).data;

      const uvs = geo.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vz = pos.getZ(i);
        const u = THREE.MathUtils.clamp(uvs.getX(i), 0, 0.999);
        const v = THREE.MathUtils.clamp(1 - uvs.getY(i), 0, 0.999);
        const px = Math.floor(u * w);
        const py = Math.floor(v * h);
        const idx = (py * w + px) * 4;
        const lum =
          (0.299 * pixels[idx] + 0.587 * pixels[idx + 1] + 0.114 * pixels[idx + 2]) / 255;

        const centerClear = THREE.MathUtils.smoothstep(Math.hypot(vx, vz + 0.5), 1.5, 5.8);
        const backSlope = THREE.MathUtils.smoothstep(-vz, -3.0, 6.2);
        const elevation =
          lum * 2.75 * centerClear +
          backSlope * 1.45 +
          sampleFallbackTerrainHeight(vx, vz) * 0.32 -
          1.55;
        pos.setY(i, elevation);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    } catch {
      // Keep fallback procedural relief if canvas read fails
    }
  };

  return { group, setTexture, applyImageElevation };
}

function buildAvionicsTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0c1622';
    ctx.fillRect(0, 0, 256, 128);

    // Twin Primary Flight Displays (Artificial Horizon + Altitude Tape)
    [
      { x: 18, y: 18, w: 98, h: 92 },
      { x: 140, y: 18, w: 98, h: 92 },
    ].forEach((screen, idx) => {
      ctx.fillStyle = '#11253a';
      ctx.fillRect(screen.x, screen.y, screen.w, screen.h);
      ctx.strokeStyle = '#3d6387';
      ctx.lineWidth = 2;
      ctx.strokeRect(screen.x, screen.y, screen.w, screen.h);

      if (idx === 0) {
        // Sky / ground artificial horizon
        ctx.fillStyle = '#1c5f94';
        ctx.fillRect(screen.x + 8, screen.y + 10, screen.w - 16, 36);
        ctx.fillStyle = '#5c4734';
        ctx.fillRect(screen.x + 8, screen.y + 46, screen.w - 16, 36);
        ctx.strokeStyle = '#52c878';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(screen.x + 12, screen.y + 46);
        ctx.lineTo(screen.x + screen.w - 12, screen.y + 46);
        ctx.stroke();
      } else {
        // Terrain Radar & Route Curve
        ctx.strokeStyle = '#52c878';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(screen.x + screen.w / 2, screen.y + 62, 26, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.fillStyle = '#dfbd93';
        ctx.fillRect(screen.x + 46, screen.y + 42, 6, 6);
      }
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildNepal9NAKBHelicopter(): {
  root: THREE.Group;
  mainRotor: THREE.Group;
  tailRotor: THREE.Group;
} {
  const root = new THREE.Group();

  const fuselageMat = new THREE.MeshPhysicalMaterial({
    color: 0x222831,
    metalness: 0.74,
    roughness: 0.24,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
  });

  const accentBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x9a8064,
    metalness: 0.82,
    roughness: 0.22,
  });

  const nepalCrimsonMat = new THREE.MeshStandardMaterial({
    color: 0xb92b37,
    metalness: 0.28,
    roughness: 0.36,
  });

  const cabinInteriorMat = new THREE.MeshStandardMaterial({
    color: 0x131920,
    metalness: 0.35,
    roughness: 0.65,
  });

  const seatTanMat = new THREE.MeshStandardMaterial({
    color: 0x615141,
    metalness: 0.12,
    roughness: 0.78,
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x2a3038,
    metalness: 0.88,
    roughness: 0.32,
  });

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x14181e,
    metalness: 0.45,
    roughness: 0.4,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xaad0ee,
    metalness: 0.08,
    roughness: 0.06,
    transparent: true,
    opacity: 0.38,
    clearcoat: 1.0,
    depthWrite: false,
  });

  const avionicsTex = buildAvionicsTexture();
  const avionicsMat = new THREE.MeshBasicMaterial({ map: avionicsTex });

  // 1. Sleek Twin-Engine 9N-AKB Fuselage Profile
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-1.38, 0.28);
  hullShape.quadraticCurveTo(-1.92, 0.34, -1.78, 0.74);
  hullShape.quadraticCurveTo(-1.32, 1.25, -0.48, 1.38);
  hullShape.lineTo(0.88, 1.35);
  hullShape.quadraticCurveTo(1.26, 1.22, 1.34, 0.84);
  hullShape.quadraticCurveTo(1.14, 0.3, 0.44, 0.26);
  hullShape.lineTo(-1.38, 0.28);

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    steps: 2,
    depth: 1.04,
    bevelEnabled: true,
    bevelThickness: 0.18,
    bevelSize: 0.16,
    bevelSegments: 4,
  });
  hullGeo.translate(0, 0, -0.52);
  const fuselage = new THREE.Mesh(hullGeo, fuselageMat);
  fuselage.castShadow = true;
  fuselage.receiveShadow = true;
  root.add(fuselage);

  // Side Cabin Panoramic Windows
  [-0.68, 0.68].forEach((zSide) => {
    const winGeo = new THREE.PlaneGeometry(0.92, 0.44);
    const win = new THREE.Mesh(winGeo, glassMat);
    win.position.set(-0.22, 0.94, zSide);
    if (zSide < 0) win.rotation.y = Math.PI;
    root.add(win);
  });

  // 2. Cockpit Wrap Canopy + Detailed Avionics Instrument Glare-Shield + Seats + Cyclic Sticks
  const canopyGeo = new THREE.SphereGeometry(0.67, 28, 20, 0, Math.PI);
  canopyGeo.scale(1.26, 0.88, 0.96);
  const canopy = new THREE.Mesh(canopyGeo, glassMat);
  canopy.position.set(-1.1, 0.78, 0);
  canopy.rotation.y = Math.PI / 2;
  canopy.rotation.z = -0.22;
  canopy.renderOrder = 4;
  root.add(canopy);

  const consoleGeo = new THREE.BoxGeometry(0.32, 0.24, 0.78);
  const consoleMesh = new THREE.Mesh(consoleGeo, cabinInteriorMat);
  consoleMesh.position.set(-1.32, 0.64, 0);
  root.add(consoleMesh);

  // Lit Flight Display Panel facing the pilot seats
  const displayGeo = new THREE.PlaneGeometry(0.64, 0.18);
  const displayMesh = new THREE.Mesh(displayGeo, avionicsMat);
  displayMesh.position.set(-1.155, 0.67, 0);
  displayMesh.rotation.y = Math.PI / 2;
  displayMesh.rotation.x = -0.18;
  root.add(displayMesh);

  // Pilot & Co-Pilot Seats + Headrests + Cyclic Sticks
  [-0.22, 0.22].forEach((seatZ) => {
    const seatGeo = new THREE.BoxGeometry(0.24, 0.4, 0.24);
    const seat = new THREE.Mesh(seatGeo, seatTanMat);
    seat.position.set(-0.88, 0.69, seatZ);
    root.add(seat);

    const headrestGeo = new THREE.BoxGeometry(0.12, 0.16, 0.18);
    const headrest = new THREE.Mesh(headrestGeo, accentBronzeMat);
    headrest.position.set(-0.83, 0.95, seatZ);
    root.add(headrest);

    const cyclicGeo = new THREE.CylinderGeometry(0.015, 0.018, 0.28, 8);
    const cyclic = new THREE.Mesh(cyclicGeo, darkMetalMat);
    cyclic.position.set(-1.05, 0.64, seatZ);
    cyclic.rotation.z = 0.24;
    root.add(cyclic);
  });

  // Wire-Strike Protection Cutters (Nose Upper + Lower)
  const upperCutter = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.18, 0.04),
    darkMetalMat
  );
  upperCutter.position.set(-1.06, 1.41, 0);
  upperCutter.rotation.z = -0.35;
  root.add(upperCutter);

  // Chin Dual Searchlight Pods
  [-0.14, 0.14].forEach((zOff) => {
    const lamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.055, 0.1, 12),
      new THREE.MeshBasicMaterial({ color: 0xf7ebd7 })
    );
    lamp.rotation.z = Math.PI / 2;
    lamp.position.set(-1.68, 0.38, zOff);
    root.add(lamp);
  });

  // 3. Bronze & Crimson 9N-AKB Livery Belt
  const stripeGeo = new THREE.BoxGeometry(2.3, 0.085, 1.4);
  const stripe = new THREE.Mesh(stripeGeo, accentBronzeMat);
  stripe.position.set(-0.18, 0.62, 0);
  root.add(stripe);

  const crimsonAccentGeo = new THREE.BoxGeometry(0.42, 0.09, 1.41);
  const crimsonAccent = new THREE.Mesh(crimsonAccentGeo, nepalCrimsonMat);
  crimsonAccent.position.set(0.65, 0.62, 0);
  root.add(crimsonAccent);

  // 4. Twin Turbine Nacelle + Exhausts
  const cowlingGeo = new THREE.CapsuleGeometry(0.32, 1.38, 8, 18);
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

  // 5. Tail Boom + Stabilizers + Nepal Tail Fin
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

  // 6. Tubular High-Alpine Skids + Bearpaw Snow Pads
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

    // Alpine snow bearpaw pad on rear skid
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.025, 0.16),
      accentBronzeMat
    );
    pad.position.set(0.72, 0.03, zSide);
    root.add(pad);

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

  // 7. Main Rotor Hub + Swashplate + 4 Blades + Motion Disc
  const mainRotor = new THREE.Group();
  mainRotor.position.set(0.05, 1.92, 0);

  const mastGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.34, 16);
  const mast = new THREE.Mesh(mastGeo, darkMetalMat);
  mast.position.y = -0.1;
  mainRotor.add(mast);

  const swashGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.04, 20);
  const swash = new THREE.Mesh(swashGeo, darkMetalMat);
  swash.position.y = -0.14;
  mainRotor.add(swash);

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

  const rotorDiscGeo = new THREE.RingGeometry(1.05, 3.42, 48);
  rotorDiscGeo.rotateX(-Math.PI / 2);
  const rotorDiscMat = new THREE.MeshBasicMaterial({
    color: 0xede7de,
    transparent: true,
    opacity: 0.075,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const rotorDisc = new THREE.Mesh(rotorDiscGeo, rotorDiscMat);
  rotorDisc.position.y = 0.015;
  mainRotor.add(rotorDisc);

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

  root.position.set(-0.55, 0.55, 0);

  return { root, mainRotor, tailRotor };
}

export default function HeliShowcase({ onOpenEnquiry }: HeliShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const corridorUpdaterRef = useRef<((corridor: FlightCorridor) => void) | null>(null);

  const activePresetRef = useRef<CameraPreset>(CAMERA_PRESETS[0]);
  const transitioningRef = useRef(false);

  const [activePresetKey, setActivePresetKey] = useState<CameraPresetKey>('photo');
  const [activeCorridorKey, setActiveCorridorKey] = useState<CorridorKey>('annapurna');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState<boolean>(() =>
    typeof window !== 'undefined' ? canCreateWebGL() : true
  );
  const [contextLost, setContextLost] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [heliMode, setHeliMode] = useState<'shared' | 'private'>('shared');
  const { isInCart, addToCart, openCart } = useCart();

  const activeCorridor =
    FLIGHT_CORRIDORS.find((c) => c.key === activeCorridorKey) ?? FLIGHT_CORRIDORS[0];
  const inCart = isInCart(activeCorridor.packageSlug);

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

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    const initialPreset = CAMERA_PRESETS[0];
    camera.position.set(...initialPreset.pos);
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
    renderer.toneMappingExposure = 1.14;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('aria-label', 'Interactive 3D Nepal helicopter flight over Himalayan corridors');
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

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    // Golden-Hour Himalayan 3-Point Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xc2d8ee, 0x0c1b2a, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe6c2, 2.05);
    keyLight.position.set(-6, 9, 7);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x52c878, 0.75);
    rimLight.position.set(7, 4.5, -5);
    scene.add(rimLight);

    // Texture cache per corridor so switching corridors is smooth & zero-leak
    const loader = new THREE.TextureLoader();
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const loadedTextures = new Map<string, THREE.Texture>();

    const loadCorridorTexture = (photoUrl: string, onReady: (tex: THREE.Texture) => void) => {
      const cached = loadedTextures.get(photoUrl);
      if (cached) {
        onReady(cached);
        return;
      }
      const tex = loader.load(photoUrl, (readyTex) => {
        onReady(readyTex);
      });
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAnisotropy;
      loadedTextures.set(photoUrl, tex);
    };

    const initialPhotoTex = loader.load(FLIGHT_CORRIDORS[0].photo, (readyTex) => {
      if (readyTex.image instanceof HTMLImageElement) {
        terrainApi.applyImageElevation(readyTex.image);
      }
    });
    initialPhotoTex.colorSpace = THREE.SRGBColorSpace;
    initialPhotoTex.anisotropy = maxAnisotropy;
    loadedTextures.set(FLIGHT_CORRIDORS[0].photo, initialPhotoTex);

    const terrainApi = buildPhotoMappedTerrain(initialPhotoTex);
    scene.add(terrainApi.group);

    // Active 3D Flight Corridor Curve + Beacon
    let activeFlightCurve = new THREE.CatmullRomCurve3(
      FLIGHT_CORRIDORS[0].curvePoints.map(([x, y, z]) => new THREE.Vector3(x, y, z))
    );
    const routeMat = new THREE.MeshBasicMaterial({
      color: 0x52c878,
      transparent: true,
      opacity: 0.44,
    });
    let routeMesh = new THREE.Mesh(
      new THREE.TubeGeometry(activeFlightCurve, 72, 0.024, 8, false),
      routeMat
    );
    scene.add(routeMesh);

    const beaconGeo = new THREE.SphereGeometry(0.085, 12, 12);
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xf7ebd7 });
    const routeBeacon = new THREE.Mesh(beaconGeo, beaconMat);
    scene.add(routeBeacon);

    corridorUpdaterRef.current = (corridor: FlightCorridor) => {
      activeFlightCurve = new THREE.CatmullRomCurve3(
        corridor.curvePoints.map(([x, y, z]) => new THREE.Vector3(x, y, z))
      );
      const nextRouteGeo = new THREE.TubeGeometry(activeFlightCurve, 72, 0.024, 8, false);
      routeMesh.geometry.dispose();
      routeMesh.geometry = nextRouteGeo;

      loadCorridorTexture(corridor.photo, (tex) => {
        terrainApi.setTexture(tex);
        if (tex.image instanceof HTMLImageElement) {
          terrainApi.applyImageElevation(tex.image);
        }
      });
    };

    // 9N-AKB Helicopter Assembly
    const heli = buildNepal9NAKBHelicopter();
    const heliFlightGroup = new THREE.Group();
    heliFlightGroup.add(heli.root);
    scene.add(heliFlightGroup);

    // Orbit Controls
    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...initialPreset.target);
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = MIN_CAMERA_DIST;
    controls.maxDistance = MAX_CAMERA_DIST;
    controls.minPolarAngle = 0.18;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.autoRotate = false;
    controls.update();
    controlsRef.current = controls;

    const onControlStart = () => {
      transitioningRef.current = false;
    };
    controls.addEventListener('start', onControlStart);

    let pointerX = 0;
    let pointerY = 0;
    const onStagePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    container.addEventListener('pointermove', onStagePointerMove, { passive: true });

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
      const elapsed = clock.getElapsedTime();

      if (isVisibleRef.current) {
        if (!reduced) {
          heli.mainRotor.rotation.y += delta * 6.5;
          heli.tailRotor.rotation.z += delta * 12.0;

          heliFlightGroup.position.y = Math.sin(elapsed * 1.35) * 0.13;
          heliFlightGroup.position.z = Math.cos(elapsed * 0.75) * 0.14;
          heliFlightGroup.rotation.z = THREE.MathUtils.damp(
            heliFlightGroup.rotation.z,
            Math.sin(elapsed * 0.9) * 0.04 - pointerY * 0.045,
            4.0,
            delta
          );
          heliFlightGroup.rotation.x = THREE.MathUtils.damp(
            heliFlightGroup.rotation.x,
            Math.cos(elapsed * 0.7) * 0.03 + pointerX * 0.05,
            4.0,
            delta
          );

          const t = (elapsed * 0.14) % 1;
          activeFlightCurve.getPointAt(t, _curvePoint);
          routeBeacon.position.copy(_curvePoint);
        }

        if (transitioningRef.current) {
          const p = activePresetRef.current;
          _desiredPos.set(p.pos[0], p.pos[1], p.pos[2]);
          _desiredTarget.set(p.target[0], p.target[1], p.target[2]);

          camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredPos.x, 4.5, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredPos.y, 4.5, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredPos.z, 4.5, delta);

          controls.target.x = THREE.MathUtils.damp(controls.target.x, _desiredTarget.x, 4.5, delta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _desiredTarget.y, 4.5, delta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _desiredTarget.z, 4.5, delta);

          if (
            camera.position.distanceTo(_desiredPos) < 0.04 &&
            controls.target.distanceTo(_desiredTarget) < 0.04
          ) {
            transitioningRef.current = false;
          }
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

    renderer.render(scene, camera);
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      corridorUpdaterRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('pointermove', onStagePointerMove);
      controls.removeEventListener('start', onControlStart);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      envTexture.dispose();
      loadedTextures.forEach((t) => t.dispose());
      routeMat.dispose();
      beaconGeo.dispose();
      beaconMat.dispose();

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

  const selectCorridor = (corridor: FlightCorridor) => {
    setActiveCorridorKey(corridor.key);
    corridorUpdaterRef.current?.(corridor);
  };

  const selectCameraPreset = (preset: CameraPreset) => {
    activePresetRef.current = preset;
    transitioningRef.current = true;
    setActivePresetKey(preset.key);
    const ctrl = controlsRef.current;
    if (ctrl) {
      ctrl.autoRotate = preset.key === 'orbit' && !isReducedMotionPreferred();
    }
  };

  const adjustZoom = (delta: number) => {
    transitioningRef.current = false;
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    _desiredPos.copy(cam.position).sub(ctrl.target);
    const nextDist = THREE.MathUtils.clamp(
      _desiredPos.length() + delta,
      MIN_CAMERA_DIST,
      MAX_CAMERA_DIST
    );
    _desiredPos.normalize().multiplyScalar(nextDist);
    cam.position.copy(ctrl.target).add(_desiredPos);
    ctrl.update();
  };

  const rotateHorizontal = (radians: number) => {
    transitioningRef.current = false;
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    _desiredPos.copy(cam.position).sub(ctrl.target);
    _desiredPos.applyAxisAngle(_axisY, radians);
    cam.position.copy(ctrl.target).add(_desiredPos);
    ctrl.update();
  };

  const resetCamera = () => {
    selectCameraPreset(CAMERA_PRESETS[0]);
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
    } else if (e.key === 'h' || e.key === 'H') {
      e.preventDefault();
      setDockCollapsed((prev) => !prev);
    }
  };

  return (
    <section
      id="helicopter"
      ref={sectionRef}
      className="bg-aviation-navy text-canvas border-t border-white/10 py-16 sm:py-24 px-5 sm:px-8 lg:px-12"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4 mb-10 sm:mb-14 font-mono text-[11px] tracking-[0.24em] uppercase text-canvas/65">
          <span>06 · Nepal Heli Services · Aviation Division</span>
          <span>9N-AKB Multi-Corridor 3D Flight Stage</span>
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
              Switch between our three signature Himalayan flight corridors to inspect terrain relief, avionics cabin view, and morning dispatch formats from our Kathmandu operations desk.
            </p>

            {/* Flight Corridor Selector */}
            <div className="space-y-2">
              <span className="block font-mono text-[10px] tracking-[0.2em] uppercase text-canvas/65">
                Flight Corridor
              </span>
              <div
                role="tablist"
                aria-label="Select helicopter flight corridor"
                className="inline-flex flex-wrap p-1 rounded-full border border-white/20 bg-white/8 gap-1"
              >
                {FLIGHT_CORRIDORS.map((corridor) => {
                  const active = corridor.key === activeCorridorKey;
                  return (
                    <button
                      key={corridor.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => selectCorridor(corridor)}
                      className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-brand-green text-white'
                          : 'text-canvas/80 hover:text-white'
                      }`}
                    >
                      {corridor.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <dl className="divide-y divide-white/15 border-t border-b border-white/15">
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt className="font-mono text-[10px] tracking-[0.2em] uppercase text-canvas/60">
                  Corridor Route
                </dt>
                <dd className="text-sm font-medium text-canvas text-right">
                  {activeCorridor.routeLabel}
                </dd>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt className="font-mono text-[10px] tracking-[0.2em] uppercase text-canvas/60">
                  Flight Window
                </dt>
                <dd className="text-sm font-medium text-canvas text-right tabular-nums">
                  {activeCorridor.durationLabel} · {activeCorridor.maxAltitudeLabel}
                </dd>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt className="font-mono text-[10px] tracking-[0.2em] uppercase text-canvas/60">
                  Tariff Format
                </dt>
                <dd className="text-sm font-medium text-bronze text-right">
                  {heliMode === 'shared'
                    ? 'Shared seat quote (by travel date)'
                    : 'Private charter quote (up to 5 pax)'}
                </dd>
              </div>
            </dl>

            {/* Shared Seat vs Private Charter Selector */}
            <div className="space-y-2">
              <span className="block font-mono text-[10px] tracking-[0.2em] uppercase text-canvas/65">
                Booking Format
              </span>
              <div
                role="group"
                aria-label="Select helicopter flight format"
                className="inline-flex p-1 rounded-full border border-white/20 bg-white/8"
              >
                <button
                  type="button"
                  onClick={() => setHeliMode('shared')}
                  aria-pressed={heliMode === 'shared'}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                    heliMode === 'shared'
                      ? 'bg-brand-green text-white'
                      : 'text-canvas/80 hover:text-white'
                  }`}
                >
                  Shared Seat
                </button>
                <button
                  type="button"
                  onClick={() => setHeliMode('private')}
                  aria-pressed={heliMode === 'private'}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                    heliMode === 'private'
                      ? 'bg-brand-green text-white'
                      : 'text-canvas/80 hover:text-white'
                  }`}
                >
                  Private Charter
                </button>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenEnquiry(activeCorridor.packageSlug)}
                className="px-6 py-3.5 rounded-full bg-brand-green text-white text-sm font-medium hover:bg-brand-green-light hover:text-ink transition-colors inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>
                  Enquire ({heliMode === 'shared' ? 'Shared Seat' : 'Private Charter'})
                </span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() =>
                  inCart
                    ? openCart()
                    : addToCart(
                        activeCorridor.packageSlug,
                        heliMode === 'shared' ? 2 : 4,
                        heliMode
                      )
                }
                className={`px-5 py-3.5 rounded-full border text-sm font-medium transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
                  inCart
                    ? 'border-brand-green-light bg-brand-green-light/15 text-brand-green-light'
                    : 'border-white/25 text-canvas hover:border-white hover:bg-white/10'
                }`}
              >
                {inCart ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>In Trip Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Interactive Photo-Mapped 3D Flight Stage */}
          <div className="lg:col-span-7">
            <div
              tabIndex={0}
              onKeyDown={handleStageKeyDown}
              aria-label={`Interactive 3D Nepal helicopter flight over ${activeCorridor.title}. Switch between Photo Flight, Cabin View, Top View, Ridge View, and 360° Orbit, or drag and zoom.`}
              className="relative h-[400px] sm:h-[480px] lg:h-[540px] rounded-2xl overflow-hidden border border-white/15 bg-aviation-navy focus-visible:ring-2 focus-visible:ring-brand-green"
            >
              {webglAvailable && !contextLost ? (
                <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
              ) : (
                <div className="relative w-full h-full">
                  <img
                    src={activeCorridor.photo}
                    alt={activeCorridor.photoAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-aviation-navy/85 via-transparent to-transparent" />
                </div>
              )}

              {/* Subtle Top-Left Corridor Label */}
              <div className="absolute top-3.5 left-4 pointer-events-none">
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-canvas/75 bg-aviation-navy/80 px-3 py-1.5 rounded-full border border-white/10">
                  {activeCorridor.title}
                </p>
              </div>

              {/* Collapsible Bottom Control Dock (Solid dark surface — zero backdrop-blur over WebGL) */}
              {webglAvailable && !contextLost && (
                <div className="absolute bottom-3 inset-x-3 flex flex-col items-center gap-2 pointer-events-none">
                  <button
                    type="button"
                    onClick={() => setDockCollapsed((prev) => !prev)}
                    className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-aviation-navy/92 border border-white/15 font-mono text-[10px] tracking-[0.16em] uppercase text-canvas/80 hover:text-white transition-colors"
                  >
                    {dockCollapsed ? (
                      <>
                        <ChevronUp className="w-3 h-3" />
                        <span>Show Controls</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-3 h-3" />
                        <span>Hide Controls</span>
                      </>
                    )}
                  </button>

                  {!dockCollapsed && (
                    <div className="w-full flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1 bg-aviation-navy/92 border border-white/15 p-1 rounded-full pointer-events-auto">
                        {CAMERA_PRESETS.map((preset) => {
                          const active = activePresetKey === preset.key;
                          return (
                            <button
                              key={preset.key}
                              type="button"
                              onClick={() => selectCameraPreset(preset)}
                              className={`px-3 py-1.5 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap ${
                                active
                                  ? 'bg-brand-green text-white'
                                  : 'text-canvas/85 hover:text-white hover:bg-white/10'
                              }`}
                            >
                              {preset.label}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-1 bg-aviation-navy/92 border border-white/15 p-1 rounded-full pointer-events-auto">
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
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tracking-[0.16em] text-canvas/60">
              <span>9N-AKB {activeCorridor.label} photo terrain · 3D cockpit &amp; flight corridor.</span>
              <span>Drag to orbit · Keys ← → + - · H to hide controls</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
