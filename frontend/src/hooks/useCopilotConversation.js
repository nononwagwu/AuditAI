import { useCallback, useRef, useState } from 'react'
import { askCopilot } from '../api/copilotApi.js'

let nextMessageId = 0

// Copilot conversation state. Owned by App so it survives screen switches;
// call reset() when a new audit starts.
export function useCopilotConversation() {
  const [messages, setMessages] = useState([])
  const [isPending, setIsPending] = useState(false)
  // Bumped by reset() so a reply to a question from a previous audit is dropped.
  const generationRef = useRef(0)

  const reset = useCallback(() => {
    generationRef.current += 1
    setMessages([])
    setIsPending(false)
  }, [])

  const addMessage = useCallback((message) => {
    setMessages((current) => [...current, { id: nextMessageId++, ...message }])
  }, [])

  const requestAnswer = useCallback(
    async (auditId, question) => {
      const generation = generationRef.current
      const isCurrent = () => generationRef.current === generation

      setIsPending(true)
      try {
        const response = await askCopilot({ auditId, question })
        if (!isCurrent()) return
        addMessage({
          role: 'assistant',
          text: response.answer,
          referencedFindingIds: response.referencedFindingIds,
          insufficientEvidence: response.insufficientEvidence,
        })
      } catch (error) {
        // Keep the question on the error so it can be retried.
        if (isCurrent()) addMessage({ role: 'assistant', text: error.message, isError: true, question })
      } finally {
        if (isCurrent()) setIsPending(false)
      }
    },
    [addMessage],
  )

  const ask = useCallback(
    ({ auditId, question: rawQuestion }) => {
      const question = rawQuestion.trim()
      if (!question) return
      addMessage({ role: 'user', text: question })
      return requestAnswer(auditId, question)
    },
    [addMessage, requestAnswer],
  )

  // Replaces a failed reply with a fresh attempt at the same question.
  const retry = useCallback(
    ({ auditId, message }) => {
      setMessages((current) => current.filter((m) => m.id !== message.id))
      return requestAnswer(auditId, message.question)
    },
    [requestAnswer],
  )

  return { messages, isPending, ask, retry, reset }
}
