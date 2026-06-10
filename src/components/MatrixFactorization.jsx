import { useState } from 'react'
import MatrixInput from './MatrixInput'
import PrecisionSelector, { maxMeaningfulDecimals } from './PrecisionSelector'
import { luDecompose, qrDecompose, eigenDecompose } from '../utils/matrixMath'

const makeMatrix = (r, c, fill = '0') =>
  Array.from({ length: r }, () => Array(c).fill(fill))

const DEFAULTS = {
  '2x2': [['4','3'],['2','1']],
  '3x3': [['4','3','1'],['2','1','0'],['1','2','3']],
  '3x2': [['1','2'],['3','4'],['5','6']],
  '4x3': [['1','2','1'],['2','4','2'],['1','0','3'],['0','1','2']],
}

const TABS = [
  { id: 'LU',   label: 'LU',   title: 'LU Decomposition', formula: 'A = L · U',        squareOnly: true  },
  { id: 'QR',   label: 'QR',   title: 'QR Factorization', formula: 'A = Q · R',        squareOnly: false },
  { id: 'Diag', label: 'Diag', title: 'Diagonalization',  formula: 'A = P · D · P⁻¹',  squareOnly: true  },
]

const toNumbers = (m) => m.map(row => row.map(cell => parseFloat(cell) || 0))

const MatrixFactorization = ({ decimals, setDecimals }) => {
  const [rows, setRows] = useState(3)
  const [cols, setCols] = useState(3)
  const [matrix, setMatrix] = useState(DEFAULTS['3x3'])
  const [tab, setTab] = useState('LU')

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
  const activeTab = TABS.find((t) => t.id === tab)
  const tabNeedsSquare = activeTab.squareOnly && !isSquare
  const qrNeedsMoreRows = tab === 'QR' && rows < cols

  const nums = toNumbers(matrix)

  let factor1 = null, factor2 = null, f1Label = '', f2Label = '', factorError = null

  if (!tabNeedsSquare && !qrNeedsMoreRows) {
    if (tab === 'LU') {
      const res = luDecompose(nums)
      if (res.ok) { factor1 = res.L; factor2 = res.U; f1Label = 'L'; f2Label = 'U' }
      else factorError = res.error
    } else if (tab === 'QR') {
      const res = qrDecompose(nums)
      if (res.ok) { factor1 = res.Q; factor2 = res.R; f1Label = 'Q'; f2Label = 'R' }
      else factorError = res.error
    } else if (tab === 'Diag') {
      const res = eigenDecompose(nums)
      if (!res.ok) factorError = res.error
      else if (!res.diagonalizable) factorError = 'Not diagonalizable — insufficient linearly independent eigenvectors'
      else { factor1 = res.P; factor2 = res.D; f1Label = 'P'; f2Label = 'D' }
    }
  }

  const fmt = (n) => isNaN(n) ? '0' : parseFloat(n.toFixed(decimals)).toString()
  const fmtM = (m) => m.map(row => row.map(fmt))
  const maxPrec = maxMeaningfulDecimals(factor1 && factor2 ? [...factor1.flat(), ...factor2.flat()] : [])

  return (
    <section
      id="matrix-factorization"
      className="dot-bg px-4 sm:px-12 lg:px-24 xl:px-40 py-20 bg-gray-50 dark:bg-gray-900 transition-colors"
    >
      <div className="mb-10">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Matrix <span className="text-primary dark:text-green-400">Factorization</span>
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xl">
          LU, QR, and diagonalization. QR supports non-square matrices; LU and diagonalization require square.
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
        {tabNeedsSquare && (
          <span className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-3 py-1 rounded-full border border-amber-200 dark:border-amber-700">
            ⚠ {activeTab.title} requires a square matrix
          </span>
        )}
        {qrNeedsMoreRows && (
          <span className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-3 py-1 rounded-full border border-amber-200 dark:border-amber-700">
            ⚠ QR requires rows ≥ cols
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-6 items-start">
        {/* Left: Input Matrix */}
        <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-gray-100 dark:border-gray-700/50 rounded-2xl shadow-sm p-6 flex flex-col items-center gap-4">
          <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Input Matrix A
          </h3>
          <MatrixInput rows={rows} cols={cols} values={matrix} onChange={updateCell} />
          <p className="text-xs text-gray-400 dark:text-gray-500 font-mono">{rows}×{cols} matrix</p>
        </div>

        {/* Right: Factorization result */}
        <div className="flex flex-col gap-4">
          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl w-fit">
            {TABS.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
                  tab === t.id
                    ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div>
            <h3 className="font-bold text-gray-800 dark:text-white text-lg">{activeTab.title}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-mono mt-0.5">{activeTab.formula}</p>
          </div>

          {tabNeedsSquare || qrNeedsMoreRows ? (
            <div className="flex items-center justify-center h-28 rounded-2xl bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-700/50 text-sm text-amber-600 dark:text-amber-400 text-center px-6">
              {tabNeedsSquare ? 'Set equal rows and cols for this decomposition' : 'Rows must be ≥ cols for QR factorization'}
            </div>
          ) : factorError ? (
            <div className="flex items-center justify-center min-h-28 rounded-2xl bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-700/50 text-sm text-red-600 dark:text-red-400 text-center px-6 py-4">
              {factorError}
            </div>
          ) : factor1 && factor2 ? (
            <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-gray-100 dark:border-gray-700/50 rounded-2xl p-6 shadow-sm flex flex-wrap items-center gap-4 overflow-x-auto">
              <MatrixInput
                rows={factor1.length}
                cols={factor1[0].length}
                values={fmtM(factor1)}
                label={f1Label}
                readOnly
                highlight
              />
              <span className="text-2xl font-light text-gray-300 dark:text-gray-600">·</span>
              <MatrixInput
                rows={factor2.length}
                cols={factor2[0].length}
                values={fmtM(factor2)}
                label={f2Label}
                readOnly
              />
            </div>
          ) : null}

          {tab === 'LU'   && <p className="text-xs text-gray-400 dark:text-gray-500 font-mono">L = lower triangular &nbsp;|&nbsp; U = upper triangular</p>}
          {tab === 'QR'   && <p className="text-xs text-gray-400 dark:text-gray-500 font-mono">Q = orthogonal matrix &nbsp;|&nbsp; R = upper triangular</p>}
          {tab === 'Diag' && <p className="text-xs text-gray-400 dark:text-gray-500 font-mono">P = eigenvector matrix &nbsp;|&nbsp; D = diagonal eigenvalue matrix</p>}

          {maxPrec > 0 && (
            <div className="flex justify-end">
              <PrecisionSelector decimals={Math.min(decimals, maxPrec)} setDecimals={setDecimals} max={maxPrec} />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default MatrixFactorization
