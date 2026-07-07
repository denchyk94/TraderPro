import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout/Layout'
import Dashboard from './pages/Dashboard'
import CurrenciesPage from './pages/CurrenciesPage'
import CommoditiesPage from './pages/CommoditiesPage'
import BondsPage from './pages/BondsPage'

export default function App() {
  // Dynamically inject the Google AdSense script when a publisher ID is configured.
  useEffect(() => {
    const pid = import.meta.env.VITE_ADSENSE_PUBLISHER_ID as string | undefined
    if (!pid) return
    const script = document.createElement('script')
    script.async = true
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${pid}`
    script.crossOrigin = 'anonymous'
    document.head.appendChild(script)
  }, [])

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="currencies" element={<CurrenciesPage />} />
          <Route path="commodities" element={<CommoditiesPage />} />
          <Route path="bonds" element={<BondsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
