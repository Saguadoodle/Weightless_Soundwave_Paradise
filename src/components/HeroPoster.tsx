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
        <div className="hero__poster-stage">
          <img
            src={show.heroMedia.src}
            alt=""
            className="hero__outer-photo"
            aria-hidden="true"
          />

          <div className="hero__klein-card">
            <div className="hero__eyebrow">
              <span>{show.troupeEnglish}</span>
              <span>{show.seasonLabel}</span>
            </div>

            <h1 className="hero__title-stair" aria-label={show.fullTitle}>
              {show.titleLines.map((line) => (
                <span key={line} className="hero__title-line">
                  {line}
                </span>
              ))}
            </h1>

            <div className="hero__inner-window">
              <img
                src={show.heroMedia.src}
                alt={show.heroMedia.alt}
                className="hero__inner-photo"
              />
            </div>

            <p className="hero__en-caption">{show.englishTitle}</p>
          </div>
        </div>

        <p className="hero__manifesto">{show.manifestoEnglish}</p>

        <div className="hero__ticket-strip" role="list" aria-label="演出场次信息">
          <div className="hero__ticket-cell" role="listitem">
            <span className="hero__ticket-label">DATE & TIME</span>
            <span className="hero__ticket-val">{show.dateText}</span>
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
                <span>生成我的失重票根</span>
              </a>
            </div>
          </div>

          <nav className="hero__act-steps" aria-label="演出篇章导览">
            {show.acts.map((act) => (
              <a key={act.id} href={`#${act.id}`} className="act-step-link">
                <div>
                  <div className="act-step-link__num">
                    {act.label.toUpperCase()} · ACT {act.roman}
                  </div>
                  <div className="act-step-link__title">{act.title}</div>
                </div>
                <span className="act-step-link__count">
                  {act.songs.length} 首 <ArrowDownRight size={13} style={{ display: 'inline', verticalAlign: '-2px' }} />
                </span>
              </a>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
