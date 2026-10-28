const TONES = {
  success: {
    iconWrapClass: 'bg-green-100 text-green-600',
    iconPath: 'm5 12 5 5L19 7',
  },
  error: {
    iconWrapClass: 'bg-red-100 text-red-600',
    iconPath: 'M12 7v6m0 4h.01',
  },
  neutral: {
    iconWrapClass: 'bg-gray-100 text-gray-500',
    iconPath: 'M12 16V4m0 0L7 9m5-5 5 5M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2',
  },
}

function StatusPanel({ tone, title, message, detail, children }) {
  const { iconWrapClass, iconPath } = TONES[tone]

  return (
    <section className="flex flex-col items-center rounded-xl border border-gray-200 px-6 py-14 text-center">
      <span className={`flex h-14 w-14 items-center justify-center rounded-full ${iconWrapClass}`}>
        <svg
          className="h-7 w-7"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d={iconPath} />
        </svg>
      </span>
      <h2 className="mt-4 text-lg font-semibold text-gray-900">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-gray-500">{message}</p>
      {detail && (
        <p className="mt-4 max-w-md rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-700">{detail}</p>
      )}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </section>
  )
}

export default StatusPanel
