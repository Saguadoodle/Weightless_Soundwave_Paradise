import { Moon, Sun, Ticket } from 'lucide-react';
import type { ShowProgramme, ThemeMode } from '../types/programme';

interface TopBarProps {
  show: ShowProgramme;
  activeActLabel: string;
  mode: ThemeMode;
  onToggleMode: () => void;
}

export function TopBar({
  show,
  activeActLabel,
  mode,
  onToggleMode,
}: TopBarProps) {
  return (
    <header className="top-bar">
      <div className="top-bar__inner">
        <a href="#top" className="top-bar__brand" aria-label={show.fullTitle}>
          <span className="brand-cube">FS</span>
          <span className="brand-meta">
            <span className="brand-meta__title">
              {show.fullTitle} · {show.troupeName}
            </span>
            <span className="brand-meta__sub">{activeActLabel} / PROGRAMME</span>
          </span>
        </a>

        <div className="top-bar__actions">
          <button
            type="button"
            className="top-pill"
            onClick={onToggleMode}
            title={
              mode === 'theater'
                ? '当前为剧场暗场护眼模式，点击切换画报纪念模式'
                : '当前为画报纪念模式，点击切换剧场暗场护眼模式'
            }
          >
            {mode === 'theater' ? <Moon size={14} /> : <Sun size={14} />}
            <span>{mode === 'theater' ? '剧场暗场' : '画报模式'}</span>
          </button>

          <a href="#ticket-studio" className="top-pill top-pill--accent">
            <Ticket size={14} />
            <span className="top-pill__label-hide-sm">领纪念票根</span>
          </a>
        </div>
      </div>

      <div className="top-progress" aria-hidden="true">
        <div className="top-progress__fill" />
      </div>
    </header>
  );
}
