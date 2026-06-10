const services = [
  { href: '#matrix-operations', title: 'Matrix Operations', desc: 'Addition, multiplication, inverse, determinant' },
  { href: '#vector-spaces', title: 'Vector Spaces', desc: 'Eigenvalues, characteristic equation, diagonalization, eigenvectors' },
  { href: '#linear-transformations', title: 'Linear Transformations', desc: 'Kernel, image, rank, nullity' },
  { href: '#matrix-factorization', title: 'Matrix Factorization', desc: 'LU decomposition, QR factorization, diagonalization' },
]

const ServicesContent = ({ onItemClick }) => (
  <div className="flex flex-col gap-3 text-sm font-normal">
    {services.map(({ href, title, desc }) => (
      
     <a key={href}
        href={href}
        onClick={onItemClick}
        className="flex flex-col hover:text-green-500 transition-colors"
      >
        <span className="font-medium capitalize">{title}</span>
        <span className="text-xs text-gray-500 dark:text-gray-400">{desc}</span>
      </a>
    ))}
  </div>
)

export default ServicesContent