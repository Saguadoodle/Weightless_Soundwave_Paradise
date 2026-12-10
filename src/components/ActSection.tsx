import { BookOpenText, ChevronRight } from 'lucide-react';
import type { ActSectionData, SongItem } from '../types/programme';

interface ActSectionProps {
  act: ActSectionData;
  index: number;
  onSelectSong: (song: SongItem) => void;
}

export function ActSection({ act, index, onSelectSong }: ActSectionProps) {
  const isReverse = index % 2 === 1;

  return (
    <section
      id={act.id}
      data-parallax-act={act.id}
      className={`act-section ${isReverse ? 'act-section--reverse' : ''}`}
      aria-labelledby={`${act.id}-heading`}
    >
      <div className="act-section__ghost" aria-hidden="true">
        {act.number}
      </div>

      <div className="container">
        <div className="act-layout">
          <div className="act-visual-col">
            <figure className="parallax-frame" style={{ margin: 0 }}>
              <div className="parallax-frame__viewport">
                <img
                  src={act.photo.src}
                  alt={act.photo.alt}
                  className="parallax-frame__img"
                  loading={index === 0 ? 'eager' : 'lazy'}
                />
              </div>
              <figcaption className="parallax-frame__caption">
                <span>{act.photo.caption ?? `PART ${act.number}`}</span>
                <span>{act.songs.length} TRACKS</span>
              </figcaption>
            </figure>

            <p className="act-tagline">{act.tagline}</p>
          </div>

          <div className="act-playlist-col">
            <div className="playlist-panel">
              <div className="playlist-panel__signature">
                <span>点击曲目展开沉浸歌词</span>
                <span>/ Four Seasons /</span>
              </div>

              <div className="poster-part-header">
                <div className="poster-part-header__part">
                  Part{index + 1}
                </div>

                <div className="poster-part-header__divider" aria-hidden="true">
                  <span className="poster-part-header__diamond" />
                  <span className="poster-part-header__line" />
                </div>

                <h2 id={`${act.id}-heading`} className="poster-part-header__titles">
                  <span className="poster-part-header__line1">
                    {act.titleLines[0]}
                  </span>
                  <span className="poster-part-header__line2">
                    {act.titleLines[1]}
                  </span>
                </h2>
              </div>

              <ol className="song-list">
                {act.songs.map((song) => (
                  <li key={song.id} className="song-row">
                    <button
                      type="button"
                      className="song-row__btn"
                      onClick={() => onSelectSong(song)}
                    >
                      <span className="song-row__num">{song.actOrder}</span>

                      <span className="song-row__body">
                        <span className="song-row__top-row">
                          <span className="song-row__title-wrap">
                            <span className="song-row__title">{song.title}</span>
                            <span className="song-row__orig">
                              {song.credits.originalArtist}
                            </span>
                          </span>

                          <span className="song-row__performers">
                            {song.performers.join('  ')}
                          </span>
                        </span>

                        <p className="song-row__intro">{song.intro}</p>
                      </span>

                      <span className="song-row__action">
                        <span className="lyric-chip">
                          <BookOpenText size={13} />
                          <span>查看歌词</span>
                          <ChevronRight size={13} />
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
