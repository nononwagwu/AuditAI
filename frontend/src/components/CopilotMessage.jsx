import CopilotReferences from './CopilotReferences.jsx'

const ASSISTANT_VARIANTS = {
  answer: {
    bubbleClass: 'border-gray-200 bg-gray-50 text-gray-800',
  },
  insufficient: {
    bubbleClass: 'border-amber-200 bg-amber-50 text-amber-900',
    title: 'Not enough evidence',
    iconPath: 'M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z',
  },
  error: {
    bubbleClass: 'border-red-200 bg-red-50 text-red-800',
    title: "Couldn't get an answer",
    iconPath: 'M12 8v4m0 4h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  },
}

function CopilotMessage({ message, findingsById, onOpenFinding, onRetry, retryDisabled }) {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] whitespace-pre-line rounded-2xl rounded-br-md bg-blue-600 px-4 py-2.5 text-sm leading-relaxed text-white">
          {message.text}
        </p>
      </div>
    )
  }

  const variantKey = message.isError ? 'error' : message.insufficientEvidence ? 'insufficient' : 'answer'
  const variant = ASSISTANT_VARIANTS[variantKey]
  const referencedIds = message.referencedFindingIds ?? []

  return (
    <div className="flex justify-start">
      <div
        className={`max-w-[85%] rounded-2xl rounded-bl-md border px-4 py-2.5 text-sm leading-relaxed ${variant.bubbleClass}`}
      >
        {variant.title && (
          <p className="mb-1 flex items-center gap-1.5 font-semibold">
            <svg
              className="h-4 w-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={variant.iconPath} />
            </svg>
            {variant.title}
          </p>
        )}
        <p className="whitespace-pre-line">{message.text}</p>

        {variantKey === 'error' && (
          <button
            type="button"
            onClick={() => onRetry(message)}
            disabled={retryDisabled}
            className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 4v5h5M20 20v-5h-5M5.1 15a7 7 0 0 0 12.6 2.3M18.9 9A7 7 0 0 0 6.3 6.7" />
            </svg>
            Retry
          </button>
        )}

        {variantKey !== 'error' && referencedIds.length > 0 && (
          <CopilotReferences ids={referencedIds} findingsById={findingsById} onOpenFinding={onOpenFinding} />
        )}
      </div>
    </div>
  )
}

export default CopilotMessage
