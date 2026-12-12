import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  Clock,
  Mountain,
  ShoppingBag,
  X,
} from 'lucide-react';
import CurrencySwitcher from './CurrencySwitcher';
import { useCart } from '../context/CartContext';
import { usePreferences } from '../context/PreferencesContext';
import { PACKAGES } from '../data/siteData';
import type { TourPackage } from '../types';
import { isReducedMotionPreferred } from '../utils/formatters';

interface PopularDestinationsProps {
  onOpenEnquiry: (packageSlug?: string) => void;
}

type CategoryTabKey = 'all' | 'nepal' | 'helicopter' | 'bhutan' | 'tibet';

const CATEGORY_TABS: { key: CategoryTabKey; label: string; targetSlug: string }[] = [
  { key: 'all', label: 'All (11)', targetSlug: 'everest-base-camp-trek' },
  { key: 'nepal', label: 'Nepal', targetSlug: 'everest-base-camp-trek' },
  { key: 'helicopter', label: 'Helicopter', targetSlug: 'annapurna-base-camp-helicopter-tour' },
  { key: 'bhutan', label: 'Bhutan', targetSlug: 'bhutan-paro-punakha-discovery' },
  { key: 'tibet', label: 'Tibet', targetSlug: 'tibet-lhasa-plateau-overland' },
];

const COPIES = 3;
const TOTAL = PACKAGES.length; // 11 Himalayan packages
const VIRTUAL_COUNT = TOTAL * COPIES; // 33 cuboids on endless shelf

const INK_BLOBS = [
  { cx: 150, cy: 330, delay: 0 },
  { cx: 340, cy: 600, delay: 120 },
  { cx: 250, cy: 120, delay: 220 },
  { cx: 90, cy: 760, delay: 300 },
  { cx: 400, cy: 250, delay: 360 },
  { cx: 260, cy: 860, delay: 420 },
  { cx: 230, cy: 470, delay: 180 },
] as const;

function smoothstep(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

function getTabForPackage(pkg: TourPackage): Exclude<CategoryTabKey, 'all'> {
  if (pkg.activitySlug === 'helicopter-tours') return 'helicopter';
  if (pkg.destinationSlug === 'bhutan') return 'bhutan';
  if (pkg.destinationSlug === 'tibet') return 'tibet';
  return 'nepal';
}

function getArchiveCode(pkg: TourPackage): string {
  if (pkg.activitySlug === 'helicopter-tours') return 'HELI';
  if (pkg.destinationSlug === 'bhutan') return 'BTN';
  if (pkg.destinationSlug === 'tibet') return 'TBT';
  return 'NPL';
}

export default function PopularDestinations({ onOpenEnquiry }: PopularDestinationsProps) {
  const uid = useId().replace(/:/g, '');
  const grainId = `paper-grain-${uid}`;
  const inkMaskId = `ink-mask-${uid}`;
  const inkFilterId = `ink-filter-${uid}`;
  const posterClipId = `poster-clip-${uid}`;

  const { isInCart, addToCart, openCart } = useCart();
  const { formatPerPerson } = usePreferences();

  // Initial item: Everest Base Camp Trek in center copy (index 0 + TOTAL)
  const initialVirtualIndex = TOTAL;

  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [detailPkg, setDetailPkg] = useState<TourPackage | null>(null);
  const [detailOriginRect, setDetailOriginRect] = useState<DOMRect | null>(null);
  const [onCoverHover, setOnCoverHover] = useState(false);

  // Refs for 60fps requestAnimationFrame 3D shelf physics
  const stageSectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);
  const playRingRef = useRef<HTMLButtonElement>(null);
  const tabRowRef = useRef<HTMLDivElement>(null);
  const tabIndicatorRef = useRef<HTMLDivElement>(null);
  const tabButtonsRef = useRef<Record<string, HTMLButtonElement | null>>({});

  const boxRefs = useRef<(HTMLDivElement | null)[]>([]);
  const spineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const coverRefs = useRef<(HTMLDivElement | null)[]>([]);

  const captionTitleRef = useRef<HTMLSpanElement>(null);
  const captionSubRef = useRef<HTMLSpanElement>(null);
  const captionMetaRef = useRef<HTMLSpanElement>(null);

  const detailSheetRef = useRef<HTMLDivElement>(null);
  const detailTextRefs = useRef<(HTMLDivElement | null)[]>([]);
  const inkCircleRefs = useRef<(SVGCircleElement | null)[]>([]);
  const shelfCursorRef = useRef<HTMLDivElement>(null);

  // Physics mutable state
  const sRef = useRef<number>(initialVirtualIndex);
  const tRef = useRef<number>(initialVirtualIndex);
  const hoverVirtualRef = useRef<number>(-1);
  const liftsRef = useRef<Float32Array>(new Float32Array(VIRTUAL_COUNT));
  const pointerRef = useRef<{
    mx: number;
    my: number;
    cx: number;
    cy: number;
    inside: boolean;
  }>({ mx: 0, my: 0, cx: 0, cy: 0, inside: false });
  const tiltRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const geomRef = useRef<{ H: number; ws: number; d: number; gap: number; W: number }>({
    H: 360,
    ws: 61,
    d: 190,
    gap: 11,
    W: 1200,
  });

  const dragRef = useRef<{
    down: boolean;
    dragging: boolean;
    startX: number;
    t0: number;
    suppressClick: boolean;
  }>({
    down: false,
    dragging: false,
    startX: 0,
    t0: initialVirtualIndex,
    suppressClick: false,
  });

  const wheelSnapTimerRef = useRef<number | null>(null);
  const lastActiveIdxRef = useRef<number>(0);
  const slideDirRef = useRef<number>(1);
  const detailOpenRef = useRef<boolean>(false);

  const activePkg = PACKAGES[activeIdx] ?? PACKAGES[0];
  const activeTabKey = getTabForPackage(activePkg);

  // Measure physical cuboid dimensions from CSS --H probe
  const measureGeometry = useCallback(() => {
    const probe = probeRef.current;
    const stage = stageRef.current;
    const container = stageSectionRef.current;
    if (!probe || !stage || !container) return;

    const H = Math.max(220, probe.getBoundingClientRect().height || 340);
    const ws = (H * 142) / 840;
    const d = (H * 474) / 900;
    const gap = H * 0.03;
    const W = container.getBoundingClientRect().width || window.innerWidth;

    geomRef.current = { H, ws, d, gap, W };
    stage.style.setProperty('--H', `${H.toFixed(2)}px`);
    stage.style.setProperty('--ws', `${ws.toFixed(2)}px`);
    stage.style.setProperty('--d', `${d.toFixed(2)}px`);
  }, []);

  // Position sliding green indicator bar behind active category tab
  const syncTabIndicator = useCallback((tabKey: CategoryTabKey) => {
    const btn = tabButtonsRef.current[tabKey];
    const indicator = tabIndicatorRef.current;
    if (!btn || !indicator) return;
    indicator.style.width = `${btn.offsetWidth}px`;
    indicator.style.transform = `translateX(${btn.offsetLeft}px)`;
  }, []);

  useLayoutEffect(() => {
    syncTabIndicator(activeTabKey);
  }, [activeTabKey, syncTabIndicator]);

  useEffect(() => {
    measureGeometry();
    // Preload all unique expedition cover photos so first shelf turn never flashes blank
    const seen = new Set<string>();
    PACKAGES.forEach((pkg) => {
      if (!seen.has(pkg.image)) {
        seen.add(pkg.image);
        const preload = new Image();
        preload.src = pkg.image;
      }
    });
    const onResize = () => {
      measureGeometry();
      syncTabIndicator(getTabForPackage(PACKAGES[lastActiveIdxRef.current] ?? PACKAGES[0]));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [measureGeometry, syncTabIndicator]);

  // Animate caption lines through overflow masks using Web Animations API (no opacity fades)
  useEffect(() => {
    if (isReducedMotionPreferred()) return;
    const dir = slideDirRef.current || 1;
    const targets = [captionTitleRef.current, captionSubRef.current, captionMetaRef.current];
    targets.forEach((el, idx) => {
      if (!el) return;
      el.getAnimations().forEach((a) => a.cancel());
      el.animate(
        [
          { transform: `translateY(${dir * 105}%)` },
          { transform: 'translateY(0%)' },
        ],
        {
          duration: 620,
          delay: idx * 35,
          easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
          fill: 'both',
        }
      );
    });
  }, [activeIdx]);

  // Compute virtual index closest to current scroll for a target package index
  const jumpToPackageIndex = useCallback((pkgIdx: number) => {
    const currentS = sRef.current;
    const currMod = ((Math.round(currentS) % TOTAL) + TOTAL) % TOTAL;
    let delta = pkgIdx - currMod;
    if (delta > TOTAL / 2) delta -= TOTAL;
    if (delta < -TOTAL / 2) delta += TOTAL;
    tRef.current = Math.round(currentS) + delta;
  }, []);

  const handleSelectTab = (tab: (typeof CATEGORY_TABS)[number]) => {
    const idx = PACKAGES.findIndex((p) => p.slug === tab.targetSlug);
    if (idx >= 0) {
      jumpToPackageIndex(idx);
    }
  };

  const stepBy = useCallback((delta: number) => {
    tRef.current = Math.round(tRef.current) + delta;
  }, []);

  // Open detail paper sheet directly out of active front cover
  const handleOpenDetail = useCallback(() => {
    if (detailOpenRef.current) return;
    tRef.current = Math.round(tRef.current);
    const nearestMod = ((Math.round(tRef.current) % TOTAL) + TOTAL) % TOTAL;
    const pkg = PACKAGES[nearestMod] ?? PACKAGES[0];

    // Locate the centered virtual box cover face on screen
    let bestRect: DOMRect | null = null;
    let bestDist = Infinity;
    for (let v = 0; v < VIRTUAL_COUNT; v++) {
      let r = (((v - sRef.current) % VIRTUAL_COUNT) + VIRTUAL_COUNT) % VIRTUAL_COUNT;
      if (r > VIRTUAL_COUNT / 2) r -= VIRTUAL_COUNT;
      if (Math.abs(r) < bestDist) {
        bestDist = Math.abs(r);
        bestRect = coverRefs.current[v]?.getBoundingClientRect() ?? null;
      }
    }

    detailOpenRef.current = true;
    setDetailOriginRect(bestRect);
    setDetailPkg(pkg);
  }, []);

  const handleCloseDetail = useCallback(() => {
    const sheet = detailSheetRef.current;
    if (!sheet || isReducedMotionPreferred()) {
      detailOpenRef.current = false;
      setDetailPkg(null);
      return;
    }

    // Read current cover rect for smooth fold-back target
    let rect: DOMRect | null = detailOriginRect;
    let bestDist = Infinity;
    for (let v = 0; v < VIRTUAL_COUNT; v++) {
      let r = (((v - sRef.current) % VIRTUAL_COUNT) + VIRTUAL_COUNT) % VIRTUAL_COUNT;
      if (r > VIRTUAL_COUNT / 2) r -= VIRTUAL_COUNT;
      if (Math.abs(r) < bestDist) {
        bestDist = Math.abs(r);
        const cr = coverRefs.current[v]?.getBoundingClientRect();
        if (cr) rect = cr;
      }
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const toClip = rect
      ? `inset(${Math.max(0, rect.top).toFixed(1)}px ${Math.max(0, vw - rect.right).toFixed(1)}px ${Math.max(0, vh - rect.bottom).toFixed(1)}px ${Math.max(0, rect.left).toFixed(1)}px round 4px)`
      : 'inset(15% 35% 15% 35% round 4px)';

    sheet.getAnimations().forEach((a) => a.cancel());
    const anim = sheet.animate(
      [
        { clipPath: 'inset(0px 0px 0px 0px round 0px)', transform: 'rotate(0deg)' },
        { clipPath: toClip, transform: 'rotate(-4.5deg)' },
      ],
      {
        duration: 720,
        easing: 'cubic-bezier(0.76, 0, 0.18, 1)',
        fill: 'forwards',
      }
    );

    anim.onfinish = () => {
      anim.cancel();
      detailOpenRef.current = false;
      setDetailPkg(null);
    };
  }, [detailOriginRect]);

  // Run open animation + mask text slides + SVG ink-blot reveal when detailPkg mounts
  useEffect(() => {
    if (!detailPkg) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const reduced = isReducedMotionPreferred();
    const sheet = detailSheetRef.current;

    if (sheet && !reduced) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rect = detailOriginRect;
      const originX = rect ? rect.left + rect.width / 2 : vw / 2;
      const originY = rect ? rect.top + rect.height / 2 : vh / 2;
      sheet.style.transformOrigin = `${originX}px ${originY}px`;

      const fromClip = rect
        ? `inset(${Math.max(0, rect.top).toFixed(1)}px ${Math.max(0, vw - rect.right).toFixed(1)}px ${Math.max(0, vh - rect.bottom).toFixed(1)}px ${Math.max(0, rect.left).toFixed(1)}px round 4px)`
        : 'inset(18% 35% 18% 35% round 4px)';

      sheet.getAnimations().forEach((a) => a.cancel());
      sheet.animate(
        [
          { clipPath: fromClip, transform: 'rotate(-4.5deg)' },
          { clipPath: 'inset(0px 0px 0px 0px round 0px)', transform: 'rotate(0deg)' },
        ],
        {
          duration: 920,
          easing: 'cubic-bezier(0.76, 0, 0.18, 1)',
          fill: 'both',
        }
      );
    }

    // Masked text line rises (no opacity fades)
    detailTextRefs.current.forEach((line, idx) => {
      if (!line) return;
      line.getAnimations().forEach((a) => a.cancel());
      if (reduced) {
        line.style.transform = 'translateY(0%)';
        return;
      }
      line.animate(
        [{ transform: 'translateY(110%)' }, { transform: 'translateY(0%)' }],
        {
          duration: 850,
          delay: 520 + idx * 70,
          easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
          fill: 'both',
        }
      );
    });

    // 7-blob SVG ink bleed reveal
    inkCircleRefs.current.forEach((circle) => {
      if (circle) circle.setAttribute('r', reduced ? '720' : '0');
    });

    let rafId = 0;
    if (!reduced) {
      const startTime = performance.now() + 480;
      const drawInk = (now: number) => {
        const elapsed = now - startTime;
        let finished = true;

        INK_BLOBS.forEach((blob, idx) => {
          const circle = inkCircleRefs.current[idx];
          if (!circle) return;
          const localElapsed = elapsed - blob.delay;
          if (localElapsed <= 0) {
            circle.setAttribute('r', '0');
            finished = false;
            return;
          }
          const p = Math.min(1, localElapsed / 1200);
          const eased = 1 - Math.pow(1 - p, 3);
          circle.setAttribute('r', (eased * 720).toFixed(1));
          if (p < 1) finished = false;
        });

        if (!finished && elapsed < 2600) {
          rafId = requestAnimationFrame(drawInk);
        }
      };
      rafId = requestAnimationFrame(drawInk);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleCloseDetail();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [detailPkg, detailOriginRect, handleCloseDetail]);

  // Main 60fps rAF loop driving the 3D shelf, shadows, hover lift, cursor tilt, and play ring
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const reduced = isReducedMotionPreferred();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const { H, ws, d, gap, W } = geomRef.current;

      // 1. Scroll spring physics
      const k = reduced ? 1 : dragRef.current.dragging ? 18 : 5.2;
      const lerpFactor = reduced ? 1 : 1 - Math.exp(-k * dt);
      const diff = tRef.current - sRef.current;
      if (Math.abs(diff) < 1e-4) {
        sRef.current = tRef.current;
      } else {
        sRef.current += diff * lerpFactor;
      }

      // 2. Seamless loop normalization when drifting far from center copy
      if (Math.abs(sRef.current - TOTAL * 1.5) > TOTAL * 4) {
        const shift = Math.round((sRef.current - TOTAL) / TOTAL) * TOTAL;
        sRef.current -= shift;
        tRef.current -= shift;
        dragRef.current.t0 -= shift;
      }

      // 3. Evaluate cursor hover tilt over open center cover
      const stageRect = stageSectionRef.current?.getBoundingClientRect();
      const stageCenterX = stageRect ? stageRect.left + stageRect.width / 2 : W / 2;
      const stageCenterY = stageRect ? stageRect.top + stageRect.height / 2 : window.innerHeight / 2;
      const { mx, my, inside } = pointerRef.current;

      const settled = Math.abs(tRef.current - sRef.current) < 0.3;
      const isOverCover =
        inside &&
        !detailOpenRef.current &&
        settled &&
        Math.abs(mx - stageCenterX) < 0.55 * d &&
        Math.abs(my - stageCenterY) < 0.55 * H;

      setOnCoverHover((prev) => (prev === isOverCover ? prev : isOverCover));

      const targetTiltY = isOverCover
        ? ((mx - stageCenterX) / (0.55 * d)) * 9
        : inside
        ? ((mx - stageCenterX) / Math.max(400, W)) * 4.5
        : 0;
      const targetTiltX = isOverCover
        ? -((my - stageCenterY) / (H * 0.5)) * 6
        : 0;

      const tiltEase = reduced ? 1 : 1 - Math.exp(-7 * dt);
      tiltRef.current.y += (targetTiltY - tiltRef.current.y) * tiltEase;
      tiltRef.current.x += (targetTiltX - tiltRef.current.x) * tiltEase;

      // 4. Position every cuboid in 3D space
      for (let v = 0; v < VIRTUAL_COUNT; v++) {
        const box = boxRefs.current[v];
        const spine = spineRefs.current[v];
        const cover = coverRefs.current[v];
        if (!box || !spine || !cover) continue;

        let r = (((v - sRef.current) % VIRTUAL_COUNT) + VIRTUAL_COUNT) % VIRTUAL_COUNT;
        if (r > VIRTUAL_COUNT / 2) r -= VIRTUAL_COUNT;

        const B =
          Math.abs(r) < 1
            ? (r + Math.sin(Math.PI * r) / Math.PI) / 2
            : r > 0
            ? 0.5
            : -0.5;
        const x = r * (ws + gap) + (d - ws + 1.6 * gap) * B;

        if (Math.abs(x) > W / 2 + 1.6 * d) {
          box.style.visibility = 'hidden';
          continue;
        }
        box.style.visibility = 'visible';

        const openness = smoothstep(Math.max(0, 1 - Math.abs(r)));
        const liftTarget =
          hoverVirtualRef.current === v && Math.abs(r) > 0.5 ? 1 : 0;
        const liftEase = reduced ? 1 : 1 - Math.exp(-12 * dt);
        liftsRef.current[v] += (liftTarget - liftsRef.current[v]) * liftEase;

        const y = -openness * 0.025 * H - liftsRef.current[v] * 0.045 * H;
        const z = openness * 0.2 * H;
        const rz = -4.5 * openness;
        const rx = tiltRef.current.x * openness;
        const ry = -90 * openness + tiltRef.current.y * openness;

        box.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateZ(${rz.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        box.style.zIndex = String(Math.round(100 - Math.abs(r) * 4));

        spine.style.setProperty('--shade', (openness * 0.55).toFixed(3));
        cover.style.setProperty('--shade', ((1 - openness) * 0.5).toFixed(3));
      }

      // 5. Play / Inspect Ring scaling & lower-left anchor
      const ring = playRingRef.current;
      if (ring) {
        const ringScale = detailOpenRef.current
          ? 0
          : smoothstep(Math.max(0, 1 - Math.abs(tRef.current - sRef.current) * 3));
        ring.style.left = `calc(50% - ${(0.5 * d + 6).toFixed(1)}px)`;
        ring.style.top = `calc(50% + ${(0.36 * H).toFixed(1)}px)`;
        ring.style.transform = `translate(-50%, -50%) scale(${ringScale.toFixed(3)})`;
        ring.style.pointerEvents = ringScale > 0.5 ? 'auto' : 'none';
      }

      // 5b. Smooth custom cursor ring tracking inside shelf stage
      const cursorEl = shelfCursorRef.current;
      if (cursorEl && stageRect) {
        const cursorEase = reduced ? 1 : 1 - Math.exp(-16 * dt);
        pointerRef.current.cx += (mx - pointerRef.current.cx) * cursorEase;
        pointerRef.current.cy += (my - pointerRef.current.cy) * cursorEase;
        const relX = pointerRef.current.cx - stageRect.left;
        const relY = pointerRef.current.cy - stageRect.top;
        const showCursor = inside && !detailOpenRef.current;
        cursorEl.style.opacity = showCursor ? '1' : '0';
        cursorEl.style.transform = `translate3d(${relX.toFixed(1)}px, ${relY.toFixed(1)}px, 0)`;
      }

      // 6. Active package tracking for masked caption + sliding tab indicator
      const nearestMod = ((Math.round(sRef.current) % TOTAL) + TOTAL) % TOTAL;
      if (nearestMod !== lastActiveIdxRef.current) {
        slideDirRef.current = tRef.current >= sRef.current ? 1 : -1;
        lastActiveIdxRef.current = nearestMod;
        setActiveIdx(nearestMod);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Shelf pointer drag & trackpad horizontal / Shift+wheel scrubbing
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    dragRef.current.down = true;
    dragRef.current.dragging = false;
    dragRef.current.startX = e.clientX;
    dragRef.current.t0 = tRef.current;
    dragRef.current.suppressClick = false;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerRef.current.inside) {
      pointerRef.current.cx = e.clientX;
      pointerRef.current.cy = e.clientY;
    }
    pointerRef.current.mx = e.clientX;
    pointerRef.current.my = e.clientY;
    pointerRef.current.inside = true;

    if (!dragRef.current.down) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 5) {
      dragRef.current.dragging = true;
      dragRef.current.suppressClick = true;
    }
    if (dragRef.current.dragging) {
      const { ws, gap } = geomRef.current;
      tRef.current = dragRef.current.t0 - dx / (ws + gap);
    }
  };

  const handlePointerUp = () => {
    if (!dragRef.current.down) return;
    dragRef.current.down = false;
    if (dragRef.current.dragging) {
      dragRef.current.dragging = false;
      tRef.current = Math.round(tRef.current);
      window.setTimeout(() => {
        dragRef.current.suppressClick = false;
      }, 60);
    }
  };

  const handleShelfWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (detailOpenRef.current) return;
    // Allow normal vertical page scrolling unless trackpad swiping horizontally or Shift held
    const horizontalIntent =
      Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
    if (!horizontalIntent) return;

    e.preventDefault();
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const { ws, gap } = geomRef.current;
    tRef.current += (delta / (ws + gap)) * 0.55;

    if (wheelSnapTimerRef.current) window.clearTimeout(wheelSnapTimerRef.current);
    wheelSnapTimerRef.current = window.setTimeout(() => {
      tRef.current = Math.round(tRef.current);
    }, 160);
  };

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (detailOpenRef.current) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleOpenDetail();
    }
  };

  const virtualBoxes = useMemo(() => {
    const arr: { v: number; pkgIdx: number; pkg: TourPackage }[] = [];
    for (let copy = 0; copy < COPIES; copy++) {
      for (let i = 0; i < TOTAL; i++) {
        arr.push({ v: copy * TOTAL + i, pkgIdx: i, pkg: PACKAGES[i] });
      }
    }
    return arr;
  }, []);

  const activeInCart = isInCart(activePkg.slug);

  return (
    <section
      id="popular-destinations"
      tabIndex={0}
      onKeyDown={handleStageKeyDown}
      aria-labelledby="popular-destinations-heading"
      className="relative bg-[#EDEBE6] border-t border-divider-subtle py-12 sm:py-14 px-4 sm:px-8 lg:px-12 overflow-x-clip focus:outline-none select-none"
    >
      {/* Tactile Archival Paper Grain Overlay */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-30 opacity-[0.42]"
        style={{ mixBlendMode: 'multiply' }}
      >
        <filter id={grainId}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.45  0 0 0 0 0.42  0 0 0 0 0.38  0 0 0 0.22 0"
          />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${grainId})`} />
      </svg>

      <div className="relative z-10 max-w-[1440px] mx-auto">
        {/* Top Archive Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-ink/20">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center h-[23px] px-2.5 border border-ink/85 font-mono text-[10.5px] font-semibold tracking-[0.1em] uppercase text-ink">
              02 · ARCHIVE SHELF
            </span>
            <h2
              id="popular-destinations-heading"
              className="font-display text-2xl sm:text-4xl text-ink leading-none"
            >
              Most Popular Packages
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
            <CurrencySwitcher />

            {/* Sliding Emerald Category Tabs with Shared 1px Borders */}
            <nav
              ref={tabRowRef}
              aria-label="Package Regions"
              className="relative inline-flex items-center isolate"
            >
              <div
                ref={tabIndicatorRef}
                aria-hidden="true"
                className="absolute top-0 left-0 h-[25px] bg-brand-green pointer-events-none z-0 transition-[transform,width] duration-[600ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]"
              />
              {CATEGORY_TABS.map((tab, idx) => {
                const isSelected = activeTabKey === tab.key;
                return (
                  <button
                    key={tab.key}
                    ref={(el) => {
                      tabButtonsRef.current[tab.key] = el;
                    }}
                    type="button"
                    onClick={() => handleSelectTab(tab)}
                    className={`relative z-10 inline-flex items-center h-[25px] px-3 border border-ink/85 font-mono text-[10.5px] font-semibold tracking-[0.09em] uppercase whitespace-nowrap transition-colors duration-[450ms] ${
                      idx > 0 ? '-ml-px' : ''
                    } ${isSelected ? 'text-white' : 'text-ink hover:bg-ink/5'}`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Dynamic Height Probe (--H) */}
        <div
          ref={probeRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-[-9999px] top-[-9999px] h-[clamp(245px,38vh,320px)] md:h-[clamp(295px,44vh,415px)] w-px"
        />

        {/* Endless 3D Shelf Stage */}
        <div
          ref={stageSectionRef}
          aria-label="Popular packages 3D shelf"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={() => {
            pointerRef.current.inside = false;
            hoverVirtualRef.current = -1;
            setOnCoverHover(false);
          }}
          onWheel={handleShelfWheel}
          className="relative w-full h-[350px] sm:h-[430px] md:h-[490px] flex items-center justify-center touch-pan-y cursor-grab active:cursor-grabbing overflow-hidden"
          style={{
            perspective: '2200px',
            perspectiveOrigin: '50% 50%',
          }}
        >
          {/* Zero-size 3D Origin */}
          <div
            ref={stageRef}
            className="relative w-0 h-0"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {virtualBoxes.map(({ v, pkg }) => {
              const code = getArchiveCode(pkg);
              const priceShort =
                pkg.priceUsd > 0
                  ? formatPerPerson(pkg.priceUsd).replace(' / person', '')
                  : 'Charter Quote';

              return (
                <div
                  key={v}
                  ref={(el) => {
                    boxRefs.current[v] = el;
                  }}
                  onPointerEnter={() => {
                    hoverVirtualRef.current = v;
                  }}
                  onPointerLeave={() => {
                    if (hoverVirtualRef.current === v) {
                      hoverVirtualRef.current = -1;
                    }
                  }}
                  onClick={() => {
                    if (dragRef.current.suppressClick) return;
                    let r =
                      (((v - sRef.current) % VIRTUAL_COUNT) + VIRTUAL_COUNT) %
                      VIRTUAL_COUNT;
                    if (r > VIRTUAL_COUNT / 2) r -= VIRTUAL_COUNT;

                    if (Math.abs(r) < 0.5) {
                      handleOpenDetail();
                    } else {
                      tRef.current = Math.round(tRef.current + r);
                    }
                  }}
                  className="absolute left-0 top-0 w-0 h-0 will-change-transform"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* Spine Face (.sp) */}
                  <div
                    ref={(el) => {
                      spineRefs.current[v] = el;
                    }}
                    className="shelf-face absolute flex flex-col items-center justify-between bg-[#F3EFE6] border border-ink/25 rounded-[2px] overflow-hidden cursor-pointer py-2 px-1"
                    style={{
                      height: 'var(--H)',
                      top: 'calc(var(--H) * -0.5)',
                      width: 'var(--ws)',
                      left: 'calc(var(--ws) * -0.5)',
                      transform: 'translateZ(calc(var(--d) * 0.5))',
                      backfaceVisibility: 'hidden',
                    }}
                  >
                    {/* Mini Expedition Plate at Top of Spine */}
                    <div className="w-full h-[17%] rounded-[1px] overflow-hidden border border-ink/20 shrink-0">
                      <img
                        src={pkg.image}
                        alt=""
                        draggable={false}
                        className="w-full h-full object-cover"
                        style={{ objectPosition: pkg.imagePosition || 'center center' }}
                      />
                    </div>

                    {/* Vertical Editorial Title */}
                    <div className="flex-1 flex items-center justify-center min-h-0 py-1">
                      <span
                        className="font-display text-[13px] sm:text-[15px] font-semibold tracking-[0.06em] uppercase text-ink leading-none whitespace-nowrap"
                        style={{
                          writingMode: 'vertical-rl',
                          transform: 'rotate(180deg)',
                        }}
                      >
                        {pkg.title}
                      </span>
                    </div>

                    {/* Spine Archive Footer Stamp */}
                    <div className="w-full flex flex-col items-center gap-1 shrink-0">
                      <span className="font-mono text-[8px] tracking-[0.12em] uppercase text-brand-green font-semibold tabular-nums">
                        {pkg.maxElevationM}M
                      </span>
                      <span className="inline-flex items-center justify-center px-1 py-0.5 border border-ink/80 font-mono text-[8px] font-semibold tracking-[0.1em] text-ink">
                        {code}
                      </span>
                    </div>
                  </div>

                  {/* Cover Face (.cv) */}
                  <div
                    ref={(el) => {
                      coverRefs.current[v] = el;
                    }}
                    className="shelf-face shelf-cover-shadow absolute flex flex-col justify-between bg-[#F4F0E7] border border-ink/25 rounded-[2px] overflow-hidden cursor-pointer p-3"
                    style={{
                      height: 'var(--H)',
                      top: 'calc(var(--H) * -0.5)',
                      width: 'var(--d)',
                      left: 'calc(var(--d) * -0.5)',
                      transform: 'rotateY(90deg) translateZ(calc(var(--ws) * 0.5))',
                      backfaceVisibility: 'hidden',
                    }}
                  >
                    {/* Cover Header */}
                    <div className="space-y-1 shrink-0">
                      <p className="font-mono text-[7.5px] sm:text-[8.5px] tracking-[0.16em] uppercase text-ink/70">
                        GALAXY WORLD TRAVELS
                      </p>
                      <h3 className="font-display text-base sm:text-lg font-medium text-ink leading-[1.06] line-clamp-2">
                        {pkg.title}
                      </h3>
                    </div>

                    {/* Framed Himalayan Cover Photography */}
                    <div className="relative flex-1 my-2 rounded-[2px] overflow-hidden border border-ink/20 bg-ink/10 min-h-0">
                      <img
                        src={pkg.image}
                        alt={pkg.imageAlt}
                        draggable={false}
                        className="w-full h-full object-cover"
                        style={{ objectPosition: pkg.imagePosition || 'center center' }}
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent"
                      />
                    </div>

                    {/* Cover Footer Spec + Badge */}
                    <div className="flex items-end justify-between gap-2 shrink-0">
                      <div className="min-w-0">
                        <p className="font-mono text-[8px] tracking-[0.12em] uppercase text-brand-green font-semibold truncate">
                          {pkg.region} · {pkg.durationDays}D
                        </p>
                        <p className="font-sans text-[10px] sm:text-[11px] font-semibold text-ink tabular-nums truncate">
                          {priceShort}
                        </p>
                      </div>
                      <span className="inline-flex items-center px-1.5 py-0.5 border border-ink/85 font-mono text-[8px] font-semibold tracking-[0.1em] text-ink shrink-0">
                        {code}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Open / Inspect Ring Pinned to Lower-Left of Active Cover */}
          <button
            ref={playRingRef}
            type="button"
            onClick={handleOpenDetail}
            aria-label={`Inspect ${activePkg.title}`}
            className={`absolute z-30 w-[42px] h-[42px] rounded-full border border-brand-green flex items-center justify-center transition-colors duration-200 ${
              onCoverHover
                ? 'bg-brand-green text-white scale-110'
                : 'bg-[#EDEBE6]/85 text-brand-green hover:bg-brand-green hover:text-white'
            }`}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className="translate-x-[1.5px]">
              <polygon points="1,0.5 11,6 1,11.5" fill="currentColor" />
            </svg>
          </button>

          {/* Custom Shelf Disc Cursor (shrinks on spines, blooms OPEN disc over active cover) */}
          <div
            ref={shelfCursorRef}
            aria-hidden="true"
            className="hidden md:flex pointer-events-none absolute top-0 left-0 z-40 -ml-[29px] -mt-[29px] w-[58px] h-[58px] items-center justify-center transition-opacity duration-200 opacity-0"
          >
            <div
              className={`w-full h-full rounded-full border-[1.5px] flex items-center justify-center transition-all duration-[400ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
                onCoverHover
                  ? 'scale-[1.45] bg-brand-green border-brand-green text-white shadow-lg'
                  : 'scale-[0.75] bg-transparent border-ink/75 text-ink'
              }`}
            >
              <span
                className={`font-mono text-[8.5px] font-semibold tracking-[0.12em] uppercase leading-tight text-center transition-transform duration-[400ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
                  onCoverHover ? 'scale-100' : 'scale-0'
                }`}
              >
                OPEN
              </span>
            </div>
          </div>

          {/* Left / Right Flanking Minimalist Arrows */}
          <button
            type="button"
            onClick={() => stepBy(-1)}
            aria-label="Previous expedition"
            className="absolute left-1 sm:left-4 bottom-3 sm:bottom-6 z-30 w-11 h-11 flex items-center justify-center text-ink hover:text-brand-green transition-colors"
          >
            <svg width="20" height="12" viewBox="0 0 18 10" fill="none" aria-hidden="true">
              <path d="M5 1L1 5L5 9" stroke="currentColor" strokeWidth="1.35" />
              <line x1="1" y1="5" x2="17" y2="5" stroke="currentColor" strokeWidth="1.35" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => stepBy(1)}
            aria-label="Next expedition"
            className="absolute right-1 sm:right-4 bottom-3 sm:bottom-6 z-30 w-11 h-11 flex items-center justify-center text-ink hover:text-brand-green transition-colors"
          >
            <svg width="20" height="12" viewBox="0 0 18 10" fill="none" aria-hidden="true">
              <path d="M13 1L17 5L13 9" stroke="currentColor" strokeWidth="1.35" />
              <line x1="1" y1="5" x2="17" y2="5" stroke="currentColor" strokeWidth="1.35" />
            </svg>
          </button>
        </div>

        {/* 3-Line Masked Caption + Action Strip Below Shelf */}
        <div className="pt-2 pb-1 flex flex-col items-center text-center space-y-4">
          <div aria-live="polite" className="w-full max-w-2xl space-y-1.5 pointer-events-none">
            <div className="overflow-hidden">
              <span
                ref={captionTitleRef}
                className="block font-display text-3xl sm:text-4xl text-ink leading-[1.12] tracking-[-0.01em]"
              >
                {activePkg.title}
              </span>
            </div>

            <div className="overflow-hidden">
              <span
                ref={captionSubRef}
                className="block font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-brand-green"
              >
                {activePkg.destination} · {activePkg.region} / {activePkg.activity}
              </span>
            </div>

            <div className="overflow-hidden">
              <span
                ref={captionMetaRef}
                className="block font-mono text-[11px] font-medium tracking-[0.1em] uppercase text-ink/80 tabular-nums"
              >
                {activePkg.durationDays} {activePkg.durationDays === 1 ? 'Day' : 'Days'} · Max{' '}
                {activePkg.maxElevationM.toLocaleString()} m · {formatPerPerson(activePkg.priceUsd)}
              </span>
            </div>
          </div>

          {/* Direct Client Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleOpenDetail}
              className="px-4 py-2 rounded-full bg-brand-green text-white text-xs font-medium hover:bg-ink transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Open Folio Sheet</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => (activeInCart ? openCart() : addToCart(activePkg.slug, 2))}
              className={`px-4 py-2 rounded-full border text-xs font-medium transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                activeInCart
                  ? 'border-brand-green bg-brand-green/10 text-brand-green'
                  : 'border-ink/80 text-ink hover:bg-ink hover:text-canvas'
              }`}
            >
              {activeInCart ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>In Trip Cart</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add to Trip Cart</span>
                </>
              )}
            </button>

            <Link
              to={`/tours/${activePkg.slug}`}
              className="px-4 py-2 rounded-full border border-divider-subtle bg-white/60 text-xs font-medium text-ink hover:border-ink transition-colors inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Full Itinerary</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>

            <Link
              to="/tours"
              className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-muted hover:text-brand-green px-2 transition-colors whitespace-nowrap"
            >
              All {PACKAGES.length} Journeys →
            </Link>
          </div>
        </div>
      </div>

      {/* Full-Screen Paper Sheet & SVG Ink-Blot Detail Dialog */}
      {detailPkg && (
        <div
          ref={detailSheetRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="shelf-detail-title"
          className="fixed inset-0 z-50 bg-[#F4F2ED] text-ink overflow-y-auto"
        >
          {/* Paper Grain Inside Detail Sheet */}
          <svg
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 w-full h-full z-40 opacity-[0.42]"
            style={{ mixBlendMode: 'multiply' }}
          >
            <rect width="100%" height="100%" filter={`url(#${grainId})`} />
          </svg>

          {/* Top Bar */}
          <div className="sticky top-0 z-30 flex items-center justify-between px-5 sm:px-8 py-5 bg-[#F4F2ED]/90 border-b border-ink/15">
            <button
              type="button"
              onClick={handleCloseDetail}
              className="inline-flex items-center gap-2 h-[26px] px-3 border border-ink/85 font-mono text-[10.5px] font-semibold tracking-[0.1em] uppercase text-ink hover:bg-ink hover:text-canvas transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              <span>CLOSE / ESC</span>
            </button>

            <div className="text-center hidden sm:block">
              <p className="font-display text-lg font-semibold text-brand-green leading-none">
                Galaxy World Travels
              </p>
              <p className="font-mono text-[9px] tracking-[0.26em] uppercase text-ink/70 mt-1">
                KATHMANDU · ARCHIVE FOLIO
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                handleCloseDetail();
                onOpenEnquiry(detailPkg.slug);
              }}
              className="inline-flex items-center gap-1.5 h-[26px] px-3 border border-brand-green text-brand-green hover:bg-brand-green hover:text-white font-mono text-[10.5px] font-semibold tracking-[0.1em] uppercase transition-colors"
            >
              <span>Book / Enquire</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 2-Column Editorial Detail + Ink-Blot Poster Reveal */}
          <div className="relative z-20 max-w-6xl mx-auto px-6 sm:px-10 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center min-h-[calc(100vh-80px)]">
            {/* Right-First on Mobile, Right Column on Desktop: SVG Ink-Blot Poster */}
            <div className="lg:col-span-5 lg:order-2 flex justify-center">
              <div className="w-full max-w-[380px] aspect-[474/720] rounded-sm overflow-hidden border border-ink/20 bg-[#EDEBE6] shadow-xl">
                <svg
                  viewBox="0 0 474 720"
                  aria-hidden="true"
                  className="w-full h-full block"
                >
                  <defs>
                    <filter id={inkFilterId}>
                      <feTurbulence
                        type="fractalNoise"
                        baseFrequency="0.012"
                        numOctaves="3"
                        seed="7"
                        result="noise"
                      />
                      <feDisplacementMap
                        in="SourceGraphic"
                        in2="noise"
                        scale="115"
                        xChannelSelector="R"
                        yChannelSelector="G"
                      />
                    </filter>

                    <mask
                      id={inkMaskId}
                      maskUnits="userSpaceOnUse"
                      x="-200"
                      y="-200"
                      width="874"
                      height="1120"
                    >
                      <g filter={`url(#${inkFilterId})`}>
                        {INK_BLOBS.map((blob, idx) => (
                          <circle
                            key={idx}
                            ref={(el) => {
                              inkCircleRefs.current[idx] = el;
                            }}
                            cx={blob.cx}
                            cy={(blob.cy * 720) / 900}
                            r="0"
                            fill="white"
                          />
                        ))}
                      </g>
                    </mask>

                    <clipPath id={posterClipId}>
                      <rect x="0" y="0" width="474" height="720" />
                    </clipPath>
                  </defs>

                  <g mask={`url(#${inkMaskId})`} clipPath={`url(#${posterClipId})`}>
                    <image
                      href={detailPkg.image}
                      x="0"
                      y="0"
                      width="474"
                      height="720"
                      preserveAspectRatio="xMidYMid slice"
                    />
                  </g>
                </svg>
              </div>
            </div>

            {/* Left Column: Masked Typography Rising Line by Line */}
            <div className="lg:col-span-7 lg:order-1 space-y-5 max-w-xl">
              <div className="overflow-hidden">
                <div
                  ref={(el) => {
                    detailTextRefs.current[0] = el;
                  }}
                >
                  <p className="font-mono text-xs font-medium tracking-[0.18em] uppercase text-brand-green">
                    {detailPkg.destination} · {detailPkg.region} / {detailPkg.activity}
                  </p>
                </div>
              </div>

              <div className="overflow-hidden">
                <div
                  ref={(el) => {
                    detailTextRefs.current[1] = el;
                  }}
                >
                  <h2
                    id="shelf-detail-title"
                    className="font-display text-[clamp(2.5rem,5vw,4.75rem)] leading-[1.0] tracking-[-0.025em] text-ink"
                  >
                    {detailPkg.title}
                  </h2>
                </div>
              </div>

              <div className="overflow-hidden">
                <div
                  ref={(el) => {
                    detailTextRefs.current[2] = el;
                  }}
                >
                  <p className="font-mono text-xs tracking-[0.12em] uppercase text-muted tabular-nums">
                    {detailPkg.durationDays} {detailPkg.durationDays === 1 ? 'Day' : 'Days'} · Max{' '}
                    {detailPkg.maxElevationM.toLocaleString()} m · {detailPkg.difficulty} ·{' '}
                    {detailPkg.bestSeasons}
                  </p>
                </div>
              </div>

              <div className="overflow-hidden">
                <div
                  ref={(el) => {
                    detailTextRefs.current[3] = el;
                  }}
                >
                  <p className="font-display text-lg sm:text-xl leading-relaxed text-body-deep">
                    {detailPkg.description}
                  </p>
                </div>
              </div>

              <div className="overflow-hidden">
                <div
                  ref={(el) => {
                    detailTextRefs.current[4] = el;
                  }}
                  className="space-y-2 border-t border-ink/15 pt-4"
                >
                  <ul className="space-y-1.5 text-sm text-body">
                    {detailPkg.highlights.slice(0, 3).map((hl) => (
                      <li key={hl} className="flex items-start gap-2">
                        <Mountain className="w-4 h-4 text-brand-green shrink-0 mt-0.5" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="font-display italic text-sm text-muted pt-1">
                    Curated &amp; operated from Thamel, Kathmandu · Galaxy World Travels Services.
                  </p>
                </div>
              </div>

              <div className="overflow-hidden">
                <div
                  ref={(el) => {
                    detailTextRefs.current[5] = el;
                  }}
                  className="pt-2 flex flex-wrap items-center gap-3"
                >
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-ink/20 bg-white/70 font-sans text-sm font-semibold text-ink tabular-nums">
                    <Clock className="w-4 h-4 text-bronze" />
                    <span>{formatPerPerson(detailPkg.priceUsd)}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      const inCart = isInCart(detailPkg.slug);
                      if (inCart) {
                        handleCloseDetail();
                        openCart();
                      } else {
                        addToCart(detailPkg.slug, 2);
                      }
                    }}
                    className="h-[42px] px-5 border border-brand-green bg-brand-green text-white hover:bg-ink hover:border-ink font-mono text-xs tracking-[0.12em] uppercase inline-flex items-center gap-2 transition-colors"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>
                      {isInCart(detailPkg.slug) ? 'View in Trip Cart' : 'Add to Trip Cart'}
                    </span>
                  </button>

                  <Link
                    to={`/tours/${detailPkg.slug}`}
                    onClick={() => {
                      detailOpenRef.current = false;
                      setDetailPkg(null);
                    }}
                    className="h-[42px] px-5 border border-ink/85 text-ink hover:bg-ink hover:text-canvas font-mono text-xs tracking-[0.12em] uppercase inline-flex items-center gap-2 transition-colors"
                  >
                    <span>Day-by-Day Itinerary</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
