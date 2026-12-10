import type { WishlistEntry, WishlistRepository } from '../types/programme';

const STORAGE_PREFIX = 'fourseasons.wishlist.v2.';

const SEED_WISHLIST: WishlistEntry[] = [
  {
    id: 'seed-1',
    songTitle: '如愿',
    artist: '王菲',
    note: '很适合校四季音乐剧团的多声部大合唱！',
    authorId: '@临港追光者',
    authorSignature: '永远为现场和声热泪盈眶',
    votes: 18,
    votedByMe: false,
    createdAt: '2026-12-10T12:00:00Z',
  },
  {
    id: 'seed-2',
    songTitle: 'City of Stars',
    artist: 'Ryan Gosling & Emma Stone',
    note: '爱乐之城经典男女对唱，下学期好想听现场版',
    authorId: '@LaLaDreamer',
    authorSignature: '学术楼117常驻观众',
    votes: 14,
    votedByMe: false,
    createdAt: '2026-12-10T12:05:00Z',
  },
  {
    id: 'seed-3',
    songTitle: '大鱼',
    artist: '周深',
    note: '希望能在礼堂听到空灵的高音和声',
    authorId: '@海风与声浪',
    authorSignature: 'ESCAPE THE GRAVITY',
    votes: 11,
    votedByMe: false,
    createdAt: '2026-12-10T12:10:00Z',
  },
];

function readEntries(showSlug: string): WishlistEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + showSlug);
    if (!raw) return [...SEED_WISHLIST];
    const parsed = JSON.parse(raw) as WishlistEntry[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...SEED_WISHLIST];
  } catch {
    return [...SEED_WISHLIST];
  }
}

function writeEntries(showSlug: string, entries: WishlistEntry[]): void {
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

class LocalWishlistAdapter implements WishlistRepository {
  readonly mode = 'local-preview' as const;

  async list(showSlug: string): Promise<WishlistEntry[]> {
    return sortEntries(readEntries(showSlug));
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
  ): Promise<WishlistEntry[]> {
    const current = readEntries(showSlug);
    const title = payload.songTitle.trim();
    const artist = payload.artist.trim() || '未知原唱';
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
        authorId: authorId || '@匿名观众',
        authorSignature,
        votes: 1,
        votedByMe: true,
        createdAt: new Date().toISOString(),
      };
      next = [created, ...current];
    }

    const sorted = sortEntries(next);
    writeEntries(showSlug, sorted);
    return sorted;
  }

  async toggleVote(showSlug: string, id: string): Promise<WishlistEntry[]> {
    const current = readEntries(showSlug);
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
    writeEntries(showSlug, sorted);
    return sorted;
  }
}

/**
 * Swap this exported instance with a RemoteWishlistAdapter (e.g. Cloudflare Workers + D1)
 * when backend sync is enabled — all UI components remain unchanged.
 */
export const wishlistStore: WishlistRepository = new LocalWishlistAdapter();
