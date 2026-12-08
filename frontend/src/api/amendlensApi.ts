import type { Language } from '../types';

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') ||
  'http://127.0.0.1:8000';

export interface CitationItem {
  chunk_id: string;
  article_number: string | null;
  article_title: string | null;
  part: string | null;
  page_start: number;
  page_end: number;
  found_by: string[];
}

export interface AskResponse {
  question: string;
  language: Language;
  answer: string;
  citations: CitationItem[];
  insufficient_evidence: boolean;
  model: string | null;
  disclaimer: string;
}

export async function askAmendLens(
  question: string,
  language: Language,
  topK = 3
): Promise<AskResponse> {
  const response = await fetch(`${API_BASE_URL}/api/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, language, top_k: topK }),
  });

  if (!response.ok) {
    let detail = `Backend error (${response.status})`;
    try {
      const errBody = await response.json();
      if (errBody?.detail) {
        detail = String(errBody.detail);
      }
    } catch {
      // ignore JSON parse error
    }
    throw new Error(detail);
  }

  return (await response.json()) as AskResponse;
}

export interface ConstitutionChunk {
  chunk_id: string;
  document_id: string;
  article_number: string | null;
  article_title: string | null;
  part: string | null;
  page_start: number;
  page_end: number;
  text: string;
}

export interface ArticlesResponse {
  total: number;
  items: ConstitutionChunk[];
}

export async function fetchArticles(skip = 0, limit = 30): Promise<ArticlesResponse> {
  const response = await fetch(`${API_BASE_URL}/api/articles?skip=${skip}&limit=${limit}`);
  if (!response.ok) {
    throw new Error(`Failed to load Constitution articles (${response.status})`);
  }
  return (await response.json()) as ArticlesResponse;
}

export async function searchArticles(q: string, limit = 20): Promise<ArticlesResponse> {
  const response = await fetch(
    `${API_BASE_URL}/api/articles/search?q=${encodeURIComponent(q)}&limit=${limit}`
  );
  if (!response.ok) {
    throw new Error(`Article search failed (${response.status})`);
  }
  return (await response.json()) as ArticlesResponse;
}
