import type { ActSectionData } from '../types/programme';

interface WeightlessBackdropProps {
  mood: ActSectionData['mood'];
}

/**
 * Multi-layer parallax backdrop creating the "移步换景" (scenery changes as you step)
 * weightless soundwave experience. Driven purely by GPU transforms & CSS variables.
 */
export function WeightlessBackdrop({ mood }: WeightlessBackdropProps) {
  return (
    <div className="weightless-bg" data-mood={mood} aria-hidden="true">
      <div className="weightless-bg__grid" />
      <div className="weightless-bg__orb weightless-bg__orb--primary" />
      <div className="weightless-bg__orb weightless-bg__orb--secondary" />

      <div className="weightless-bg__float-frame weightless-bg__float-frame--left" />
      <div className="weightless-bg__float-frame weightless-bg__float-frame--right" />

      <div className="weightless-bg__rail">
        WEIGHTLESS SOUNDWAVE PARADISE · FOUR SEASONS MUSICAL THEATRE · 2026
      </div>

      <svg
        className="weightless-bg__waves"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
      >
        <g
          className="weightless-bg__wave-layer"
          style={{
            transform: 'translate3d(0, calc(var(--scroll-y) * -0.05), 0)',
          }}
        >
          <path
            d="M-80 260 C 220 180, 480 340, 780 240 C 1060 150, 1280 290, 1540 210"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M-80 295 C 240 225, 510 380, 810 275 C 1090 190, 1290 320, 1540 250"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.9"
            opacity="0.7"
          />
        </g>

        <g
          className="weightless-bg__wave-layer"
          style={{
            transform: 'translate3d(0, calc(var(--scroll-y) * -0.11), 0)',
          }}
        >
          <path
            d="M-80 620 C 260 510, 560 720, 880 590 C 1140 480, 1320 650, 1540 560"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            opacity="0.85"
          />
          <path
            d="M-80 660 C 290 555, 590 760, 910 630 C 1170 520, 1330 690, 1540 600"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.8"
            opacity="0.55"
          />
        </g>
      </svg>
    </div>
  );
}
