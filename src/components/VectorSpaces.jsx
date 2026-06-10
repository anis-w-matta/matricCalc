import { useState } from 'react'
import MatrixInput from './MatrixInput'
import PrecisionSelector, { maxMeaningfulDecimals } from './PrecisionSelector'
import { eigenDecompose } from '../utils/matrixMath'

const makeMatrix = (r, c, fill = '0') =>
  Array.from({ length: r }, () => Array(c).fill(fill))

const DEFAULTS = {
  '2x2': [['3','1'],['0','2']],
  '3x3': [['2','1','0'],['0','3','0'],['0','0','1']],
}

const SUBSCRIPTS = ['₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈']
const toNumbers = (m) => m.map(row => row.map(cell => parseFloat(cell) || 0))

const VectorSpaces = ({ decimals, setDecimals }) => {
  const [rows, setRows] = useState(3)
  const [cols, setCols] = useState(3)
  const [matrix, setMatrix] = useState(DEFAULTS['3x3'])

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

  const isSquare = rows === cols
  const result = isSquare ? eigenDecompose(toNumbers(matrix)) : null

  const fmt = (n) => isNaN(n) ? '0' : parseFloat(n.toFixed(decimals)).toString()
  const resultNums = result?.ok ? [
    ...result.eigenvalues,
    ...result.eigenvectors.flatMap(e => e.vectors.flat()),
  ] : []
  const maxPrec = maxMeaningfulDecimals(resultNums)

  return (
    <section
      id="vector-spaces"
      className="dot-bg px-4 sm:px-12 lg:px-24 xl:px-40 py-20 bg-gray-50 dark:bg-gray-900 transition-colors"
    >
      <div className="mb-10">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Vector <span className="text-primary dark:text-green-400">Spaces</span>
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xl">
          Compute eigenvalues, eigenvectors, and the characteristic polynomial. Requires a square matrix.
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
          <span className="text-xs text-gray-400 dark:text-gray-500">({rows} rows, {cols} cols)</span>
        </div>
        {!isSquare && (
          <span className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-3 py-1 rounded-full border border-amber-200 dark:border-amber-700">
            ⚠ Eigenvalue analysis requires a square matrix
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-6 items-start">
        {/* Left: Matrix Input */}
        <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-gray-100 dark:border-gray-700/50 rounded-2xl shadow-sm p-6 flex flex-col items-center gap-4">
          <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Input Matrix A
          </h3>
          <MatrixInput rows={rows} cols={cols} values={matrix} onChange={updateCell} />
          <p className="text-xs text-gray-400 dark:text-gray-500 font-mono">{rows}×{cols} matrix</p>
        </div>

        {/* Right: Results */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {!isSquare ? (
            <div className="sm:col-span-2 flex items-center justify-center h-32 rounded-2xl bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-700/50 text-sm text-amber-600 dark:text-amber-400 text-center px-6">
              Set equal rows and cols for eigenvalue analysis
            </div>
          ) : !result.ok ? (
            <div className="sm:col-span-2 flex items-center justify-center h-32 rounded-2xl bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-700/50 text-sm text-red-600 dark:text-red-400 text-center px-6">
              {result.error}
            </div>
          ) : (
            <>
              {/* Eigenvalues */}
              <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-gray-100 dark:border-gray-700/50 rounded-2xl p-5 shadow-sm">
                <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-3">Eigenvalues</h4>
                <div className="flex flex-wrap gap-2">
                  {result.eigenvalues.map((λ, i) => (
                    <span key={i} className="px-3 py-1.5 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700/50 text-green-700 dark:text-green-400 font-mono text-sm font-semibold">
                      λ{SUBSCRIPTS[i]} = {fmt(λ)}
                    </span>
                  ))}
                </div>
              </div>

              {/* Characteristic Polynomial */}
              <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-gray-100 dark:border-gray-700/50 rounded-2xl p-5 shadow-sm">
                <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-3">Characteristic Polynomial</h4>
                <p className="font-mono text-xs text-gray-500 dark:text-gray-400 mb-1">det(A − λI) =</p>
                <p className="font-mono text-sm text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-800 rounded-lg px-3 py-2">
                  {result.charPoly ?? 'p(λ) = det(A − λI)'}
                </p>
              </div>

              {/* Eigenvectors */}
              <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-gray-100 dark:border-gray-700/50 rounded-2xl p-5 shadow-sm">
                <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-3">Eigenvectors</h4>
                <div className="flex flex-wrap gap-5">
                  {result.eigenvectors.flatMap(({ lambda, vectors }) =>
                    vectors.map((vec, k) => (
                      <div key={`${fmt(lambda)}-${k}`} className="flex flex-col items-center gap-1">
                        <span className="text-[10px] text-gray-400 dark:text-gray-500">λ = {fmt(lambda)}</span>
                        <div className="border-l-2 border-r-2 border-purple-400 dark:border-purple-500 px-2 py-1.5 flex flex-col gap-0.5">
                          {vec.map((v, m) => (
                            <span key={m} className="font-mono text-xs text-purple-700 dark:text-purple-400 text-center whitespace-nowrap">{fmt(v)}</span>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Diagonalizable */}
              <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-gray-100 dark:border-gray-700/50 rounded-2xl p-5 shadow-sm">
                <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-3">Diagonalizable</h4>
                <span className={`text-xl font-bold ${result.diagonalizable ? 'text-green-500 dark:text-green-400' : 'text-red-500'}`}>
                  {result.diagonalizable ? '✓ Yes' : '✗ No'}
                </span>
                {result.diagonalizable && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 font-mono">A = P · D · P⁻¹</p>
                )}
              </div>
            </>
          )}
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

export default VectorSpaces
