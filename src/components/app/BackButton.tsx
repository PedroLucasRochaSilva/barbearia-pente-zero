import { ChevronLeft } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import { appTabs } from '@/components/layout/nav'

/** Voltar para o app instalado, que não tem os botões do navegador. Some nas abas principais. */
export function BackButton() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  if (appTabs.some((tab) => tab.to === pathname)) return null

  // O React Router guarda a posição no histórico; zero é a primeira tela aberta, sem para onde voltar.
  const canGoBack = Boolean((window.history.state as { idx?: number } | null)?.idx)
  return (
    <button
      type="button"
      aria-label="Voltar"
      onClick={() => (canGoBack ? void navigate(-1) : void navigate('/', { replace: true }))}
      className="-ml-2 grid size-11 shrink-0 place-items-center rounded-fio transition-colors hover:bg-branco/10 active:scale-[0.97]"
    >
      <ChevronLeft aria-hidden="true" className="size-7" />
    </button>
  )
}
