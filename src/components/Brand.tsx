import { Link } from 'react-router-dom'
import { Dumbbell } from 'lucide-react'

export function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <span className="brand-mark" style={{ width: size, height: size }} aria-hidden>
      <Dumbbell size={Math.round(size * 0.55)} strokeWidth={2.2} />
    </span>
  )
}

export function Brand({ to = '/', light = false }: { to?: string; light?: boolean }) {
  return (
    <Link to={to} className={`brand${light ? ' brand--light' : ''}`} aria-label="SalleFit home">
      <BrandMark />
      <span className="brand__name">
        Salle<span>Fit</span>
      </span>
    </Link>
  )
}
