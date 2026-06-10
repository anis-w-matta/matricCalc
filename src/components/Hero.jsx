const Hero = () => (
  <section
    id="home"
    className="dot-bg min-h-[calc(100vh-64px)] flex items-center px-4 sm:px-12 lg:px-24 xl:px-40 py-20 bg-white dark:bg-gray-950 transition-colors"
  >
    <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

      {/* Left */}
      <div className="flex flex-col gap-6">
        <h1 className="text-4xl sm:text-5xl xl:text-6xl font-bold leading-tight text-gray-900 dark:text-white">
          Linear Algebra<br />
          <span className="text-primary dark:text-green-400">Calculator.</span>
        </h1>

        <p className="text-gray-500 dark:text-gray-400 text-base sm:text-lg max-w-md leading-relaxed">
          Eigenvalues, matrix factorization, kernel and image — instant results
          for matrices up to 15&thinsp;×&thinsp;15.
        </p>

        <div className="flex flex-wrap gap-3">
          <a
            href="#matrix-operations"
            className="bg-primary dark:bg-green-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:opacity-90 transition-opacity"
          >
            Start Calculating
          </a>
          <a
            href="#service"
            className="border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-6 py-2.5 rounded-lg font-semibold hover:border-gray-400 dark:hover:border-gray-500 transition-colors"
          >
            See Modules
          </a>
        </div>
      </div>

      {/* Right — matrix preview */}
      <div className="flex justify-center lg:justify-end">
        <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-7 w-full max-w-xs">
          <p className="text-[11px] text-gray-400 dark:text-gray-500 font-mono mb-5 uppercase tracking-widest">A × B = C</p>
          <div className="font-mono text-sm">
            <div className="flex justify-center gap-8 mb-4">
              <MatrixBlock values={[[2, 1], [0, 3]]} label="A" />
              <span className="self-center text-gray-400 dark:text-gray-500 text-xl font-light">×</span>
              <MatrixBlock values={[[1, 4], [2, 0]]} label="B" />
            </div>
            <div className="flex items-center gap-4 justify-center border-t border-gray-200 dark:border-gray-700 pt-4">
              <span className="text-gray-400 dark:text-gray-500">=</span>
              <MatrixBlock values={[[4, 8], [6, 0]]} label="C" highlight />
            </div>
          </div>
        </div>
      </div>

    </div>
  </section>
)

const MatrixBlock = ({ values, label, highlight = false }) => (
  <div className="flex flex-col items-center gap-1">
    <span className="text-[10px] text-gray-400 dark:text-gray-500 mb-0.5">{label}</span>
    <div className={`border-l-2 border-r-2 px-2 py-1 flex flex-col gap-1.5 ${
      highlight ? 'border-green-400 dark:border-green-500' : 'border-gray-300 dark:border-gray-600'
    }`}>
      {values.map((row, i) => (
        <div key={i} className="flex gap-3">
          {row.map((cell, j) => (
            <span key={j} className={`w-5 text-center ${
              highlight ? 'text-green-600 dark:text-green-400 font-semibold' : 'text-gray-700 dark:text-gray-300'
            }`}>{cell}</span>
          ))}
        </div>
      ))}
    </div>
  </div>
)

export default Hero
