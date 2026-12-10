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

              <div className="wechat-qr-box">
                <div className="wechat-qr-box__frame">
                  <img
                    src="./media/shows/2026-winter-pop/wechat-qr.png"
                    alt="校四季音乐剧团微信公众号二维码"
                    loading="lazy"
                  />
                </div>
                <p className="wechat-qr-box__label">
                  长按识别或扫码关注「{show.troupeName}」公众号
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
