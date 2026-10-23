import { useRef, useState } from 'react'

function DropZone({ onFileSelected, hasError = false }) {
  const inputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)

  function handleFile(file) {
    if (file) onFileSelected(file)
  }

  function handleDrop(event) {
    event.preventDefault()
    setIsDragging(false)
    handleFile(event.dataTransfer.files[0])
  }

  function handleInputChange(event) {
    handleFile(event.target.files[0])
    // Reset so picking the same file again still fires onChange.
    event.target.value = ''
  }

  return (
    <button
      type="button"
      onClick={() => inputRef.current?.click()}
      onDragOver={(event) => {
        event.preventDefault()
        setIsDragging(true)
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-14 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
        isDragging
          ? 'border-blue-500 bg-blue-50'
          : hasError
            ? 'border-red-300 bg-red-50/40 hover:border-red-400'
            : 'border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-blue-50/40'
      }`}
    >
      <span className="pointer-events-none flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-blue-600">
        <svg
          className="h-7 w-7"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 16V4m0 0L7 9m5-5 5 5M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
        </svg>
      </span>
      <span className="pointer-events-none mt-4 text-base font-medium text-gray-900">
        Drag and drop your file here
      </span>
      <span className="pointer-events-none mt-1 text-sm text-blue-600">or click to browse</span>
      <span className="pointer-events-none mt-3 text-xs text-gray-500">
        Supports .xlsx and .xls files (max 10MB)
      </span>
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={handleInputChange}
      />
    </button>
  )
}

export default DropZone
