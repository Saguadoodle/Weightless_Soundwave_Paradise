import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Database,
  Heart,
  Lock,
  LogOut,
  Pencil,
  PlusCircle,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { wishlistStore } from '../services/wishlistStore';
import type { WishlistEntry } from '../types/programme';

interface WishlistSectionProps {
  showSlug: string;
}

const ADMIN_SESSION_KEY = 'fourseasons.adminToken.session';

export function WishlistSection({ showSlug }: WishlistSectionProps) {
  const [entries, setEntries] = useState<WishlistEntry[]>([]);
  const [syncMode, setSyncMode] = useState<'local-preview' | 'remote'>(
    'local-preview',
  );
  const [loading, setLoading] = useState(false);

  const [songTitle, setSongTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [authorId, setAuthorId] = useState('');
  const [authorSignature, setAuthorSignature] = useState('');
  const [note, setNote] = useState('');
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Admin state (token stays only in sessionStorage; verified on EdgeOne server)
  const [adminToken, setAdminToken] = useState<string>(() => {
    try {
      return window.sessionStorage.getItem(ADMIN_SESSION_KEY) || '';
    } catch {
      return '';
    }
  });
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminInput, setAdminInput] = useState('');
  const [adminError, setAdminError] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editArtist, setEditArtist] = useState('');
  const [editNote, setEditNote] = useState('');

  const refreshList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await wishlistStore.list(showSlug);
      setEntries(res.entries);
      setSyncMode(res.mode);
    } finally {
      setLoading(false);
    }
  }, [showSlug]);

  useEffect(() => {
    void refreshList();
  }, [refreshList]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!songTitle.trim()) return;
    setErrorMsg('');

    try {
      const res = await wishlistStore.add(showSlug, {
        songTitle,
        artist,
        note,
        authorId,
        authorSignature,
      });
      setEntries(res.entries);
      setSyncMode(res.mode);
      setSongTitle('');
      setArtist('');
      setNote('');
      setFeedback('已收录进心愿歌单！高票曲目将成为校四季音乐剧团下期展演重要参考。');
      window.setTimeout(() => setFeedback(''), 3600);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '提交失败，请稍后重试。');
    }
  };

  const handleVote = async (id: string) => {
    setErrorMsg('');
    try {
      const res = await wishlistStore.toggleVote(showSlug, id);
      setEntries(res.entries);
      setSyncMode(res.mode);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '投票失败，请稍后重试。');
    }
  };

  const handleAdminUnlock = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!adminInput.trim()) return;
    setAdminError('');
    const result = await wishlistStore.verifyAdmin(adminInput);
    if (!result.ok) {
      setAdminError(result.error || '口令错误');
      return;
    }
    const clean = adminInput.trim();
    setAdminToken(clean);
    setAdminInput('');
    setShowAdminLogin(false);
    try {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, clean);
    } catch {
      // ignore
    }
  };

  const handleAdminLogout = () => {
    setAdminToken('');
    setEditingId(null);
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const startEdit = (item: WishlistEntry) => {
    setEditingId(item.id);
    setEditTitle(item.songTitle);
    setEditArtist(item.artist);
    setEditNote(item.note || '');
  };

  const handleSaveEdit = async (id: string) => {
    if (!adminToken || !editTitle.trim()) return;
    setErrorMsg('');
    try {
      const res = await wishlistStore.adminUpdate(showSlug, adminToken, {
        id,
        songTitle: editTitle,
        artist: editArtist,
        note: editNote,
      });
      setEntries(res.entries);
      setEditingId(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '修改失败。');
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!adminToken) return;
    if (!window.confirm(`确定要从云端删除《${title}》吗？`)) return;
    setErrorMsg('');
    try {
      const res = await wishlistStore.adminDelete(showSlug, adminToken, id);
      setEntries(res.entries);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '删除失败。');
    }
  };

  const isAdmin = Boolean(adminToken);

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

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            <span className="status-badge">
              <Database size={13} />
              <span>
                {syncMode === 'remote'
                  ? '云端实时同步'
                  : '本机预览 · 绑定云端 KV 后自动同步'}
              </span>
            </span>

            <button
              type="button"
              className="top-pill"
              onClick={() => void refreshList()}
              disabled={loading}
              title="刷新最新票数排名"
            >
              <RefreshCw size={13} />
              <span>刷新</span>
            </button>

            {isAdmin ? (
              <button
                type="button"
                className="top-pill top-pill--accent"
                onClick={handleAdminLogout}
                title="退出管理员模式"
              >
                <LogOut size={13} />
                <span>退出管理</span>
              </button>
            ) : (
              <button
                type="button"
                className="top-pill"
                onClick={() => {
                  setShowAdminLogin((v) => !v);
                  setAdminError('');
                }}
                title="仅管理员可删改心愿单"
              >
                <Lock size={13} />
                <span>管理员</span>
              </button>
            )}
          </div>
        </div>

        {showAdminLogin && !isAdmin ? (
          <form className="admin-unlock-bar" onSubmit={handleAdminUnlock}>
            <input
              type="password"
              className="field__input"
              value={adminInput}
              onChange={(e) => setAdminInput(e.target.value)}
              placeholder="输入管理员口令（仅保存在服务端环境变量）"
              autoComplete="current-password"
            />
            <button type="submit" className="btn btn--primary" style={{ flexShrink: 0 }}>
              验证解锁
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              style={{ flexShrink: 0 }}
              onClick={() => setShowAdminLogin(false)}
            >
              取消
            </button>
            {adminError ? (
              <span style={{ color: '#ff5d73', fontSize: 12, width: '100%' }}>
                {adminError}
              </span>
            ) : null}
          </form>
        ) : null}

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

            {errorMsg ? (
              <p style={{ margin: 0, fontSize: 12, color: '#ff5d73' }}>
                {errorMsg}
              </p>
            ) : null}
          </form>

          <div className="wishlist-list" role="list" aria-label="观众心愿歌单">
            {entries.length === 0 ? (
              <div className="wishlist-empty">
                <strong
                  style={{
                    display: 'block',
                    marginBottom: 6,
                    color: 'var(--text-primary)',
                  }}
                >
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
                    {editingId === item.id ? (
                      <div className="admin-edit-stack">
                        <input
                          type="text"
                          className="field__input"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          placeholder="歌名"
                        />
                        <input
                          type="text"
                          className="field__input"
                          value={editArtist}
                          onChange={(e) => setEditArtist(e.target.value)}
                          placeholder="原唱 / 剧目"
                        />
                        <input
                          type="text"
                          className="field__input"
                          value={editNote}
                          onChange={(e) => setEditNote(e.target.value)}
                          placeholder="留言 / 理由"
                        />
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            type="button"
                            className="top-pill top-pill--accent"
                            onClick={() => void handleSaveEdit(item.id)}
                          >
                            <Check size={13} />
                            <span>保存</span>
                          </button>
                          <button
                            type="button"
                            className="top-pill"
                            onClick={() => setEditingId(null)}
                          >
                            <X size={13} />
                            <span>取消</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h3 className="wish-card__title">
                          {item.songTitle}
                          {item.artist ? (
                            <span className="wish-card__artist">
                              {item.artist}
                            </span>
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
                      </>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                    <button
                      type="button"
                      className={`vote-btn ${
                        item.votedByMe ? 'vote-btn--voted' : ''
                      }`}
                      onClick={() => void handleVote(item.id)}
                      aria-pressed={Boolean(item.votedByMe)}
                      aria-label={`为《${item.songTitle}》投票`}
                    >
                      <Heart
                        size={13}
                        fill={item.votedByMe ? 'currentColor' : 'none'}
                      />
                      <span>{item.votes}</span>
                    </button>

                    {isAdmin && editingId !== item.id ? (
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button
                          type="button"
                          className="admin-icon-btn"
                          onClick={() => startEdit(item)}
                          aria-label={`编辑《${item.songTitle}》`}
                          title="编辑"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn--danger"
                          onClick={() => void handleDelete(item.id, item.songTitle)}
                          aria-label={`删除《${item.songTitle}》`}
                          title="删除"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
