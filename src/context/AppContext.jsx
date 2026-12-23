import { useCallback, useEffect, useMemo, useState } from 'react'
import translations from '../data/translations'
import AppContext from './appContext'

const LANGUAGES = ['az', 'tr', 'en']
const CAR_STORAGE_KEY = 'rentacar-cars-v2'
const ADMIN_STORAGE_KEY = 'rentacar-admins'
const SESSION_STORAGE_KEY = 'rentacar-admin-session'
const DEFAULT_ADMIN = {
  id: 'default',
  username: 'admin',
  fullName: 'Roam Admin',
  email: 'admin@rentacar.az',
  password: 'admin123',
}

function readPreference(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback
  } catch {
    return fallback
  }
}

function mergeCars(seedCars, savedStore) {
  if (!savedStore || !Array.isArray(savedStore.cars)) return seedCars
  const deletedIds = new Set(Array.isArray(savedStore.deletedIds) ? savedStore.deletedIds : [])
  const savedById = new Map(savedStore.cars.map((car) => [String(car.id), car]))
  const seedIds = new Set(seedCars.map((car) => String(car.id)))
  const mergedSeed = seedCars
    .filter((car) => !deletedIds.has(String(car.id)))
    .map((car) => savedById.get(String(car.id)) || car)
  const adminCars = savedStore.cars.filter((car) => !seedIds.has(String(car.id)))
  return [...mergedSeed, ...adminCars]
}

function createId() {
  return globalThis.crypto?.randomUUID?.() || `admin-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function AppProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    const saved = readPreference('rentacar-language', 'az')
    return LANGUAGES.includes(saved) ? saved : 'az'
  })
  const [theme, setTheme] = useState(() => readPreference('rentacar-theme', 'light'))
  const [admins, setAdmins] = useState(() => {
    try {
      const saved = localStorage.getItem(ADMIN_STORAGE_KEY)
      const parsed = saved ? JSON.parse(saved) : []
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  })
  const [sessionId, setSessionId] = useState(() => readPreference(SESSION_STORAGE_KEY, ''))
  const [cars, setCars] = useState([])
  const [seedCars, setSeedCars] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const currentUser = sessionId === DEFAULT_ADMIN.id
    ? DEFAULT_ADMIN
    : admins.find((admin) => admin.id === sessionId) || null

  useEffect(() => {
    document.documentElement.lang = language
    try {
      localStorage.setItem('rentacar-language', language)
    } catch {
      // The selected language remains available for this session.
    }
  }, [language])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('rentacar-theme', theme)
    } catch {
      // The selected theme remains available for this session.
    }
  }, [theme])

  useEffect(() => {
    let active = true
    async function loadCars() {
      try {
        const response = await fetch('/db.json')
        if (!response.ok) throw new Error(`Car data request failed (${response.status}).`)
        const data = await response.json()
        if (!Array.isArray(data.cars)) throw new Error('The car data file is missing its cars array.')
        let savedStore = null
        try {
          const saved = localStorage.getItem(CAR_STORAGE_KEY)
          savedStore = saved ? JSON.parse(saved) : null
        } catch (error) {
          if (active) setLoadError(error.message || 'Unable to read saved car changes.')
        }
        if (active) {
          setSeedCars(data.cars)
          setCars(mergeCars(data.cars, savedStore))
        }
      } catch (error) {
        if (active) setLoadError(error.message || 'Unable to load cars.')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadCars()
    return () => { active = false }
  }, [])

  const updateCars = useCallback((nextCars) => {
    const nextIds = new Set(nextCars.map((car) => String(car.id)))
    const deletedIds = seedCars.filter((car) => !nextIds.has(String(car.id))).map((car) => String(car.id))
    try {
      localStorage.setItem(CAR_STORAGE_KEY, JSON.stringify({ cars: nextCars, deletedIds }))
      setCars(nextCars)
      setLoadError('')
      return true
    } catch (error) {
      setLoadError(error.message || 'Unable to save car changes.')
      return false
    }
  }, [seedCars])

  const login = useCallback((identifier, password) => {
    const normalized = identifier.trim().toLowerCase()
    const account = [DEFAULT_ADMIN, ...admins].find((admin) =>
      (admin.email.toLowerCase() === normalized || admin.username.toLowerCase() === normalized) &&
      admin.password === password,
    )
    if (!account) return { ok: false, error: 'invalidCredentials' }
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, account.id)
      setSessionId(account.id)
      return { ok: true }
    } catch (error) {
      return { ok: false, error: error.message || 'authStorageError' }
    }
  }, [admins])

  const register = useCallback(({ username, fullName, email, password }) => {
    const cleanUsername = username.trim()
    const cleanEmail = email.trim().toLowerCase()
    if (!cleanUsername || !fullName.trim() || !cleanEmail || !password) {
      return { ok: false, error: 'requiredFields' }
    }
    if (password.length < 6) return { ok: false, error: 'passwordTooShort' }
    const allAdmins = [DEFAULT_ADMIN, ...admins]
    if (allAdmins.some((admin) => admin.username.toLowerCase() === cleanUsername.toLowerCase())) {
      return { ok: false, error: 'duplicateUsername' }
    }
    if (allAdmins.some((admin) => admin.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'duplicateEmail' }
    }
    const account = { id: createId(), username: cleanUsername, fullName: fullName.trim(), email: cleanEmail, password }
    const nextAdmins = [...admins, account]
    try {
      localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(nextAdmins))
      localStorage.setItem(SESSION_STORAGE_KEY, account.id)
      setAdmins(nextAdmins)
      setSessionId(account.id)
      return { ok: true }
    } catch (error) {
      return { ok: false, error: error.message || 'authStorageError' }
    }
  }, [admins])

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY)
    } catch (error) {
      setLoadError(error.message || 'Unable to clear the admin session.')
    }
    setSessionId('')
  }, [])

  const value = useMemo(() => ({
    language,
    setLanguage,
    theme,
    setTheme,
    cars,
    updateCars,
    loading,
    loadError,
    currentUser,
    login,
    register,
    logout,
    t: (key) => translations[language][key] || translations.en[key] || key,
  }), [language, theme, cars, updateCars, loading, loadError, currentUser, login, register, logout])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
