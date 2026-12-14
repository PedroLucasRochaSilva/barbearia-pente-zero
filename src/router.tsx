import { createBrowserRouter } from 'react-router'
import { RootLayout } from '@/components/layout/RootLayout'
import { SiteLayout } from '@/components/layout/SiteLayout'
import { RouteError } from '@/pages/RouteError'

/** Cada página é um arquivo separado, baixado só quando alguém a abre. */
export const router = createBrowserRouter([
  {
    Component: RootLayout,
    ErrorBoundary: RouteError,
    HydrateFallback: () => null,
    children: [
      {
        Component: SiteLayout,
        children: [
          { index: true, lazy: () => import('@/pages/HomePage') },
          { path: 'cortes', lazy: () => import('@/pages/CutsPage') },
          { path: 'cortes/:slug', lazy: () => import('@/pages/CutPage') },
          { path: 'trancas', lazy: () => import('@/pages/BraidsPage') },
          { path: 'barber-ai', lazy: () => import('@/pages/BarberAiPage') },
          { path: 'simulador', lazy: () => import('@/pages/SimulatorPage') },
          { path: 'servicos', lazy: () => import('@/pages/ServicesPage') },
          { path: 'agendar', lazy: () => import('@/pages/BookingPage') },
          { path: 'agendar/confirmado', lazy: () => import('@/pages/ConfirmedPage') },
          { path: '*', lazy: () => import('@/pages/NotFoundPage') },
        ],
      },
      {
        path: 'admin',
        lazy: () => import('@/pages/admin/AdminLayout'),
        children: [
          { index: true, lazy: () => import('@/pages/admin/AppointmentsPage') },
          { path: 'servicos', lazy: () => import('@/pages/admin/ServicesPage') },
          { path: 'barbeiros', lazy: () => import('@/pages/admin/BarbersPage') },
          { path: 'horarios', lazy: () => import('@/pages/admin/HoursPage') },
          { path: 'clientes', lazy: () => import('@/pages/admin/ClientsPage') },
        ],
      },
    ],
  },
])
