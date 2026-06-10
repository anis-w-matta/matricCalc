// Returns the maximum number of meaningful (non-trailing-zero) decimal places
// in any value in the input (number, number[], number[][], etc.)
export function maxMeaningfulDecimals(values, cap = 6) {
  if (values == null) return 0
  const nums = [values].flat(Infinity).filter(n => Number.isFinite(n) && n !== 0)
  let max = 0
  for (const n of nums) {
    const d = Math.abs(n).toFixed(cap).split('.')[1]?.replace(/0+$/, '').length ?? 0
    if (d > max) { max = d; if (max >= cap) return cap }
  }
  return max
}

const PrecisionSelector = ({ decimals, setDecimals, max }) => {
  if (max === 0) return null

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-gray-400 dark:text-gray-500 select-none">Decimals:</span>
      <div className="flex gap-1">
        {Array.from({ length: max + 1 }, (_, i) => i).map(d => (
          <button
            key={d}
            onClick={() => setDecimals(d)}
            className={`w-7 h-7 rounded text-xs font-semibold transition-colors ${
              d === decimals
                ? 'bg-primary dark:bg-green-600 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {d}
          </button>
        ))}
      </div>
    </div>
  )
}

export default PrecisionSelector
