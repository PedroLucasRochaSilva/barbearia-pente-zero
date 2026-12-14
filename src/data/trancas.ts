export interface Braid {
  slug: string
  name: string
  description: string
  /** Quanto tempo a trança costuma durar bem feita. */
  lasts: string
  care: string
  /** Sem foto quando não há uma de licença livre que mostre o estilo com certeza. */
  photos: readonly { name: string; alt: string }[]
}

/** Tipos de trança. Tempo de cadeira e preço dependem do comprimento e da espessura: combine no agendamento. */
export const braids: readonly Braid[] = [
  {
    slug: 'nago',
    name: 'Nagô',
    description:
      'Trança rente ao couro, feita em linhas do começo ao fim. Pode ir reta para trás, em curva ou em zigue-zague, fina ou grossa.',
    lasts: '2 a 4 semanas',
    care: 'Dormir de touca de cetim e hidratar o couro com óleo leve.',
    photos: [
      { name: 'nago-1', alt: 'Rapaz negro de óculos escuros com tranças nagô grossas e retas para trás' },
      { name: 'nago-2', alt: 'Homem branco de olhos claros com tranças nagô finas e loiras' },
      { name: 'nago-3', alt: 'Mulher negra de perfil com nagô fina para trás, em preto e branco' },
    ],
  },
  {
    slug: 'nago-desenhada',
    name: 'Nagô desenhada e colorida',
    description:
      'Nagô com linhas curvas ou em formas, às vezes com fio colorido ou loiro trançado junto. O desenho é combinado antes, como no freestyle.',
    lasts: '2 a 4 semanas',
    care: 'As mesmas da nagô. Evite prender com elástico apertado para não marcar o desenho.',
    photos: [{ name: 'nago-colorida-1', alt: 'Homem negro de jaqueta de couro com nagô loira em linhas curvas' }],
  },
  {
    slug: 'box-braids',
    name: 'Box braids',
    description:
      'Tranças soltas que saem de quadrados divididos no couro. O tamanho do quadrado define a espessura, e o comprimento pode ir do ombro à cintura com fibra.',
    lasts: '4 a 8 semanas',
    care: 'Lavar o couro com xampu diluído e secar bem a raiz para não ficar com cheiro.',
    photos: [
      { name: 'box-braids-2', alt: 'Cabeça vista de cima com box braids masculinas e divisões em triângulo' },
      { name: 'box-braids-1', alt: 'Mulher negra sorrindo, de blusa amarela, com box braids longas' },
      { name: 'box-braids-3', alt: 'Mulher negra encostada na pedra com box braids pretas até a cintura' },
    ],
  },
  {
    slug: 'twist',
    name: 'Twist e início de dread',
    description:
      'Duas mechas torcidas uma na outra, sem a terceira da trança. Fica mais leve que a box braid, e é a forma mais comum de começar um dread.',
    lasts: '3 a 6 semanas; no dread, a torção vira a base',
    care: 'Torcer de novo a raiz quando abrir e usar pouco creme, para não acumular.',
    photos: [
      { name: 'twist-trancas-1', alt: 'Rapaz negro de costas com twists curtos e camisa colorida' },
      { name: 'twist-trancas-2', alt: 'Topo da cabeça com twists e divisões retas' },
      { name: 'twist-trancas-3', alt: 'Rapaz negro de camisa preta com twists de pontas descoloridas' },
    ],
  },
  {
    slug: 'fulani',
    name: 'Fulani',
    description:
      'Mistura nagô na frente, muitas vezes com uma trança no meio da testa, e tranças soltas atrás. Costuma levar miçangas e búzios.',
    lasts: '3 a 6 semanas',
    care: 'Dormir de touca e retirar miçangas pesadas se a raiz puxar.',
    photos: [{ name: 'fulani-1', alt: 'Mulher negra com nagô na frente, tranças soltas atrás e miçangas prateadas' }],
  },
  {
    slug: 'micangas',
    name: 'Tranças com miçangas e búzios',
    description: 'Qualquer trança pode levar miçangas, búzios ou anéis nas pontas ou no meio. Leve as peças ou escolha na hora.',
    lasts: 'O mesmo da trança de base',
    care: 'Tirar as peças de metal antes de molhar.',
    photos: [
      { name: 'micangas-1', alt: 'Mulher negra de top preto com nagô e miçangas brancas nas pontas' },
      { name: 'micangas-2', alt: 'Mulher negra com tranças finas e búzios perto do rosto' },
    ],
  },
  {
    slug: 'knotless',
    name: 'Knotless',
    description:
      'Parecida com a box braid, mas começa só com o cabelo natural e a fibra entra aos poucos. Não tem o nó na raiz, então pesa e puxa menos.',
    lasts: '4 a 8 semanas',
    care: 'As mesmas da box braid.',
    photos: [],
  },
  {
    slug: 'boho',
    name: 'Boho (goddess)',
    description: 'Box braid ou knotless com mechas cacheadas soltas ao longo das tranças, para um visual mais solto.',
    lasts: '3 a 6 semanas',
    care: 'Passar um pouco de creme nos cachos soltos, que embaraçam mais rápido.',
    photos: [],
  },
  {
    slug: 'nago-degrade',
    name: 'Nagô no topo com degradê',
    description: 'Só o topo é trançado em nagô, e a lateral vai em degradê na máquina. Junta barbearia e trança no mesmo horário.',
    lasts: '2 a 3 semanas a trança; o degradê pede retoque antes',
    care: 'As mesmas da nagô.',
    photos: [],
  },
  {
    slug: 'stitch',
    name: 'Stitch braids',
    description: 'Nagô em que cada ponto aparece marcado, como uma costura. As linhas ficam mais retas e definidas.',
    lasts: '2 a 4 semanas',
    care: 'As mesmas da nagô.',
    photos: [],
  },
  {
    slug: 'soltas',
    name: 'Tranças soltas masculinas',
    description: 'Box braids curtas ou médias em cabelo masculino, sem fibra ou com pouca, presas para trás ou soltas.',
    lasts: '3 a 5 semanas',
    care: 'Dormir de touca e lavar o couro com xampu diluído.',
    photos: [],
  },
  {
    slug: 'jumbo',
    name: 'Jumbo braids',
    description: 'Box braids grossas, com quadrados grandes. São menos tranças, então ficam prontas mais rápido.',
    lasts: '3 a 5 semanas',
    care: 'As mesmas da box braid. Pesam mais: evite prender todas no alto da cabeça.',
    photos: [],
  },
  {
    slug: 'twist-senegales',
    name: 'Twist senegalês',
    description: 'Twist longo feito com fibra lisa, torcido em duas mechas até a ponta. Fica com brilho e caimento solto.',
    lasts: '4 a 8 semanas',
    care: 'Selar as pontas com água quente quando abrirem.',
    photos: [],
  },
  {
    slug: 'crochet',
    name: 'Crochet braids',
    description: 'Uma base de nagô recebe mechas prontas presas com agulha de crochê. É rápida e muda o visual sem trançar fio a fio.',
    lasts: '4 a 6 semanas',
    care: 'Lavar a base de nagô com cuidado e secar bem.',
    photos: [],
  },
  {
    slug: 'dreads',
    name: 'Dreads (locs)',
    description: 'Mechas que se fecham e viram cordões permanentes. Começam com twist, entrelaçamento ou crochê e pedem retoque da raiz.',
    lasts: 'Permanente, com retoque da raiz a cada 4 a 8 semanas',
    care: 'Lavar com xampu sem resíduo e secar bem para não ficar com cheiro.',
    photos: [],
  },
]
