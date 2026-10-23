function SummaryCard({ label, value, labelClass, dotClass }) {
  return (
    <div className="rounded-xl border border-gray-200 p-5">
      <div className={`flex items-center gap-2 text-sm font-medium ${labelClass}`}>
        <span className={`h-2 w-2 rounded-full ${dotClass}`} aria-hidden="true" />
        {label}
      </div>
      <p className="mt-2 text-3xl font-semibold tabular-nums text-gray-900">{value}</p>
    </div>
  )
}

export default SummaryCard
