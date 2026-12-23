import { Link, useParams } from 'react-router-dom'
import useApp from '../context/useApp'

export default function CarDetailsPage() {
  const { id } = useParams()
  const { cars, loading, t, language } = useApp()
  const car = cars.find((item) => String(item.id) === id)
  if (loading) return <div className="loading-state page-state">{t('loading')}</div>
  if (!car) return <section className="not-found"><h1>{t('notFound')}</h1><Link className="button button-primary" to="/">{t('backHome')}</Link></section>
  const title = car.title?.[language] || `${car.brand} ${car.model}`
  const available = car.status === 'available'
  const specs = [
    [t('brand'), car.brand], [t('model'), car.model], [t('year'), car.year],
    [t('category'), t(`category${car.category[0].toUpperCase()}${car.category.slice(1)}`)],
    [t('fuel'), t(car.fuelType?.toLowerCase())], [t('transmission'), t(car.transmission?.toLowerCase())], [t('seats'), car.seats],
  ]
  const orderMessage = [
    t('orderGreeting'),
    title,
    `${t('orderYear')}: ${car.year}`,
    `${t('orderCategory')}: ${t(`category${car.category[0].toUpperCase()}${car.category.slice(1)}`)}`,
    `${t('orderPrice')}: ${car.pricePerDay} ${t('currency')} ${t('perDay')}`,
  ].join('\n')
  const orderUrl = `https://wa.me/994709490616?text=${encodeURIComponent(orderMessage)}`
  return (
    <section className="details-page section-wrap">
      <Link to="/" className="back-link"><span aria-hidden="true">←</span> {t('backHome')}</Link>
      <div className="details-layout">
        <div className="details-photo">
          <img src={car.image} alt={title} />
          <span className={`status-badge ${available ? 'is-available' : 'is-rented'}`}><span className="status-dot" />{available ? t('statusAvailable') : t('statusRented')}</span>
        </div>
        <div className="details-content">
          <p className="eyebrow"><span className="eyebrow-line" />{car.brand} · {car.year}</p>
          <h1>{title}</h1>
          <p className="details-description">{car.description?.[language] || t('noDescription')}</p>
          <div className="details-price"><strong>{car.pricePerDay} {t('currency')}</strong><span>{t('perDay')}</span></div>
          <h2 className="specs-title">{t('specifications')}</h2>
          <div className="spec-grid">{specs.map(([label, value]) => <div className="spec-item" key={label}><span>{label}</span><strong>{value || '—'}</strong></div>)}</div>
          {available
            ? <a className="button button-primary booking-button" href={orderUrl} target="_blank" rel="noreferrer">{t('bookNow')} <span aria-hidden="true">↗</span></a>
            : <button className="button button-primary booking-button" disabled>{t('notAvailable')}</button>}
        </div>
      </div>
    </section>
  )
}
