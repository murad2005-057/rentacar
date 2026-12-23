import { Link } from 'react-router-dom'
import useApp from '../context/useApp'

export default function CarCard({ car }) {
  const { language, t } = useApp()
  const title = car.title?.[language] || `${car.brand} ${car.model}`
  const isAvailable = car.status === 'available'
  return (
    <article className="car-card">
      <Link to={`/car/${car.id}`} className="car-image-link" aria-label={`${t('details')}: ${title}`}>
        <img className="car-image" src={car.image} alt={title} loading="lazy" />
        <span className={`status-badge ${isAvailable ? 'is-available' : 'is-rented'}`}>
          <span className="status-dot" />{isAvailable ? t('statusAvailable') : t('statusRented')}
        </span>
        <span className="card-arrow" aria-hidden="true">↗</span>
      </Link>
      <div className="car-card-body">
        <div className="car-card-heading"><div><p className="car-year">{car.year} · {t(`category${car.category[0].toUpperCase()}${car.category.slice(1)}`)}</p><h3>{title}</h3></div></div>
        <div className="card-bottom"><p className="card-price"><strong>{car.pricePerDay} {t('currency')}</strong> <span>{t('perDay')}</span></p><Link className="text-link" to={`/car/${car.id}`}>{t('details')} <span aria-hidden="true">→</span></Link></div>
      </div>
    </article>
  )
}
