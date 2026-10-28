import { useState } from 'react'
import CopilotPanel from './CopilotPanel.jsx'
import CopilotToggleButton from './CopilotToggleButton.jsx'
import StatusPanel from './StatusPanel.jsx'

// Results screen before any audit has completed. The copilot can still be
// opened here; with no audit it prompts the user to run one first.
function NoResultsScreen({ copilot, onUpload }) {
  const [isCopilotOpen, setIsCopilotOpen] = useState(false)

  return (
    <div className="lg:flex lg:items-start lg:gap-6">
      <div className="min-w-0 flex-1 space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Audit Results</h1>
            <p className="mt-1 text-sm text-gray-500">No audit has been run yet.</p>
          </div>
          <CopilotToggleButton isOpen={isCopilotOpen} onToggle={() => setIsCopilotOpen((open) => !open)} />
        </header>
        <StatusPanel
          tone="neutral"
          title="No audit results yet"
          message="Upload a spreadsheet to run an audit. Results will appear here."
        >
          <button
            type="button"
            onClick={onUpload}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Upload a spreadsheet
          </button>
        </StatusPanel>
      </div>

      <CopilotPanel
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
        auditId={null}
        findings={[]}
        activeFinding={null}
        onOpenFinding={() => {}}
        onRunAudit={onUpload}
        conversation={copilot}
      />
    </div>
  )
}

export default NoResultsScreen
