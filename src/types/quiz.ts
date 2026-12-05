export interface QuizQuestion {
  Question: string;
  OptionA: string;
  OptionB: string;
  OptionC: string;
  OptionD: string;
  CorrectAnswer: "OptionA" | "OptionB" | "OptionC" | "OptionD";
  image?: string;
  imageAlt?: string;
  audio?: string;
  optionImages?: Partial<Record<OptionKey, string>>;
  source?: { book: string; page: number };
}

export interface QuizData {
  Questions: QuizQuestion[];
}

export type OptionKey = "OptionA" | "OptionB" | "OptionC" | "OptionD";

export type QuizMode = "multiple-choice" | "paper";

export interface AnswerRecord {
  question: QuizQuestion;
  selectedAnswer: OptionKey | null;
  isCorrect: boolean;
  usedJoker?: boolean;
}
