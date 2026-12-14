import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { isInstalledApp } from './lib/appMode'
import { listenForInstall } from './lib/install'
import { initNativeApp } from './lib/nativeApp'
import { registerServiceWorker } from './lib/serviceWorker'
import { router } from './router'
import './styles/index.css'

document.documentElement.classList.toggle('modo-app', isInstalledApp())
listenForInstall()
registerServiceWorker()
initNativeApp((to, options) => router.navigate(to as string, options))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
