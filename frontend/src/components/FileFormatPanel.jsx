import { useState } from 'react'
import { FILE_FORMAT_SHEETS } from '../data/fileFormat.js'

function FileFormatPanel() {
  const [activeSheetId, setActiveSheetId] = useState(FILE_FORMAT_SHEETS[0].id)
  const activeSheet = FILE_FORMAT_SHEETS.find((sheet) => sheet.id === activeSheetId)

  return (
    <section className="rounded-xl border border-gray-200">
      <div className="px-6 pt-5">
        <h2 className="text-base font-semibold text-gray-900">Expected File Format</h2>
        <div role="tablist" className="mt-4 flex gap-6 border-b border-gray-200">
          {FILE_FORMAT_SHEETS.map((sheet) => {
            const isActive = sheet.id === activeSheetId
            return (
              <button
                key={sheet.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveSheetId(sheet.id)}
                className={`-mb-px border-b-2 pb-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {sheet.label}
              </button>
            )
          })}
        </div>
      </div>

      <div role="tabpanel" className="overflow-x-auto px-6 pb-5">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
              <th className="w-1/3 py-3 font-medium">Required Columns</th>
              <th className="py-3 font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {activeSheet.columns.map((column) => (
              <tr key={column.name}>
                <td className="py-3 font-medium text-gray-900">{column.name}</td>
                <td className="py-3 text-gray-600">
                  {column.description}
                  {column.optional && (
                    <span className="ml-2 rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">
                      Optional
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default FileFormatPanel
