import type {
  WishlistEntry,
  WishlistRepository,
  WishlistResult,
} from '../types/programme';

const STORAGE_PREFIX = 'fourseasons.wishlist.v3.';
const VOTER_ID_KEY = 'fourseasons.voterId.v1';
const API_ENDPOINT = './api/wishlist';

function getOrCreateVoterId(): string {
  try {
    const existing = window.localStorage.getItem(VOTER_ID_KEY);
    if (existing) return existing;
    const created =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(VOTER_ID_KEY, created);
    return created;
  } catch {
    return `v_${Date.now().toString(36)}`;
  }
}

function readLocal(showSlug: string): WishlistEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + showSlug);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as WishlistEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocal(showSlug: string, entries: WishlistEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + showSlug, JSON.stringify(entries));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function sortEntries(entries: WishlistEntry[]): WishlistEntry[] {
  return [...entries].sort((a, b) => {
    if (b.votes !== a.votes) return b.votes - a.votes;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

async function tryRemoteJson<T>(
  input: string,
  init?: RequestInit,
): Promise<{ available: true; ok: boolean; status: number; data: T } | { available: false }> {
  try {
    const response = await fetch(input, init);
    const contentType = response.headers.get('content-type') || '';
    // Static hosts (like GitHub Pages or local Vite) return 404/HTML when /api/wishlist is absent
    if (!contentType.includes('application/json')) {
      return { available: false };
    }
    const data = (await response.json()) as T;
    if (
      response.status === 503 &&
      typeof data === 'object' &&
      data !== null &&
      (data as { error?: string }).error === 'KV_NOT_BOUND'
    ) {
      return { available: false };
    }
    return { available: true, ok: response.ok, status: response.status, data };
  } catch {
    return { available: false };
  }
}

class HybridWishlistRepository implements WishlistRepository {
  async list(showSlug: string): Promise<WishlistResult> {
    const voterId = getOrCreateVoterId();
    const res = await tryRemoteJson<WishlistResult>(
      `${API_ENDPOINT}?show=${encodeURIComponent(showSlug)}&voterId=${encodeURIComponent(voterId)}`,
    );
    if (res.available && res.ok && Array.isArray(res.data.entries)) {
      return { mode: 'remote', entries: res.data.entries };
    }
    return { mode: 'local-preview', entries: sortEntries(readLocal(showSlug)) };
  }

  async add(
    showSlug: string,
    payload: {
      songTitle: string;
      artist: string;
      note?: string;
      authorId?: string;
      authorSignature?: string;
    },
  ): Promise<WishlistResult> {
    const voterId = getOrCreateVoterId();
    const res = await tryRemoteJson<WishlistResult & { error?: string }>(
      API_ENDPOINT,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add',
          show: showSlug,
          voterId,
          ...payload,
        }),
      },
    );

    if (res.available) {
      if (!res.ok) {
        throw new Error(res.data.error || '提交失败，请稍后重试。');
      }
      return { mode: 'remote', entries: res.data.entries };
    }

    // Fallback to localStorage when backend function is not present
    const current = readLocal(showSlug);
    const title = payload.songTitle.trim();
    const artist = payload.artist.trim();
    const note = payload.note?.trim();
    const authorId = payload.authorId?.trim();
    const authorSignature = payload.authorSignature?.trim();

    const existing = current.find(
      (item) => item.songTitle.toLowerCase() === title.toLowerCase(),
    );

    let next: WishlistEntry[];
    if (existing) {
      next = current.map((item) =>
        item.id === existing.id
          ? {
              ...item,
              votes: item.votedByMe ? item.votes : item.votes + 1,
              votedByMe: true,
              note: note || item.note,
              authorId: authorId || item.authorId,
              authorSignature: authorSignature || item.authorSignature,
            }
          : item,
      );
    } else {
      const created: WishlistEntry = {
        id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        songTitle: title,
        artist,
        note,
        authorId: authorId || undefined,
        authorSignature: authorSignature || undefined,
        votes: 1,
        votedByMe: true,
        createdAt: new Date().toISOString(),
      };
      next = [created, ...current];
    }

    const sorted = sortEntries(next);
    writeLocal(showSlug, sorted);
    return { mode: 'local-preview', entries: sorted };
  }

  async toggleVote(showSlug: string, id: string): Promise<WishlistResult> {
    const voterId = getOrCreateVoterId();
    const res = await tryRemoteJson<WishlistResult & { error?: string }>(
      API_ENDPOINT,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'vote',
          show: showSlug,
          id,
          voterId,
        }),
      },
    );

    if (res.available) {
      if (!res.ok) {
        throw new Error(res.data.error || '投票失败，请稍后重试。');
      }
      return { mode: 'remote', entries: res.data.entries };
    }

    const current = readLocal(showSlug);
    const next = current.map((item) => {
      if (item.id !== id) return item;
      const voted = !item.votedByMe;
      return {
        ...item,
        votedByMe: voted,
        votes: Math.max(0, item.votes + (voted ? 1 : -1)),
      };
    });
    const sorted = sortEntries(next);
    writeLocal(showSlug, sorted);
    return { mode: 'local-preview', entries: sorted };
  }

  async verifyAdmin(token: string): Promise<{ ok: boolean; error?: string }> {
    const res = await tryRemoteJson<{ ok?: boolean; error?: string }>(
      API_ENDPOINT,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.trim()}`,
        },
        body: JSON.stringify({ action: 'verify-admin' }),
      },
    );

    if (!res.available) {
      return {
        ok: false,
        error: '当前为静态预览环境，云端管理员功能需在 EdgeOne 绑定 KV 与 ADMIN_TOKEN 后使用。',
      };
    }
    if (!res.ok) {
      return { ok: false, error: res.data.error || '管理员口令校验失败。' };
    }
    return { ok: true };
  }

  async adminUpdate(
    showSlug: string,
    token: string,
    payload: { id: string; songTitle: string; artist: string; note?: string },
  ): Promise<WishlistResult> {
    const voterId = getOrCreateVoterId();
    const res = await tryRemoteJson<WishlistResult & { error?: string }>(
      API_ENDPOINT,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.trim()}`,
        },
        body: JSON.stringify({
          show: showSlug,
          voterId,
          ...payload,
        }),
      },
    );

    if (!res.available || !res.ok) {
      throw new Error(
        res.available
          ? res.data.error || '修改失败，请检查管理员权限。'
          : '云端服务不可用。',
      );
    }
    return { mode: 'remote', entries: res.data.entries };
  }

  async adminDelete(
    showSlug: string,
    token: string,
    id: string,
  ): Promise<WishlistResult> {
    const voterId = getOrCreateVoterId();
    const res = await tryRemoteJson<WishlistResult & { error?: string }>(
      API_ENDPOINT,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.trim()}`,
        },
        body: JSON.stringify({
          show: showSlug,
          voterId,
          id,
        }),
      },
    );

    if (!res.available || !res.ok) {
      throw new Error(
        res.available
          ? res.data.error || '删除失败，请检查管理员权限。'
          : '云端服务不可用。',
      );
    }
    return { mode: 'remote', entries: res.data.entries };
  }
}

export const wishlistStore: WishlistRepository = new HybridWishlistRepository();
