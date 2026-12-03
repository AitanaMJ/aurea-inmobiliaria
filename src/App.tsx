import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { Layout } from '@/components/layout/Layout'
import { FavoritesProvider } from '@/hooks/useFavorites'
import { ToastProvider } from '@/components/ui/Toast'
import HomePage from '@/pages/HomePage'

const CatalogPage = lazy(() => import('@/pages/CatalogPage'))
const PropertyPage = lazy(() => import('@/pages/PropertyPage'))
const FavoritesPage = lazy(() => import('@/pages/FavoritesPage'))
const AboutPage = lazy(() => import('@/pages/AboutPage'))
const AppraisalPage = lazy(() => import('@/pages/AppraisalPage'))
const ContactPage = lazy(() => import('@/pages/ContactPage'))
const CreditsPage = lazy(() => import('@/pages/CreditsPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

function PageFallback() {
  return <div className="min-h-[70svh]" aria-busy="true" aria-label="Cargando" />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="propiedades" element={<Suspense fallback={<PageFallback />}><CatalogPage /></Suspense>} />
        <Route path="propiedades/:slug" element={<Suspense fallback={<PageFallback />}><PropertyPage /></Suspense>} />
        <Route path="favoritos" element={<Suspense fallback={<PageFallback />}><FavoritesPage /></Suspense>} />
        <Route path="nosotros" element={<Suspense fallback={<PageFallback />}><AboutPage /></Suspense>} />
        <Route path="tasaciones" element={<Suspense fallback={<PageFallback />}><AppraisalPage /></Suspense>} />
        <Route path="contacto" element={<Suspense fallback={<PageFallback />}><ContactPage /></Suspense>} />
        <Route path="creditos" element={<Suspense fallback={<PageFallback />}><CreditsPage /></Suspense>} />
        <Route path="*" element={<Suspense fallback={<PageFallback />}><NotFoundPage /></Suspense>} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <FavoritesProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </FavoritesProvider>
    </BrowserRouter>
  )
}
