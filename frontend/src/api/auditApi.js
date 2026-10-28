import {
  MOCK_AUDIT_RESPONSE,
  MOCK_CLEAN_AUDIT_RESPONSE,
  MOCK_FAILED_AUDIT_RESPONSE,
} from '../data/mockFindings.js'

// This is the only file that knows the backend's response shape. Components
// consume the normalized object returned by fetchAuditResults():
//
// {
//   auditId,                                 // passed to the copilot; null if the backend omits it
//   fileName, completedAt,                   // completedAt: ISO string
//   findings: [{
//     id, transactionId, rule, ruleExplanation,
//     severity,                              // 'high' | 'medium' | 'low'
//     description,                           // one-line summary
//     amount,                                // number
//     transaction: { id, date, vendor, amount, category,
//                    approvalStatus, receipt, notes },  // null when blank
//   }],
// }
//
// When the audit fails, fetchAuditResults() rejects with an Error whose
// message is safe to show the user.
//
// To switch to the real API: replace the mock lookup in fetchAuditResults with
// a fetch() call, and update normalizeAuditResponse if the JSON differs.

// Mock only: add ?mock=findings, ?mock=clean or ?mock=failed to the URL to
// preview those states without the backend running.
const MOCK_SCENARIOS = {
  findings: MOCK_AUDIT_RESPONSE,
  clean: MOCK_CLEAN_AUDIT_RESPONSE,
  failed: MOCK_FAILED_AUDIT_RESPONSE,
}

// Mock only: the copilot mock (copilotApi.js) answers from the audits loaded
// here. Remove together with that mock.
const loadedAudits = new Map()

export function getLoadedAudit(auditId) {
  return loadedAudits.get(auditId) ?? null
}

export async function fetchAuditResults(file) {
  const results = await requestAuditResults(file)
  if (results.auditId) loadedAudits.set(results.auditId, results)
  return results
}

async function requestAuditResults(file) {
  const scenario = new URLSearchParams(window.location.search).get('mock')

  if (MOCK_SCENARIOS[scenario]) {
    return normalizeAuditResponse(MOCK_SCENARIOS[scenario])
  }

  if (!file) {
    throw new Error('Please select an Excel file to audit.')
  }

  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch('http://localhost:8000/audit/upload', {
    method: 'POST',
    body: formData,
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || 'The audit could not be completed.')
  }

  return normalizeAuditResponse(data, file.name)
}



  
function normalizeAuditResponse(raw, fileName = null) {
  if (raw.status === 'failed') {
    throw new Error(raw.error?.message ?? 'The audit could not be completed.')
  }

  // Handle the real FastAPI backend response.
  if (raw.total_transactions !== undefined) {
    return {
      auditId: raw.audit_id ?? null,
      fileName,
      completedAt: new Date().toISOString(),
      findings: (raw.findings ?? []).map((finding, index) => {
        const isBudgetFinding = finding.rule_id === 'BUDGET_CAP'
        const transactionId =
          finding.transaction_id ??
          (isBudgetFinding ? `Category: ${finding.category}` : 'Not specified')

        const amount = finding.amount ?? finding.total_spending ?? null

        return {
          id: `${finding.rule_id ?? 'FINDING'}-${index}`,
          transactionId,
          rule: finding.rule_name ?? finding.rule_id ?? 'Audit Finding',
          ruleExplanation: null,
          severity: String(finding.severity ?? 'medium').toLowerCase(),
          description: finding.message ?? 'No description provided.',
          amount,
          transaction: {
            id: transactionId,
            date: finding.date ?? null,
            vendor: finding.vendor ?? null,
            amount,
            category: finding.category ?? null,
            approvalStatus: finding.approval_status ?? null,
            receipt:
              finding.receipt_attached == null
                ? null
                : finding.receipt_attached
                  ? 'Attached'
                  : 'Missing',
            notes: isBudgetFinding
              ? `Total spending: ${finding.total_spending}; Budget cap: ${finding.budget_cap}; Over budget by: ${finding.over_budget_by}`
              : finding.details ?? null,
          },
        }
      }),
    }
  }

  // Keep the existing mock response format working.
  const rulesById = Object.fromEntries(
    (raw.rules ?? []).map((rule) => [rule.rule_id, rule]),
  )

  return {
    auditId: raw.audit_id,
    fileName: raw.file_name,
    completedAt: raw.completed_at,
    findings: (raw.findings ?? []).map((finding, index) => {
      const rule = rulesById[finding.rule_id]
      const txn = finding.transaction ?? {}

      return {
        id: finding.finding_id ?? `${finding.rule_id}-${index}`,
        transactionId: txn.transaction_id ?? 'Not specified',
        rule: rule?.name ?? finding.rule_id,
        ruleExplanation: rule?.explanation ?? null,
        severity: String(finding.severity ?? 'medium').toLowerCase(),
        description: finding.message,
        amount: txn.amount ?? null,
        transaction: {
          id: txn.transaction_id ?? 'Not specified',
          date: txn.date ?? null,
          vendor: txn.vendor ?? null,
          amount: txn.amount ?? null,
          category: txn.category ?? null,
          approvalStatus: txn.approval_status ?? null,
          receipt: txn.receipt ?? null,
          notes: txn.notes ?? null,
        },
      }
    }),
  }
}

