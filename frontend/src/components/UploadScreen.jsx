import { useState } from 'react'
import { validateUploadFile } from '../utils/fileValidation.js'
import Alert from './Alert.jsx'
import DropZone from './DropZone.jsx'
import FileFormatPanel from './FileFormatPanel.jsx'

function UploadScreen({ onFileSelected }) {
  const [fileError, setFileError] = useState(null)

  function handleFile(file) {
    const error = validateUploadFile(file)
    setFileError(error)
    if (!error) onFileSelected(file)
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold text-gray-900">Upload Financial Data</h1>
        <p className="mt-1 text-sm text-gray-500">
          Upload your spreadsheet to run an automated audit.
        </p>
      </header>
      <div className="space-y-4">
        <DropZone onFileSelected={handleFile} hasError={Boolean(fileError)} />
        {fileError && (
          <Alert
            title={fileError.title}
            message={fileError.message}
            onDismiss={() => setFileError(null)}
          />
        )}
      </div>
      <FileFormatPanel />
    </div>
  )
}

export default UploadScreen
