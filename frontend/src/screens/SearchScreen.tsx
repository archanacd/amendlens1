import { useState } from 'react';
import { searchArticles, type ConstitutionChunk } from '../api/amendlensApi';
import { SearchIcon } from '../components/Icons';
import type { ScreenId } from '../types';

interface SearchScreenProps {
  onNavigate: (screen: ScreenId) => void;
}

const SUGGESTIONS = ['14', '21', 'Equality', 'Fundamental Rights'];

export function SearchScreen({ onNavigate }: SearchScreenProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ConstitutionChunk[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runSearch = async (qText: string) => {
    const trimmed = qText.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      const data = await searchArticles(trimmed, 20);
      setResults(data.items);
    } catch (err) {
      setResults([]);
      setError(err instanceof Error ? err.message : 'Article search failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runSearch(query);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-navy-900">Article Search</h1>
        <p className="text-sm text-slate-600">
          Search extracted Constitution of India provisions by Article number or keyword.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <SearchIcon className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by Article number or keyword (e.g., 21, Equality)..."
            className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white border border-slate-300 focus:border-navy-800 focus:ring-2 focus:ring-navy-800/20 outline-none text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="px-5 py-3.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {/* Search Suggestions */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500">Suggestions:</span>
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setQuery(s);
              void runSearch(s);
            }}
            className="text-xs px-2.5 py-1 rounded-full bg-navy-50 text-navy-800 hover:bg-navy-100 transition-colors"
          >
            {s}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Results */}
      <div className="space-y-3">
        {!searched && !loading && (
          <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center text-sm text-slate-500">
            Enter an Article number or keyword above to search the Constitution of India.
          </div>
        )}

        {searched && !loading && !error && results.length === 0 && (
          <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center space-y-2">
            <div className="text-sm font-medium text-navy-900">
              No Constitution provisions match "{query}".
            </div>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSearched(false);
                setResults([]);
              }}
              className="text-xs font-semibold text-saffron-600 hover:underline"
            >
              Clear search
            </button>
          </div>
        )}

        {results.map((article) => (
          <div
            key={article.chunk_id}
            className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-navy-700 transition-colors space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-saffron-600">
                {article.article_number ? `Article ${article.article_number}` : article.chunk_id}
              </span>
              <span className="text-xs text-slate-500">
                {article.part || 'Constitution'} · pp. {article.page_start}–{article.page_end}
              </span>
            </div>
            {article.article_title && (
              <h2 className="font-semibold text-navy-900">{article.article_title}</h2>
            )}
            <p className="text-sm text-slate-600 line-clamp-3 whitespace-pre-line">
              {article.text}
            </p>
            <div className="pt-1 flex items-center justify-between text-xs text-slate-500">
              <span>Chunk ID: {article.chunk_id}</span>
              <button
                type="button"
                onClick={() => onNavigate('sources')}
                className="text-navy-800 font-medium hover:text-saffron-600 underline underline-offset-2"
              >
                Source info
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
