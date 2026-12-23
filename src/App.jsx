import { useState } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { AppProvider } from './context/AppContext.jsx'
import useApp from './context/useApp'
import Header from './components/Header'
import AdminModal from './components/AdminModal'
import Footer from './components/Footer'
import HomePage from './pages/HomePage'
import CarDetailsPage from './pages/CarDetailsPage'
import './App.css'

function AppLayout() {
  const { t } = useApp()
  const [adminOpen, setAdminOpen] = useState(false)

  return (
    <>
      <Header onLogoClick={() => setAdminOpen(true)} />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/car/:id" element={<CarDetailsPage />} />
          <Route path="*" element={<section className="not-found"><h1>{t('notFound')}</h1><Link className="button button-primary" to="/">{t('backHome')}</Link></section>} />
        </Routes>
      </main>
      <Footer />
      {adminOpen && <AdminModal onClose={() => setAdminOpen(false)} />}
    </>
  )
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </AppProvider>
  )
}
