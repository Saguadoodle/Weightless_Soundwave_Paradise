import type { ShowProgramme } from '../types/programme';

interface CreditsFooterProps {
  show: ShowProgramme;
}

export function CreditsFooter({ show }: CreditsFooterProps) {
  return (
    <footer className="credits-section">
      <div className="container">
        <div
          style={{
            textAlign: 'center',
            maxWidth: 640,
            margin: '0 auto 36px',
            lineHeight: 1.9,
            fontSize: 14,
            color: 'var(--text-secondary)',
          }}
        >
          {show.closingParagraphs.map((line, i) => (
            <p key={i} style={{ margin: '0 0 12px' }}>
              {line}
            </p>
          ))}
          <p
            style={{
              margin: '18px 0 0',
              fontFamily: 'var(--font-mono)',
              fontWeight: 700,
              color: 'var(--klein-bright)',
              letterSpacing: '0.06em',
            }}
          >
            {show.dateText} · {show.venueText}
          </p>
        </div>

        <div className="triptych" aria-hidden="true">
          {show.galleryMedia.map((item) => (
            <div key={item.src} className="triptych__item">
              <img src={item.src} alt={item.alt} loading="lazy" />
            </div>
          ))}
        </div>

        <div className="credits-frame">
          <div className="credits-frame__photo-box">
            <img
              src={show.heroMedia.src}
              alt=""
              className="credits-frame__bg"
              aria-hidden="true"
            />

            <div className="credits-frame__black-card">
              <p
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                  letterSpacing: '0.24em',
                  color: '#7393FF',
                }}
              >
                PRODUCTION CREDITS
              </p>

              <div className="credits-list">
                {show.credits.map((credit) => (
                  <div key={credit.role}>
                    {credit.role}：{credit.names.join('、')}
                  </div>
                ))}
              </div>

              <div className="portal-bridge">
                <strong style={{ color: '#FFFFFF', display: 'block', marginBottom: 4 }}>
                  四季音乐剧团数字档案 · FOUR SEASONS PORTAL
                </strong>
                本期《{show.fullTitle}》电子场刊基于可扩展的剧团数字档案架构构建，未来将直接归档并入「四季」校音乐剧团官网（包含历届展演场刊、剧团动态与师生风采）。
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
