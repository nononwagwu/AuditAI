import StatusPanel from './StatusPanel.jsx'

function AuditFailedScreen({ fileName, errorMessage, onRetry, onUploadNew }) {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold text-gray-900">Audit Failed</h1>
        <p className="mt-1 text-sm text-gray-500">The audit could not be completed.</p>
      </header>
      <StatusPanel
        tone="error"
        title="Something went wrong"
        message={
          fileName
            ? `We couldn't finish auditing "${fileName}". Check the file and try again.`
            : "We couldn't finish the audit. Check the file and try again."
        }
        detail={errorMessage}
      >
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Try again
        </button>
        <button
          type="button"
          onClick={onUploadNew}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Upload a different file
        </button>
      </StatusPanel>
    </div>
  )
}

export default AuditFailedScreen
