import { useEffect, useState } from 'react';
import { Database, Heart, PlusCircle } from 'lucide-react';
import { wishlistStore } from '../services/wishlistStore';
import type { WishlistEntry } from '../types/programme';

interface WishlistSectionProps {
  showSlug: string;
}

export function WishlistSection({ showSlug }: WishlistSectionProps) {
  const [entries, setEntries] = useState<WishlistEntry[]>([]);
  const [songTitle, setSongTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [authorId, setAuthorId] = useState('');
  const [authorSignature, setAuthorSignature] = useState('');
  const [note, setNote] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    void wishlistStore.list(showSlug).then(setEntries);
  }, [showSlug]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!songTitle.trim()) return;

    const updated = await wishlistStore.add(showSlug, {
      songTitle,
      artist,
      note,
      authorId,
      authorSignature,
    });
    setEntries(updated);
    setSongTitle('');
    setArtist('');
    setNote('');
    setFeedback('已收录进心愿歌单！高票曲目将成为校四季音乐剧团下期展演重要参考。');
    window.setTimeout(() => setFeedback(''), 3600);
  };

  const handleVote = async (id: string) => {
    const updated = await wishlistStore.toggleVote(showSlug, id);
    setEntries(updated);
  };

  return (
    <section id="wishlist" className="feature-section">
      <div className="container">
        <div className="section-header">
          <div>
            <p className="section-header__kicker">NEXT SEASON WISHLIST & GUESTBOOK</p>
            <h2 className="section-header__title">下期展演 · 心愿歌单与观众留声</h2>
            <p className="section-header__desc">
              下一季校四季音乐剧团的舞台，你最想听见哪一首歌？留下你的 ID、签名与想说的话，或为喜欢的提案投票，高票曲目有机会登上我们的下一场演出！
            </p>
          </div>

          <span className="status-badge">
            <Database size={13} />
            <span>
              {wishlistStore.mode === 'local-preview'
                ? '本机预览模式 · 已预留云端数据库接口'
                : '全站实时同步'}
            </span>
          </span>
        </div>

        <div className="wishlist-grid">
          <form className="ticket-form-card" onSubmit={handleSubmit}>
            <div className="field-row-2">
              <label className="field">
                <span className="field__label">想听的歌名 *</span>
                <input
                  type="text"
                  className="field__input"
                  required
                  maxLength={40}
                  value={songTitle}
                  onChange={(e) => setSongTitle(e.target.value)}
                  placeholder="例如：Shallow / 萱草花"
                />
              </label>

              <label className="field">
                <span className="field__label">原唱 / 剧目出处</span>
                <input
                  type="text"
                  className="field__input"
                  maxLength={40}
                  value={artist}
                  onChange={(e) => setArtist(e.target.value)}
                  placeholder="例如：Lady Gaga / 《Wicked》"
                />
              </label>
            </div>

            <div className="field-row-2">
              <label className="field">
                <span className="field__label">你的 ID / 昵称（选填）</span>
                <input
                  type="text"
                  className="field__input"
                  maxLength={20}
                  value={authorId}
                  onChange={(e) => setAuthorId(e.target.value)}
                  placeholder="例如：@临港听众"
                />
              </label>

              <label className="field">
                <span className="field__label">个人签名（选填）</span>
                <input
                  type="text"
                  className="field__input"
                  maxLength={30}
                  value={authorSignature}
                  onChange={(e) => setAuthorSignature(e.target.value)}
                  placeholder="例如：为舞台欢呼的人"
                />
              </label>
            </div>

            <label className="field">
              <span className="field__label">留一句话 / 推荐理由（选填）</span>
              <textarea
                className="field__textarea"
                rows={2}
                maxLength={80}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="例如：想听独唱还是大合唱，或写一句给演员的话"
              />
            </label>

            <button type="submit" className="btn btn--primary">
              <PlusCircle size={15} />
              <span>投递心愿曲目</span>
            </button>

            {feedback ? (
              <p
                style={{
                  margin: 0,
                  fontSize: 12,
                  color: 'var(--klein-bright)',
                }}
              >
                {feedback}
              </p>
            ) : null}
          </form>

          <div className="wishlist-list" role="list" aria-label="观众心愿歌单">
            {entries.length === 0 ? (
              <div className="wishlist-empty">
                <strong style={{ display: 'block', marginBottom: 6, color: 'var(--text-primary)' }}>
                  暂无心愿曲目上榜
                </strong>
                <span>
                  成为第一位许愿的观众吧！写下你最想听的歌，票数高的曲目将按真实热度实时排序，作为下期展演备选。
                </span>
              </div>
            ) : (
              entries.map((item, idx) => (
                <div key={item.id} className="wish-card" role="listitem">
                  <span className="wish-card__rank">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="wish-card__info">
                    <h3 className="wish-card__title">
                      {item.songTitle}
                      {item.artist ? (
                        <span className="wish-card__artist">{item.artist}</span>
                      ) : null}
                    </h3>
                    {item.note ? (
                      <p className="wish-card__note">{item.note}</p>
                    ) : null}
                    {item.authorId || item.authorSignature ? (
                      <div className="wish-card__author">
                        {item.authorId ? (
                          <span className="wish-card__author-id">
                            {item.authorId}
                          </span>
                        ) : null}
                        {item.authorSignature ? (
                          <span>
                            {item.authorId ? '· ' : ''}
                            {item.authorSignature}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    className={`vote-btn ${
                      item.votedByMe ? 'vote-btn--voted' : ''
                    }`}
                    onClick={() => handleVote(item.id)}
                    aria-pressed={Boolean(item.votedByMe)}
                    aria-label={`为《${item.songTitle}》投票`}
                  >
                    <Heart
                      size={13}
                      fill={item.votedByMe ? 'currentColor' : 'none'}
                    />
                    <span>{item.votes}</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
