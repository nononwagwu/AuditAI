import { useCallback, useState } from 'react'
import { formatDateTime } from '../utils/format.js'
import { countBySeverity, SEVERITIES, SEVERITY_META } from '../utils/severity.js'
import CopilotPanel from './CopilotPanel.jsx'
import CopilotToggleButton from './CopilotToggleButton.jsx'
import FindingDetailsModal from './FindingDetailsModal.jsx'
import FindingsTable from './FindingsTable.jsx'
import FindingsToolbar from './FindingsToolbar.jsx'
import Pagination from './Pagination.jsx'
import SeverityTabs from './SeverityTabs.jsx'
import StatusPanel from './StatusPanel.jsx'
import SummaryCard from './SummaryCard.jsx'

const PAGE_SIZE = 5
// Tailwind's lg breakpoint, where the copilot docks beside the results.
const COPILOT_DOCKED_QUERY = '(min-width: 64rem)'

function matchesSearch(finding, query) {
  return [finding.transactionId, finding.rule, finding.description, finding.transaction.vendor].some(
    (value) => value?.toLowerCase().includes(query),
  )
}

function ResultsScreen({ results, copilot, onUploadAnother }) {
  const [activeTab, setActiveTab] = useState('all')
  const [search, setSearch] = useState('')
  const [ruleFilter, setRuleFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [selectedFinding, setSelectedFinding] = useState(null)
  const [isCopilotOpen, setIsCopilotOpen] = useState(false)
  const closeModal = useCallback(() => setSelectedFinding(null), [])

  // Opened from a copilot reference. Below lg the panel is a drawer that would
  // cover the modal, so close it; the conversation is kept.
  function openFindingFromCopilot(finding) {
    setSelectedFinding(finding)
    if (!window.matchMedia(COPILOT_DOCKED_QUERY).matches) setIsCopilotOpen(false)
  }

  const { findings } = results
  const totals = countBySeverity(findings)
  const ruleOptions = [...new Set(findings.map((finding) => finding.rule))].sort()

  // Search and rule filter apply first so the tab counts reflect them.
  const query = search.trim().toLowerCase()
  const filtered = findings.filter(
    (finding) =>
      (ruleFilter === 'all' || finding.rule === ruleFilter) && (!query || matchesSearch(finding, query)),
  )
  const filteredCounts = countBySeverity(filtered)
  const tabs = [
    { id: 'all', label: 'All Findings', count: filtered.length },
    ...SEVERITIES.map((severity) => ({
      id: severity,
      label: SEVERITY_META[severity].label,
      count: filteredCounts[severity],
    })),
  ]

  const visible = activeTab === 'all' ? filtered : filtered.filter((f) => f.severity === activeTab)
  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const pageRows = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  return (
    <div className="lg:flex lg:items-start lg:gap-6">
      <div className="min-w-0 flex-1 space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Audit Results</h1>
            <p className="mt-1 text-sm text-gray-500">
              Completed {formatDateTime(results.completedAt)}
              {results.fileName && <> · {results.fileName}</>}
            </p>
          </div>
          <CopilotToggleButton isOpen={isCopilotOpen} onToggle={() => setIsCopilotOpen((open) => !open)} />
        </header>

        {findings.length === 0 ? (
          <StatusPanel
            tone="success"
            title="No issues found"
            message="Every transaction passed all six audit checks. There's nothing to review for this file."
          >
            <button
              type="button"
              onClick={onUploadAnother}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Upload another file
            </button>
          </StatusPanel>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {SEVERITIES.map((severity) => (
                <SummaryCard
                  key={severity}
                  label={SEVERITY_META[severity].label}
                  value={totals[severity]}
                  labelClass={SEVERITY_META[severity].textClass}
                  dotClass={SEVERITY_META[severity].dotClass}
                />
              ))}
              <SummaryCard
                label="Total Findings"
                value={findings.length}
                labelClass="text-gray-600"
                dotClass="bg-gray-400"
              />
            </div>

            <SeverityTabs
              tabs={tabs}
              activeTab={activeTab}
              onChange={(tabId) => {
                setActiveTab(tabId)
                setPage(1)
              }}
            />

            <FindingsToolbar
              search={search}
              onSearchChange={(value) => {
                setSearch(value)
                setPage(1)
              }}
              ruleFilter={ruleFilter}
              onRuleFilterChange={(value) => {
                setRuleFilter(value)
                setPage(1)
              }}
              ruleOptions={ruleOptions}
            />

            <FindingsTable findings={pageRows} onSelect={setSelectedFinding} />

            <Pagination
              page={currentPage}
              pageCount={pageCount}
              pageSize={PAGE_SIZE}
              totalItems={visible.length}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      <CopilotPanel
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
        auditId={results.auditId}
        findings={findings}
        activeFinding={selectedFinding}
        onOpenFinding={openFindingFromCopilot}
        onRunAudit={onUploadAnother}
        conversation={copilot}
      />

      {selectedFinding && (
        <FindingDetailsModal finding={selectedFinding} onClose={closeModal} besideCopilot={isCopilotOpen} />
      )}
    </div>
  )
}

export default ResultsScreen
