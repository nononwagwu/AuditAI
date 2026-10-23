import StepIcon from './StepIcon.jsx'

function ProcessingChecklist({ steps, currentStepIndex }) {
  return (
    <ol className="space-y-4">
      {steps.map((step, index) => {
        const status =
          index < currentStepIndex ? 'done' : index === currentStepIndex ? 'current' : 'pending'
        return (
          <li key={step} className="flex items-center gap-3">
            <StepIcon status={status} />
            <span
              className={`text-sm ${
                status === 'pending'
                  ? 'text-gray-400'
                  : status === 'current'
                    ? 'font-medium text-gray-900'
                    : 'text-gray-700'
              }`}
            >
              {step}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export default ProcessingChecklist
