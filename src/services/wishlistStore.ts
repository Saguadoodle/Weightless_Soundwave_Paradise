import type { WishlistEntry, WishlistRepository } from '../types/programme';

const STORAGE_PREFIX = 'fourseasons.wishlist.v3.';

function readEntries(showSlug: string): WishlistEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + showSlug);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as WishlistEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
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
 * Swap this exported instance with a RemoteWishlistAdapter (e.g. EdgeOne KV / Cloudflare D1 / Supabase)
 * when backend sync is enabled — all UI components remain unchanged.
 */
export const wishlistStore: WishlistRepository = new LocalWishlistAdapter();
