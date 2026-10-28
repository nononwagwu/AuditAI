import { useEffect, useRef } from 'react'
import { EMPTY_VALUE, formatCurrency, formatDate } from '../utils/format.js'
import SeverityPill from './SeverityPill.jsx'

// besideCopilot: the copilot panel is open and usable alongside the modal, so
// leave room for its docked column and don't mark the rest of the page inert.
function FindingDetailsModal({ finding, onClose, besideCopilot = false }) {
  const closeButtonRef = useRef(null)

  useEffect(() => {
    closeButtonRef.current?.focus()
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const txn = finding.transaction
  const details = [
    ['Transaction ID', txn.id],
    ['Date', formatDate(txn.date)],
    ['Vendor', txn.vendor],
    ['Amount', formatCurrency(txn.amount)],
    ['Category', txn.category],
    ['Approval Status', txn.approvalStatus],
    ['Receipt', txn.receipt],
    ['Notes', txn.notes],
  ]

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 p-4 ${
        besideCopilot ? 'lg:pr-[29rem]' : ''
      }`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal={besideCopilot ? undefined : 'true'}
        aria-labelledby="finding-details-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 id="finding-details-title" className="text-lg font-semibold text-gray-900">
            Finding Details
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="space-y-6 px-6 py-5">
          <div>
            <SeverityPill severity={finding.severity} />
            <h3 className="mt-3 text-base font-semibold text-gray-900">{finding.rule}</h3>
            <p className="mt-1 text-sm text-gray-600">{finding.description}</p>
          </div>

          <section>
            <h4 className="text-sm font-semibold text-gray-900">Transaction Information</h4>
            <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3 rounded-lg border border-gray-200 p-4 sm:grid-cols-2">
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-gray-500">{label}</dt>
                  <dd className="mt-0.5 text-sm text-gray-900">{value ?? EMPTY_VALUE}</dd>
                </div>
              ))}
            </dl>
          </section>

          {finding.ruleExplanation && (
            <section>
              <h4 className="text-sm font-semibold text-gray-900">Rule Explanation</h4>
              <p className="mt-2 rounded-lg bg-gray-50 p-4 text-sm leading-relaxed text-gray-700">
                {finding.ruleExplanation}
              </p>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}

export default FindingDetailsModal
