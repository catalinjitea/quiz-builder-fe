const BASE = import.meta.env.VITE_API_URL ?? "/api";

export interface ShuffledQuestion {
  question_id: number;
  question_text: string;
  options: Record<string, string>;       // label → text
  shuffled_map: Record<string, string>;  // original → shuffled label
  correct_shuffled_option: string;       // shuffled label that is correct
}

export type QuizMode = "normal" | "strict";

export interface GenerateResponse {
  questions: ShuffledQuestion[];
}

export interface AnswerItem {
  question_id: number;
  selected_option: string;
}

export interface QuestionResult {
  question_id: number;
  question_text: string;
  selected_option: string;
  selected_text: string;
  correct_option: string;
  correct_text: string;
  is_correct: boolean;
}

export interface SubmitResponse {
  total: number;
  correct: number;
  score_percent: number;
  results: QuestionResult[];
  result_id: number;
}

export interface TestResultOut {
  id: number;
  total_questions: number;
  correct_count: number;
  score_percent: number;
  taken_at: string;
  mode: QuizMode;
  details: QuestionResult[];
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, options);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getCount: () => request<{ count: number }>("/questions/count"),

  uploadCSV: (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return request<{ imported: number }>("/questions/upload", { method: "POST", body: fd });
  },

  generateTest: (count: number) =>
    request<GenerateResponse>("/tests/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ count }),
    }),

  submitTest: (answers: AnswerItem[], shuffled_maps: Record<number, Record<string, string>>, mode: QuizMode) =>
    request<SubmitResponse>("/tests/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers, shuffled_maps, mode }),
    }),

  getResults: () => request<TestResultOut[]>("/results"),
};
