import { SOURCE_DOCUMENTS } from '../data/sampleData';

export function SourcesScreen() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-navy-900">Source References</h1>
        <p className="text-sm text-slate-600">
          Verified and pending official source documents registered for AmendLens.
        </p>
      </div>

      <div className="space-y-4">
        {SOURCE_DOCUMENTS.map((doc) => (
          <div
            key={doc.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-bold text-navy-900">{doc.title}</h2>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-saffron-100 text-saffron-600 border border-saffron-500/30">
                Official File — Metadata Pending Verification
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-600 pt-1">
              <div>
                <span className="font-semibold text-navy-900">File Path:</span>{' '}
                <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">{doc.filePath}</code>
              </div>
              <div>
                <span className="font-semibold text-navy-900">File Size:</span>{' '}
                {doc.fileSizeBytes.toLocaleString()} bytes
              </div>
              <div>
                <span className="font-semibold text-navy-900">Publication Date:</span>{' '}
                {doc.publicationDate}
              </div>
              <div>
                <span className="font-semibold text-navy-900">Edition:</span> {doc.edition}
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 pt-2 border-t border-slate-100">
              {doc.notes}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
