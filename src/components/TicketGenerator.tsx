import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, RefreshCw, Sparkles } from 'lucide-react';
import type { ShowProgramme, SongItem } from '../types/programme';

interface TicketGeneratorProps {
  show: ShowProgramme;
  allSongs: SongItem[];
  preselectedSongId: string | null;
}

type TicketStyle = 'klein' | 'obsidian' | 'editorial';

interface TicketPalette {
  bg: string;
  cardBorder: string;
  titleColor: string;
  bodyColor: string;
  mutedColor: string;
  accentBar: string;
  accentText: string;
  notchBg: string;
  divider: string;
  barcodeColor: string;
}

const PALETTES: Record<TicketStyle, TicketPalette> = {
  klein: {
    bg: '#0023B2',
    cardBorder: 'rgba(255,255,255,0.28)',
    titleColor: '#FFFFFF',
    bodyColor: '#F5F7FF',
    mutedColor: 'rgba(245,247,255,0.72)',
    accentBar: '#080A12',
    accentText: '#FFFFFF',
    notchBg: '#07080D',
    divider: 'rgba(255,255,255,0.34)',
    barcodeColor: 'rgba(255,255,255,0.88)',
  },
  obsidian: {
    bg: '#0B0D14',
    cardBorder: 'rgba(51,92,255,0.55)',
    titleColor: '#F5F7FF',
    bodyColor: '#E5E9F8',
    mutedColor: 'rgba(182,192,222,0.75)',
    accentBar: '#0023B2',
    accentText: '#FFFFFF',
    notchBg: '#07080D',
    divider: 'rgba(51,92,255,0.45)',
    barcodeColor: '#3B63FF',
  },
  editorial: {
    bg: '#F6F6F4',
    cardBorder: '#0023B2',
    titleColor: '#0023B2',
    bodyColor: '#111319',
    mutedColor: '#565E72',
    accentBar: '#0023B2',
    accentText: '#FFFFFF',
    notchBg: '#07080D',
    divider: 'rgba(0,35,178,0.3)',
    barcodeColor: '#0023B2',
  },
};

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const chars = Array.from(text.trim());
  const lines: string[] = [];
  let current = '';

  for (const ch of chars) {
    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      lines.push(current);
      current = ch;
      if (lines.length === maxLines) break;
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export function TicketGenerator({
  show,
  allSongs,
  preselectedSongId,
}: TicketGeneratorProps) {
  const [guestName, setGuestName] = useState('失重旅人');
  const [selectedSongId, setSelectedSongId] = useState(
    preselectedSongId || allSongs[0]?.id || '',
  );
  const [customQuote, setCustomQuote] = useState(
    allSongs[0]?.goldenLine || '当音乐消解现实的重量，所有情绪随声浪自由漂浮。',
  );
  const [style, setStyle] = useState<TicketStyle>('klein');
  const [ticketNo, setTicketNo] = useState(() =>
    String(Math.floor(1000 + Math.random() * 9000)),
  );
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroImgRef = useRef<HTMLImageElement | null>(null);
  const [imgReady, setImgReady] = useState(false);

  useEffect(() => {
    if (!preselectedSongId) return;
    const found = allSongs.find((s) => s.id === preselectedSongId);
    if (found) {
      setSelectedSongId(found.id);
      setCustomQuote(found.goldenLine);
    }
  }, [preselectedSongId, allSongs]);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      heroImgRef.current = img;
      setImgReady(true);
    };
    img.onerror = () => {
      heroImgRef.current = null;
      setImgReady(true);
    };
    img.src = show.heroMedia.src;
  }, [show.heroMedia.src]);

  const selectedSong = useMemo(
    () => allSongs.find((s) => s.id === selectedSongId) ?? allSongs[0],
    [allSongs, selectedSongId],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !selectedSong) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 840;
    const H = 1320;
    canvas.width = W;
    canvas.height = H;

    const p = PALETTES[style];

    // Base card fill
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle outer border frame
    ctx.strokeStyle = p.cardBorder;
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, W - 48, H - 48);

    // Top metadata band
    ctx.fillStyle = p.accentBar;
    ctx.fillRect(24, 24, W - 48, 66);

    ctx.fillStyle = p.accentText;
    ctx.font = '700 20px "Space Grotesk", sans-serif';
    ctx.fillText('FOUR SEASONS MUSICAL THEATRE', 54, 64);

    ctx.textAlign = 'right';
    ctx.font = '500 18px "Space Grotesk", monospace';
    ctx.fillText(`NO. FS-2026-${ticketNo}`, W - 54, 64);
    ctx.textAlign = 'left';

    // Staggered italic Chinese title echoing the WeChat poster
    ctx.fillStyle = p.titleColor;
    ctx.font = 'italic 900 76px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillText(show.titleLines[0] ?? '声浪', 58, 178);
    ctx.fillText(show.titleLines[1] ?? '失重', 162, 256);
    ctx.fillText(show.titleLines[2] ?? '乐园', 280, 334);

    ctx.fillStyle = p.mutedColor;
    ctx.font = '700 18px "Space Grotesk", sans-serif';
    ctx.fillText(show.englishTitle.toUpperCase(), 58, 376);

    // Monochrome photography window
    const photoX = 56;
    const photoY = 406;
    const photoW = W - 112;
    const photoH = 380;

    ctx.save();
    ctx.beginPath();
    ctx.rect(photoX, photoY, photoW, photoH);
    ctx.clip();
    ctx.fillStyle = '#090B10';
    ctx.fillRect(photoX, photoY, photoW, photoH);

    if (heroImgRef.current) {
      const img = heroImgRef.current;
      const scale = Math.max(photoW / img.width, photoH / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const drawX = photoX + (photoW - drawW) / 2;
      const drawY = photoY + (photoH - drawH) * 0.42;
      ctx.filter = 'grayscale(100%) contrast(116%)';
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
      ctx.filter = 'none';
    }

    // Subtle soundwave overlay inside photo bottom
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= photoW; x += 6) {
      const wave =
        Math.sin(x * 0.032) * 14 + Math.cos(x * 0.015) * 8;
      const y = photoY + photoH - 36 + wave;
      if (x === 0) ctx.moveTo(photoX + x, y);
      else ctx.lineTo(photoX + x, y);
    }
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = p.cardBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(photoX, photoY, photoW, photoH);

    // Perforated tear-line with circular side notches
    const tearY = 838;
    ctx.save();
    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = p.divider;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(48, tearY);
    ctx.lineTo(W - 48, tearY);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = p.notchBg;
    ctx.beginPath();
    ctx.arc(0, tearY, 22, 0, Math.PI * 2);
    ctx.arc(W, tearY, 22, 0, Math.PI * 2);
    ctx.fill();

    // Ticket details below tear-line
    ctx.fillStyle = p.mutedColor;
    ctx.font = '700 16px "Space Grotesk", sans-serif';
    ctx.fillText('PASSENGER / 观演席位', 58, 888);
    ctx.fillText('HIGHLIGHT TRACK / 本场心动曲目', 360, 888);

    ctx.fillStyle = p.titleColor;
    ctx.font = '700 30px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillText((guestName.trim() || '失重旅人').slice(0, 10), 58, 932);

    ctx.font = 'italic 700 28px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillText(`《${selectedSong.title}》`, 356, 932);

    ctx.fillStyle = p.mutedColor;
    ctx.font = '400 18px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillText(
      `演唱：${selectedSong.performers.slice(0, 4).join('、')}${
        selectedSong.performers.length > 4 ? ' 等' : ''
      }`,
      360,
      966,
    );

    // Quote box
    ctx.fillStyle =
      style === 'editorial'
        ? 'rgba(0, 35, 178, 0.06)'
        : 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(58, 998, W - 116, 134);
    ctx.fillStyle = style === 'klein' ? '#FFFFFF' : '#3B63FF';
    ctx.fillRect(58, 998, 6, 134);

    ctx.fillStyle = p.bodyColor;
    ctx.font = '500 24px "Noto Serif SC", "Songti SC", serif';
    const quoteText = `“${customQuote.trim() || selectedSong.goldenLine}”`;
    const quoteLines = wrapCanvasText(ctx, quoteText, W - 168, 3);
    quoteLines.forEach((line, idx) => {
      ctx.fillText(line, 86, 1044 + idx * 36);
    });

    // Footer: Date, Venue & Barcode
    ctx.fillStyle = p.mutedColor;
    ctx.font = '700 16px "Space Grotesk", sans-serif';
    ctx.fillText('DATE & VENUE', 58, 1184);

    ctx.fillStyle = p.titleColor;
    ctx.font = '700 24px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillText(`${show.dateText} · ${show.venueText}`, 58, 1222);

    ctx.fillStyle = p.mutedColor;
    ctx.font = '500 16px "Noto Sans SC", sans-serif';
    ctx.fillText(`${show.troupeName} · ${show.seasonLabel}`, 58, 1258);

    // Deterministic editorial barcode on bottom right
    const barsX = W - 246;
    const barsY = 1172;
    ctx.fillStyle = p.barcodeColor;
    const pattern = [4, 2, 6, 2, 3, 5, 2, 4, 2, 6, 3, 2, 5, 2, 4, 3, 6, 2, 3, 4];
    let cursor = barsX;
    pattern.forEach((width, i) => {
      if (i % 2 === 0) {
        ctx.fillRect(cursor, barsY, width * 2.2, 68);
      }
      cursor += width * 2.6 + 2;
    });

    ctx.font = '500 14px "Space Grotesk", monospace';
    ctx.fillText(`WSP-2026-${ticketNo}`, barsX, 1260);

    try {
      setPreviewUrl(canvas.toDataURL('image/png'));
    } catch {
      // Canvas export fallback
    }
  }, [guestName, selectedSong, customQuote, style, ticketNo, imgReady, show]);

  const handleSongChange = (id: string) => {
    setSelectedSongId(id);
    const found = allSongs.find((s) => s.id === id);
    if (found) {
      setCustomQuote(found.goldenLine);
    }
  };

  const handleDownload = () => {
    if (!previewUrl) return;
    const link = document.createElement('a');
    link.href = previewUrl;
    link.download = `声浪失重乐园-纪念票根-${guestName.trim() || '四季观众'}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section id="ticket-studio" className="feature-section">
      <div className="container">
        <div className="section-header">
          <div>
            <p className="section-header__kicker">SOUVENIR PASS STUDIO</p>
            <h2 className="section-header__title">领取你的「声浪失重」电子票根</h2>
            <p className="section-header__desc">
              选一首今晚最打动你的曲目，写下昵称与心动歌词，实时生成专属克莱因蓝胶片纪念票根，保存相册留念或分享朋友圈。
            </p>
          </div>
          <span className="status-badge">
            <Sparkles size={13} />
            <span>纯前端高清渲染 · 微信可长按保存</span>
          </span>
        </div>

        <div className="ticket-grid">
          <div className="ticket-form-card">
            <label className="field">
              <span className="field__label">观演昵称 / 署名</span>
              <input
                type="text"
                className="field__input"
                maxLength={12}
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="例如：四季听众 / 你的名字"
              />
            </label>

            <label className="field">
              <span className="field__label">今晚最心动曲目</span>
              <select
                className="field__select"
                value={selectedSongId}
                onChange={(e) => handleSongChange(e.target.value)}
              >
                {allSongs.map((song) => (
                  <option key={song.id} value={song.id}>
                    #{String(song.order).padStart(2, '0')} 《{song.title}》 —{' '}
                    {song.performers.slice(0, 3).join('、')}
                    {song.performers.length > 3 ? ' 等' : ''}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="field__label">票面留念歌词 / 一句话心情</span>
              <textarea
                className="field__textarea"
                rows={2}
                maxLength={46}
                value={customQuote}
                onChange={(e) => setCustomQuote(e.target.value)}
                placeholder="可直接使用推荐金句，或写下今晚的感受"
              />
            </label>

            <div className="field">
              <span className="field__label">票面艺术风格</span>
              <div className="style-pills">
                {(
                  [
                    ['klein', '克莱因蓝'],
                    ['obsidian', '暗夜剧场'],
                    ['editorial', '纸白画报'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className={`style-pill ${
                      style === key ? 'style-pill--active' : ''
                    }`}
                    onClick={() => setStyle(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="hero__cta-row" style={{ marginTop: 6 }}>
              <button
                type="button"
                className="btn btn--primary"
                onClick={handleDownload}
              >
                <Download size={15} />
                <span>下载高清 PNG 票根</span>
              </button>

              <button
                type="button"
                className="btn btn--ghost"
                onClick={() =>
                  setTicketNo(String(Math.floor(1000 + Math.random() * 9000)))
                }
              >
                <RefreshCw size={14} />
                <span>换一个票号</span>
              </button>
            </div>
          </div>

          <div className="ticket-preview-col">
            <canvas ref={canvasRef} style={{ display: 'none' }} />
            <div className="ticket-preview-frame">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="声浪失重乐园电子纪念票根预览"
                  className="ticket-preview-img"
                />
              ) : null}
            </div>
            <p className="ticket-preview-tip">
              微信内打开时，直接长按上方票根图即可保存到手机相册
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
