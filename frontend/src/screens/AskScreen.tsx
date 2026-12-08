import { useEffect, useState } from 'react';
import { askAmendLens, type AskResponse } from '../api/amendlensApi';
import { SparklesIcon } from '../components/Icons';
import type { Language, ScreenId } from '../types';

interface AskScreenProps {
  language: Language;
  initialQuestion?: string;
  onNavigate: (screen: ScreenId) => void;
}

const SAMPLE_QUESTIONS: Record<Language, string[]> = {
  en: [
    'What is Article 21 of the Constitution?',
    'Explain Article 14 equality before law',
    'What are the remedies under Article 32?',
  ],
  kn: [
    'ಜೀವ ಮತ್ತು ವೈಯಕ್ತಿಕ ಸ್ವಾತಂತ್ರ್ಯದ ರಕ್ಷಣೆ (ವಿಧಿ 21) ಎಂದರೇನು?',
    'ಸಮಾನತೆಯ ಹಕ್ಕು (ವಿಧಿ 14) ವಿವರಿಸಿ',
    'ಸಂವಿಧಾನಿಕ ಪರಿಹಾರಗಳ ಹಕ್ಕು (ವಿಧಿ 32) ಎಂದರೇನು?',
  ],
};

export function AskScreen({ language, initialQuestion = '', onNavigate }: AskScreenProps) {
  const [question, setQuestion] = useState(initialQuestion);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AskResponse | null>(null);

  const submitQuestion = async (qText: string) => {
    const trimmed = qText.trim();
    if (trimmed.length < 3) return;
    setLoading(true);
    setError(null);
    try {
      const data = await askAmendLens(trimmed, language);
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the AmendLens backend.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuestion) {
      setQuestion(initialQuestion);
      void submitQuestion(initialQuestion);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuestion]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitQuestion(question);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-navy-900">
          {language === 'kn' ? 'AmendLens ಕೇಳಿ' : 'Ask AmendLens'}
        </h1>
        <p className="text-sm text-slate-600">
          {language === 'kn'
            ? 'ಸಂವಿಧಾನದ ಸಾಕ್ಷ್ಯ ಆಧಾರಿತ ಉತ್ತರಗಳು ಮತ್ತು ಉಲ್ಲೇಖಗಳು.'
            : 'Evidence-grounded constitutional answers with source citations.'}
        </p>
      </div>

      {/* Suggested Questions */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500">
          {language === 'kn' ? 'ಸಲಹೆಗಳು:' : 'Suggested:'}
        </span>
        {SAMPLE_QUESTIONS[language].map((q) => (
          <button
            key={q}
            type="button"
            disabled={loading}
            onClick={() => {
              setQuestion(q);
              void submitQuestion(q);
            }}
            className="text-xs px-3 py-1.5 rounded-full bg-white border border-slate-200 text-navy-800 hover:border-navy-700 transition-colors disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3 shadow-xs"
      >
        <label htmlFor="ask-input" className="block text-sm font-medium text-navy-900">
          {language === 'kn'
            ? 'ಸಂವಿಧಾನಿಕ ಜಾಗೃತಿ ಪ್ರಶ್ನೆಯನ್ನು ನಮೂದಿಸಿ'
            : 'Ask a constitutional awareness question'}
        </label>
        <textarea
          id="ask-input"
          rows={3}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={
            language === 'kn'
              ? 'ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ...'
              : 'Type your question here...'
          }
          className="w-full p-3 rounded-xl border border-slate-300 focus:border-navy-800 focus:ring-2 focus:ring-navy-800/20 outline-none text-sm resize-none"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            {language === 'kn'
              ? 'ಶೈಕ್ಷಣಿಕ ಜಾಗೃತಿಗಾಗಿ ಮಾತ್ರ — ಕಾನೂನು ಸಲಹೆಯಲ್ಲ.'
              : 'Educational awareness only — not legal advice.'}
          </span>
          <button
            type="submit"
            disabled={loading || question.trim().length < 3}
            className="px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <SparklesIcon className="w-4 h-4 text-saffron-500" />
            {loading
              ? language === 'kn'
                ? 'ಹುಡುಕುತ್ತಿದೆ...'
                : 'Searching...'
              : language === 'kn'
                ? 'AmendLens ಕೇಳಿ'
                : 'Ask AmendLens'}
          </button>
        </div>
      </form>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-800 space-y-1"
        >
          <div className="font-semibold">Backend Error</div>
          <div>{error}</div>
        </div>
      )}

      {/* Answer Card */}
      {result && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`text-xs font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                result.insufficient_evidence
                  ? 'bg-saffron-100 text-saffron-600'
                  : 'bg-navy-50 text-navy-800'
              }`}
            >
              {result.insufficient_evidence
                ? 'Insufficient Evidence / Safe Fallback'
                : 'Evidence-Grounded Answer'}
            </span>
            {result.model && (
              <span className="text-xs text-slate-500">Model: {result.model}</span>
            )}
          </div>

          <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
            {result.answer}
          </div>

          {/* Citations */}
          {result.citations.length > 0 && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Source Citations ({result.citations.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {result.citations.map((c) => (
                  <div
                    key={c.chunk_id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between font-semibold text-navy-900">
                      <span>{c.article_number ? `Article ${c.article_number}` : c.chunk_id}</span>
                      <span className="text-saffron-600">
                        pp. {c.page_start}–{c.page_end}
                      </span>
                    </div>
                    {c.article_title && (
                      <div className="text-slate-600 line-clamp-1">{c.article_title}</div>
                    )}
                    <div className="text-slate-500">
                      ID: <code>{c.chunk_id}</code> · {c.found_by.join(' + ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Disclaimer & Source Register Link */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>{result.disclaimer}</span>
            <button
              type="button"
              onClick={() => onNavigate('sources')}
              className="font-semibold text-navy-800 hover:text-saffron-600 underline underline-offset-2"
            >
              View Source Register
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
