export const navigation = [
  { to: '/cortes', label: 'Cortes' },
  { to: '/trancas', label: 'Tranças' },
  { to: '/barber-ai', label: 'Barber AI' },
  { to: '/simulador', label: 'Simulador' },
  { to: '/servicos', label: 'Serviços e preços' },
] as const

/** Abas do app instalado (barra inferior). Nessas páginas não há botão de voltar. */
export const appTabs = [
  { to: '/', label: 'Início' },
  { to: '/cortes', label: 'Cortes' },
  { to: '/barber-ai', label: 'Barber AI' },
  { to: '/servicos', label: 'Preços' },
  { to: '/agendar', label: 'Agendar' },
] as const
