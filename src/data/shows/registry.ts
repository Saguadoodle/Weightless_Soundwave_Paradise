import type { ShowProgramme } from '../../types/programme';
import { SHOW_2026_WINTER_POP } from './2026-winter-pop';

/**
 * Multi-show registry designed for seamless expansion into the
 * Four Seasons Musical Theatre official website (Project 2).
 * Add future showcases here without changing playbill rendering logic.
 */
export const SHOW_REGISTRY: ShowProgramme[] = [SHOW_2026_WINTER_POP];

export function getActiveShow(slug?: string | null): ShowProgramme {
  if (slug) {
    const matched = SHOW_REGISTRY.find((show) => show.slug === slug);
    if (matched) return matched;
  }
  return SHOW_REGISTRY[0];
}
