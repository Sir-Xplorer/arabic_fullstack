
export interface VocabEntry {
  id: string;
  english: string;
  arabic: string;
  notes?: string;
  aiInsight?: string;
  createdAt: number;
}

export type NewVocabEntry = Omit<VocabEntry, 'id' | 'createdAt'>;

export interface AIResponse {
  insight: string;
  exampleArabic: string;
  exampleEnglish: string;
}

export interface ExtractedVocab {
  arabic: string;
  english: string;
}
