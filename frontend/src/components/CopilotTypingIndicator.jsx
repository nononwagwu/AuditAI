function CopilotTypingIndicator() {
  return (
    <div className="flex justify-start" role="status">
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-gray-200 bg-gray-50 px-4 py-3.5">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400"
            style={{ animationDelay: `${delay}ms` }}
            aria-hidden="true"
          />
        ))}
        <span className="sr-only">Copilot is thinking</span>
      </div>
    </div>
  )
}

export default CopilotTypingIndicator
