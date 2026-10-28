import { formatFileSize } from './format.js'

// Upload checks only (file type and size). Audit rules run on the backend.
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024
// Matches what the backend's /audit/upload accepts.
const ALLOWED_EXTENSIONS = ['.xlsx']

// Returns null when the file is acceptable, otherwise { title, message } for display.
export function validateUploadFile(file) {
  const name = file.name.toLowerCase()
  if (!ALLOWED_EXTENSIONS.some((extension) => name.endsWith(extension))) {
    return {
      title: 'Unsupported file type',
      message: `"${file.name}" isn't a supported file. Upload an Excel spreadsheet (.xlsx).`,
    }
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      title: 'File too large',
      message: `"${file.name}" is ${formatFileSize(file.size)}. The maximum file size is 10MB.`,
    }
  }

  return null
}
