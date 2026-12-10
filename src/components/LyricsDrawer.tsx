import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Ticket, X } from 'lucide-react';
import type { ActSectionData, SongItem } from '../types/programme';

interface LyricsDrawerProps {
  song: SongItem | null;
  act: ActSectionData | null;
  allSongs: SongItem[];
  onClose: () => void;
  onSelectSong: (song: SongItem) => void;
  onSendToTicket: (song: SongItem) => void;
}

type FontSize = 'sm' | 'md' | 'lg';

export function LyricsDrawer({
  song,
  act,
  allSongs,
  onClose,
  onSelectSong,
  onSendToTicket,
}: LyricsDrawerProps) {
  const [fontSize, setFontSize] = useState<FontSize>('md');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!song) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [song, onClose]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [song?.id]);

  if (!song) return null;

  const idx = allSongs.findIndex((s) => s.id === song.id);
  const prevSong = idx > 0 ? allSongs[idx - 1] : null;
  const nextSong = idx >= 0 && idx < allSongs.length - 1 ? allSongs[idx + 1] : null;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lyrics-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer-sheet">
        <div className="drawer-header">
          <div className="drawer-header__meta">
            <div className="drawer-header__badge">
              <span>
                {act ? `${act.label} · ${act.title}` : 'PROGRAMME'}
              </span>
              <span>/</span>
              <span>
                #{String(song.order).padStart(2, '0')} OF{' '}
                {String(allSongs.length).padStart(2, '0')}
              </span>
            </div>

            <h2 id="lyrics-drawer-title" className="drawer-header__title">
              {song.title}
              {song.subtitle ? (
                <span
                  style={{
                    fontSize: '0.58em',
                    fontWeight: 500,
                    marginLeft: 10,
                    opacity: 0.7,
                  }}
                >
                  {song.subtitle}
                </span>
              ) : null}
            </h2>

            <p className="drawer-header__sub">
              演唱：{song.performers.join('、')}
            </p>
          </div>

          <button
            type="button"
            className="drawer-close"
            onClick={onClose}
            aria-label="关闭歌词抽屉"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-toolbar">
          <div className="font-size-group" role="group" aria-label="歌词字号">
            {(
              [
                ['sm', '小字'],
                ['md', '标准'],
                ['lg', '大字'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`font-size-btn ${
                  fontSize === key ? 'font-size-btn--active' : ''
                }`}
                onClick={() => setFontSize(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="top-pill"
            onClick={() => onSendToTicket(song)}
          >
            <Ticket size={14} />
            <span>印上纪念票根</span>
          </button>
        </div>

        <div ref={scrollRef} className="drawer-scroll">
          <div className="drawer-intro-card">
            <p className="drawer-intro-card__text">{song.intro}</p>
            <p className="drawer-intro-card__credits">
              原唱：{song.credits.originalArtist}
              {song.credits.lyricist ? ` · 词：${song.credits.lyricist}` : ''}
              {song.credits.composer ? ` · 曲：${song.credits.composer}` : ''}
              {song.credits.versionHint ? ` · ${song.credits.versionHint}` : ''}
            </p>
          </div>

          <div className="lyrics-body" data-size={fontSize}>
            {song.lyrics.map((stanza, sIdx) => (
              <p key={sIdx} className="lyrics-stanza">
                {stanza.map((line, lIdx) => (
                  <span key={lIdx} className="lyrics-line">
                    {line}
                  </span>
                ))}
              </p>
            ))}
          </div>
        </div>

        <div className="drawer-footer">
          <button
            type="button"
            className="drawer-nav-btn"
            disabled={!prevSong}
            onClick={() => prevSong && onSelectSong(prevSong)}
          >
            <ChevronLeft size={15} style={{ flexShrink: 0 }} />
            <span className="drawer-nav-btn__label">
              {prevSong ? `上一首：${prevSong.title}` : '已是首曲'}
            </span>
          </button>

          <button
            type="button"
            className="drawer-nav-btn"
            disabled={!nextSong}
            onClick={() => nextSong && onSelectSong(nextSong)}
          >
            <span className="drawer-nav-btn__label">
              {nextSong ? `下一首：${nextSong.title}` : '已是终曲'}
            </span>
            <ChevronRight size={15} style={{ flexShrink: 0 }} />
          </button>
        </div>
      </div>
    </div>
  );
}
