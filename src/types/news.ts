export type NewsCategory = 'All' | 'World' | 'Tech' | 'Culture' | 'Opinion';

export interface NewsArticle {
  id: string;
  title: string;
  deck: string;
  category: Exclude<NewsCategory, 'All'>;
  author: string;
  authorTitle: string;
  publishedAt: string;
  readTime: string;
  verdict: string;
  imageUrl?: string;
  imageCaption?: string;
  tier: 'lead' | 'secondary' | 'dispatch';
  pullQuote?: string;
  paragraphs: string[];
  plausibilityCount: number;
  isUserSubmitted?: boolean;
}

export interface CorrectionItem {
  id: string;
  date: string;
  text: string;
}

export type GameId = 'snake' | 'sweeper' | '2048';

export interface ArcadeScores {
  snake: number;
  sweeperBestSeconds: number | null;
  sweeperWins: number;
  game2048: number;
}
