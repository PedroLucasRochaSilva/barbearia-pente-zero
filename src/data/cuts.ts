export type TopLength = 'curto' | 'médio' | 'longo'
export type Look = 'clássico' | 'atual' | 'marcante'
export type Upkeep = 'baixa' | 'média' | 'alta'

/** Ponto do perfil: [altura na cabeça, comprimento do fio]. 0 = nuca / raspado; 1 = topo / mais longo. */
export type ProfilePoint = readonly [height: number, length: number]

export interface Cut {
  slug: string
  name: string
  /** Frase do cartão do catálogo. */
  summary: string
  description: string
  /** Para quem e para qual ocasião o corte costuma funcionar. */
  suits: string
  /** Como pedir ao barbeiro. */
  ask: string
  styling: string
  guards: string
  look: Look
  top: TopLength
  /** Dias até o contorno perder a definição. */
  upkeepDays: number
  popular: boolean
  photos: readonly { name: string; alt: string }[]
  profile: readonly ProfilePoint[]
}

export const cuts: readonly Cut[] = [
  {
    slug: 'low-fade',
    name: 'Degradê (Low Fade)',
    summary: 'O degradê começa logo acima da orelha e deixa a lateral mais cheia.',
    description:
      'A máquina zera só a faixa junto da orelha e da nuca, e o fio cresce rápido dali para cima. É o degradê mais discreto dos três: de frente, quase não se vê pele.',
    suits: 'Quem quer o primeiro degradê, trabalha em ambiente formal ou prefere não marcar o formato da cabeça.',
    ask: 'Low fade, começando um dedo acima da orelha. Diga se quer zerar na navalha ou deixar sombra.',
    styling: 'Pomada fosca no topo, penteada com os dedos.',
    guards: '0 a 3',
    look: 'atual',
    top: 'médio',
    upkeepDays: 20,
    popular: false,
    photos: [
      { name: 'low-fade-3', alt: 'Homem negro de camisa branca com degradê baixo e topo curto penteado' },
      { name: 'low-fade-2', alt: 'Homem de barba com degradê baixo e topo ondulado' },
      { name: 'low-fade-1', alt: 'Barbeiro tatuado passa a máquina atrás da orelha e finaliza um degradê baixo' },
    ],
    profile: [[0, 0.03], [0.14, 0.06], [0.32, 0.34], [0.6, 0.46], [0.76, 0.72], [1, 0.86]],
  },
  {
    slug: 'mid-fade',
    name: 'Mid Fade',
    summary: 'A transição fica na altura da têmpora, entre o discreto e o marcado.',
    description:
      'O degradê sobe até o meio da lateral, na linha da têmpora. Dá contraste com o topo sem expor tanto a pele quanto o high fade, e aceita bem um risco lateral.',
    suits: 'A maioria dos tipos de cabelo, do liso ao crespo. Boa escolha para quem usa risco ou topete.',
    ask: 'Mid fade na altura da têmpora. Combine o comprimento do topo e se quer o risco feito na navalha.',
    styling: 'Pomada com brilho para risco lateral, ou fosca para textura.',
    guards: '0 a 2',
    look: 'atual',
    top: 'médio',
    upkeepDays: 15,
    popular: true,
    photos: [
      { name: 'mid-fade-3', alt: 'Perfil de homem negro de barba cheia com mid fade e topo curto, em fundo cinza' },
      { name: 'mid-fade-2', alt: 'Homem de barba com mid fade e topete texturizado' },
      { name: 'mid-fade-1', alt: 'Rapaz de jaqueta jeans com mid fade e risco lateral marcado' },
      { name: 'mid-fade-4', alt: 'Barbeiro finaliza um mid fade em cliente negro de topo cacheado e descolorido' },
    ],
    profile: [[0, 0.03], [0.3, 0.05], [0.5, 0.3], [0.66, 0.42], [0.78, 0.76], [1, 0.88]],
  },
  {
    slug: 'high-fade',
    name: 'High Fade',
    summary: 'A pele aparece até o alto da lateral e todo o volume fica no topo.',
    description:
      'O degradê fecha perto do alto da cabeça. É o de maior contraste e também o que mais denuncia o crescimento: em duas semanas a lateral já mudou.',
    suits: 'Quem gosta de visual marcado e volta à barbearia com frequência.',
    ask: 'High fade zerado até acima da têmpora. Leve uma foto: a altura muda muito de um barbeiro para outro.',
    styling: 'Com o topo curto, só um pouco de pomada fosca.',
    guards: '0 a 1',
    look: 'marcante',
    top: 'curto',
    upkeepDays: 12,
    popular: false,
    photos: [
      { name: 'high-fade-3', alt: 'Perfil de homem negro de barba com degradê alto, em fundo rosa' },
      { name: 'high-fade-2', alt: 'Cliente de costas na cadeira com degradê alto recém-feito' },
      { name: 'high-fade-1', alt: 'Retrato em preto e branco de rapaz com high fade e topo curto' },
    ],
    profile: [[0, 0.03], [0.5, 0.05], [0.68, 0.26], [0.8, 0.48], [1, 0.56]],
  },
  {
    slug: 'taper-fade',
    name: 'Taper Fade',
    summary: 'Só a costeleta e a nuca são afinadas; o resto da lateral fica inteiro.',
    description:
      'Em vez de contornar a cabeça toda, o degradê aparece em dois pontos: na costeleta e na nuca. O acabamento fica limpo e o comprimento da lateral continua lá.',
    suits: 'Quem usa barba cheia, cabelo ondulado ou crespo e quer manter volume.',
    ask: 'Taper só na costeleta e na nuca, sem subir a máquina na lateral.',
    styling: 'Secador para dar volume, com spray ou pomada leve.',
    guards: '0,5 a 4',
    look: 'clássico',
    top: 'longo',
    upkeepDays: 25,
    popular: true,
    photos: [
      { name: 'taper-fade-3', alt: 'Rapaz de jaqueta jeans com taper e topo curto crespo' },
      { name: 'taper-fade-2', alt: 'Perfil de homem com taper na costeleta e na nuca' },
      { name: 'taper-fade-1', alt: 'Homem de barba cheia e topete com taper na costeleta, em fundo claro' },
    ],
    profile: [[0, 0.05], [0.08, 0.16], [0.2, 0.44], [0.6, 0.52], [0.78, 0.82], [1, 0.96]],
  },
  {
    slug: 'waves',
    name: 'Waves (360)',
    summary: 'Topo bem baixo, com ondas que giram em volta da cabeça.',
    description:
      'O barbeiro deixa o topo rente e uniforme e marca o contorno. As ondas não saem da máquina: aparecem com escovação diária e touca, em quatro a oito semanas.',
    suits: 'Cabelo crespo ou bem cacheado, de quem tem paciência para escovar todo dia.',
    ask: 'Topo baixo e uniforme, com a máquina a favor do crescimento, e contorno na navalha. Diga que está fazendo waves.',
    styling: 'Escova de cerdas macias, pomada ou creme de waves e touca (durag) para dormir.',
    guards: '1 a 2 no topo, 0 no contorno',
    look: 'atual',
    top: 'curto',
    upkeepDays: 14,
    popular: true,
    photos: [
      { name: 'waves-1', alt: 'Rapaz negro de camiseta preta olhando para baixo, com waves definidas e contorno marcado' },
      { name: 'waves-2', alt: 'Homem negro de barba, de perfil, com waves no topo e degradê baixo' },
    ],
    profile: [[0, 0.03], [0.15, 0.08], [0.4, 0.14], [0.7, 0.16], [1, 0.16]],
  },
  {
    slug: 'twist',
    name: 'Twist (esponja)',
    summary: 'Topo crespo enrolado em pequenos cachos, com degradê na lateral.',
    description:
      'Com o topo entre 3 e 8 cm, a esponja de twist ou o pente de dedos enrola o crespo em mechas pequenas. A lateral costuma ir em degradê para o topo aparecer.',
    suits: 'Cabelo crespo com algum comprimento no topo. É um bom passo para quem pensa em dread.',
    ask: 'Degradê na lateral (baixo ou médio) e topo com 3 a 8 cm, só aparado em volta. Peça para passar a esponja no fim.',
    styling: 'Creme ou gel de twist e esponja em movimentos circulares. Refaça a cada dois ou três dias.',
    guards: '0 a 2 na lateral, tesoura no topo',
    look: 'atual',
    top: 'médio',
    upkeepDays: 18,
    popular: true,
    photos: [
      { name: 'twist-1', alt: 'Rapaz negro de camiseta azul e corrente dourada com twist curto no topo' },
      { name: 'twist-2', alt: 'Perfil de rapaz negro com twist no topo e degradê alto' },
    ],
    profile: [[0, 0.03], [0.3, 0.06], [0.5, 0.3], [0.7, 0.6], [1, 0.66]],
  },
  {
    slug: 'black-power',
    name: 'Black Power',
    summary: 'O crespo solto e arredondado, com volume em toda a cabeça.',
    description:
      'O cabelo cresce em todas as direções e o barbeiro só dá forma: arredonda o volume com tesoura e limpa a nuca e a costeleta. Quanto mais comprido, mais o formato conta.',
    suits: 'Cabelo crespo ou cacheado fechado, de quem quer deixar crescer e mostrar a textura.',
    ask: 'Só forma no black, arredondando com tesoura. Combine quanto tirar e se quer contorno na testa.',
    styling: 'Creme de pentear ou leave-in, e garfo (pente de dentes largos) para levantar a raiz.',
    guards: 'Tesoura',
    look: 'marcante',
    top: 'longo',
    upkeepDays: 45,
    popular: false,
    photos: [
      { name: 'black-power-1', alt: 'Homem negro de barba com black power curto e arredondado, em preto e branco' },
      { name: 'black-power-2', alt: 'Perfil de homem negro com black power alto, em luz baixa' },
    ],
    profile: [[0, 0.4], [0.2, 0.62], [0.5, 0.8], [0.8, 0.9], [1, 0.92]],
  },
  {
    slug: 'corte-americano',
    name: 'Corte americano',
    summary: 'Topo curto e uniforme, lateral baixa e frente reta.',
    description:
      'Vem do corte militar. O topo é feito na máquina ou na tesoura, um pouco mais longo na frente, e a linha da testa sai bem desenhada. Fica pronto sem pentear.',
    suits: 'Rotina de treino, calor e quem não quer pensar no cabelo de manhã.',
    ask: 'Corte americano com pente 3 ou 4 no topo e a lateral disfarçada. Peça o contorno da testa reto.',
    styling: 'Nenhuma. Toalha e pronto.',
    guards: '0 a 4',
    look: 'clássico',
    top: 'curto',
    upkeepDays: 18,
    popular: true,
    photos: [
      { name: 'corte-americano-3', alt: 'Homem negro sorrindo, de regata, com corte americano curto e barba rente' },
      { name: 'corte-americano-1', alt: 'Cliente de perfil enquanto o barbeiro desenha a linha da testa em um corte americano' },
      { name: 'corte-americano-2', alt: 'Rapaz de camisa listrada com corte americano bem curto' },
    ],
    profile: [[0, 0.04], [0.25, 0.07], [0.5, 0.16], [0.7, 0.24], [1, 0.36]],
  },
  {
    slug: 'social-classico',
    name: 'Social clássico',
    summary: 'Feito na tesoura, penteado para o lado ou para trás.',
    description:
      'A lateral acompanha o formato da cabeça sem mostrar pele, e o topo tem comprimento para pentear. Cresce bem: depois de um mês ainda parece cortado.',
    suits: 'Trabalho formal, casamento, foto de documento e quem corta uma vez por mês.',
    ask: 'Social na tesoura, sem máquina zero. Mostre para que lado você penteia.',
    styling: 'Pomada à base de água, no cabelo úmido, com pente fino.',
    guards: '4 e tesoura',
    look: 'clássico',
    top: 'longo',
    upkeepDays: 30,
    popular: true,
    photos: [
      { name: 'social-classico-1', alt: 'Homem de blazer azul-marinho, de perfil, com corte social penteado para o lado' },
      { name: 'social-classico-2', alt: 'Homem de camiseta preta com cabelo social penteado para trás' },
    ],
    profile: [[0, 0.2], [0.2, 0.38], [0.6, 0.5], [0.76, 0.82], [1, 1]],
  },
  {
    slug: 'buzz-cut',
    name: 'Buzz Cut',
    summary: 'Um pente só na cabeça inteira, com contorno limpo.',
    description:
      'O mesmo comprimento da nuca à testa. Sem volume para distrair, o contorno é o que faz a diferença entre um corte de barbearia e uma máquina em casa.',
    suits: 'Quem está com entradas, quer recomeçar o cabelo ou gosta de praticidade total.',
    ask: 'Buzz cut no pente 1 ou 2. Comece pelo maior: dá para baixar, não dá para subir.',
    styling: 'Nenhuma. Use protetor solar no couro cabeludo.',
    guards: '1 ou 2',
    look: 'marcante',
    top: 'curto',
    upkeepDays: 14,
    popular: false,
    photos: [
      { name: 'buzz-cut-1', alt: 'Homem de costas, de suéter amarelo, com buzz cut uniforme' },
      { name: 'buzz-cut-2', alt: 'Retrato em preto e branco de homem de óculos com buzz cut claro' },
      { name: 'buzz-cut-3', alt: 'Perfil de homem negro de cavanhaque com buzz cut, em luz baixa' },
    ],
    profile: [[0, 0.14], [1, 0.16]],
  },
  {
    slug: 'mullet',
    name: 'Mullet',
    summary: 'Curto na frente e na lateral, comprido na nuca.',
    description:
      'A versão atual troca o volume dos anos 80 por lateral em degradê e franja curta. A nuca fica comprida e desfiada, e é ela que dá o movimento.',
    suits: 'Cabelo liso ou ondulado e quem quer ser reconhecido pelo corte.',
    ask: 'Mullet com a lateral em degradê. Combine o comprimento da nuca antes de começar.',
    styling: 'Spray de sal na nuca, amassando com as mãos.',
    guards: '1 a 3 e tesoura',
    look: 'marcante',
    top: 'médio',
    upkeepDays: 28,
    popular: false,
    photos: [
      { name: 'mullet-1', alt: 'Rapaz de bigode, de perfil, com mullet de franja curta e nuca comprida' },
      { name: 'mullet-2', alt: 'Pessoa tatuada de óculos escuros com mullet e lateral em degradê' },
    ],
    profile: [[0, 1], [0.22, 0.9], [0.34, 0.14], [0.5, 0.14], [0.68, 0.4], [0.8, 0.68], [1, 0.74]],
  },
  {
    slug: 'corte-disfarcado',
    name: 'Corte disfarçado',
    summary: 'A lateral diminui aos poucos, sem chegar à pele.',
    description:
      'O barbeiro trabalha com tesoura sobre pente e pentes vizinhos para apagar qualquer marca. A lateral fica baixa, mas sempre com cabelo.',
    suits: 'Quem acha o degradê zerado marcado demais, e cabelos finos ou claros.',
    ask: 'Disfarçado sem zerar, do pente 2 para cima, com acabamento na tesoura.',
    styling: 'Creme de pentear ou pomada leve.',
    guards: '2 a 4',
    look: 'clássico',
    top: 'médio',
    upkeepDays: 28,
    popular: false,
    photos: [
      { name: 'corte-disfarcado-1', alt: 'Barbeiro usa tesoura na barba de cliente com a lateral do cabelo disfarçada' },
      { name: 'corte-disfarcado-2', alt: 'Homem de jaqueta jeans com lateral disfarçada e topo curto' },
    ],
    profile: [[0, 0.12], [0.2, 0.2], [0.45, 0.32], [0.7, 0.5], [1, 0.7]],
  },
  {
    slug: 'freestyle',
    name: 'Freestyle',
    summary: 'Linhas e desenhos feitos na navalha sobre o degradê.',
    description:
      'O degradê vira fundo para o desenho: de um risco simples a formas geométricas. O traço fica nítido por cerca de uma semana e some em três.',
    suits: 'Campeonato, show, aniversário ou só vontade de mudar sem mexer no comprimento.',
    ask: 'Leve a referência do desenho e confirme de que lado ele fica.',
    styling: 'Nenhuma no desenho. Pomada fosca no topo.',
    guards: '0 e navalha',
    look: 'marcante',
    top: 'médio',
    upkeepDays: 8,
    popular: false,
    photos: [
      { name: 'freestyle-1', alt: 'Homem de barba com formas triangulares desenhadas na lateral do cabelo' },
      { name: 'freestyle-2', alt: 'Lateral em degradê com duas linhas cruzadas feitas na navalha' },
      { name: 'freestyle-3', alt: 'Rapaz negro sorrindo, com topo alto e risco na lateral do degradê' },
    ],
    profile: [[0, 0.03], [0.26, 0.05], [0.4, 0.24], [0.44, 0.02], [0.48, 0.28], [0.54, 0.02], [0.6, 0.34], [0.78, 0.74], [1, 0.86]],
  },
  {
    slug: 'french-crop',
    name: 'French Crop',
    summary: 'Franja curta e reta na testa, com a lateral baixa.',
    description:
      'O topo fica curto e texturizado, e a franja é cortada reta, na altura da sobrancelha. A lateral e a nuca descem em degradê ou taper, e o contraste entre os dois é o que desenha o corte.',
    suits: 'Cabelo liso ou ondulado e grosso. Boa saída para quem tem entradas e quer disfarçar a linha da testa.',
    ask: 'French crop com a franja reta na altura da sobrancelha e a lateral em taper ou low fade.',
    styling: 'Argila ou pomada fosca, empurrando a franja para a frente com os dedos.',
    guards: '1 a 3 e tesoura',
    look: 'atual',
    top: 'curto',
    upkeepDays: 21,
    popular: false,
    photos: [
      { name: 'french-crop-1', alt: 'Retrato de rapaz de frente, com franja curta e reta e a lateral baixa' },
      { name: 'french-crop-2', alt: 'Rapaz olhando por cima do ombro, com franja reta e lateral em degradê' },
    ],
    profile: [[0, 0.03], [0.2, 0.05], [0.36, 0.2], [0.6, 0.4], [0.84, 0.52], [1, 0.46]],
  },
  {
    slug: 'textured-crop',
    name: 'Textured Crop',
    summary: 'Topo desfiado e com volume, sobre a lateral curta.',
    description:
      'O topo fica um pouco mais longo que no buzz cut e é desfiado na tesoura, para ganhar textura e movimento. A lateral desce em degradê e deixa o volume em destaque.',
    suits: 'Quem quer um corte atual que dá pouco trabalho de manhã. Funciona em cabelo liso, ondulado ou cacheado.',
    ask: 'Textured crop com o topo desfiado na tesoura e a lateral em mid fade. Diga o quanto de volume quer.',
    styling: 'Pasta ou argila, com um pouco de spray de sal no topo.',
    guards: '1 a 3 e tesoura',
    look: 'atual',
    top: 'médio',
    upkeepDays: 25,
    popular: false,
    photos: [
      { name: 'textured-crop-1', alt: 'Rapaz de perfil, de camiseta branca, com topo desfiado e lateral baixa' },
      { name: 'textured-crop-2', alt: 'Retrato em preto e branco de perfil, com topo texturizado e lateral em degradê' },
    ],
    profile: [[0, 0.03], [0.2, 0.06], [0.4, 0.26], [0.62, 0.58], [0.82, 0.8], [1, 0.74]],
  },
  {
    slug: 'side-part',
    name: 'Side Part',
    summary: 'Risco lateral definido e topo penteado para um lado só.',
    description:
      'O risco separa o topo da lateral e dá direção ao cabelo. Pode ser natural, aberto no pente, ou marcado na navalha. A lateral desce em taper ou em degradê baixo, conforme a ocasião.',
    suits: 'Cabelo liso ou ondulado com comprimento para pentear. Vai do escritório à festa sem mudar o corte.',
    ask: 'Side part com o risco no lado em que o cabelo já abre sozinho. Diga se quer o risco natural ou na navalha.',
    styling: 'Pomada à base de água no cabelo úmido, penteando a partir do risco.',
    guards: '1 a 3 e tesoura',
    look: 'clássico',
    top: 'longo',
    upkeepDays: 21,
    popular: false,
    photos: [
      { name: 'side-part-1', alt: 'Homem de cabelo preto penteado para o lado, com risco lateral limpo' },
      { name: 'side-part-2', alt: 'Retrato em preto e branco de homem de barba com risco lateral marcado na navalha' },
    ],
    profile: [[0, 0.06], [0.2, 0.16], [0.45, 0.32], [0.66, 0.42], [0.7, 0.04], [0.74, 0.84], [1, 0.94]],
  },
  {
    slug: 'undercut',
    name: 'Undercut',
    summary: 'Lateral raspada de uma altura só e topo comprido, sem transição.',
    description:
      'Aqui não há degradê: a lateral tem um comprimento único e para numa linha, e o topo cai por cima dela. O contraste é o corte. Com o topo para trás, para o lado ou solto, muda o visual sem voltar à cadeira.',
    suits: 'Cabelo liso ou ondulado, com 10 cm ou mais no topo, e quem gosta de variar o penteado.',
    ask: 'Undercut desconectado, lateral no pente 1 ou 2, sem degradê. Combine a altura da linha antes de começar.',
    styling: 'Secador para trás e pomada média. Solto, só um creme leve.',
    guards: '1 ou 2 e tesoura',
    look: 'marcante',
    top: 'longo',
    upkeepDays: 20,
    popular: false,
    photos: [
      { name: 'undercut-1', alt: 'Retrato em preto e branco, de frente, de homem com topo comprido penteado para o lado e lateral raspada' },
      { name: 'undercut-2', alt: 'Homem de barba e jaqueta jeans com topo comprido caído de um lado e a outra lateral raspada' },
    ],
    profile: [[0, 0.08], [0.6, 0.1], [0.64, 0.92], [1, 1]],
  },
  {
    slug: 'crew-cut',
    name: 'Crew Cut',
    summary: 'Topo curto, um pouco maior na frente, com a lateral baixa.',
    description:
      'O topo diminui da testa para trás e deixa só o bastante na frente para levantar com os dedos. É mais comprido que o corte americano e tem a linha da testa natural, sem contorno reto.',
    suits: 'Quem quer cabelo curto com algum movimento na frente e pouco trabalho de manhã.',
    ask: 'Crew cut com uns 3 cm na frente, diminuindo para trás, e a lateral em taper. Peça a linha da testa natural.',
    styling: 'Uma ponta de pomada fosca, só na frente.',
    guards: '1 a 4 e tesoura',
    look: 'clássico',
    top: 'curto',
    upkeepDays: 21,
    popular: false,
    photos: [
      { name: 'crew-cut-1', alt: 'Homem de frente, com topo curto levantado na testa e lateral baixa' },
      { name: 'crew-cut-2', alt: 'Perfil em preto e branco de homem de gola alta com crew cut e lateral disfarçada' },
    ],
    profile: [[0, 0.05], [0.25, 0.12], [0.5, 0.24], [0.75, 0.34], [1, 0.5]],
  },
  {
    slug: 'caesar-cut',
    name: 'Caesar Cut',
    summary: 'Topo curto penteado para a frente, com franja rente à testa.',
    description:
      'O cabelo todo é curto e vai para a frente, e a franja termina no alto da testa. É mais curto e mais uniforme que o French Crop, com menos contraste entre o topo e a lateral.',
    suits: 'Testa alta, entradas e cabelo fino: a franja cobre a linha da testa e o fio curto parece mais cheio.',
    ask: 'Caesar com 2 a 3 cm no topo, tudo para a frente, e franja curta e reta. Lateral em low fade ou taper.',
    styling: 'Pasta fosca, penteando para a frente com os dedos.',
    guards: '2 a 4 e tesoura',
    look: 'clássico',
    top: 'curto',
    upkeepDays: 25,
    popular: false,
    photos: [
      { name: 'caesar-1', alt: 'Rapaz de camisa preta com cabelo curto penteado para a frente e franja curta' },
      { name: 'caesar-2', alt: 'Rapaz de jaqueta de couro com franja curta e lateral baixa' },
    ],
    profile: [[0, 0.06], [0.22, 0.16], [0.45, 0.3], [0.8, 0.42], [1, 0.38]],
  },
  {
    slug: 'flat-top',
    name: 'Flat Top',
    summary: 'Topo alto cortado reto, como uma mesa, com a lateral baixa.',
    description:
      'O crespo é levantado e cortado plano na altura combinada; a lateral desce em degradê. O topo reto é o que dá o nome, e pede um barbeiro com mão firme na tesoura e na máquina.',
    suits: 'Cabelo crespo e firme. Alonga o rosto redondo, porque soma altura sem largura.',
    ask: 'Flat top com o topo reto na altura que você quer e degradê na lateral. Leve foto: a altura muda tudo.',
    styling: 'Garfo para levantar a raiz e um pouco de creme para o topo não perder a linha.',
    guards: '0 a 2 na lateral, máquina e tesoura no topo',
    look: 'marcante',
    top: 'médio',
    upkeepDays: 14,
    popular: false,
    photos: [
      { name: 'flat-top-1', alt: 'Rapaz negro sorrindo, de camiseta vermelha, com flat top e risco no degradê' },
      { name: 'flat-top-2', alt: 'Homem negro de barba com topo alto e reto, em preto e branco' },
    ],
    profile: [[0, 0.03], [0.3, 0.06], [0.55, 0.36], [0.75, 0.7], [1, 0.72]],
  },
  {
    slug: 'topete',
    name: 'Topete (Pompadour)',
    summary: 'Frente longa penteada para cima e para trás, com a lateral curta.',
    description:
      'A frente fica com 7 a 12 cm e vai para trás com volume; a lateral desce em degradê ou fica rente. Funciona em cabelo liso e ondulado, que seguram o volume com secador.',
    suits: 'Rosto redondo ou quadrado, que ganha altura. Pede finalização todo dia.',
    ask: 'Topete com a frente longa, decrescendo até a coroa, e lateral em degradê. Diga se quer risco.',
    styling: 'Secador com escova, puxando para cima, e pomada com brilho ou pasta para fixar.',
    guards: '0 a 3 na lateral, tesoura no topo',
    look: 'clássico',
    top: 'longo',
    upkeepDays: 25,
    popular: true,
    photos: [
      { name: 'topete-1', alt: 'Homem de barba e camisa jeans com topete penteado para trás e lateral raspada' },
      { name: 'topete-2', alt: 'Homem de suéter verde com topete alto e volumoso' },
      { name: 'topete-3', alt: 'Rapaz de óculos escuros com topete bem alto e lateral raspada, em preto e branco' },
    ],
    profile: [[0, 0.03], [0.3, 0.08], [0.55, 0.36], [0.8, 0.8], [1, 0.96]],
  },
  {
    slug: 'slick-back',
    name: 'Slick Back',
    summary: 'Todo o topo penteado para trás, rente e com brilho.',
    description:
      'Parecido com o topete, mas sem a frente erguida: o cabelo vai liso para trás e assenta na cabeça. A lateral pode ser em degradê ou só mais curta.',
    suits: 'Ocasiões formais e cabelo liso ou ondulado com pelo menos 8 cm no topo.',
    ask: 'Slick back com o topo comprido e lateral em degradê baixo ou taper.',
    styling: 'Pomada com brilho ou gel, penteando para trás com pente fino.',
    guards: '1 a 3 na lateral, tesoura no topo',
    look: 'clássico',
    top: 'longo',
    upkeepDays: 28,
    popular: false,
    photos: [
      { name: 'slick-back-1', alt: 'Homem de terno e barba com cabelo penteado para trás, em preto e branco' },
      { name: 'slick-back-2', alt: 'Homem de barba e gola alta com slick back e lateral curta' },
    ],
    profile: [[0, 0.04], [0.3, 0.12], [0.55, 0.42], [0.8, 0.78], [1, 0.82]],
  },
  {
    slug: 'cacheado-com-degrade',
    name: 'Cacheado com degradê',
    summary: 'Os cachos soltos no topo e a lateral baixa em degradê.',
    description:
      'O topo fica com 5 a 10 cm cortados a seco, para o barbeiro ver onde cada cacho cai. A lateral desce em degradê e destaca o volume.',
    suits: 'Cabelo ondulado e cacheado de qualquer tom de pele. Vai do trabalho à noite sem mudar nada.',
    ask: 'Topo cacheado cortado a seco e degradê médio. Peça para não desfiar demais os cachos.',
    styling: 'Creme de pentear ou gelatina com o cabelo molhado, sem pentear depois de seco.',
    guards: '0 a 2 na lateral, tesoura no topo',
    look: 'atual',
    top: 'médio',
    upkeepDays: 20,
    popular: true,
    photos: [
      { name: 'cacheado-1', alt: 'Rapaz de jaqueta escura com cachos no topo e degradê na lateral' },
      { name: 'cacheado-2', alt: 'Rapaz moreno sorrindo, de camisa rosa, com topo cacheado e degradê alto' },
      { name: 'cacheado-3', alt: 'Perfil de rapaz de topo cacheado com degradê e risco acima da orelha' },
    ],
    profile: [[0, 0.03], [0.3, 0.06], [0.5, 0.32], [0.75, 0.7], [1, 0.76]],
  },
]

export const findCut = (slug: string | null | undefined) => cuts.find((c) => c.slug === slug)

export function upkeepOf(cut: Cut): Upkeep {
  if (cut.upkeepDays >= 25) return 'baixa'
  return cut.upkeepDays >= 15 ? 'média' : 'alta'
}
