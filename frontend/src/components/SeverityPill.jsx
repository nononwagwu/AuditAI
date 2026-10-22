import { SEVERITY_META } from '../utils/severity.js'

function SeverityPill({ severity }) {
  const meta = SEVERITY_META[severity]
  if (!meta) return null

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${meta.pillClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
      {meta.shortLabel}
    </span>
  )
}

export default SeverityPill
