export interface ShortenedLink {
  id: string;
  userId: string;
  originalUrl: string;
  shortCode: string;
  alias?: string | null;
  clicks: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export type SortOption = 'date' | 'clicks';

export interface RankedItem {
  /** null = unknown/direct; "__other__" = everything outside the top 5 */
  key: string | null;
  clicks: number;
}

export interface LinkStats {
  /** 30 entries, oldest first, keyed by UTC date (YYYY-MM-DD) */
  days: { date: string; clicks: number }[];
  last7: number;
  last30: number;
  referrers: RankedItem[];
  countries: RankedItem[];
  devices: RankedItem[];
}
