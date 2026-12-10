import { useEffect, useState } from 'react';
import type { ActSectionData } from '../types/programme';

export interface ActiveActState {
  actId: string;
  mood: ActSectionData['mood'];
  label: string;
}

/**
 * High-performance 60fps scroll parallax engine using CSS custom properties.
 * Updates:
 *   --scroll-y (px) & --scroll-progress (0..1) on documentElement
 *   --act-progress (-1..1) on each [data-parallax-act] section
 * And tracks the currently visible Act for atmospheric transitions.
 */
export function useParallaxScroll(acts: ActSectionData[]): ActiveActState {
  const [activeAct, setActiveAct] = useState<ActiveActState>({
    actId: acts[0]?.id ?? 'part-1',
    mood: acts[0]?.mood ?? 'dawn',
    label: acts[0]?.label ?? 'Part 1',
  });

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const progress = Math.min(1, Math.max(0, scrollY / maxScroll));

      const root = document.documentElement.style;
      root.setProperty('--scroll-y', `${scrollY.toFixed(1)}px`);
      root.setProperty('--scroll-progress', progress.toFixed(4));

      const vh = window.innerHeight || 800;
      const actNodes = document.querySelectorAll<HTMLElement>('[data-parallax-act]');
      let bestId = acts[0]?.id ?? 'part-1';
      let bestDist = Number.POSITIVE_INFINITY;

      actNodes.forEach((node) => {
        const rect = node.getBoundingClientRect();
        const center = rect.top + rect.height * 0.5;
        // Normalized -1 (below viewport) to +1 (above viewport)
        const normalized = Math.max(
          -1.2,
          Math.min(1.2, (vh * 0.5 - center) / (vh * 0.85)),
        );
        node.style.setProperty('--act-progress', normalized.toFixed(3));

        const anchorDist = Math.abs(rect.top - vh * 0.32);
        if (rect.top < vh * 0.72 && anchorDist < bestDist) {
          bestDist = anchorDist;
          bestId = node.dataset.parallaxAct || bestId;
        }
      });

      const found = acts.find((a) => a.id === bestId);
      if (found) {
        setActiveAct((prev) =>
          prev.actId === found.id
            ? prev
            : { actId: found.id, mood: found.mood, label: found.label },
        );
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [acts]);

  return activeAct;
}
