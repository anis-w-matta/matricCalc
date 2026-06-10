// All functions receive number[][] and return a result object:
//   { ok: true,  data: number[][] }  — matrix result
//   { ok: true,  scalar: number  }  — scalar result
//   { ok: false, error: string   }  — invalid input

// ─── Helpers ────────────────────────────────────────────────────────────────

// Kills floating-point noise like 1.9999999999 or -2.22e-16
function round(v) {
  return parseFloat(v.toPrecision(10))
}

// ─── Operations ─────────────────────────────────────────────────────────────

export function addMatrices(a, b) {
  const rows = a.length
  const cols = a[0].length

  if (b.length !== rows || b[0].length !== cols) {
    return {
      ok: false,
      error: `Size mismatch: A is ${rows}×${cols} but B is ${b.length}×${b[0].length}`,
    }
  }

  const data = a.map((row, i) => row.map((val, j) => val + b[i][j]))
  return { ok: true, data }
}

export function subtractMatrices(a, b) {
  const rows = a.length
  const cols = a[0].length

  if (b.length !== rows || b[0].length !== cols) {
    return {
      ok: false,
      error: `Size mismatch: A is ${rows}×${cols} but B is ${b.length}×${b[0].length}`,
    }
  }

  const data = a.map((row, i) => row.map((val, j) => val - b[i][j]))
  return { ok: true, data }
}

export function multiplyMatrices(a, b) {
  const rowsA = a.length
  const colsA = a[0].length
  const rowsB = b.length
  const colsB = b[0].length

  if (colsA !== rowsB) {
    return {
      ok: false,
      error: `Cannot multiply: A has ${colsA} cols but B has ${rowsB} rows`,
    }
  }

  const data = Array.from({ length: rowsA }, (_, i) =>
    Array.from({ length: colsB }, (_, j) =>
      a[i].reduce((sum, _, k) => sum + a[i][k] * b[k][j], 0)
    )
  )
  return { ok: true, data }
}

export function transposeMatrix(a) {
  const rows = a.length
  const cols = a[0].length

  const data = Array.from({ length: cols }, (_, j) =>
    Array.from({ length: rows }, (_, i) => a[i][j])
  )
  return { ok: true, data }
}

export function determinant(a) {
  const n = a.length

  if (a.some(row => row.length !== n)) {
    return { ok: false, error: `Determinant requires a square matrix` }
  }

  return { ok: true, scalar: round(computeDet(a)) }
}

function computeDet(m) {
  const n = m.length
  if (n === 1) return m[0][0]
  if (n === 2) return m[0][0] * m[1][1] - m[0][1] * m[1][0]

  return m[0].reduce((sum, val, col) => {
    const minor = m.slice(1).map(row => row.filter((_, j) => j !== col))
    return sum + val * Math.pow(-1, col) * computeDet(minor)
  }, 0)
}

export function inverseMatrix(a) {
  const n = a.length

  if (a.some(row => row.length !== n)) {
    return { ok: false, error: `Inverse requires a square matrix` }
  }

  // Build [A | I]
  const aug = a.map((row, i) => [
    ...row,
    ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  ])

  for (let col = 0; col < n; col++) {
    // Find the row with the largest value in this column (partial pivoting)
    let pivotRow = col
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(aug[row][col]) > Math.abs(aug[pivotRow][col])) pivotRow = row
    }

    // Swap that row up to the current position
    ;[aug[col], aug[pivotRow]] = [aug[pivotRow], aug[col]]

    const pivot = aug[col][col]
    if (Math.abs(pivot) < 1e-10) {
      return { ok: false, error: `Matrix is singular (determinant is 0 — no inverse exists)` }
    }

    // Scale the pivot row so the diagonal becomes 1
    aug[col] = aug[col].map(v => v / pivot)

    // Zero out every other row in this column
    for (let row = 0; row < n; row++) {
      if (row === col) continue
      const factor = aug[row][col]
      aug[row] = aug[row].map((v, j) => v - factor * aug[col][j])
    }
  }

  // The right half of aug is now A⁻¹
  const data = aug.map(row => row.slice(n).map(round))
  return { ok: true, data }
}

// ─── Internal helpers ─────────────────────────────────────────────────────────

function matMul(A, B) {
  return Array.from({ length: A.length }, (_, i) =>
    Array.from({ length: B[0].length }, (_, j) =>
      A[i].reduce((s, _, k) => s + A[i][k] * B[k][j], 0)
    )
  )
}

function toRREF(m, tol = 1e-9) {
  const mat = m.map(row => [...row])
  const rows = mat.length, cols = mat[0].length
  let pr = 0
  const pivotCols = []

  for (let col = 0; col < cols && pr < rows; col++) {
    let maxRow = pr
    for (let r = pr + 1; r < rows; r++) {
      if (Math.abs(mat[r][col]) > Math.abs(mat[maxRow][col])) maxRow = r
    }
    if (Math.abs(mat[maxRow][col]) < tol) continue
    ;[mat[pr], mat[maxRow]] = [mat[maxRow], mat[pr]]
    const scale = mat[pr][col]
    mat[pr] = mat[pr].map(v => v / scale)
    for (let r = 0; r < rows; r++) {
      if (r === pr) continue
      const f = mat[r][col]
      mat[r] = mat[r].map((v, j) => v - f * mat[pr][j])
    }
    pivotCols.push(col)
    pr++
  }

  return { mat, pivotCols, rank: pr }
}

// ─── Kernel / Image / Rank / Nullity ─────────────────────────────────────────

export function computeKernelImage(a, tol = 1e-9) {
  const cols = a[0].length
  const { mat, pivotCols, rank } = toRREF(a, tol)

  const freeCols = Array.from({ length: cols }, (_, j) => j)
    .filter(j => !pivotCols.includes(j))

  const kernel = freeCols.map(fc => {
    const vec = Array(cols).fill(0)
    vec[fc] = 1
    pivotCols.forEach((pc, i) => { vec[pc] = round(-mat[i][fc]) })
    return vec
  })

  const image = pivotCols.map(col => a.map(row => round(row[col])))

  return { ok: true, rank, nullity: cols - rank, kernel, image }
}

// ─── LU Decomposition ────────────────────────────────────────────────────────

export function luDecompose(a) {
  const n = a.length
  if (a.some(row => row.length !== n))
    return { ok: false, error: 'LU requires a square matrix' }

  const U = a.map(row => [...row])
  const L = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
  )

  for (let col = 0; col < n; col++) {
    if (Math.abs(U[col][col]) < 1e-9)
      return { ok: false, error: 'Zero pivot encountered — try a matrix with non-zero leading entries' }
    for (let row = col + 1; row < n; row++) {
      const f = U[row][col] / U[col][col]
      L[row][col] = f
      for (let j = col; j < n; j++) U[row][j] -= f * U[col][j]
    }
  }

  return { ok: true, L: L.map(r => r.map(round)), U: U.map(r => r.map(round)) }
}

// ─── QR Decomposition (Gram-Schmidt) ─────────────────────────────────────────

export function qrDecompose(a) {
  const rows = a.length, cols = a[0].length
  if (rows < cols) return { ok: false, error: 'QR requires rows ≥ cols' }

  const Q = Array.from({ length: rows }, () => Array(cols).fill(0))
  const R = Array.from({ length: cols }, () => Array(cols).fill(0))

  for (let j = 0; j < cols; j++) {
    let v = a.map(row => row[j])
    for (let k = 0; k < j; k++) {
      const qk = Q.map(row => row[k])
      const dot = v.reduce((s, vi, i) => s + vi * qk[i], 0)
      R[k][j] = dot
      v = v.map((vi, i) => vi - dot * qk[i])
    }
    const norm = Math.sqrt(v.reduce((s, vi) => s + vi * vi, 0))
    if (norm < 1e-9) return { ok: false, error: 'Linearly dependent columns — QR requires full column rank' }
    R[j][j] = norm
    for (let i = 0; i < rows; i++) Q[i][j] = v[i] / norm
  }

  return { ok: true, Q: Q.map(r => r.map(round)), R: R.map(r => r.map(round)) }
}

// ─── Eigenvalue Decomposition ────────────────────────────────────────────────

function _qrStep(m) {
  const rows = m.length, cols = m[0].length
  const Q = Array.from({ length: rows }, () => Array(cols).fill(0))
  const R = Array.from({ length: cols }, () => Array(cols).fill(0))
  for (let j = 0; j < cols; j++) {
    let v = m.map(row => row[j])
    for (let k = 0; k < j; k++) {
      const qk = Q.map(row => row[k])
      const dot = v.reduce((s, vi, i) => s + vi * qk[i], 0)
      R[k][j] = dot
      v = v.map((vi, i) => vi - dot * qk[i])
    }
    const norm = Math.sqrt(v.reduce((s, vi) => s + vi * vi, 0))
    if (norm < 1e-14) return null
    R[j][j] = norm
    for (let i = 0; i < rows; i++) Q[i][j] = v[i] / norm
  }
  return { Q, R }
}

function _eigenFinish(a, eigenvalues) {
  const n = a.length

  const seen = new Set()
  const eigenvectors = []
  for (const lambda of eigenvalues) {
    const key = lambda.toFixed(3)
    if (seen.has(key)) continue
    seen.add(key)
    const AminusLI = a.map((row, i) => row.map((v, j) => v - (i === j ? lambda : 0)))
    const { kernel } = computeKernelImage(AminusLI, 1e-6)
    eigenvectors.push({ lambda, vectors: kernel })
  }

  const totalVecs = eigenvectors.reduce((s, e) => s + e.vectors.length, 0)
  const diagonalizable = totalVecs >= n

  let charPoly = null
  if (n === 2) {
    const tr = round(a[0][0] + a[1][1])
    const det = round(computeDet(a))
    let poly = 'λ²'
    if (tr !== 0) poly += ` ${tr > 0 ? '−' : '+'} ${Math.abs(tr)}λ`
    if (det !== 0) poly += ` ${det > 0 ? '+' : '−'} ${Math.abs(det)}`
    charPoly = poly
  } else if (n === 3) {
    const tr = round(a[0][0] + a[1][1] + a[2][2])
    const det = round(computeDet(a))
    const I2 = round(
      (a[0][0]*a[1][1] - a[0][1]*a[1][0]) +
      (a[0][0]*a[2][2] - a[0][2]*a[2][0]) +
      (a[1][1]*a[2][2] - a[1][2]*a[2][1])
    )
    let poly = '−λ³'
    if (tr !== 0) poly += ` ${tr > 0 ? '+' : '−'} ${Math.abs(tr)}λ²`
    if (I2 !== 0) poly += ` ${I2 > 0 ? '−' : '+'} ${Math.abs(I2)}λ`
    if (det !== 0) poly += ` ${det > 0 ? '+' : '−'} ${Math.abs(det)}`
    charPoly = poly
  }

  let P = null, D = null
  if (diagonalizable) {
    const allVecs = eigenvectors.flatMap(e => e.vectors)
    const allLambdas = eigenvectors.flatMap(e => e.vectors.map(() => e.lambda))
    P = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => round(allVecs[j]?.[i] ?? 0))
    )
    D = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => (i === j ? allLambdas[i] : 0))
    )
  }

  return { ok: true, eigenvalues, eigenvectors, charPoly, diagonalizable, P, D }
}

export function eigenDecompose(a) {
  const n = a.length
  if (a.some(row => row.length !== n))
    return { ok: false, error: 'Eigenvalue analysis requires a square matrix' }

  // 1×1: trivial
  if (n === 1) return _eigenFinish(a, [round(a[0][0])])

  // 2×2: always use quadratic formula — QR oscillates on symmetric 2×2 matrices
  if (n === 2) {
    const tr = a[0][0] + a[1][1]
    const det = a[0][0] * a[1][1] - a[0][1] * a[1][0]
    const disc = tr * tr - 4 * det
    if (disc < 0) return { ok: false, error: 'Matrix has complex eigenvalues — only real eigenvalues are supported' }
    const sq = Math.sqrt(Math.max(0, disc))
    return _eigenFinish(a, [round((tr + sq) / 2), round((tr - sq) / 2)])
  }

  // n≥3: QR algorithm with Wilkinson shift
  let Ak = a.map(row => [...row])

  const subDiagMax = (m) => {
    let max = 0
    for (let i = 1; i < n; i++) max = Math.max(max, Math.abs(m[i][i - 1]))
    return max
  }

  for (let iter = 0; iter < 800; iter++) {
    if (subDiagMax(Ak) < 1e-10) break

    // Wilkinson shift: eigenvalue of trailing 2×2 closest to Ak[n-1][n-1]
    const a_ = Ak[n-2][n-2], b_ = Ak[n-2][n-1]
    const c_ = Ak[n-1][n-2], d_ = Ak[n-1][n-1]
    const tr2 = a_ + d_, det2 = a_ * d_ - b_ * c_
    const disc2 = tr2 * tr2 - 4 * det2
    let shift = d_
    if (disc2 >= 0) {
      const sq2 = Math.sqrt(disc2)
      const l1 = (tr2 + sq2) / 2, l2 = (tr2 - sq2) / 2
      shift = Math.abs(l1 - d_) <= Math.abs(l2 - d_) ? l1 : l2
    }

    const tryShift = (s) => {
      const sh = Ak.map((row, i) => row.map((v, j) => v - (i === j ? s : 0)))
      const qr = _qrStep(sh)
      if (!qr) return false
      Ak = matMul(qr.R, qr.Q).map((row, i) => row.map((v, j) => v + (i === j ? s : 0)))
      return true
    }

    // Try Wilkinson shift; if it hits an eigenvalue exactly, perturb slightly
    if (!tryShift(shift)) {
      const eps = 1e-4 * (Math.abs(shift) + 1)
      if (!tryShift(shift + eps)) break
    }
  }

  if (subDiagMax(Ak) > 1e-4)
    return { ok: false, error: 'Matrix has complex eigenvalues — only real eigenvalues are supported' }

  return _eigenFinish(a, Ak.map((row, i) => round(row[i])))
}
