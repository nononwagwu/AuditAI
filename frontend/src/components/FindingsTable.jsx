import { formatCurrency } from '../utils/format.js'
import SeverityPill from './SeverityPill.jsx'

function FindingsTable({ findings, onSelect }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
          <tr>
            <th className="px-4 py-3 font-medium">Transaction ID</th>
            <th className="px-4 py-3 font-medium">Rule</th>
            <th className="px-4 py-3 font-medium">Severity</th>
            <th className="px-4 py-3 text-right font-medium">Amount</th>
            <th className="px-4 py-3 font-medium">Description</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {findings.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-4 py-10 text-center text-gray-500">
                No findings match your filters.
              </td>
            </tr>
          ) : (
            findings.map((finding) => (
              <tr
                key={finding.id}
                tabIndex={0}
                onClick={() => onSelect(finding)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    onSelect(finding)
                  }
                }}
                className="cursor-pointer hover:bg-gray-50 focus:bg-blue-50 focus:outline-none"
              >
                <td className="whitespace-nowrap px-4 py-3 font-medium text-gray-900">
                  {finding.transactionId}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-gray-700">{finding.rule}</td>
                <td className="px-4 py-3">
                  <SeverityPill severity={finding.severity} />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-gray-900">
                  {formatCurrency(finding.amount)}
                </td>
                <td className="min-w-64 px-4 py-3 text-gray-600">{finding.description}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

export default FindingsTable
