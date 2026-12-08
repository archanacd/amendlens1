import type { ReactNode } from 'react';
import { UI_TEXT } from '../data/sampleData';
import type { Language, ScreenId } from '../types';
import {
  BookIcon,
  GlobeIcon,
  GridIcon,
  HomeIcon,
  InfoIcon,
  SearchIcon,
  SparklesIcon,
} from './Icons';

interface LayoutProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  language: Language;
  children: ReactNode;
}

export function Layout({ activeScreen, onNavigate, language, children }: LayoutProps) {
  const t = UI_TEXT[language];

  const navItems: { id: ScreenId; label: string; icon: typeof HomeIcon }[] = [
    { id: 'home', label: t.nav.home, icon: HomeIcon },
    { id: 'explorer', label: t.nav.explorer, icon: BookIcon },
    { id: 'search', label: t.nav.search, icon: SearchIcon },
    { id: 'ask', label: t.nav.ask, icon: SparklesIcon },
    { id: 'categories', label: t.nav.categories, icon: GridIcon },
    { id: 'sources', label: t.nav.sources, icon: BookIcon },
    { id: 'language', label: t.nav.language, icon: GlobeIcon },
    { id: 'about', label: t.nav.about, icon: InfoIcon },
    { id: 'disclaimer', label: t.nav.disclaimer, icon: InfoIcon },
  ];

  const mobileNavIds: ScreenId[] = ['home', 'explorer', 'search', 'ask', 'categories'];
  const mobileNavItems = navItems.filter((item) => mobileNavIds.includes(item.id));

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 overflow-x-hidden">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-navy-900 text-white shadow-sm border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron-500 rounded-lg"
          >
            <div className="w-9 h-9 rounded-lg bg-white/10 border border-saffron-500/60 flex items-center justify-center shrink-0">
              <span className="text-saffron-500 font-bold text-lg">A</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold tracking-tight text-lg leading-none">{t.appName}</span>
                <span className="hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-saffron-500/20 text-saffron-100 border border-saffron-500/40">
                  {t.demoBadge}
                </span>
              </div>
              <p className="text-xs text-navy-100/80 mt-0.5 line-clamp-1">{t.tagline}</p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('sources')}
              className={`hidden sm:inline-flex px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                activeScreen === 'sources'
                  ? 'bg-saffron-500 text-white border-saffron-500'
                  : 'bg-navy-800 text-navy-100 border-navy-700 hover:bg-navy-700'
              }`}
            >
              {t.nav.sources}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('language')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                activeScreen === 'language'
                  ? 'bg-saffron-500 text-white border-saffron-500'
                  : 'bg-navy-800 text-navy-100 border-navy-700 hover:bg-navy-700'
              }`}
              aria-label="Language Selection"
            >
              <GlobeIcon className="w-3.5 h-3.5" />
              <span>{language === 'en' ? 'EN / ಕನ್ನಡ' : 'ಕನ್ನಡ / EN'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className={`p-2 rounded-lg border transition-colors md:hidden ${
                activeScreen === 'about'
                  ? 'bg-saffron-500 text-white border-saffron-500'
                  : 'bg-navy-800 text-navy-100 border-navy-700 hover:bg-navy-700'
              }`}
              aria-label="About and Legal Disclaimer"
            >
              <InfoIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex">
        <aside className="hidden md:flex md:w-64 md:flex-col md:shrink-0 bg-white border-r border-slate-200 p-4 gap-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-3 py-2">
            Navigation
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left ${
                  isActive
                    ? 'bg-navy-900 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-navy-50 hover:text-navy-900'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-saffron-500' : 'text-slate-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        <main className="flex-1 p-4 sm:p-6 pb-24 md:pb-8 max-w-4xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 px-2 py-1.5 flex justify-around items-center shadow-lg"
      >
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg min-w-[56px] transition-colors ${
                isActive ? 'text-navy-900' : 'text-slate-500 hover:text-navy-800'
              }`}
            >
              <div className={`p-1 rounded-full ${isActive ? 'bg-saffron-100 text-saffron-600' : ''}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className={`text-[11px] mt-0.5 ${isActive ? 'font-semibold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
