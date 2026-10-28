import { useCallback, useState } from 'react'
import { fetchAuditResults } from './api/auditApi.js'
import AuditFailedScreen from './components/AuditFailedScreen.jsx'
import NoResultsScreen from './components/NoResultsScreen.jsx'
import PlaceholderScreen from './components/PlaceholderScreen.jsx'
import ProcessingScreen from './components/ProcessingScreen.jsx'
import ResultsScreen from './components/ResultsScreen.jsx'
import Sidebar from './components/Sidebar.jsx'
import UploadScreen from './components/UploadScreen.jsx'
import { useCopilotConversation } from './hooks/useCopilotConversation.js'

const SCREEN_TITLES = {
  upload: 'Upload',
  results: 'Results',
  history: 'History',
  settings: 'Settings',
}

// Screens without a nav item of their own highlight Upload, the flow they belong to.
const UPLOAD_FLOW_SCREENS = ['processing', 'failed']

function App() {
  const [activeScreen, setActiveScreen] = useState('upload')
  const [uploadedFile, setUploadedFile] = useState(null)
  const [auditResults, setAuditResults] = useState(null)
  const [auditError, setAuditError] = useState(null)
  const copilot = useCopilotConversation()

  function handleFileSelected(file) {
    setUploadedFile(file)
    setAuditError(null)
    copilot.reset()
    setActiveScreen('processing')
  }

  const handleAuditComplete = useCallback(async () => {
    try {
      const results = await fetchAuditResults(uploadedFile)
      setAuditResults(results)
      setActiveScreen('results')
    } catch (error) {
      setAuditResults(null)
      setAuditError(error.message)
      setActiveScreen('failed')
    }
  }, [uploadedFile])

  function renderScreen() {
    switch (activeScreen) {
      case 'upload':
        return <UploadScreen onFileSelected={handleFileSelected} />
      case 'processing':
        return <ProcessingScreen fileName={uploadedFile?.name} onComplete={handleAuditComplete} />
      case 'failed':
        return (
          <AuditFailedScreen
            fileName={uploadedFile?.name}
            errorMessage={auditError}
            onRetry={() => setActiveScreen('processing')}
            onUploadNew={() => setActiveScreen('upload')}
          />
        )
      case 'results':
        return auditResults ? (
          <ResultsScreen
            results={auditResults}
            copilot={copilot}
            onUploadAnother={() => setActiveScreen('upload')}
          />
        ) : (
          <NoResultsScreen copilot={copilot} onUpload={() => setActiveScreen('upload')} />
        )
      default:
        return <PlaceholderScreen title={SCREEN_TITLES[activeScreen]} />
    }
  }

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900">
      <Sidebar
        activeScreen={UPLOAD_FLOW_SCREENS.includes(activeScreen) ? 'upload' : activeScreen}
        onNavigate={setActiveScreen}
      />
      <main className="flex-1 overflow-y-auto p-8">
        <div className="mx-auto min-h-full max-w-6xl rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
          {renderScreen()}
        </div>
      </main>
    </div>
  )
}

export default App
