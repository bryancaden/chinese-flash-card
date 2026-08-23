export type CardStatus = "new" | "review" | "known";

export interface WordItem {
  word: string;
  status: CardStatus;
  streak: number;
  stars: number;
  dateAdded: string;
  selectedForFlash?: boolean; // Toggle for Shanhshi (Rapid Flash)
  category?: string;          // Category label (e.g. "常識", "中文", "科學")
}

export type LanguageType = "cantonese" | "putonghua";

export type ChallengeMode = "mixed" | "reading" | "meaning" | "sentence";

export type DeckOrder = "original" | "shuffle";

export type ActiveView = "home" | "cards" | "camera" | "list" | "stats";

export interface AppStats {
  total: number;
  known: number;
  streak: number;
  stars: number;
}
