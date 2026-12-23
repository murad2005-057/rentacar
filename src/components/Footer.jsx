import useApp from '../context/useApp'

export default function Footer() {
  const { t } = useApp()
  return (
    <footer className="site-footer" id="contact">
      <div className="footer-inner">
        <div className="footer-brand"><span className="brand-symbol">R</span><span className="brand-name">roam<span>.</span></span></div>
        <p>{t('footerText')}</p>
        <span className="footer-copy">© {new Date().getFullYear()} Roam. {t('footerRights')}</span>
      </div>
    </footer>
  )
}
