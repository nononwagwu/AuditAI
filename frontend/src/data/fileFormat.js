// Expected spreadsheet layout shown on the Upload screen.
// TODO: confirm the Budget Summary columns with the backend once its parser exists.
export const FILE_FORMAT_SHEETS = [
  {
    id: 'transactions',
    label: 'Transactions Sheet',
    columns: [
      { name: 'Transaction ID', description: 'Unique identifier' },
      { name: 'Date', description: 'Transaction date' },
      { name: 'Vendor', description: 'Vendor name' },
      { name: 'Amount', description: 'Transaction amount' },
      { name: 'Category', description: 'Expense category' },
      { name: 'Receipt', description: 'Receipt status (Yes/No)' },
      { name: 'Approval Status', description: 'Approval status' },
      { name: 'Notes', description: 'Additional details', optional: true },
    ],
  },
  {
    id: 'budget',
    label: 'Budget Summary Sheet',
    columns: [
      { name: 'Category', description: 'Expense category (matches the Transactions sheet)' },
      { name: 'Budget Cap', description: 'Maximum approved spend for the category' },
    ],
  },
]
