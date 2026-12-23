import { Link } from 'react-router-dom'
import useApp from '../context/useApp'

function ThemeIcon({ theme }) {
  return theme === 'dark'
    ? <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></svg>
    : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.2A8.4 8.4 0 0 1 8.8 3.8 8.5 8.5 0 1 0 20.2 15.2Z" /></svg>
}

export default function Header({ onLogoClick }) {
  const { language, setLanguage, theme, setTheme, t } = useApp()
  return (
    <header className="site-header">
      <div className="header-inner">
        <button className="brand-mark" onClick={onLogoClick} aria-label={t('loginTitle')}>
          <span className="brand-symbol">R</span><span className="brand-name">roam<span>.</span></span>
        </button>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="/#cars">{t('navCars')}</a>
          <a href="/#why-us">{t('navWhy')}</a>
          <a href="/#contact">{t('navContact')}</a>
        </nav>
        <div className="header-actions">
          <label className="language-select">
            <span className="sr-only">{t('languageLabel')}</span>
            <select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label={t('languageLabel')}>
              <option value="az">AZ</option><option value="tr">TR</option><option value="en">EN</option>
            </select>
          </label>
          <button className="icon-button theme-toggle" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={t('themeToggle')}>
            <ThemeIcon theme={theme} />
          </button>
          <Link className="header-cta" to="/#cars">{t('exploreCars')} <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
    </header>
  )
}
