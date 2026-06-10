const modules = [
  {
    id: 'matrix-operations',
    title: 'Matrix Operations',
    desc: 'Add, multiply, transpose, inverse, determinant.',
  },
  {
    id: 'vector-spaces',
    title: 'Vector Spaces',
    desc: 'Eigenvalues, eigenvectors, characteristic polynomial.',
  },
  {
    id: 'linear-transformations',
    title: 'Linear Transformations',
    desc: 'Kernel, image, rank, and nullity.',
  },
  {
    id: 'matrix-factorization',
    title: 'Matrix Factorization',
    desc: 'LU, QR, and diagonalization.',
  },
]

const Services = () => (
  <section
    id="service"
    className="dot-bg px-4 sm:px-12 lg:px-24 xl:px-40 py-10 border-y border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 transition-colors"
  >
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
      {modules.map(({ id, title, desc }) => (
        <a key={id} href={`#${id}`} className="group">
          <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 group-hover:text-primary dark:group-hover:text-green-400 transition-colors mb-1">
            {title}
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500 leading-relaxed">{desc}</p>
        </a>
      ))}
    </div>
  </section>
)

export default Services
