function Pagination({ page, pageCount, pageSize, totalItems, onPageChange }) {
  if (totalItems === 0) return null

  const firstItem = (page - 1) * pageSize + 1
  const lastItem = Math.min(page * pageSize, totalItems)
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1)
  const navButtonClass =
    'rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <nav
      aria-label="Findings pagination"
      className="flex flex-col items-center justify-between gap-3 sm:flex-row"
    >
      <p className="text-sm text-gray-500">
        Showing <span className="font-medium text-gray-700">{firstItem}</span>–
        <span className="font-medium text-gray-700">{lastItem}</span> of{' '}
        <span className="font-medium text-gray-700">{totalItems}</span>
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          className={navButtonClass}
        >
          Previous
        </button>
        {pages.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            onClick={() => onPageChange(pageNumber)}
            aria-current={pageNumber === page ? 'page' : undefined}
            className={`h-8 min-w-8 rounded-lg px-2 text-sm tabular-nums ${
              pageNumber === page
                ? 'bg-blue-600 font-medium text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            {pageNumber}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page === pageCount}
          className={navButtonClass}
        >
          Next
        </button>
      </div>
    </nav>
  )
}

export default Pagination
