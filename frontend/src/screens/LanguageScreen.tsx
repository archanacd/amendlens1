import type { Language } from '../types';

interface LanguageScreenProps {
  language: Language;
  onSelectLanguage: (lang: Language) => void;
}

export function LanguageScreen({ language, onSelectLanguage }: LanguageScreenProps) {
  const options: { id: Language; name: string; nativeName: string; description: string }[] = [
    {
      id: 'en',
      name: 'English',
      nativeName: 'English',
      description: 'Use English for navigation labels and interface text.',
    },
    {
      id: 'kn',
      name: 'Kannada',
      nativeName: 'ಕನ್ನಡ',
      description: 'ನ್ಯಾವಿಗೇಷನ್ ಮತ್ತು ಇಂಟರ್‌ಫೇಸ್ ಪಠ್ಯಕ್ಕಾಗಿ ಕನ್ನಡವನ್ನು ಬಳಸಿ.',
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-navy-900">Language Selection</h1>
        <p className="text-sm text-slate-600">
          Choose your preferred interface language (English or ಕನ್ನಡ). Full bilingual content
          translation will be expanded in Phase 10.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {options.map((opt) => {
          const isSelected = language === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelectLanguage(opt.id)}
              className={`text-left p-5 rounded-2xl border-2 transition-all ${
                isSelected
                  ? 'border-saffron-500 bg-saffron-50/50 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-navy-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold text-navy-900">{opt.nativeName}</span>
                {isSelected && (
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-saffron-500 text-white">
                    Active
                  </span>
                )}
              </div>
              <div className="text-sm font-medium text-slate-700 mt-1">{opt.name}</div>
              <p className="text-sm text-slate-600 mt-2">{opt.description}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
