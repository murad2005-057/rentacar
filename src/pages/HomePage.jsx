import { useState } from 'react'
import { Link } from 'react-router-dom'
import CarCard from '../components/CarCard'
import useApp from '../context/useApp'

export default function HomePage() {
  const { cars, loading, loadError, language, t } = useApp()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [page, setPage] = useState(1)
  const filteredCars = cars.filter((car) => {
    const searchable = `${car.brand} ${car.model} ${car.title?.[language] || ''}`.toLowerCase()
    return searchable.includes(query.toLowerCase()) && (category === 'all' || car.category === category)
  })
  const pageSize = 12
  const pageCount = Math.ceil(filteredCars.length / pageSize)
  const pageCars = filteredCars.slice((page - 1) * pageSize, page * pageSize)
  const categoryTabs = [
    ['all', 'categoryAll'],
    ['economy', 'categoryEconomy'],
    ['standard', 'categoryStandard'],
    ['luxury', 'categoryLuxury'],
  ]
  function chooseCategory(nextCategory) {
    setCategory(nextCategory)
    setPage(1)
  }

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-line" />{t('heroEyebrow')}</p>
          <h1>{t('heroTitle')}<span className="hero-period">.</span></h1>
          <p className="hero-description">{t('heroText')}</p>
          <Link className="button button-primary hero-button" to="/#cars">{t('exploreCars')} <span aria-hidden="true">↗</span></Link>
          <div className="hero-note"><span className="note-icon">✳</span><span>{t('fleetText')}</span></div>
        </div>
        <div className="hero-visual">
          <div className="hero-orbit" />
          <img src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=88" alt={t('heroAlt')} />
          <div className="hero-image-caption"><span className="caption-index">01 / {cars.length}</span><span>{t('heroCaption')}</span></div>
          <div className="hero-stamp"><span>{t('heroStamp')}</span><span className="stamp-star">✳</span></div>
        </div>
        <span className="hero-side-label">{t('heroSideLabel')}</span>
      </section>

      <section className="fleet-section section-wrap" id="cars">
        <div className="section-heading">
          <div><p className="eyebrow"><span className="eyebrow-line" />{t('carsEyebrow')}</p><h2>{t('fleetTitle')}</h2></div>
          <p className="section-intro">{t('fleetText')}</p>
        </div>
        <div className="fleet-toolbar">
          <div className="fleet-count"><span className="count-indicator" />{loading ? t('loading') : `${filteredCars.length} ${t('results')}`}</div>
          <label className="search-field"><span className="search-icon" aria-hidden="true">⌕</span><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} placeholder={t('searchPlaceholder')} /></label>
        </div>
        <div className="category-tabs" role="tablist" aria-label={t('category')}>
          {categoryTabs.map(([value, label]) => <button key={value} type="button" role="tab" aria-selected={category === value} className={category === value ? 'is-selected' : ''} onClick={() => chooseCategory(value)}>
            {t(label)}{value === 'all' && <span className="tab-count">({cars.length}+)</span>}
          </button>)}
        </div>
        {loadError && <p className="inline-error" role="alert">{t('loadError')} {loadError}</p>}
        {loading ? <div className="loading-state">{t('loading')}</div> : filteredCars.length
          ? <>
            <div className="car-grid">{pageCars.map((car) => <CarCard key={car.id} car={car} />)}</div>
            {pageCount > 1 && <nav className="pagination" aria-label={t('pagination')}>
              <button type="button" className="button button-quiet" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1}>{t('previous')}</button>
              <span>{t('page')} <strong>{page}</strong> {t('of')} {pageCount}</span>
              <button type="button" className="button button-quiet" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page === pageCount}>{t('next')}</button>
            </nav>}
          </>
          : <div className="empty-state"><span>⌕</span><p>{t('noCars')}</p></div>}
      </section>

      <section className="why-section" id="why-us">
        <div className="section-wrap why-inner">
          <div className="why-intro"><p className="eyebrow"><span className="eyebrow-line" />{t('whyEyebrow')}</p><h2>{t('whyTitle')}</h2></div>
          <div className="why-grid">
            {[['01', 'whyOneTitle', 'whyOneText', '↗'], ['02', 'whyTwoTitle', 'whyTwoText', '◇'], ['03', 'whyThreeTitle', 'whyThreeText', '✳']].map(([number, title, text, icon]) => (
              <article className="why-card" key={number}><span className="why-number">{number}</span><span className="why-icon">{icon}</span><h3>{t(title)}</h3><p>{t(text)}</p></article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
