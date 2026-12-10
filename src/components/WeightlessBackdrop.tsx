import type { ActSectionData } from '../types/programme';

interface WeightlessBackdropProps {
  mood: ActSectionData['mood'];
}

/**
 * Multi-layer parallax backdrop inspired by the official poster's misty cobalt wash
 * and single-stroke looping silver-white soundwave ribbon.
 */
export function WeightlessBackdrop({ mood }: WeightlessBackdropProps) {
  return (
    <div className="weightless-bg" data-mood={mood} aria-hidden="true">
      <div className="weightless-bg__grid" />
      <div className="weightless-bg__orb weightless-bg__orb--primary" />
      <div className="weightless-bg__orb weightless-bg__orb--secondary" />

      <div className="weightless-bg__rail">
        / FOUR SEASONS / ESCAPE THE GRAVITY · DIVE INTO THE MUSIC · 2026
      </div>

      <svg
        className="weightless-bg__waves"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
      >
        {/* Echo of official poster's looping single-stroke ribbon drifting slowly */}
        <g
          className="weightless-bg__wave-layer"
          style={{
            transform: 'translate3d(0, calc(var(--scroll-y) * -0.06), 0)',
          }}
        >
          <path
            d="M-60 320 C 210 315, 430 285, 520 175 C 552 135, 534 98, 514 134 C 492 174, 540 238, 622 208 C 655 196, 668 172, 650 185 C 634 196, 662 212, 742 184 C 950 112, 1210 156, 1520 218"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>

        <g
          className="weightless-bg__wave-layer"
          style={{
            transform: 'translate3d(0, calc(var(--scroll-y) * -0.11), 0)',
          }}
        >
          <path
            d="M-80 650 C 260 545, 580 740, 890 610 C 1150 500, 1320 660, 1540 570"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.1"
            opacity="0.72"
          />
          <path
            d="M-80 692 C 290 595, 610 780, 920 652 C 1180 545, 1340 700, 1540 616"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.75"
            opacity="0.48"
          />
        </g>
      </svg>
    </div>
  );
}
