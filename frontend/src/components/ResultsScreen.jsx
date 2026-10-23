import { useCallback, useState } from 'react'
import { formatDateTime } from '../utils/format.js'
import { countBySeverity, SEVERITIES, SEVERITY_META } from '../utils/severity.js'
import FindingDetailsModal from './FindingDetailsModal.jsx'
import FindingsTable from './FindingsTable.jsx'
import FindingsToolbar from './FindingsToolbar.jsx'
import Pagination from './Pagination.jsx'
import SeverityTabs from './SeverityTabs.jsx'
import StatusPanel from './StatusPanel.jsx'
import SummaryCard from './SummaryCard.jsx'

const PAGE_SIZE = 5

function matchesSearch(finding, query) {
  return [finding.transactionId, finding.rule, finding.description, finding.transaction.vendor].some(
    (value) => value?.toLowerCase().includes(query),
  )
}

function ResultsScreen({ results, onUploadAnother }) {
  const [activeTab, setActiveTab] = useState('all')
  const [search, setSearch] = useState('')
  const [ruleFilter, setRuleFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [selectedFinding, setSelectedFinding] = useState(null)
  const closeModal = useCallback(() => setSelectedFinding(null), [])

  const { findings } = results
  const header = (
    <header>
      <h1 className="text-2xl font-semibold text-gray-900">Audit Results</h1>
      <p className="mt-1 text-sm text-gray-500">
        Completed {formatDateTime(results.completedAt)}
        {results.fileName && <> · {results.fileName}</>}
      </p>
    </header>
  )

  if (findings.length === 0) {
    return (
      <div className="space-y-8">
        {header}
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
      </div>
    )
  }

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
    <div className="space-y-6">
      {header}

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

      {selectedFinding && <FindingDetailsModal finding={selectedFinding} onClose={closeModal} />}
    </div>
  )
}

export default ResultsScreen
