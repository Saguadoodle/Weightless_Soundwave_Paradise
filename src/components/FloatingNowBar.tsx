import { useState } from 'react';
import { ListMusic, Sparkles, Ticket, X } from 'lucide-react';
import type { ActSectionData, SongItem } from '../types/programme';

interface FloatingNowBarProps {
  acts: ActSectionData[];
  activeSectionId: string;
  onSelectSong: (song: SongItem) => void;
}

export function FloatingNowBar({
  acts,
  activeSectionId,
  onSelectSong,
}: FloatingNowBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      {menuOpen ? (
        <div
          className="quick-index-popover"
          role="dialog"
          aria-label="全部节目快速跳转"
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '2px 8px 10px',
              borderBottom: '1px solid var(--border-subtle)',
              marginBottom: 6,
            }}
          >
            <strong style={{ fontSize: 13 }}>全部曲目速览 · 点击直达歌词</strong>
            <button
              type="button"
              className="drawer-close"
              style={{ width: 28, height: 28 }}
              onClick={() => setMenuOpen(false)}
              aria-label="关闭目录"
            >
              <X size={14} />
            </button>
          </div>

          {acts.map((act) => (
            <div key={act.id}>
              <div className="quick-index__act-title">
                {act.label.toUpperCase()} · {act.title}
              </div>
              {act.songs.map((song) => (
                <button
                  key={song.id}
                  type="button"
                  className="quick-index__song"
                  onClick={() => {
                    setMenuOpen(false);
                    onSelectSong(song);
                  }}
                >
                  <span>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        opacity: 0.55,
                        marginRight: 8,
                      }}
                    >
                      {String(song.order).padStart(2, '0')}
                    </span>
                    <strong>{song.title}</strong>
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {song.performers.slice(0, 2).join('、')}
                    {song.performers.length > 2 ? ' 等' : ''}
                  </span>
                </button>
              ))}
            </div>
          ))}
        </div>
      ) : null}

      <div className="floating-nav-wrap">
        <nav className="floating-nav" aria-label="场刊快捷导航">
          <button
            type="button"
            className={`floating-nav__btn ${
              menuOpen ? 'floating-nav__btn--active' : ''
            }`}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <ListMusic size={15} />
            <span>目录</span>
          </button>

          {acts.map((act) => (
            <a
              key={act.id}
              href={`#${act.id}`}
              className={`floating-nav__btn ${
                activeSectionId === act.id && !menuOpen
                  ? 'floating-nav__btn--active'
                  : ''
              }`}
              onClick={() => setMenuOpen(false)}
            >
              <span>{act.roman}</span>
            </a>
          ))}

          <a
            href="#ticket-studio"
            className={`floating-nav__btn ${
              activeSectionId === 'ticket-studio' && !menuOpen
                ? 'floating-nav__btn--active'
                : ''
            }`}
            onClick={() => setMenuOpen(false)}
            aria-label="专属纪念票根"
          >
            <Ticket size={14} />
            <span className="top-pill__label-hide-sm">票根</span>
          </a>

          <a
            href="#wishlist"
            className={`floating-nav__btn ${
              activeSectionId === 'wishlist' && !menuOpen
                ? 'floating-nav__btn--active'
                : ''
            }`}
            onClick={() => setMenuOpen(false)}
            aria-label="下期心愿歌单"
          >
            <Sparkles size={14} />
            <span className="top-pill__label-hide-sm">心愿</span>
          </a>
        </nav>
      </div>
    </>
  );
}
