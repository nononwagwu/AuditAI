export const SEVERITIES = ['high', 'medium', 'low']

export const SEVERITY_META = {
  high: {
    label: 'High Risk',
    shortLabel: 'High',
    textClass: 'text-red-600',
    dotClass: 'bg-red-500',
    pillClass: 'bg-red-50 text-red-700 ring-red-600/20',
  },
  medium: {
    label: 'Medium Risk',
    shortLabel: 'Medium',
    textClass: 'text-amber-600',
    dotClass: 'bg-amber-500',
    pillClass: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  },
  low: {
    label: 'Low Risk',
    shortLabel: 'Low',
    textClass: 'text-blue-600',
    dotClass: 'bg-blue-500',
    pillClass: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  },
}

export function countBySeverity(findings) {
  const counts = { high: 0, medium: 0, low: 0 }
  for (const finding of findings) {
    if (finding.severity in counts) counts[finding.severity] += 1
  }
  return counts
}
