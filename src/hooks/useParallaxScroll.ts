import { useEffect, useState } from 'react';
import type { ActSectionData } from '../types/programme';

export interface ActiveActState {
  /** Currently visible navigable section: part-1..part-4, ticket-studio, or wishlist */
  sectionId: string;
  mood: ActSectionData['mood'];
  label: string;
}

const EXTRA_SECTIONS: Array<{ id: string; label: string }> = [
  { id: 'ticket-studio', label: 'SOUVENIR PASS' },
  { id: 'wishlist', label: 'WISHLIST' },
];

/**
 * High-performance 60fps scroll parallax engine using CSS custom properties.
 * Updates:
 *   --scroll-y (px) & --scroll-progress (0..1) on documentElement
 *   --act-progress (-1..1) on each [data-parallax-act] section
 * And tracks the currently visible navigable section (Acts I-IV, Ticket Studio, Wishlist).
 */
export function useParallaxScroll(acts: ActSectionData[]): ActiveActState {
  const [activeState, setActiveState] = useState<ActiveActState>({
    sectionId: acts[0]?.id ?? 'part-1',
    mood: acts[0]?.mood ?? 'dawn',
    label: acts[0]?.label ?? 'Part 1',
  });

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      const vh = window.innerHeight || 800;
      const maxScroll = Math.max(1, docHeight - vh);
      const progress = Math.min(1, Math.max(0, scrollY / maxScroll));

      const root = document.documentElement.style;
      root.setProperty('--scroll-y', `${scrollY.toFixed(1)}px`);
      root.setProperty('--scroll-progress', progress.toFixed(4));

      // 1. Update per-act parallax progress
      const actNodes = document.querySelectorAll<HTMLElement>('[data-parallax-act]');
      actNodes.forEach((node) => {
        const rect = node.getBoundingClientRect();
        const center = rect.top + rect.height * 0.5;
        const normalized = Math.max(
          -1.2,
          Math.min(1.2, (vh * 0.5 - center) / (vh * 0.85)),
        );
        node.style.setProperty('--act-progress', normalized.toFixed(3));
      });

      // 2. Scroll-spy across all navigable sections (Part 1..4 + Ticket Studio + Wishlist)
      const orderedIds = [...acts.map((a) => a.id), ...EXTRA_SECTIONS.map((s) => s.id)];
      const triggerLine = vh * 0.42;
      let currentId = acts[0]?.id ?? 'part-1';

      for (const id of orderedIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerLine) {
          currentId = id;
        }
      }

      // Ensure bottom-most section activates cleanly near page end
      if (scrollY + vh >= docHeight - 60 && document.getElementById('wishlist')) {
        currentId = 'wishlist';
      }

      const matchedAct = acts.find((a) => a.id === currentId);
      const matchedExtra = EXTRA_SECTIONS.find((s) => s.id === currentId);
      const nextMood: ActSectionData['mood'] =
        matchedAct?.mood ?? acts[acts.length - 1]?.mood ?? 'finale';
      const nextLabel =
        matchedAct?.label ?? matchedExtra?.label ?? acts[0]?.label ?? 'Part 1';

      setActiveState((prev) =>
        prev.sectionId === currentId &&
        prev.mood === nextMood &&
        prev.label === nextLabel
          ? prev
          : { sectionId: currentId, mood: nextMood, label: nextLabel },
      );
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

  return activeState;
}
