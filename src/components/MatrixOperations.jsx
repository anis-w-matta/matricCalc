import { useState } from 'react'
import MatrixInput from './MatrixInput'
import PrecisionSelector, { maxMeaningfulDecimals } from './PrecisionSelector'
import {
  addMatrices,
  subtractMatrices,
  multiplyMatrices,
  transposeMatrix,
  determinant,
  inverseMatrix,
} from '../utils/matrixMath'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const makeMatrix = (r, c) =>
  Array.from({ length: r }, () => Array(c).fill('0'))

const resizeMatrix = (prev, newRows, newCols) =>
  Array.from({ length: newRows }, (_, i) =>
    Array.from({ length: newCols }, (_, j) => prev[i]?.[j] ?? '0')
  )

const toNumbers = (matrix) =>
  matrix.map(row => row.map(cell => parseFloat(cell) || 0))

// ─── Operations config ────────────────────────────────────────────────────────

const OPS = [
  { id: 'add',         label: 'Add',         symbol: '+',      binary: true  },
  { id: 'subtract',    label: 'Subtract',    symbol: '−',      binary: true  },
  { id: 'multiply',    label: 'Multiply',    symbol: '×',      binary: true  },
  { id: 'transpose',   label: 'Transpose',   symbol: 'Aᵀ',     binary: false },
  { id: 'inverse',     label: 'Inverse',     symbol: 'A⁻¹',    binary: false },
  { id: 'determinant', label: 'Determinant', symbol: 'det(A)', binary: false },
]

const LABELS = {
  add: 'A + B', subtract: 'A − B', multiply: 'A × B',
  transpose: 'Aᵀ', inverse: 'A⁻¹', determinant: 'det(A)',
}

// ─── Calculate ────────────────────────────────────────────────────────────────

function calculate(opId, matA, matB) {
  const a = toNumbers(matA)
  const b = toNumbers(matB)

  let res
  switch (opId) {
    case 'add':         res = addMatrices(a, b);       break
    case 'subtract':    res = subtractMatrices(a, b);  break
    case 'multiply':    res = multiplyMatrices(a, b);  break
    case 'transpose':   res = transposeMatrix(a);      break
    case 'determinant': res = determinant(a);          break
    case 'inverse':     res = inverseMatrix(a);        break
  }

  if (!res.ok)                   return { type: 'error',  value: res.error }
  if (res.scalar !== undefined)  return { type: 'scalar', value: res.scalar }
  return { type: 'matrix', value: res.data }
}

// ─── Dimension input ──────────────────────────────────────────────────────────

const DimInput = ({ value, onChange }) => (
  <input
    key={value}
    type="text"
    inputMode="numeric"
    defaultValue={value}
    onFocus={(e) => e.target.select()}
    onClick={(e) => e.target.select()}
    onBlur={(e) => {
      const n = parseInt(e.target.value)
      if (!isNaN(n) && n >= 1) onChange(n)
      else e.target.value = String(value)
    }}
    className="w-12 px-2 py-1.5 text-center text-sm font-semibold rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 dark:focus:ring-green-500/20"
  />
)

// ─── Component ────────────────────────────────────────────────────────────────

const MatrixOperations = ({ decimals, setDecimals }) => {
  const [rowsA, setRowsA] = useState(2)
  const [colsA, setColsA] = useState(2)
  const [rowsB, setRowsB] = useState(2)
  const [colsB, setColsB] = useState(2)
  const [matA, setMatA] = useState(makeMatrix(2, 2))
  const [matB, setMatB] = useState(makeMatrix(2, 2))
  const [selectedOp, setSelectedOp] = useState('add')

  const op = OPS.find(o => o.id === selectedOp)

  const handleDimA = (r, c) => {
    const rows = Math.max(1, Math.min(15, r))
    const cols = Math.max(1, Math.min(15, c))
    setRowsA(rows); setColsA(cols)
    setMatA(prev => resizeMatrix(prev, rows, cols))
  }

  const handleDimB = (r, c) => {
    const rows = Math.max(1, Math.min(15, r))
    const cols = Math.max(1, Math.min(15, c))
    setRowsB(rows); setColsB(cols)
    setMatB(prev => resizeMatrix(prev, rows, cols))
  }

  const updateA = (i, j, val) =>
    setMatA(prev => { const m = prev.map(r => [...r]); m[i][j] = val; return m })

  const updateB = (i, j, val) =>
    setMatB(prev => { const m = prev.map(r => [...r]); m[i][j] = val; return m })

  const result = calculate(selectedOp, matA, matB)

  const fmt = (n) => isNaN(n) ? '0' : parseFloat(n.toFixed(decimals)).toString()
  const resultNums = result.type === 'scalar' ? [result.value]
    : result.type === 'matrix' ? result.value.flat()
    : []
  const maxPrec = maxMeaningfulDecimals(resultNums)
  const scalarStr = result.type === 'scalar' ? fmt(result.value) : ''

  return (
    <section
      id="matrix-operations"
      className="dot-bg px-4 sm:px-12 lg:px-24 xl:px-40 py-20 bg-white dark:bg-gray-950 transition-colors"
    >
      {/* Header */}
      <div className="mb-10">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Matrix <span className="text-primary dark:text-green-400">Operations</span>
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xl">
          Perform arithmetic and algebraic operations on matrices of any size.
        </p>
      </div>

      {/* Dimension controls */}
      <div className="flex flex-wrap items-center gap-6 mb-6">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">Matrix A:</span>
          <DimInput value={rowsA} onChange={r => handleDimA(r, colsA)} />
          <span className="text-sm text-gray-400 dark:text-gray-500">×</span>
          <DimInput value={colsA} onChange={c => handleDimA(rowsA, c)} />
        </div>

        {op.binary && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">Matrix B:</span>
            <DimInput value={rowsB} onChange={r => handleDimB(r, colsB)} />
            <span className="text-sm text-gray-400 dark:text-gray-500">×</span>
            <DimInput value={colsB} onChange={c => handleDimB(rowsB, c)} />
          </div>
        )}
      </div>

      {/* Operation buttons */}
      <div className="flex flex-wrap gap-2 mb-8">
        {OPS.map((o) => (
          <button
            key={o.id}
            onClick={() => setSelectedOp(o.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
              selectedOp === o.id
                ? 'bg-primary dark:bg-gray-700 text-white border-primary dark:border-green-500 shadow-sm'
                : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-800 hover:border-gray-400 dark:hover:border-gray-500'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>

      {/* Matrix area */}
      <div className="flex flex-wrap items-center justify-center gap-4 lg:gap-6 p-6 sm:p-8 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-gray-100 dark:border-gray-700/50 rounded-2xl shadow-sm overflow-x-auto">

        <MatrixInput rows={rowsA} cols={colsA} values={matA} onChange={updateA} label="Matrix A" />

        {op.binary
          ? <span className="text-3xl font-light text-gray-300 dark:text-gray-600">{op.symbol}</span>
          : <div className="flex flex-col items-center gap-1">
              <span className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">op</span>
              <span className="text-lg font-bold text-primary dark:text-green-400 font-mono">{op.symbol}</span>
            </div>
        }

        {op.binary && (
          <MatrixInput rows={rowsB} cols={colsB} values={matB} onChange={updateB} label="Matrix B" />
        )}

        <span className="text-3xl font-light text-gray-300 dark:text-gray-600">=</span>

        {result.type === 'error' ? (
          <div className="flex flex-col items-center gap-2 max-w-[220px]">
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">
              {LABELS[selectedOp]}
            </span>
            <div className="w-full rounded-xl bg-amber-50 dark:bg-amber-900/10 border-2 border-amber-300 dark:border-amber-700 px-4 py-4 text-center">
              <span className="text-xs text-amber-600 dark:text-amber-400">{result.value}</span>
            </div>
          </div>
        ) : result.type === 'scalar' ? (
          <div className="flex flex-col items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">
              {LABELS[selectedOp]}
            </span>
            <div className="min-w-[5rem] h-16 px-3 rounded-xl bg-green-50 dark:bg-green-900/20 border-2 border-green-400 dark:border-green-500 flex items-center justify-center">
              <span className={`font-bold text-green-600 dark:text-green-400 font-mono text-center leading-tight ${
                scalarStr.length <= 4 ? 'text-2xl' : scalarStr.length <= 7 ? 'text-lg' : 'text-base'
              }`}>{scalarStr}</span>
            </div>
          </div>
        ) : (
          <MatrixInput
            rows={result.value.length}
            cols={result.value[0]?.length ?? 1}
            values={result.value.map(row => row.map(fmt))}
            label={LABELS[selectedOp]}
            readOnly
            highlight
          />
        )}

      </div>

      {maxPrec > 0 && (
        <div className="flex justify-end mt-3">
          <PrecisionSelector decimals={Math.min(decimals, maxPrec)} setDecimals={setDecimals} max={maxPrec} />
        </div>
      )}
    </section>
  )
}

export default MatrixOperations
