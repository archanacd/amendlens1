export function DisclaimerScreen() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-navy-900">Legal Disclaimer</h1>
        <p className="text-sm text-slate-600">
          Important notice regarding educational use and limitations of AmendLens.
        </p>
      </div>

      <section className="bg-saffron-50 rounded-2xl border border-saffron-500/40 p-5 sm:p-6 space-y-3">
        <h2 className="text-base font-bold text-navy-900">
          Educational &amp; Legal-Awareness Purpose Only
        </h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          AmendLens is an educational constitutional and legal-awareness application. It
          does <strong>not</strong> replace qualified legal professionals and does{' '}
          <strong>not</strong> provide professional legal advice, legal opinions, or
          representation.
        </p>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3">
        <h2 className="text-base font-bold text-navy-900">Data &amp; Citation Policy</h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
          <li>
            Current Phase 2 screens use clearly labelled sample placeholder data for UI
            demonstration only.
          </li>
          <li>
            Official constitutional text and verified citations will be integrated in
            subsequent phases.
          </li>
          <li>
            Always consult a qualified advocate or official Government of India
            publications for authoritative legal guidance.
          </li>
        </ul>
      </section>
    </div>
  );
}
