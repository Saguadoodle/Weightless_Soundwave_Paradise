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
  language: 'zh' | 'en' | 'zh-en';
  note?: string;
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
  /** Poetic programme note from 流行组节目单2.docx */
  intro: string;
  /** Highlighted line offered as default choice in the souvenir ticket generator */
  goldenLine: string;
  credits: SongCredit;
  /** Stanzas separated by blank arrays for crisp lyric typography */
  lyrics: string[][];
}

export interface ActSectionData {
  id: string;
  number: string;
  roman: string;
  label: string;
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
  englishTitle: string;
  troupeName: string;
  troupeEnglish: string;
  dateText: string;
  venueText: string;
  introParagraphs: string[];
  closingParagraphs: string[];
  manifestoEnglish: string;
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
  votes: number;
  votedByMe?: boolean;
  createdAt: string;
}

/**
 * Storage adapter interface for the future online database (e.g. Cloudflare D1 / Workers KV / Supabase).
 * Currently implemented by LocalWishlistAdapter so the playbill works purely statically with zero backend cost.
 */
export interface WishlistRepository {
  readonly mode: 'local-preview' | 'remote';
  list(showSlug: string): Promise<WishlistEntry[]>;
  add(
    showSlug: string,
    payload: { songTitle: string; artist: string; note?: string },
  ): Promise<WishlistEntry[]>;
  toggleVote(showSlug: string, id: string): Promise<WishlistEntry[]>;
}
