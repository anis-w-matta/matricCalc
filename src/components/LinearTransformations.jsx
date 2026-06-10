import { useState } from 'react'
import MatrixInput from './MatrixInput'
import PrecisionSelector, { maxMeaningfulDecimals } from './PrecisionSelector'
import { computeKernelImage } from '../utils/matrixMath'

const makeMatrix = (r, c, fill = '0') =>
  Array.from({ length: r }, () => Array(c).fill(fill))

const DEFAULTS = {
  '2x2': [['1','2'],['2','4']],
  '3x3': [['1','2','3'],['4','5','6'],['7','8','9']],
  '2x3': [['1','2','3'],['4','5','6']],
  '3x2': [['1','2'],['3','4'],['5','6']],
  '2x4': [['1','2','0','1'],['0','1','2','1']],
  '4x3': [['1','2','1'],['2','4','2'],['0','1','3'],['1','3','4']],
}

const toNumbers = (m) => m.map(row => row.map(cell => parseFloat(cell) || 0))

const VectorCol = ({ vec, index, colorCls, borderCls }) => (
  <div className="flex flex-col items-center gap-1">
    <span className="text-[10px] text-gray-400 dark:text-gray-500">v{index + 1}</span>
    <div className={`border-l-2 border-r-2 ${borderCls} px-2 py-1.5 flex flex-col gap-0.5`}>
      {vec.map((v, k) => (
        <span key={k} className={`font-mono text-xs text-center whitespace-nowrap ${colorCls}`}>{v}</span>
      ))}
    </div>
  </div>
)

const LinearTransformations = ({ decimals, setDecimals }) => {
  const [rows, setRows] = useState(2)
  const [cols, setCols] = useState(3)
  const [matrix, setMatrix] = useState(DEFAULTS['2x3'])

  const handleDimChange = (r, c) => {
    const newRows = Math.max(1, Math.min(15, r))
    const newCols = Math.max(1, Math.min(15, c))
    setRows(newRows)
    setCols(newCols)
    const key = `${newRows}x${newCols}`
    setMatrix(DEFAULTS[key] ?? makeMatrix(newRows, newCols, '0'))
  }

  const updateCell = (i, j, val) => {
    const copy = matrix.map((row) => [...row])
    copy[i][j] = val
    setMatrix(copy)
  }

  const result = computeKernelImage(toNumbers(matrix))

  const fmt = (n) => isNaN(n) ? '0' : parseFloat(n.toFixed(decimals)).toString()
  const maxPrec = maxMeaningfulDecimals([...result.kernel.flat(), ...result.image.flat()])

  return (
    <section
      id="linear-transformations"
      className="dot-bg px-4 sm:px-12 lg:px-24 xl:px-40 py-20 bg-white dark:bg-gray-950 transition-colors"
    >
      <div className="mb-10">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Linear <span className="text-primary dark:text-green-400">Transformations</span>
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xl">
          Analyze kernel, image, rank, and nullity for any m&thinsp;×&thinsp;n matrix.
        </p>
      </div>

      {/* Size Selector */}
      <div className="flex flex-wrap items-center gap-3 mb-8">
        <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">Matrix size:</span>
        <div className="flex items-center gap-2">
          <input
            key={`r${rows}`}
            type="text"
            inputMode="numeric"
            defaultValue={rows}
            onFocus={(e) => e.target.select()}
            onClick={(e) => e.target.select()}
            onBlur={(e) => {
              const v = parseInt(e.target.value)
              if (!isNaN(v) && v >= 1) handleDimChange(v, cols)
              else e.target.value = String(rows)
            }}
            className="w-14 px-2 py-1.5 text-center text-sm font-semibold rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 dark:focus:ring-green-500/20"
          />
          <span className="text-sm text-gray-400 dark:text-gray-500">×</span>
          <input
            key={`c${cols}`}
            type="text"
            inputMode="numeric"
            defaultValue={cols}
            onFocus={(e) => e.target.select()}
            onClick={(e) => e.target.select()}
            onBlur={(e) => {
              const v = parseInt(e.target.value)
              if (!isNaN(v) && v >= 1) handleDimChange(rows, v)
              else e.target.value = String(cols)
            }}
            className="w-14 px-2 py-1.5 text-center text-sm font-semibold rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 dark:focus:ring-green-500/20"
          />
          <span className="text-xs text-gray-400 dark:text-gray-500">T : ℝ{cols} → ℝ{rows}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-6 items-start">
        {/* Left: Matrix Input */}
        <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-gray-100 dark:border-gray-700/50 rounded-2xl shadow-sm p-6 flex flex-col items-center gap-4">
          <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Transformation Matrix T
          </h3>
          <MatrixInput rows={rows} cols={cols} values={matrix} onChange={updateCell} />
          <p className="text-xs text-gray-400 dark:text-gray-500 font-mono">{rows}×{cols} matrix</p>
        </div>

        {/* Right: Properties */}
        <div className="flex flex-col gap-4">
          {/* Rank & Nullity */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-gray-100 dark:border-gray-700/50 rounded-2xl p-5 shadow-sm text-center">
              <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-2">Rank</h4>
              <span className="text-4xl font-bold text-primary dark:text-green-400">{result.rank}</span>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 font-mono">dim(Im T)</p>
            </div>
            <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-gray-100 dark:border-gray-700/50 rounded-2xl p-5 shadow-sm text-center">
              <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-2">Nullity</h4>
              <span className="text-4xl font-bold text-primary dark:text-green-400">{result.nullity}</span>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 font-mono">dim(Ker T)</p>
            </div>
          </div>

          {/* Rank-Nullity theorem */}
          <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-gray-100 dark:border-gray-700/50 rounded-2xl px-5 py-3 shadow-sm">
            <p className="text-xs font-mono text-center text-gray-500 dark:text-gray-400">
              rank(T) + nullity(T) = cols &nbsp;→&nbsp; {result.rank} + {result.nullity} = {cols}
            </p>
          </div>

          {/* Kernel */}
          <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-gray-100 dark:border-gray-700/50 rounded-2xl p-5 shadow-sm">
            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-3">
              Kernel (Null Space)
            </h4>
            {result.nullity === 0 ? (
              <span className="text-sm text-gray-500 dark:text-gray-400 italic">Trivial — only the zero vector</span>
            ) : (
              <div className="flex flex-wrap gap-5">
                {result.kernel.map((vec, i) => (
                  <VectorCol key={i} vec={vec.map(fmt)} index={i}
                    colorCls="text-blue-700 dark:text-blue-400"
                    borderCls="border-blue-400 dark:border-blue-500"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Image */}
          <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-gray-100 dark:border-gray-700/50 rounded-2xl p-5 shadow-sm">
            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-3">
              Image (Column Space)
            </h4>
            {result.rank === 0 ? (
              <span className="text-sm text-gray-500 dark:text-gray-400 italic">Zero matrix — image is just the zero vector</span>
            ) : (
              <div className="flex flex-wrap gap-5">
                {result.image.map((vec, i) => (
                  <VectorCol key={i} vec={vec.map(fmt)} index={i}
                    colorCls="text-green-700 dark:text-green-400"
                    borderCls="border-green-400 dark:border-green-500"
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {maxPrec > 0 && (
        <div className="flex justify-end mt-3">
          <PrecisionSelector decimals={Math.min(decimals, maxPrec)} setDecimals={setDecimals} max={maxPrec} />
        </div>
      )}
    </section>
  )
}

export default LinearTransformations
