import { useState } from 'react';
import type { Language, ScreenId } from '../types';
import { SAMPLE_CATEGORIES } from '../data/sampleData';
import { BookIcon, GridIcon, SearchIcon, SparklesIcon } from '../components/Icons';

interface HomeScreenProps {
  language: Language;
  onNavigate: (screen: ScreenId) => void;
  onAskQuestion: (question: string) => void;
}

export function HomeScreen({ language, onNavigate, onAskQuestion }: HomeScreenProps) {
  const [quickQuestion, setQuickQuestion] = useState('');

  const handleQuickAsk = (e: React.FormEvent) => {
    e.preventDefault();
    onAskQuestion(quickQuestion.trim());
    onNavigate('ask');
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner with Prominent Legal Question Search Bar */}
      <section className="rounded-2xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950 text-white p-6 sm:p-7 shadow-md border border-navy-800">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-saffron-500/20 border border-saffron-500/40 text-saffron-100 text-xs font-medium mb-4">
          <span className="w-2 h-2 rounded-full bg-saffron-500" />
          {language === 'kn'
            ? 'ಮಾದರಿ ಡೆಮೊ UI — ಶೈಕ್ಷಣಿಕ ಜಾಗೃತಿಗಾಗಿ'
            : 'Sample Demo UI — Educational Legal Awareness'}
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          {language === 'kn'
            ? 'ಭಾರತೀಯ ಸಂವಿಧಾನವನ್ನು ಸುಲಭವಾಗಿ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ'
            : 'Understand the Constitution of India'}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-navy-100 max-w-2xl leading-relaxed">
          AmendLens helps Indian citizens, students, and researchers explore constitutional
          Articles and legal provisions in English and ಕನ್ನಡ with evidence-grounded
          references.
        </p>

        {/* Prominent Legal Question Search Bar */}
        <form onSubmit={handleQuickAsk} className="mt-5 flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={quickQuestion}
              onChange={(e) => setQuickQuestion(e.target.value)}
              placeholder="Ask a constitutional question (e.g., What is Article 21?)..."
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-3 rounded-xl bg-saffron-500 hover:bg-saffron-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shrink-0 shadow-xs"
          >
            <SparklesIcon className="w-4 h-4" />
            Ask AmendLens
          </button>
        </form>

        {/* Shortcuts */}
        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('explorer')}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs sm:text-sm font-medium border border-white/20 inline-flex items-center gap-2 transition-colors"
          >
            <BookIcon className="w-4 h-4 text-saffron-500" />
            Constitution Explorer
          </button>
          <button
            type="button"
            onClick={() => onNavigate('search')}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs sm:text-sm font-medium border border-white/20 inline-flex items-center gap-2 transition-colors"
          >
            <SearchIcon className="w-4 h-4 text-saffron-500" />
            Article Search
          </button>
        </div>
      </section>

      {/* Legal Category Cards */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            Legal Categories (Sample)
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('categories')}
            className="text-xs font-semibold text-navy-800 hover:text-saffron-600 transition-colors"
          >
            View all →
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {SAMPLE_CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => onNavigate('categories')}
              className="group text-left p-4 rounded-2xl bg-white border border-slate-200 hover:border-navy-700 hover:shadow-sm transition-all flex items-start gap-3.5"
            >
              <div className="w-10 h-10 rounded-xl bg-navy-50 text-navy-800 group-hover:bg-navy-900 group-hover:text-saffron-500 flex items-center justify-center shrink-0 transition-colors">
                <GridIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-navy-900 text-sm sm:text-base">
                  {category.name}
                </h3>
                <p className="text-xs font-medium text-saffron-600">{category.kannadaName}</p>
                <p className="text-xs text-slate-600 mt-1">{category.description}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Important Legal-Awareness Disclaimer */}
      <section className="rounded-2xl bg-saffron-50 border border-saffron-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
          <strong className="text-navy-900">Legal Disclaimer:</strong> AmendLens is an
          educational constitutional and legal-awareness tool. It does not provide
          professional legal advice.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('disclaimer')}
          className="text-xs font-semibold text-navy-900 hover:text-saffron-600 shrink-0 underline underline-offset-2"
        >
          Read full disclaimer
        </button>
      </section>
    </div>
  );
}
