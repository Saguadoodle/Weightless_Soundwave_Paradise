import { ArrowDownRight, Sparkles, Ticket } from 'lucide-react';
import type { ShowProgramme } from '../types/programme';

interface HeroPosterProps {
  show: ShowProgramme;
  totalSongs: number;
  onStartReading: () => void;
}

export function HeroPoster({
  show,
  totalSongs,
  onStartReading,
}: HeroPosterProps) {
  return (
    <section id="top" className="hero">
      <div className="container">
        {/* Live-rendered homage to 12.17流唱组.pdf Page 1 with multi-layer weightless parallax */}
        <div className="poster-canvas" aria-label={`『${show.fullTitle}』官方展演主视觉`}>
          <div className="poster-canvas__mist" aria-hidden="true" />
          <div className="poster-canvas__grain" aria-hidden="true" />

          <svg
            className="poster-canvas__ribbon"
            viewBox="0 0 800 320"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M-12 248 C 142 248, 255 215, 290 120 C 306 76, 296 34, 282 54 C 266 76, 276 146, 336 126 C 356 119, 362 92, 351 112 C 340 132, 376 126, 444 92 C 556 36, 686 48, 816 96"
              stroke="rgba(255,255,255,0.92)"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </svg>

          <div className="poster-canvas__top">
            <span className="poster-canvas__troupe">{show.troupeName}</span>
            <div className="poster-canvas__date">
              <div>{show.dateYear}</div>
              <div>{show.dateShort}</div>
            </div>
          </div>

          <div className="poster-canvas__vertical-rail" aria-hidden="true">
            {show.troupeEnglish}
          </div>

          <div className="poster-canvas__center">
            <p className="poster-canvas__schedule">
              {show.dateText}
              <br />
              {show.venueText}
            </p>

            <h1 className="poster-canvas__title">『{show.fullTitle}』</h1>
            <p className="poster-canvas__subtitle">{show.subtitleLine}</p>
            <p className="poster-canvas__from">From {show.troupeName}</p>
          </div>

          <div className="poster-canvas__footer">
            <div className="poster-canvas__chapters">
              <span className="poster-canvas__stars">* * *</span>
              <span>{show.chaptersSummary}</span>
            </div>
            <div className="poster-canvas__slogan">
              <div>{show.sloganLines[0]}</div>
              <div>{show.sloganLines[1]}</div>
            </div>
          </div>
        </div>

        <div className="hero__ticket-strip" role="list" aria-label="演出场次信息">
          <div className="hero__ticket-cell" role="listitem">
            <span className="hero__ticket-label">DATE & TIME</span>
            <span className="hero__ticket-val">
              {show.dateYear} · {show.dateText}
            </span>
          </div>
          <div className="hero__ticket-cell" role="listitem">
            <span className="hero__ticket-label">VENUE</span>
            <span className="hero__ticket-val">{show.venueText}</span>
          </div>
          <div className="hero__ticket-cell" role="listitem">
            <span className="hero__ticket-label">PROGRAMME</span>
            <span className="hero__ticket-val">
              {show.acts.length} 幕篇章 · {totalSongs} 首曲目
            </span>
          </div>
        </div>

        <div className="hero__intro-grid">
          <div className="hero__intro-copy">
            {show.introParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}

            <div className="hero__cta-row">
              <button
                type="button"
                className="btn btn--primary"
                onClick={onStartReading}
              >
                <Sparkles size={15} />
                <span>从第一首开始看歌词</span>
              </button>
              <a href="#ticket-studio" className="btn btn--ghost">
                <Ticket size={15} />
                <span>定制我的失重票根</span>
              </a>
            </div>
          </div>

          <nav className="hero__act-steps" aria-label="演出篇章导览">
            {show.acts.map((act) => (
              <a key={act.id} href={`#${act.id}`} className="act-step-link">
                <div>
                  <div className="act-step-link__num">
                    {act.label} · ACT {act.roman}
                  </div>
                  <div className="act-step-link__title">{act.title}</div>
                </div>
                <span className="act-step-link__count">
                  {act.songs.length} 首{' '}
                  <ArrowDownRight
                    size={13}
                    style={{ display: 'inline', verticalAlign: '-2px' }}
                  />
                </span>
              </a>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
