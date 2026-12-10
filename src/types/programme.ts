export type ThemeMode = 'theater' | 'editorial';

export interface MediaAsset {
  /** Relative path under public/media/... so swapping in real troupe photos requires zero code changes */
  src: string;
  alt: string;
  caption?: string;
  credit?: string;
}

export interface SongCredit {
  originalArtist: string;
  lyricist?: string;
  composer?: string;
  language: 'zh' | 'en' | 'zh-en' | 'ko-zh';
  versionHint?: string;
}

export interface SongItem {
  id: string;
  /** Global sequential index across the entire show (1..N) */
  order: number;
  /** Number inside the current act (01..04) */
  actOrder: string;
  title: string;
  subtitle?: string;
  performers: string[];
  /** Poetic programme note */
  intro: string;
  /** Highlighted line offered as default choice in the souvenir ticket generator */
  goldenLine: string;
  credits: SongCredit;
  /** Stanzas separated by arrays for calm, spacious lyric typography */
  lyrics: string[][];
}

export interface ActSectionData {
  id: string;
  number: string;
  roman: string;
  label: string;
  /** Two-line calligraphic title echoing official poster Pages 2-5 */
  titleLines: [string, string];
  title: string;
  tagline: string;
  /** Visual mood identifier used by WeightlessBackdrop to morph atmosphere */
  mood: 'dawn' | 'breeze' | 'surge' | 'finale';
  photo: MediaAsset;
  songs: SongItem[];
}

export interface ProductionCredit {
  role: string;
  names: string[];
}

export interface ShowThemeTokens {
  accent: string;
  accentBright: string;
  accentSoft: string;
}

export interface ShowProgramme {
  slug: string;
  seasonLabel: string;
  titleLines: string[];
  fullTitle: string;
  subtitleLine: string;
  englishTitle: string;
  troupeName: string;
  troupeEnglish: string;
  dateYear: string;
  dateShort: string;
  dateText: string;
  venueText: string;
  chaptersSummary: string;
  sloganLines: [string, string];
  introParagraphs: string[];
  closingParagraphs: string[];
  theme: ShowThemeTokens;
  heroMedia: MediaAsset;
  galleryMedia: MediaAsset[];
  acts: ActSectionData[];
  credits: ProductionCredit[];
}

export interface WishlistEntry {
  id: string;
  songTitle: string;
  artist: string;
  note?: string;
  authorId?: string;
  authorSignature?: string;
  votes: number;
  votedByMe?: boolean;
  createdAt: string;
}

export interface WishlistResult {
  mode: 'local-preview' | 'remote';
  entries: WishlistEntry[];
}

/**
 * Storage adapter interface supporting EdgeOne Pages KV (/api/wishlist) in production
 * with automatic fallback to LocalStorage in local dev / static-only mirrors.
 */
export interface WishlistRepository {
  list(showSlug: string): Promise<WishlistResult>;
  add(
    showSlug: string,
    payload: {
      songTitle: string;
      artist: string;
      note?: string;
      authorId?: string;
      authorSignature?: string;
    },
  ): Promise<WishlistResult>;
  toggleVote(showSlug: string, id: string): Promise<WishlistResult>;
  verifyAdmin(token: string): Promise<{ ok: boolean; error?: string }>;
  adminUpdate(
    showSlug: string,
    token: string,
    payload: {
      id: string;
      songTitle: string;
      artist: string;
      note?: string;
    },
  ): Promise<WishlistResult>;
  adminDelete(
    showSlug: string,
    token: string,
    id: string,
  ): Promise<WishlistResult>;
}
