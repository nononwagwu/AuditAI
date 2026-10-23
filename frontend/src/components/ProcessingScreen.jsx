import { useEffect, useState } from 'react'
import AuditChecksTip from './AuditChecksTip.jsx'
import ProcessingChecklist from './ProcessingChecklist.jsx'
import ProgressRing from './ProgressRing.jsx'

const STEPS = [
  'Uploading file',
  'Parsing spreadsheet',
  'Validating data',
  'Running audit rules',
  'Generating results',
  'Finalizing report',
]

// Mock timing until the backend reports real progress.
const STEP_DURATION_MS = 1200
const TICK_MS = 100
const TOTAL_MS = STEPS.length * STEP_DURATION_MS
const COMPLETE_DELAY_MS = 600

function ProcessingScreen({ fileName, onComplete }) {
  const [elapsedMs, setElapsedMs] = useState(0)
  const isDone = elapsedMs >= TOTAL_MS

  useEffect(() => {
    if (isDone) return
    const id = setInterval(() => {
      setElapsedMs((ms) => Math.min(ms + TICK_MS, TOTAL_MS))
    }, TICK_MS)
    return () => clearInterval(id)
  }, [isDone])

  useEffect(() => {
    if (!isDone) return
    const id = setTimeout(onComplete, COMPLETE_DELAY_MS)
    return () => clearTimeout(id)
  }, [isDone, onComplete])

  const percent = Math.round((elapsedMs / TOTAL_MS) * 100)
  const currentStepIndex = Math.floor(elapsedMs / STEP_DURATION_MS)

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold text-gray-900">Running Audit...</h1>
        <p className="mt-1 text-sm text-gray-500">
          We&apos;re analyzing your financial data. This may take a few moments.
        </p>
        {fileName && <p className="mt-2 text-sm text-gray-700">File: {fileName}</p>}
      </header>

      <section className="flex flex-col items-center gap-10 rounded-xl border border-gray-200 p-8 md:flex-row md:justify-center md:gap-16">
        <ProgressRing percent={percent} />
        <ProcessingChecklist steps={STEPS} currentStepIndex={currentStepIndex} />
      </section>

      <AuditChecksTip />
    </div>
  )
}

export default ProcessingScreen
