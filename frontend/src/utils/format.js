const currencyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const dateFormatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })
const dateTimeFormatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' })

export const EMPTY_VALUE = '—'

export function formatCurrency(amount) {
  return amount == null ? EMPTY_VALUE : currencyFormatter.format(amount)
}

// Spreadsheet dates arrive as 'YYYY-MM-DD'; build a local date so the day never shifts by timezone.
export function formatDate(isoDate) {
  if (!isoDate) return EMPTY_VALUE
  const [year, month, day] = isoDate.split('-').map(Number)
  return dateFormatter.format(new Date(year, month - 1, day))
}

export function formatDateTime(isoTimestamp) {
  return isoTimestamp ? dateTimeFormatter.format(new Date(isoTimestamp)) : EMPTY_VALUE
}

export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
