export function AboutScreen() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-navy-900">
          About and Legal Disclaimer
        </h1>
        <p className="text-sm text-slate-600">
          Important information about AmendLens and its intended use.
        </p>
      </div>

      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3">
        <h2 className="text-base font-bold text-navy-900">About AmendLens</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          AmendLens is an AI-powered Indian constitutional and legal awareness application
          designed for Android and web, supporting English and Kannada. It is currently in
          Phase 2 (Frontend Design and Navigation) using sample placeholder content.
        </p>
      </section>

      <section className="bg-saffron-50 rounded-2xl border border-saffron-500/40 p-5 sm:p-6 space-y-3">
        <h2 className="text-base font-bold text-navy-900">Legal Disclaimer</h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          AmendLens is intended strictly for educational and legal awareness purposes. It
          does <strong>not</strong> provide legal advice, legal opinions, or professional
          representation. Always consult a qualified advocate or refer to official
          Government of India publications for authoritative legal guidance.
        </p>
      </section>
    </div>
  );
}
