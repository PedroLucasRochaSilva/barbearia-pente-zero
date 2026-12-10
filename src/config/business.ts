import type { OpeningHours } from '@/domain/types'

/**
 * Dados da barbearia. Este é o arquivo a editar para pôr o site no ar.
 *
 * Tudo aqui é demonstrativo. Com `isDemo: true` o site avisa isso ao visitante e não
 * publica os dados estruturados (JSON-LD) de um negócio que não existe.
 */
export const business = {
  isDemo: true,
  name: 'Pente Zero',
  category: 'Barbearia',
  slogan: 'Seu estilo. Sua identidade.',
  tagline: 'Mais do que um corte, uma experiência feita para você.',
  /** WhatsApp só com DDI+DDD+número, ex.: '5581912345678'. Vazio: os botões de WhatsApp não aparecem. */
  whatsapp: '',
  timeZone: 'America/Recife',
  address: { street: 'Rua da Aurora', district: 'Boa Vista', city: 'Recife', region: 'PE' },
  email: 'contato@pentezero.example',
} as const

const h = (hour: number) => hour * 60

/** Horário de funcionamento. Com o Supabase ligado, vale a tabela `business_hours`. */
export const openingHours: OpeningHours[] = [
  { weekday: 0, open: null, close: null },
  { weekday: 1, open: null, close: null },
  { weekday: 2, open: h(9), close: h(20) },
  { weekday: 3, open: h(9), close: h(20) },
  { weekday: 4, open: h(9), close: h(20) },
  { weekday: 5, open: h(9), close: h(20) },
  { weekday: 6, open: h(8), close: h(18) },
]

/** Textos de exemplo. Troque por avaliações reais, com autorização de quem escreveu. */
export const testimonials = [
  {
    quote: 'Mostrei a foto do mid fade no celular e saí com o mesmo corte. O barbeiro ainda explicou qual pente usou.',
    author: 'Cliente de exemplo 1',
    service: 'Corte masculino',
  },
  {
    quote: 'Marquei pelo site às onze da noite e às dez da manhã já estava na cadeira.',
    author: 'Cliente de exemplo 2',
    service: 'Corte + barba',
  },
  {
    quote: 'Meu filho escolheu o desenho no catálogo antes de ir. Primeira vez que ele não reclamou.',
    author: 'Cliente de exemplo 3',
    service: 'Corte infantil',
  },
]
