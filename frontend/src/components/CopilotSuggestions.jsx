const GENERAL_SUGGESTIONS = [
  'Which findings need attention first?',
  'Which categories are over budget?',
  'Are there any possible duplicate transactions?',
]

// The "flagged" suggestion needs a specific transaction, so it only appears
// while a finding's details modal is open.
function CopilotSuggestions({ activeFinding, onAsk, disabled }) {
  const suggestions = [
    ...(activeFinding
      ? [
          {
            label: 'Why was this transaction flagged?',
            question: `Why was ${activeFinding.transactionId} flagged?`,
          },
        ]
      : []),
    ...GENERAL_SUGGESTIONS.map((question) => ({ label: question, question })),
  ]

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-2 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600">
        <svg
          className="h-6 w-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M8 10h8M8 14h5m-9 6 2.5-3H18a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v14Z" />
        </svg>
      </span>
      <h3 className="mt-3 text-sm font-semibold text-gray-900">Ask about this audit</h3>
      <p className="mt-1 text-sm text-gray-500">
        {activeFinding
          ? `Viewing ${activeFinding.transactionId}. Ask about it or the audit as a whole.`
          : 'Answers are based on the findings in these results.'}
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion.label}
            type="button"
            onClick={() => onAsk(suggestion.question)}
            disabled={disabled}
            className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-left text-sm text-gray-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {suggestion.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default CopilotSuggestions
