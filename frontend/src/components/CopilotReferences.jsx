import { SEVERITY_META } from '../utils/severity.js'

// Ids that don't match a loaded finding render as plain text, not a dead link.
function CopilotReferences({ ids, findingsById, onOpenFinding }) {
  return (
    <div className="mt-3 border-t border-gray-200 pt-3">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Referenced findings</p>
      <ul className="mt-2 flex flex-col gap-1.5">
        {ids.map((id) => {
          const finding = findingsById.get(id)
          if (!finding) {
            return (
              <li key={id} className="px-2.5 py-1.5 text-xs text-gray-500">
                Finding {id} (not in these results)
              </li>
            )
          }

          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onOpenFinding(finding)}
                className="flex w-full items-center gap-2 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-left text-xs text-gray-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${SEVERITY_META[finding.severity]?.dotClass ?? 'bg-gray-400'}`}
                  aria-hidden="true"
                />
                <span className="font-medium text-gray-900">{finding.transactionId}</span>
                <span className="truncate">{finding.rule}</span>
                <svg
                  className="ml-auto h-3.5 w-3.5 shrink-0 text-gray-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m9 6 6 6-6 6" />
                </svg>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default CopilotReferences
