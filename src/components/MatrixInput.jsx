// Allows empty, leading minus, and valid decimal numbers (e.g. "", "-", "1", "-1.5", "0.")
const isValidPartial = (val) => /^-?\d*\.?\d*$/.test(val)

const MatrixInput = ({ rows, cols, values, onChange, label, readOnly = false, highlight = false }) => {
  const maxLen = Math.max(...values.flat().map(v => String(v).length), 1)

  const cellSize =
    maxLen <= 3
      ? (cols <= 2 ? 'w-12 h-12 text-sm' : cols === 3 ? 'w-10 h-10 text-sm' : 'w-8 h-8 text-xs')
      : maxLen <= 5
      ? (cols <= 2 ? 'w-16 h-10 text-xs' : cols === 3 ? 'w-14 h-10 text-xs' : 'w-10 h-8 text-xs')
      : maxLen <= 7
      ? (cols <= 3 ? 'w-20 h-10 text-xs' : 'w-16 h-9 text-xs')
      : (cols <= 3 ? 'w-24 h-10 text-xs' : 'w-20 h-9 text-xs')

  const handleChange = (e, i, j) => {
    const val = e.target.value
    if (isValidPartial(val)) onChange?.(i, j, val)
  }

  return (
    <div className="flex flex-col items-center">
      {label && (
        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-2">
          {label}
        </span>
      )}
      <div
        className={`border-l-[3px] border-r-[3px] px-2 py-2 flex flex-col gap-1 ${
          highlight
            ? 'border-green-400 dark:border-green-500'
            : 'border-gray-400 dark:border-gray-500'
        }`}
      >
        {values.map((row, i) => (
          <div key={i} className="flex gap-1">
            {row.map((val, j) => (
              <input
                key={j}
                type="text"
                inputMode="decimal"
                value={val}
                readOnly={readOnly}
                onFocus={(e) => e.target.select()}
                onClick={(e) => e.target.select()}
                onChange={(e) => handleChange(e, i, j)}
                className={`${cellSize} text-center font-mono rounded border transition-colors ${
                  highlight
                    ? 'border-green-200 dark:border-green-700/50 text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/20 font-semibold cursor-default'
                    : readOnly
                    ? 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 cursor-default'
                    : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary/20 dark:focus:ring-green-500/20'
                }`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export default MatrixInput
