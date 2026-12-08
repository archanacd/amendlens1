import { SAMPLE_CATEGORIES } from '../data/sampleData';

export function CategoriesScreen() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-navy-900">Legal Categories</h1>
        <p className="text-sm text-slate-600">
          Sample topic categories demonstrating bilingual labels and card layout.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {SAMPLE_CATEGORIES.map((category) => (
          <div
            key={category.id}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-navy-700 transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-navy-50 text-navy-800">
                  Sample Category
                </span>
                <span className="text-xs text-slate-500">{category.sampleCount} sample items</span>
              </div>
              <h2 className="text-lg font-bold text-navy-900 mt-3">{category.name}</h2>
              <p className="text-sm font-medium text-saffron-600">{category.kannadaName}</p>
              <p className="text-sm text-slate-600 mt-2">{category.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
