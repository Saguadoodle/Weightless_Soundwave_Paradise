import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, RefreshCw, Sparkles } from 'lucide-react';
import type { ShowProgramme, SongItem } from '../types/programme';

interface TicketGeneratorProps {
  show: ShowProgramme;
  allSongs: SongItem[];
  preselectedSongId: string | null;
}

type TicketStyle = 'poster' | 'obsidian' | 'editorial';

interface TicketPalette {
  bgTop: string;
  bgBottom: string;
  useMist: boolean;
  cardBorder: string;
  titleColor: string;
  bodyColor: string;
  mutedColor: string;
  ribbonColor: string;
  quoteBg: string;
  quoteBar: string;
  divider: string;
  notchBg: string;
  barcodeColor: string;
}

const PALETTES: Record<TicketStyle, TicketPalette> = {
  poster: {
    bgTop: '#0015D6',
    bgBottom: '#000EA6',
    useMist: true,
    cardBorder: 'rgba(255,255,255,0.3)',
    titleColor: '#FFFFFF',
    bodyColor: '#F6F8FF',
    mutedColor: 'rgba(240,244,255,0.78)',
    ribbonColor: 'rgba(255,255,255,0.9)',
    quoteBg: 'rgba(5, 10, 48, 0.28)',
    quoteBar: '#FFFFFF',
    divider: 'rgba(255,255,255,0.42)',
    notchBg: '#050712',
    barcodeColor: 'rgba(255,255,255,0.92)',
  },
  obsidian: {
    bgTop: '#090C1C',
    bgBottom: '#050712',
    useMist: false,
    cardBorder: 'rgba(69,104,255,0.58)',
    titleColor: '#F5F7FF',
    bodyColor: '#E5E9FA',
    mutedColor: 'rgba(176,188,224,0.78)',
    ribbonColor: 'rgba(116,144,255,0.85)',
    quoteBg: 'rgba(0, 21, 214, 0.22)',
    quoteBar: '#4568FF',
    divider: 'rgba(69,104,255,0.48)',
    notchBg: '#050712',
    barcodeColor: '#5C7CFF',
  },
  editorial: {
    bgTop: '#F3F5FB',
    bgBottom: '#EAEFF9',
    useMist: false,
    cardBorder: '#0015D6',
    titleColor: '#0015D6',
    bodyColor: '#101424',
    mutedColor: '#4E5874',
    ribbonColor: 'rgba(0,21,214,0.52)',
    quoteBg: 'rgba(0, 21, 214, 0.06)',
    quoteBar: '#0015D6',
    divider: 'rgba(0,21,214,0.3)',
    notchBg: '#050712',
    barcodeColor: '#0015D6',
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
  const [audienceId, setAudienceId] = useState('@失重旅人');
  const [signature, setSignature] = useState('临港117前排听众 · 沉浸在声浪里');
  const [selectedSongId, setSelectedSongId] = useState(
    preselectedSongId || allSongs[0]?.id || '',
  );
  const [customMessage, setCustomMessage] = useState(
    allSongs[0]?.goldenLine || '当音乐消解现实的重量，所有情绪随声浪自由漂浮。',
  );
  const [style, setStyle] = useState<TicketStyle>('poster');
  const [ticketNo, setTicketNo] = useState(() =>
    String(Math.floor(1000 + Math.random() * 9000)),
  );
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!preselectedSongId) return;
    const found = allSongs.find((s) => s.id === preselectedSongId);
    if (found) {
      setSelectedSongId(found.id);
      setCustomMessage(found.goldenLine);
    }
  }, [preselectedSongId, allSongs]);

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
    const H = 1380;
    canvas.width = W;
    canvas.height = H;

    const p = PALETTES[style];

    // Base background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, p.bgTop);
    bgGrad.addColorStop(1, p.bgBottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Misty silver-white cloud wash in upper-left (signature of 12.17 poster)
    if (p.useMist) {
      const mist = ctx.createRadialGradient(90, 80, 20, 170, 140, 620);
      mist.addColorStop(0, 'rgba(235, 240, 250, 0.96)');
      mist.addColorStop(0.32, 'rgba(182, 196, 232, 0.62)');
      mist.addColorStop(0.65, 'rgba(42, 72, 218, 0.16)');
      mist.addColorStop(1, 'rgba(0, 21, 214, 0)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, 0, W, H * 0.68);
    }

    // Subtle dark spine on left edge echoing poster Pages 2-5
    ctx.fillStyle = style === 'editorial' ? '#0015D6' : '#060812';
    ctx.fillRect(0, 0, 18, H);

    // Crisp editorial outer frame
    ctx.strokeStyle = p.cardBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 28, W - 64, H - 56);

    // Top Header: Troupe name (left) & Date + Serial (right)
    ctx.fillStyle = p.useMist ? '#16268A' : p.titleColor;
    ctx.font = '700 22px "Songti SC", "STSong", Georgia, serif';
    ctx.fillText(show.troupeName, 66, 78);

    ctx.textAlign = 'right';
    ctx.fillStyle = p.mutedColor;
    ctx.font = '600 18px "SF Mono", Menlo, monospace';
    ctx.fillText(`${show.dateYear} ${show.dateShort} · NO. FS-${ticketNo}`, W - 56, 76);
    ctx.textAlign = 'left';

    // Signature looping single-stroke white soundwave ribbon from official poster
    ctx.save();
    ctx.strokeStyle = p.ribbonColor;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(18, 360);
    ctx.bezierCurveTo(175, 355, 285, 315, 326, 212);
    ctx.bezierCurveTo(344, 166, 332, 128, 316, 152);
    ctx.bezierCurveTo(298, 178, 316, 245, 382, 224);
    ctx.bezierCurveTo(405, 216, 412, 192, 398, 212);
    ctx.bezierCurveTo(388, 226, 428, 220, 498, 188);
    ctx.bezierCurveTo(615, 134, 730, 148, W, 194);
    ctx.stroke();
    ctx.restore();

    // Right-aligned Poster Title Block (exact hierarchy from Page 1)
    ctx.textAlign = 'right';
    ctx.fillStyle = p.mutedColor;
    ctx.font = '500 22px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(show.dateText, W - 62, 344);
    ctx.fillText(show.venueText, W - 62, 378);

    ctx.fillStyle = p.titleColor;
    ctx.font = '900 56px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(`『${show.fullTitle}』`, W - 54, 464);

    ctx.font = '400 38px "Songti SC", "STSong", Georgia, serif';
    ctx.fillText(show.subtitleLine, W - 62, 524);

    ctx.font = '500 26px "Songti SC", "STSong", Georgia, serif';
    ctx.fillStyle = p.mutedColor;
    ctx.fillText(`From ${show.troupeName}`, W - 62, 586);

    // Slogan band above tear line
    ctx.strokeStyle = p.divider;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(66, 636);
    ctx.lineTo(W - 62, 636);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = p.mutedColor;
    ctx.font = '500 16px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(`* * *   ${show.chaptersSummary}`, 66, 670);

    ctx.textAlign = 'right';
    ctx.font = '600 16px "Baskerville", Georgia, serif';
    ctx.fillText(show.sloganLines[0], W - 62, 666);
    ctx.fillText(show.sloganLines[1], W - 62, 688);
    ctx.textAlign = 'left';

    // Perforated ticket tear line with side notches
    const tearY = 736;
    ctx.save();
    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = p.divider;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(46, tearY);
    ctx.lineTo(W - 46, tearY);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = p.notchBg;
    ctx.beginPath();
    ctx.arc(0, tearY, 22, 0, Math.PI * 2);
    ctx.arc(W, tearY, 22, 0, Math.PI * 2);
    ctx.fill();

    // Personal Pass Details: Audience ID + Signature + Highlight Track
    ctx.fillStyle = p.mutedColor;
    ctx.font = '700 15px -apple-system, sans-serif';
    ctx.fillText('AUDIENCE ID / 观演者', 66, 790);

    ctx.fillStyle = p.titleColor;
    ctx.font = '700 34px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText((audienceId.trim() || '@失重旅人').slice(0, 16), 66, 836);

    // Personal Signature Pill
    const sigText = signature.trim() || 'ESCAPE THE GRAVITY · DIVE INTO THE MUSIC';
    ctx.fillStyle = p.mutedColor;
    ctx.font = '500 19px -apple-system, "PingFang SC", sans-serif';
    const sigLines = wrapCanvasText(ctx, `签名：${sigText}`, W - 136, 2);
    sigLines.forEach((line, i) => {
      ctx.fillText(line, 66, 876 + i * 28);
    });

    // Selected Track Row with poster-style fading gradient underline
    const trackY = 958;
    ctx.fillStyle = p.mutedColor;
    ctx.font = '700 15px -apple-system, sans-serif';
    ctx.fillText('HIGHLIGHT TRACK / 本场心动曲目', 66, trackY);

    ctx.fillStyle = p.titleColor;
    ctx.font = '700 30px "Kaiti SC", "Songti SC", Georgia, serif';
    ctx.fillText(`《${selectedSong.title}》`, 62, trackY + 42);

    ctx.fillStyle = p.mutedColor;
    ctx.font = '400 18px -apple-system, "PingFang SC", sans-serif';
    const perfLine = `演唱：${selectedSong.performers.slice(0, 4).join('、')}${
      selectedSong.performers.length > 4 ? ' 等' : ''
    }   ·   原唱：${selectedSong.credits.originalArtist}`;
    ctx.fillText(perfLine.slice(0, 38), 66, trackY + 76);

    const fadeLine = ctx.createLinearGradient(66, 0, W - 62, 0);
    fadeLine.addColorStop(0, p.titleColor);
    fadeLine.addColorStop(0.7, p.divider);
    fadeLine.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = fadeLine;
    ctx.fillRect(66, trackY + 92, W - 128, 1.5);

    // Personal Message / Lyric Quote Box
    const boxY = 1076;
    ctx.fillStyle = p.quoteBg;
    ctx.fillRect(66, boxY, W - 128, 138);
    ctx.fillStyle = p.quoteBar;
    ctx.fillRect(66, boxY, 5, 138);

    ctx.fillStyle = p.mutedColor;
    ctx.font = '600 14px -apple-system, sans-serif';
    ctx.fillText('NOTE / 留给今晚的一句话', 90, boxY + 28);

    ctx.fillStyle = p.bodyColor;
    ctx.font = '500 22px "Songti SC", Georgia, serif';
    const messageText = `“${customMessage.trim() || selectedSong.goldenLine}”`;
    const quoteLines = wrapCanvasText(ctx, messageText, W - 180, 3);
    quoteLines.forEach((line, idx) => {
      ctx.fillText(line, 90, boxY + 66 + idx * 32);
    });

    // Bottom Footer & Barcode
    ctx.fillStyle = p.mutedColor;
    ctx.font = '700 14px -apple-system, sans-serif';
    ctx.fillText('WEIGHTLESS SOUNDWAVE PARADISE', 66, 1266);

    ctx.fillStyle = p.titleColor;
    ctx.font = '700 20px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(`${show.dateText} · 学术楼 117`, 66, 1298);

    ctx.fillStyle = p.mutedColor;
    ctx.font = '400 15px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(`${show.troupeName} · 电子场刊纪念票根`, 66, 1328);

    const barsX = W - 246;
    const barsY = 1244;
    ctx.fillStyle = p.barcodeColor;
    const pattern = [4, 2, 6, 2, 3, 5, 2, 4, 2, 6, 3, 2, 5, 2, 4, 3, 6, 2, 3, 4];
    let cursor = barsX;
    pattern.forEach((width, i) => {
      if (i % 2 === 0) {
        ctx.fillRect(cursor, barsY, width * 2.1, 62);
      }
      cursor += width * 2.55 + 2;
    });

    ctx.font = '500 13px "SF Mono", Menlo, monospace';
    ctx.fillText(`WSP-2026-${ticketNo}`, barsX, 1326);

    try {
      setPreviewUrl(canvas.toDataURL('image/png'));
    } catch {
      // Ignore canvas export failures
    }
  }, [
    audienceId,
    signature,
    selectedSong,
    customMessage,
    style,
    ticketNo,
    show,
  ]);

  const handleSongChange = (id: string) => {
    setSelectedSongId(id);
    const found = allSongs.find((s) => s.id === id);
    if (found) {
      setCustomMessage(found.goldenLine);
    }
  };

  const handleDownload = () => {
    if (!previewUrl) return;
    const safeId = (audienceId.trim() || '四季观众').replace(/[\\/:*?"<>|]/g, '');
    const link = document.createElement('a');
    link.href = previewUrl;
    link.download = `声浪失重乐园-纪念票根-${safeId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section id="ticket-studio" className="feature-section">
      <div className="container">
        <div className="section-header">
          <div>
            <p className="section-header__kicker">PERSONALIZED SOUVENIR PASS</p>
            <h2 className="section-header__title">定制你的「声浪失重」专属票根</h2>
            <p className="section-header__desc">
              填上你的观演 ID、个人签名与想留给今晚的一句话，实时生成与官方海报同款视觉的高清电子纪念票根，长按保存或一键下载分享。
            </p>
          </div>
          <span className="status-badge">
            <Sparkles size={13} />
            <span>支持个人 ID · 签名 · 专属留言</span>
          </span>
        </div>

        <div className="ticket-grid">
          <div className="ticket-form-card">
            <div className="field-row-2">
              <label className="field">
                <span className="field__label">你的 ID / 昵称</span>
                <input
                  type="text"
                  className="field__input"
                  maxLength={16}
                  value={audienceId}
                  onChange={(e) => setAudienceId(e.target.value)}
                  placeholder="例如：@失重旅人 / 你的名字"
                />
              </label>

              <label className="field">
                <span className="field__label">个人签名 / 身份标签</span>
                <input
                  type="text"
                  className="field__input"
                  maxLength={28}
                  value={signature}
                  onChange={(e) => setSignature(e.target.value)}
                  placeholder="例如：临港117前排听众 / 热爱音乐剧"
                />
              </label>
            </div>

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
              <span className="field__label">留一句话 / 票面金句</span>
              <textarea
                className="field__textarea"
                rows={2}
                maxLength={54}
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder="默认带入所选曲目金句，也可以写下给演员或今晚的留言"
              />
            </label>

            <div className="field">
              <span className="field__label">票面艺术风格</span>
              <div className="style-pills">
                {(
                  [
                    ['poster', '失重雾蓝'],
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

            <div className="hero__cta-row" style={{ marginTop: 4 }}>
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
