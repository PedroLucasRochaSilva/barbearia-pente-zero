// Caminhos relativos: este arquivo também é lido pelo vite.config.ts, que não conhece o alias "@".
import { cuts, findCut } from '../data/cuts.ts'
import { business } from './business.ts'

export interface PageSeo {
  title: string
  description: string
}

const { name, address } = business
const suffix = `${name} ${business.category}`

export const pageSeo: Record<string, PageSeo> = {
  '/': {
    title: `${suffix} em ${address.district}, ${address.city}: cortes, barba e horário online`,
    description: `${business.slogan} Veja ${cuts.length} cortes com foto, compare estilos e agende seu horário online na ${name}.`,
  },
  '/cortes': {
    title: `Catálogo de cortes masculinos | ${suffix}`,
    description: 'Degradês, waves, twist, black power, flat top, topete, cacheado, americano, social, buzz cut, mullet e mais, com fotos e como pedir.',
  },
  '/trancas': {
    title: `Tranças: nagô, box braids, twist e fulani | ${suffix}`,
    description: 'Tipos de trança com fotos, quanto tempo duram e como cuidar: nagô, box braids, twist, fulani, knotless, boho e mais.',
  },
  '/barber-ai': {
    title: `Barber AI: descubra o corte ideal para o seu rosto | ${suffix}`,
    description: 'Tire uma selfie ou envie uma foto: o Barber AI mede as proporções do rosto e indica cinco cortes, com o motivo de cada um.',
  },
  '/simulador': {
    title: `Simulador: compare cortes lado a lado | ${suffix}`,
    description: 'Escolha dois cortes, veja fotos de referência e compare altura do degradê, comprimento e manutenção.',
  },
  '/servicos': {
    title: `Serviços e preços | ${suffix}`,
    description: 'Preço e duração de corte masculino, corte infantil, barba, pigmentação, sobrancelha, platinado e tranças.',
  },
  '/agendar': {
    title: `Agendar horário | ${suffix}`,
    description: 'Escolha o serviço, o barbeiro, o dia e o horário livre. Leva menos de um minuto.',
  },
}

export function seoForCut(slug: string | undefined): PageSeo | undefined {
  const cut = findCut(slug)
  return cut && { title: `${cut.name}: fotos e como pedir | ${suffix}`, description: `${cut.summary} ${cut.suits}` }
}

/** Todas as páginas públicas, para gerar um HTML com cabeçalho próprio em cada endereço. */
export const publicPages: Record<string, PageSeo> = {
  ...pageSeo,
  ...Object.fromEntries(cuts.map((c) => [`/cortes/${c.slug}`, seoForCut(c.slug)!])),
}

const fallback = (title: string): PageSeo => ({ title: `${title} | ${suffix}`, description: business.slogan })
export const adminSeo = (title: string) => fallback(`${title} (painel)`)
export const notFoundSeo = fallback('Página não encontrada')
