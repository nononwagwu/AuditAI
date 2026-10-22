import {
  MOCK_AUDIT_RESPONSE,
  MOCK_CLEAN_AUDIT_RESPONSE,
  MOCK_FAILED_AUDIT_RESPONSE,
} from '../data/mockFindings.js'

// This is the only file that knows the backend's response shape. Components
// consume the normalized object returned by fetchAuditResults():
//
// {
//   auditId, fileName, completedAt,          // completedAt: ISO string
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

// Mock only: add ?mock=clean or ?mock=failed to the URL to preview those states.
const MOCK_SCENARIOS = {
  clean: MOCK_CLEAN_AUDIT_RESPONSE,
  failed: MOCK_FAILED_AUDIT_RESPONSE,
}

export async function fetchAuditResults() {
  const scenario = new URLSearchParams(window.location.search).get('mock')
  return normalizeAuditResponse(MOCK_SCENARIOS[scenario] ?? MOCK_AUDIT_RESPONSE)
}

function normalizeAuditResponse(raw) {
  if (raw.status === 'failed') {
    throw new Error(raw.error?.message ?? 'The audit could not be completed.')
  }

  const rulesById = Object.fromEntries(raw.rules.map((rule) => [rule.rule_id, rule]))

  return {
    auditId: raw.audit_id,
    fileName: raw.file_name,
    completedAt: raw.completed_at,
    findings: raw.findings.map((finding) => {
      const rule = rulesById[finding.rule_id]
      const txn = finding.transaction
      return {
        id: finding.finding_id,
        transactionId: txn.transaction_id,
        rule: rule?.name ?? finding.rule_id,
        ruleExplanation: rule?.explanation ?? null,
        severity: finding.severity.toLowerCase(),
        description: finding.message,
        amount: txn.amount,
        transaction: {
          id: txn.transaction_id,
          date: txn.date,
          vendor: txn.vendor,
          amount: txn.amount,
          category: txn.category,
          approvalStatus: txn.approval_status,
          receipt: txn.receipt,
          notes: txn.notes,
        },
      }
    }),
  }
}
