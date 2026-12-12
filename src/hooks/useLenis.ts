import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isReducedMotionPreferred } from '../utils/formatters';

gsap.registerPlugin(ScrollTrigger);

export function useLenis(active = true): void {
  useEffect(() => {
    if (!active || isReducedMotionPreferred()) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    let rafRefreshId = 0;
    const scheduleRefresh = () => {
      if (rafRefreshId) cancelAnimationFrame(rafRefreshId);
      rafRefreshId = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => scheduleRefresh())
        : null;
    resizeObserver?.observe(document.body);

    return () => {
      if (rafRefreshId) cancelAnimationFrame(rafRefreshId);
      resizeObserver?.disconnect();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [active]);
}
