import type { HairType } from './types.ts'

/** Onde o corte põe volume, de 0 (rente) a 1 (cheio). É o que muda a proporção do rosto. */
export interface Volume {
  top: number
  sides: number
  fringe: number
}

export interface StyleGuide {
  volume: Volume
  /** Como o corte trata cada região. Vira sujeito da justificativa, no singular. */
  says: Record<keyof Volume, string>
  hair: readonly HairType[]
  /** Comprimento de partida para combinar na cadeira. */
  length: string
  fade: string
  /** O corte deixa cabelo à mostra ao lado do pescoço. */
  longNape?: true
  /** Descrição em inglês para o editor de imagens, que segue melhor instruções nesse idioma. */
  edit: string
}

const ANY: readonly HairType[] = ['liso', 'ondulado', 'cacheado', 'crespo']

/**
 * Os cortes que o Barber AI recomenda. As chaves são os endereços do catálogo em src/data/cuts.ts.
 * `hair` é obrigatório de verdade: um corte só entra no resultado para os tipos de cabelo da lista.
 */
export const STYLE_GUIDES: Readonly<Record<string, StyleGuide>> = {
  'low-fade': {
    volume: { top: 0.5, sides: 0.45, fringe: 0.2 },
    says: { top: 'o topo de comprimento médio', sides: 'a lateral cheia acima da orelha', fringe: 'a testa livre' },
    hair: ANY,
    length: 'Topo com 4 a 6 cm',
    fade: 'Baixo: começa um dedo acima da orelha',
    edit: 'low fade: skin-short only just above the ears and at the neckline, blending quickly into fuller sides, 5 cm textured top',
  },
  'mid-fade': {
    volume: { top: 0.6, sides: 0.28, fringe: 0.15 },
    says: { top: 'o topo com algum volume', sides: 'a lateral fechada na têmpora', fringe: 'a testa livre' },
    hair: ANY,
    length: 'Topo com 4 a 7 cm',
    fade: 'Médio: fecha na altura da têmpora',
    edit: 'mid fade: sides faded from skin up to temple height, 5 cm top with some lift',
  },
  'high-fade': {
    volume: { top: 0.62, sides: 0.08, fringe: 0.1 },
    says: { top: 'o volume concentrado no alto', sides: 'a lateral zerada até o alto', fringe: 'a testa livre' },
    hair: ANY,
    length: 'Topo com 2 a 5 cm',
    fade: 'Alto: pele até acima da têmpora',
    edit: 'high fade: sides skin-short up to well above the temples, 4 cm top standing up slightly',
  },
  'taper-fade': {
    volume: { top: 0.68, sides: 0.65, fringe: 0.2 },
    says: { top: 'o topo cheio', sides: 'a lateral inteira e afinada só na costeleta', fringe: 'a testa quase livre' },
    hair: ANY,
    length: 'Topo com 6 a 10 cm, lateral com 2 a 4 cm',
    fade: 'Só na costeleta e na nuca',
    edit: 'classic taper: only the sideburns and neckline are tapered, sides keep 3 cm of hair, 8 cm top with natural volume',
  },
  'corte-americano': {
    volume: { top: 0.22, sides: 0.22, fringe: 0.05 },
    says: { top: 'o topo rente', sides: 'a lateral baixa', fringe: 'a linha reta na testa' },
    hair: ANY,
    length: 'Topo no pente 3 ou 4 (9 a 13 mm)',
    fade: 'Baixo a médio, com contorno reto na testa',
    edit: 'very short even clipper top of about 1 cm, low-to-mid faded sides and a crisp straight front hairline edge-up',
  },
  'french-crop': {
    volume: { top: 0.35, sides: 0.22, fringe: 0.9 },
    says: { top: 'o topo curto jogado para a frente', sides: 'a lateral baixa', fringe: 'a franja reta' },
    hair: ['liso', 'ondulado', 'cacheado'],
    length: 'Topo com 3 a 5 cm, franja no meio da testa',
    fade: 'Baixo a médio',
    edit: 'french crop: short textured top pushed forward, blunt straight fringe across the mid forehead, low-to-mid faded sides',
  },
  'textured-crop': {
    volume: { top: 0.58, sides: 0.25, fringe: 0.55 },
    says: { top: 'o topo desfiado', sides: 'a lateral fechada na têmpora', fringe: 'a franja desfiada' },
    hair: ['liso', 'ondulado', 'cacheado'],
    length: 'Topo com 4 a 6 cm, desfiado na tesoura',
    fade: 'Médio: fecha na altura da têmpora',
    edit: 'textured crop: choppy, matte, piecey 5 cm top with light uneven fringe, mid faded sides',
  },
  'buzz-cut': {
    volume: { top: 0.05, sides: 0.12, fringe: 0 },
    says: { top: 'o topo raspado', sides: 'a lateral rente', fringe: 'a testa livre' },
    hair: ANY,
    length: 'Pente 1 ou 2 na cabeça toda (3 a 6 mm)',
    fade: 'Sem degradê, ou bem baixo no contorno',
    edit: 'buzz cut: uniform 5 mm hair over the entire head with a clean natural outline',
  },
  mullet: {
    volume: { top: 0.55, sides: 0.3, fringe: 0.6 },
    says: { top: 'o topo com textura', sides: 'a lateral curta com a nuca comprida atrás', fringe: 'a franja curta' },
    hair: ['liso', 'ondulado', 'cacheado'],
    length: 'Topo com 5 a 7 cm, nuca com 8 cm ou mais',
    fade: 'Baixo a médio, só na lateral',
    longNape: true,
    edit: 'modern mullet: short textured fringe, faded temples, and longer layered hair visible behind the ears and at the nape',
  },
  'social-classico': {
    volume: { top: 0.62, sides: 0.6, fringe: 0.2 },
    says: { top: 'o topo penteado', sides: 'a lateral feita na tesoura', fringe: 'a testa quase livre' },
    hair: ['liso', 'ondulado'],
    length: 'Topo com 7 a 10 cm, lateral com 2 a 3 cm',
    fade: 'Sem degradê: lateral na tesoura',
    edit: 'classic scissor-cut business haircut: no skin showing on the sides, 8 cm top neatly combed back and to the side',
  },
  'side-part': {
    volume: { top: 0.65, sides: 0.42, fringe: 0.3 },
    says: { top: 'o topo penteado para um lado', sides: 'a lateral em taper', fringe: 'a frente penteada na diagonal' },
    hair: ['liso', 'ondulado'],
    length: 'Topo com 6 a 9 cm',
    fade: 'Baixo ou taper, abaixo do risco',
    edit: 'side part: clean defined side parting, 7 cm top combed neatly to one side, low tapered sides',
  },
  undercut: {
    volume: { top: 0.85, sides: 0.08, fringe: 0.2 },
    says: { top: 'o topo comprido', sides: 'a lateral raspada', fringe: 'a testa livre' },
    hair: ['liso', 'ondulado'],
    length: 'Topo com 10 cm ou mais, lateral no pente 1 ou 2',
    fade: 'Sem degradê: lateral de um comprimento só',
    edit: 'disconnected undercut: long 11 cm top swept back and to the side, sides uniformly clipped to 4 mm with a hard disconnect and no fade',
  },
  'crew-cut': {
    volume: { top: 0.4, sides: 0.28, fringe: 0.05 },
    says: { top: 'o topo curto e levantado na frente', sides: 'a lateral baixa', fringe: 'a testa livre' },
    hair: ANY,
    length: 'Frente com 3 cm, diminuindo para trás',
    fade: 'Baixo ou taper',
    edit: 'crew cut: short top, about 3 cm at the front getting shorter toward the crown, front brushed slightly up, low tapered sides, natural hairline',
  },
  'caesar-cut': {
    volume: { top: 0.2, sides: 0.35, fringe: 0.75 },
    says: { top: 'o topo curto e assentado', sides: 'a lateral em taper', fringe: 'a franja rente' },
    hair: ANY,
    length: 'Topo com 2 a 3 cm, franja no alto da testa',
    fade: 'Baixo ou taper',
    edit: 'caesar cut: short even 2.5 cm hair combed forward with a short straight horizontal fringe high on the forehead, low tapered sides',
  },
  waves: {
    volume: { top: 0.15, sides: 0.15, fringe: 0.05 },
    says: { top: 'o topo rente com ondas', sides: 'a lateral baixa', fringe: 'o contorno marcado na testa' },
    hair: ['crespo'],
    length: 'Topo com 0,5 a 1 cm, uniforme',
    fade: 'Baixo, ou só contorno na navalha',
    edit: '360 waves: very short even top about 8 mm with defined concentric waves brushed around the crown, sharp lined-up hairline, low fade',
  },
  twist: {
    volume: { top: 0.66, sides: 0.12, fringe: 0.15 },
    says: { top: 'o topo enrolado em twist', sides: 'a lateral em degradê', fringe: 'a testa livre' },
    hair: ['crespo'],
    length: 'Topo com 3 a 8 cm',
    fade: 'Baixo a médio',
    edit: 'sponge twists: 5 cm coily top twisted into small defined coils, mid fade on the sides, crisp hairline',
  },
  'black-power': {
    volume: { top: 0.95, sides: 0.85, fringe: 0.35 },
    says: { top: 'o volume arredondado', sides: 'a lateral cheia', fringe: 'a frente com volume' },
    hair: ['cacheado', 'crespo'],
    length: 'Comprimento livre, só arredondado na tesoura',
    fade: 'Sem degradê: só nuca e costeleta limpas',
    edit: 'rounded afro: full natural coily hair about 8 cm all around, shaped into an even round silhouette, clean neckline',
  },
  'flat-top': {
    volume: { top: 0.75, sides: 0.1, fringe: 0.1 },
    says: { top: 'o topo alto e reto', sides: 'a lateral baixa', fringe: 'a testa livre' },
    hair: ['crespo'],
    length: 'Topo com 4 a 7 cm, cortado plano',
    fade: 'Médio a alto',
    edit: 'flat top: coily hair standing up about 6 cm and cut perfectly flat on top, high fade on the sides, sharp hairline',
  },
  topete: {
    volume: { top: 0.95, sides: 0.15, fringe: 0.1 },
    says: { top: 'o topete alto', sides: 'a lateral curta', fringe: 'a testa livre' },
    hair: ['liso', 'ondulado'],
    length: 'Frente com 7 a 12 cm, decrescendo até a coroa',
    fade: 'Baixo a médio',
    edit: 'pompadour: 10 cm front swept up and back with height and volume, shorter toward the crown, faded sides',
  },
  'slick-back': {
    volume: { top: 0.55, sides: 0.25, fringe: 0.05 },
    says: { top: 'o topo penteado para trás', sides: 'a lateral curta', fringe: 'a testa livre' },
    hair: ['liso', 'ondulado'],
    length: 'Topo com 8 a 12 cm',
    fade: 'Baixo ou taper',
    edit: 'slick back: 10 cm top combed straight back flat with a glossy finish, low tapered sides',
  },
  'cacheado-com-degrade': {
    volume: { top: 0.7, sides: 0.15, fringe: 0.4 },
    says: { top: 'os cachos soltos no topo', sides: 'a lateral em degradê', fringe: 'os cachos caindo na testa' },
    hair: ['ondulado', 'cacheado'],
    length: 'Topo com 5 a 10 cm, cortado a seco',
    fade: 'Médio: fecha na altura da têmpora',
    edit: 'curly top with fade: 7 cm loose defined curls on top falling slightly onto the forehead, mid fade on the sides',
  },
}

export const STYLE_SLUGS = Object.keys(STYLE_GUIDES)
