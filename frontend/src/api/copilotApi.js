import { formatCurrency } from '../utils/format.js'
import { getLoadedAudit } from './auditApi.js'

// This is the only file that knows the copilot's request and response shape.
// Components call askCopilot({ auditId, question }), which resolves to:
//
// {
//   answer,                 // plain text, may contain line breaks
//   referencedFindingIds,   // ids matching findings[].id from fetchAuditResults()
//   insufficientEvidence,   // true when the audit data can't support an answer
// }
//
// It rejects with an Error whose message is safe to show the user.
//
// Proposed contract (not final):
//   POST /audit/copilot  { audit_id, question }
//   -> { answer, referenced_findings, insufficient_evidence }

const COPILOT_URL = 'http://localhost:8000/audit/copilot'

// Mock only: set to false once the backend serves POST /audit/copilot.
const USE_MOCK_COPILOT = true

export async function askCopilot({ auditId, question }) {
  const request = { audit_id: auditId, question }
  const raw = USE_MOCK_COPILOT ? await mockCopilotResponder(request) : await postCopilotQuestion(request)
  return normalizeCopilotResponse(raw)
}

async function postCopilotQuestion(request) {
  const response = await fetch(COPILOT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.detail || 'The copilot could not answer right now.')
  }

  return data
}

function normalizeCopilotResponse(raw) {
  return {
    answer: raw.answer ?? '',
    referencedFindingIds: raw.referenced_findings ?? [],
    insufficientEvidence: Boolean(raw.insufficient_evidence),
  }
}

// ---------------------------------------------------------------------------
// Mock only: everything below is removed when USE_MOCK_COPILOT goes away.
//
// It answers from the findings the app already loaded (via getLoadedAudit) by
// routing on keywords and quoting those findings back. It never decides what
// is or isn't a finding; that stays with the backend.
//
// URL switches: ?copilot=error makes every question fail; ?copilot=stale adds
// an id that matches no loaded finding to replies that reference findings.
// ---------------------------------------------------------------------------

const MOCK_DELAY_RANGE_MS = [900, 1800]

const MOCK_TOPICS = [
  { question: /duplicate/, finding: /duplicate/i, label: 'possible duplicate transaction' },
  { question: /budget|over.?spend/, finding: /budget/i, label: 'budget-cap', listCategories: true },
  { question: /receipt/, finding: /receipt/i, label: 'missing-receipt' },
  { question: /approv/, finding: /approv/i, label: 'approval' },
  { question: /restricted|vendor/, finding: /restricted/i, label: 'restricted-vendor' },
  { question: /missing|blank|incomplete/, finding: /missing required|blank/i, label: 'missing-data' },
]

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function mockReply(answer, findings = [], insufficientEvidence = false) {
  return {
    answer,
    referenced_findings: findings.map((finding) => finding.id),
    insufficient_evidence: insufficientEvidence,
  }
}

function bulletLine(finding) {
  return `• ${finding.transactionId} — ${finding.rule}: ${finding.description}`
}

async function mockCopilotResponder({ audit_id, question }) {
  const [minDelay, maxDelay] = MOCK_DELAY_RANGE_MS
  await sleep(minDelay + Math.random() * (maxDelay - minDelay))

  const mode = new URLSearchParams(window.location.search).get('copilot')
  if (mode === 'error') {
    throw new Error('The copilot service is unavailable right now. Please try again.')
  }

  const audit = getLoadedAudit(audit_id)
  if (!audit) {
    throw new Error('This audit could not be found. Run the audit again and retry.')
  }

  const reply = buildMockReply(audit.findings, question.toLowerCase())
  // ?copilot=stale: also reference a finding id that isn't in the loaded results.
  if (mode === 'stale' && reply.referenced_findings.length > 0) {
    reply.referenced_findings.push('F-999')
  }
  return reply
}

function buildMockReply(findings, q) {

  const forTransaction = findings.filter(
    (finding) => finding.transactionId && q.includes(finding.transactionId.toLowerCase()),
  )
  if (forTransaction.length > 0) {
    const explanations = forTransaction.map((finding) =>
      [
        `${finding.transactionId} was flagged by "${finding.rule}" (${finding.severity} risk). ${finding.description}`,
        finding.ruleExplanation,
      ]
        .filter(Boolean)
        .join('\n\n'),
    )
    return mockReply(explanations.join('\n\n'), forTransaction)
  }

  if (/\b(this|that|the) transaction\b/.test(q)) {
    const example = findings[0]?.transactionId
    return mockReply(
      `I can't tell which transaction you mean from the question alone.${
        example ? ` Ask about a specific transaction ID, for example "Why was ${example} flagged?"` : ''
      }`,
      [],
      true,
    )
  }

  if (/attention|first|priorit|urgent|important/.test(q)) {
    if (findings.length === 0) return mockReply('This audit has no findings, so nothing needs attention.')
    const severity = ['high', 'medium', 'low'].find((level) =>
      findings.some((finding) => finding.severity === level),
    )
    const top = findings
      .filter((finding) => finding.severity === severity)
      .sort((a, b) => (b.amount ?? 0) - (a.amount ?? 0))
    return mockReply(
      `Start with the ${top.length} ${severity}-risk finding${top.length === 1 ? '' : 's'}, largest amount first:\n${top
        .map((finding) => `${bulletLine(finding)} (${formatCurrency(finding.amount)})`)
        .join('\n')}`,
      top,
    )
  }

  const topic = MOCK_TOPICS.find((candidate) => candidate.question.test(q))
  if (topic) {
    const matches = findings.filter((finding) => topic.finding.test(`${finding.rule} ${finding.description}`))
    if (matches.length === 0) return mockReply(`This audit has no ${topic.label} findings.`)

    const categories = [...new Set(matches.map((finding) => finding.transaction.category).filter(Boolean))]
    const lead = `I found ${matches.length} ${topic.label} finding${matches.length === 1 ? '' : 's'}${
      topic.listCategories && categories.length > 0 ? `, covering ${categories.join(', ')}` : ''
    }:`
    return mockReply(`${lead}\n${matches.map(bulletLine).join('\n')}`, matches)
  }

  return mockReply(
    "I couldn't find evidence in this audit's findings to answer that. Try asking about a transaction ID, a rule such as duplicates or missing receipts, or which findings to review first.",
    [],
    true,
  )
}
