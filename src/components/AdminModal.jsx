import { useState } from 'react'
import useApp from '../context/useApp'
import { prepareCarImage } from '../utils/imageUpload'

const emptyCar = () => ({
  brand: '', model: '', year: new Date().getFullYear(), pricePerDay: '', status: 'available',
  category: 'economy', transmission: 'Automatic', fuelType: 'Gasoline', seats: 5, image: '',
  title: { az: '', tr: '', en: '' }, description: { az: '', tr: '', en: '' },
})

function CarEditor({ car, onSave, onCancel, t }) {
  const [form, setForm] = useState(car ? { ...car, title: { ...car.title }, description: { ...car.description } } : emptyCar())
  const [imageUrl, setImageUrl] = useState(car?.image?.startsWith('data:') ? '' : car?.image || '')
  const [imagePreview, setImagePreview] = useState(car?.image || '')
  const [imageProcessing, setImageProcessing] = useState(false)
  const [imageError, setImageError] = useState('')
  const [error, setError] = useState('')
  const setField = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const setLocalized = (key, language, value) => setForm((current) => ({ ...current, [key]: { ...current[key], [language]: value } }))

  async function handleImageUpload(event) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    setImageError('')
    setImageProcessing(true)
    try {
      const image = await prepareCarImage(file)
      setField('image', image)
      setImageUrl('')
      setImagePreview(image)
    } catch (uploadError) {
      setImageError(t(uploadError.message) || t('imageProcessError'))
    } finally {
      setImageProcessing(false)
      input.value = ''
    }
  }

  function submit(event) {
    event.preventDefault()
    const validImage = /^https?:\/\/\S+$/i.test(form.image) || /^data:image\/(?:webp|jpeg);base64,/i.test(form.image)
    if (!form.brand.trim() || !form.model.trim() || !validImage || Number(form.pricePerDay) <= 0) {
      if (!validImage) {
        setError(t('invalidImage'))
        return
      }
      setError(t('requiredFields'))
      return
    }
    onSave({ ...form, year: Number(form.year), seats: Number(form.seats), pricePerDay: Number(form.pricePerDay) })
  }

  return (
    <form className="car-editor" onSubmit={submit}>
      <div className="editor-grid">
        <label>{t('brand')}<input required value={form.brand} onChange={(event) => setField('brand', event.target.value)} /></label>
        <label>{t('model')}<input required value={form.model} onChange={(event) => setField('model', event.target.value)} /></label>
        <label>{t('year')}<input type="number" min="1990" max="2035" value={form.year} onChange={(event) => setField('year', event.target.value)} /></label>
        <label>{t('price')}<input type="number" min="1" value={form.pricePerDay} onChange={(event) => setField('pricePerDay', event.target.value)} /></label>
        <label>{t('category')}<select value={form.category} onChange={(event) => setField('category', event.target.value)}><option value="economy">{t('categoryEconomy')}</option><option value="standard">{t('categoryStandard')}</option><option value="luxury">{t('categoryLuxury')}</option></select></label>
        <label>{t('transmission')}<select value={form.transmission} onChange={(event) => setField('transmission', event.target.value)}><option>Automatic</option><option>Manual</option></select></label>
        <label>{t('fuel')}<select value={form.fuelType} onChange={(event) => setField('fuelType', event.target.value)}><option>Gasoline</option><option>Diesel</option><option>Hybrid</option><option>Electric</option></select></label>
        <label>{t('seats')}<input type="number" min="1" max="12" value={form.seats} onChange={(event) => setField('seats', event.target.value)} /></label>
        <label>{t('status')}<select value={form.status} onChange={(event) => setField('status', event.target.value)}><option value="available">{t('statusAvailable')}</option><option value="rented">{t('statusRented')}</option></select></label>
        <label className="editor-wide">{t('imageLink')}<input type="url" value={imageUrl} onChange={(event) => { setImageUrl(event.target.value); setField('image', event.target.value); setImagePreview(event.target.value); setImageError('') }} placeholder="https://…" /></label>
        <label className="editor-wide image-file-field">{t('imageUpload')}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={handleImageUpload} /><small>{t('imageHelper')}</small></label>
        {imagePreview && <div className="editor-wide image-preview"><img src={imagePreview} alt={t('imagePreview')} /><button type="button" className="button button-quiet" onClick={() => { setImageUrl(''); setImagePreview(''); setField('image', '') }}>{t('removeImage')}</button></div>}
        {['az', 'tr', 'en'].map((lang) => <label key={`title-${lang}`}>{t(`title${lang[0].toUpperCase()}${lang.slice(1)}`)}<input value={form.title[lang] || ''} onChange={(event) => setLocalized('title', lang, event.target.value)} /></label>)}
        {['az', 'tr', 'en'].map((lang) => <label className="editor-wide" key={`description-${lang}`}>{t(`description${lang[0].toUpperCase()}${lang.slice(1)}`)}<textarea rows="2" value={form.description[lang] || ''} onChange={(event) => setLocalized('description', lang, event.target.value)} /></label>)}
      </div>
      {(error || imageError) && <p className="inline-error" role="alert">{error || imageError}</p>}
      <div className="editor-actions"><button type="button" className="button button-quiet" onClick={onCancel}>{t('cancel')}</button><button className="button button-primary" disabled={imageProcessing}>{imageProcessing ? t('imageProcessing') : t('save')}</button></div>
    </form>
  )
}

function createCarId() {
  return `car-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`}`
}

export default function AdminModal({ onClose }) {
  const { cars, updateCars, loadError, t, language, currentUser, login, register, logout } = useApp()
  const [activeTab, setActiveTab] = useState('login')
  const [loginFields, setLoginFields] = useState({ identifier: '', password: '' })
  const [registerFields, setRegisterFields] = useState({ username: '', fullName: '', email: '', password: '' })
  const [authError, setAuthError] = useState('')
  const [editing, setEditing] = useState(undefined)
  const [saveError, setSaveError] = useState('')
  const ownedCars = currentUser ? cars.filter((car) => car.ownerId === currentUser.id) : []

  function submitLogin(event) {
    event.preventDefault()
    const result = login(loginFields.identifier, loginFields.password)
    setAuthError(result.ok ? '' : t(result.error))
  }

  function submitRegister(event) {
    event.preventDefault()
    const result = register(registerFields)
    setAuthError(result.ok ? '' : t(result.error))
  }

  function saveCar(car) {
    const storedCar = {
      ...car,
      ownerId: currentUser?.id,
      ownerName: currentUser?.username,
    }
    let nextCars
    if (editing?.id) {
      if (editing.ownerId !== currentUser?.id) {
        setSaveError(t('ownershipError'))
        return
      }
      nextCars = cars.map((item) => item.id === editing.id ? { ...storedCar, id: editing.id } : item)
    } else {
      nextCars = [...cars, { ...storedCar, id: createCarId() }]
    }
    if (!updateCars(nextCars)) {
      setSaveError(t('adminError'))
      return
    }
    setEditing(undefined)
    setSaveError('')
  }

  function deleteCar(car) {
    if (car.ownerId !== currentUser?.id) {
      setSaveError(t('ownershipError'))
      return
    }
    if (window.confirm(t('confirmDelete')) && !updateCars(cars.filter((item) => item.id !== car.id))) {
      setSaveError(t('adminError'))
    }
  }

  function handleLogout() {
    logout()
    setActiveTab('login')
    setAuthError('')
    setEditing(undefined)
    setSaveError('')
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className={`admin-modal ${currentUser ? 'admin-modal-wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby="admin-title">
        <button className="modal-close icon-button" onClick={onClose} aria-label={t('close')}>×</button>
        {!currentUser ? (
          <div className="login-panel">
            <span className="admin-mark">R</span>
            <p className="eyebrow"><span className="eyebrow-line" />ROAM ADMIN</p>
            <h2 id="admin-title">{activeTab === 'login' ? t('loginTitle') : t('registerTitle')}</h2>
            <div className="auth-tabs" role="tablist">
              <button type="button" role="tab" aria-selected={activeTab === 'login'} className={activeTab === 'login' ? 'is-selected' : ''} onClick={() => { setActiveTab('login'); setAuthError('') }}>{t('login')}</button>
              <button type="button" role="tab" aria-selected={activeTab === 'register'} className={activeTab === 'register' ? 'is-selected' : ''} onClick={() => { setActiveTab('register'); setAuthError('') }}>{t('register')}</button>
            </div>
            <p className="login-hint">{activeTab === 'login' ? t('loginHint') : t('registerHint')}</p>
            {activeTab === 'login' ? (
              <form onSubmit={submitLogin} className="login-form">
                <label>{t('usernameOrEmail')}<input autoFocus autoComplete="username" value={loginFields.identifier} onChange={(event) => setLoginFields({ ...loginFields, identifier: event.target.value })} /></label>
                <label>{t('password')}<input type="password" autoComplete="current-password" value={loginFields.password} onChange={(event) => setLoginFields({ ...loginFields, password: event.target.value })} /></label>
                {authError && <p className="inline-error" role="alert">{authError}</p>}
                <button className="button button-primary">{t('login')} <span aria-hidden="true">↗</span></button>
                <p className="demo-credentials">{t('demoCredentials')}</p>
              </form>
            ) : (
              <form onSubmit={submitRegister} className="login-form">
                <label>{t('username')}<input autoComplete="username" value={registerFields.username} onChange={(event) => setRegisterFields({ ...registerFields, username: event.target.value })} /></label>
                <label>{t('fullName')}<input autoComplete="name" value={registerFields.fullName} onChange={(event) => setRegisterFields({ ...registerFields, fullName: event.target.value })} /></label>
                <label>{t('email')}<input type="email" autoComplete="email" value={registerFields.email} onChange={(event) => setRegisterFields({ ...registerFields, email: event.target.value })} /></label>
                <label>{t('password')}<input type="password" autoComplete="new-password" value={registerFields.password} onChange={(event) => setRegisterFields({ ...registerFields, password: event.target.value })} /></label>
                {authError && <p className="inline-error" role="alert">{authError}</p>}
                <button className="button button-primary">{t('register')} <span aria-hidden="true">↗</span></button>
              </form>
            )}
          </div>
        ) : (
          <div className="dashboard">
            <div className="dashboard-heading">
              <div><p className="eyebrow"><span className="eyebrow-line" />ROAM ADMIN</p><h2 id="admin-title">{t('dashboard')}</h2><p className="dashboard-user">{currentUser.fullName} · {currentUser.email}</p></div>
              <button className="button button-quiet" onClick={handleLogout}>{t('logout')}</button>
            </div>
            {editing !== undefined ? (
              <>{saveError && <p className="inline-error" role="alert">{saveError}</p>}<CarEditor key={editing?.id || 'new-car'} car={editing?.id ? editing : null} t={t} onCancel={() => setEditing(undefined)} onSave={saveCar} /></>
            ) : (
              <>
                <div className="dashboard-toolbar"><span>{ownedCars.length} {t('results')}</span><button className="button button-primary" onClick={() => setEditing({})}>＋ {t('addCar')}</button></div>
                {saveError && <p className="inline-error" role="alert">{saveError}</p>}
                {ownedCars.length ? <div className="admin-car-list">{ownedCars.map((car) => (
                  <article className="admin-car-row" key={car.id}>
                    <img src={car.image} alt="" />
                    <div className="admin-car-name"><strong>{car.title?.[language] || `${car.brand} ${car.model}`}</strong><span>{car.year} · {car.pricePerDay} AZN {t('perDay')}</span></div>
                    <button className="button button-quiet" onClick={() => setEditing(car)}>{t('editCar')}</button>
                    <button className="button button-danger" onClick={() => deleteCar(car)}>{t('delete')}</button>
                  </article>
                ))}</div> : <div className="empty-state admin-empty"><span>＋</span><p>{t('noOwnedCars')}</p></div>}
                {loadError && <p className="inline-error" role="alert">{t('adminError')} {loadError}</p>}
              </>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
