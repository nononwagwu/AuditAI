import { useEffect, useRef, useState } from 'react'
import CopilotComposer from './CopilotComposer.jsx'
import CopilotMessage from './CopilotMessage.jsx'
import CopilotNoAuditPrompt from './CopilotNoAuditPrompt.jsx'
import CopilotSuggestions from './CopilotSuggestions.jsx'
import CopilotTypingIndicator from './CopilotTypingIndicator.jsx'

// Hidden rather than unmounted when closed. The conversation itself lives in
// App (useCopilotConversation) so it also survives screen switches.
// Drawer on small screens; a sticky column beside the results on large ones.
// z-[60] keeps it above the details modal (z-50) so it stays usable alongside it.
function CopilotPanel({
  isOpen,
  onClose,
  auditId,
  findings,
  activeFinding,
  onOpenFinding,
  onRunAudit,
  conversation,
}) {
  const { messages, isPending, ask, retry } = conversation
  const hasAudit = Boolean(auditId)
  const [draft, setDraft] = useState('')
  const listRef = useRef(null)
  const findingsById = new Map(findings.map((finding) => [finding.id, finding]))

  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [messages, isPending, isOpen])

  function askQuestion(question) {
    if (!isPending) ask({ auditId, question })
  }

  function sendDraft() {
    askQuestion(draft)
    setDraft('')
  }

  return (
    <aside
      aria-label="Audit Copilot"
      // The details modal closes on Escape via a document listener. React handles
      // events at the root, below document, so stopping propagation here keeps
      // Escape inside the panel from closing the modal.
      onKeyDown={(event) => {
        if (event.key === 'Escape') event.stopPropagation()
      }}
      className={`${isOpen ? 'flex' : 'hidden'} fixed bottom-0 left-0 right-0 top-0 z-[60] flex-col bg-white shadow-xl sm:left-auto sm:w-96 sm:border-l sm:border-gray-200 lg:sticky lg:bottom-auto lg:left-auto lg:right-auto lg:top-0 lg:h-[calc(100vh-8rem)] lg:shrink-0 lg:rounded-xl lg:border lg:shadow-sm`}
    >
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">Audit Copilot</h2>
          <p className="text-xs text-gray-500">Answers come from your audit findings</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close copilot"
          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      {hasAudit ? (
        <>
          <div ref={listRef} className="flex flex-1 flex-col gap-3 overflow-y-auto p-4" aria-live="polite">
            {messages.length === 0 && !isPending ? (
              <CopilotSuggestions activeFinding={activeFinding} onAsk={askQuestion} disabled={isPending} />
            ) : (
              messages.map((message) => (
                <CopilotMessage
                  key={message.id}
                  message={message}
                  findingsById={findingsById}
                  onOpenFinding={onOpenFinding}
                  onRetry={(failed) => {
                    if (!isPending) retry({ auditId, message: failed })
                  }}
                  retryDisabled={isPending}
                />
              ))
            )}
            {isPending && <CopilotTypingIndicator />}
          </div>

          <CopilotComposer
            value={draft}
            onChange={setDraft}
            onSubmit={sendDraft}
            canSubmit={draft.trim().length > 0 && !isPending}
          />
        </>
      ) : (
        <CopilotNoAuditPrompt onRunAudit={onRunAudit} />
      )}
    </aside>
  )
}

export default CopilotPanel
