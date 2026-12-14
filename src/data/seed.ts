import type { Barber, Service } from '@/domain/types'

/**
 * Catálogo inicial, com preços e nomes demonstrativos.
 * Depois do primeiro acesso, edite pelo painel (/admin). Para o Supabase, os mesmos
 * valores estão em supabase/seed.sql.
 */
export const seedServices: Service[] = [
  {
    id: 'corte-masculino',
    name: 'Corte masculino',
    description: 'Qualquer corte do catálogo, com lavagem e finalização.',
    priceCents: 5000,
    durationMin: 45,
    active: true,
  },
  {
    id: 'corte-infantil',
    name: 'Corte infantil',
    description: 'Até 12 anos, com um responsável ao lado.',
    priceCents: 4000,
    durationMin: 30,
    active: true,
  },
  {
    id: 'barba',
    name: 'Barba',
    description: 'Toalha quente, desenho na navalha e óleo.',
    priceCents: 3500,
    durationMin: 30,
    active: true,
  },
  {
    id: 'corte-barba',
    name: 'Corte + barba',
    description: 'Os dois serviços na mesma cadeira, sem esperar.',
    priceCents: 7500,
    durationMin: 75,
    active: true,
  },
  {
    id: 'pigmentacao',
    name: 'Pigmentação',
    description: 'Preenche falhas da barba ou do contorno. Dura em média uma semana.',
    priceCents: 3000,
    durationMin: 30,
    active: true,
  },
  {
    id: 'sobrancelha',
    name: 'Sobrancelha',
    description: 'Limpeza e alinhamento na navalha ou na pinça.',
    priceCents: 1500,
    durationMin: 15,
    active: true,
  },
  {
    id: 'platinado',
    name: 'Platinado',
    description: 'Descoloração, matização e hidratação. Inclui teste de mecha.',
    priceCents: 15000,
    durationMin: 150,
    active: true,
  },
  {
    id: 'trancas',
    name: 'Tranças',
    description: 'Nagô, box braids, twist e outras. Preço a partir de: o valor final depende do tamanho e da espessura.',
    priceCents: 12000,
    durationMin: 120,
    active: true,
  },
]

export const seedBarbers: Barber[] = [
  {
    id: 'davi',
    name: 'Davi',
    specialty: 'Degradês e freestyle',
    bio: 'Degradê milimétrico e desenhos na navalha. Pede a referência em foto e explica cada passo da máquina.',
    photoUrl: null,
    workDays: [2, 3, 4, 5, 6],
    active: true,
  },
  {
    id: 'renan',
    name: 'Renan',
    specialty: 'Tesoura e barba',
    bio: 'Tesoura, textura e barba com toalha quente. O corte clássico, feito sem pressa.',
    photoUrl: null,
    workDays: [2, 3, 4, 5, 6],
    active: true,
  },
  {
    id: 'caio',
    name: 'Caio',
    specialty: 'Química e platinado',
    bio: 'Descoloração, matização e cuidado com o fio. Faz o teste de mecha antes de qualquer química.',
    photoUrl: null,
    workDays: [3, 4, 5, 6],
    active: true,
  },
]
