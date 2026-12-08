import { useEffect, useState } from 'react';
import { fetchArticles, type ConstitutionChunk } from '../api/amendlensApi';
import type { ScreenId } from '../types';

interface ExplorerScreenProps {
  onNavigate: (screen: ScreenId) => void;
}

type ExplorerTab = 'articles' | 'parts' | 'schedules';

export function ExplorerScreen({ onNavigate }: ExplorerScreenProps) {
  const [activeTab, setActiveTab] = useState<ExplorerTab>('articles');
  const [articles, setArticles] = useState<ConstitutionChunk[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchArticles(0, 30)
      .then((data) => {
        if (!active) return;
        setArticles(data.items);
        if (data.items.length > 0) {
          setSelectedId(data.items[0].chunk_id);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load articles.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedArticle =
    articles.find((a) => a.chunk_id === selectedId) ?? articles[0] ?? null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-navy-900">Constitution Explorer</h1>
          <p className="text-sm text-slate-600">
            Browse extracted Constitution of India provisions from the backend.
          </p>
        </div>
        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-navy-50 text-navy-800 border border-navy-100">
          Source: constitution_of_india.pdf
        </span>
      </div>

      {/* Articles / Parts / Schedules Tabs */}
      <div className="flex gap-2 border-b border-slate-200 pb-2">
        {(['articles', 'parts', 'schedules'] as ExplorerTab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold capitalize transition-colors ${
              activeTab === tab
                ? 'bg-navy-900 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-navy-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'articles' && (
        <>
          {loading && (
            <div className="p-6 rounded-2xl bg-white border border-slate-200 text-sm text-slate-600">
              Loading Constitution articles from backend...
            </div>
          )}

          {error && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-800">
              {error}
            </div>
          )}

          {!loading && !error && articles.length === 0 && (
            <div className="p-6 rounded-2xl bg-white border border-slate-200 text-sm text-slate-600">
              No Constitution articles found.
            </div>
          )}

          {!loading && !error && selectedArticle && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
                {articles.map((article) => {
                  const isSelected = article.chunk_id === selectedArticle.chunk_id;
                  return (
                    <button
                      key={article.chunk_id}
                      type="button"
                      onClick={() => setSelectedId(article.chunk_id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                        isSelected
                          ? 'bg-navy-900 text-white border-navy-900 shadow-sm'
                          : 'bg-white text-slate-800 border-slate-200 hover:border-navy-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-saffron-500">
                          {article.article_number
                            ? `Article ${article.article_number}`
                            : article.chunk_id}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          pp. {article.page_start}–{article.page_end}
                        </span>
                      </div>
                      <div className="font-medium text-sm mt-0.5 line-clamp-1">
                        {article.article_title || article.part || 'Constitutional Provision'}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-navy-50 text-navy-800 border border-navy-100">
                    {selectedArticle.part || 'Constitution of India'}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    pp. {selectedArticle.page_start}–{selectedArticle.page_end}
                  </span>
                </div>

                <h2 className="text-lg sm:text-xl font-bold text-navy-900">
                  {selectedArticle.article_number
                    ? `Article ${selectedArticle.article_number}: `
                    : ''}
                  {selectedArticle.article_title || selectedArticle.chunk_id}
                </h2>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 whitespace-pre-line leading-relaxed max-h-[380px] overflow-y-auto">
                  {selectedArticle.text}
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>Chunk ID: {selectedArticle.chunk_id}</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('sources')}
                    className="font-semibold text-navy-800 hover:text-saffron-600 underline underline-offset-2"
                  >
                    View Source Register
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {activeTab === 'parts' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 text-sm text-slate-600 space-y-2">
          <div className="font-semibold text-navy-900">Parts Navigation</div>
          <p>
            Select the Articles tab or use Article Search to filter provisions by Part
            (e.g., PART III, PART IV, PART V).
          </p>
        </div>
      )}

      {activeTab === 'schedules' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 text-sm text-slate-600 space-y-2">
          <div className="font-semibold text-navy-900">Schedules Navigation</div>
          <p>
            Use Article Search with keywords such as "Schedule" to locate extracted
            Constitutional Schedules.
          </p>
        </div>
      )}
    </div>
  );
}
