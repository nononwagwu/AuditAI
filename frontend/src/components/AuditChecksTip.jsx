const AUDIT_CHECKS = [
  'Missing required data',
  'Possible duplicate transactions',
  'Purchases over $500 with approval issues',
  'Budget-cap overruns',
  'Restricted-vendor matches',
  'Missing receipts',
]

function AuditChecksTip() {
  return (
    <aside className="rounded-xl border border-blue-100 bg-blue-50 p-5">
      <h2 className="text-sm font-semibold text-blue-900">AuditAI is checking for:</h2>
      <ol className="mt-3 grid gap-2 sm:grid-cols-2">
        {AUDIT_CHECKS.map((check, index) => (
          <li key={check} className="flex items-center gap-2 text-sm text-blue-900">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white">
              {index + 1}
            </span>
            {check}
          </li>
        ))}
      </ol>
    </aside>
  )
}

export default AuditChecksTip
