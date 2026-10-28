function CopilotNoAuditPrompt({ onRunAudit }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-500">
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
          <path d="M12 16V4m0 0L7 9m5-5 5 5M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
        </svg>
      </span>
      <h3 className="mt-3 text-sm font-semibold text-gray-900">Run an audit first</h3>
      <p className="mt-1 text-sm text-gray-500">
        The copilot answers questions about a completed audit. Upload a spreadsheet to get started.
      </p>
      <button
        type="button"
        onClick={onRunAudit}
        className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
      >
        Upload a spreadsheet
      </button>
    </div>
  )
}

export default CopilotNoAuditPrompt
