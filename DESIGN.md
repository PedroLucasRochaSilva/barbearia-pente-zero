# Design system: Pente Zero

Este documento descreve o que já está no código. A fonte da verdade são os tokens em
[`src/styles/index.css`](src/styles/index.css) (bloco `@theme`) e os componentes em `src/components/ui`.
Mudou um token? Atualize aqui também.

## Princípios

1. **Escuro e editorial.** Preto profundo, grafite, branco suave e um único acento: o dourado envelhecido.
2. **A voz é a largura da tipografia.** Títulos expandidos e pesados; texto corrido em largura normal.
3. **Fotografia primeiro.** Cada corte é escolhido pela foto. Interface fica em segundo plano.
4. **Cantos retos.** Raio de 2px em tudo, exceto pílulas. Linhas finas separam; sombras não.
5. **Movimento com motivo.** Revelar, responder ao toque, guiar o olhar. Nada que dispute com a foto.

## Cores

Todas definidas em `@theme`. Tailwind gera `bg-preto`, `text-ouro`, `border-linha` e assim por diante.
O tema zera as cores padrão do Tailwind (`--color-*: initial`): **só existem as da tabela**.

| Token | Valor | Uso | Contraste sobre `preto` |
| --- | --- | --- | --- |
| `preto` | `#000000` | Fundo da página, rodapé | |
| `carvao` | `#101112` | Painéis, menu do admin, campos | |
| `grafite` | `#1b1d1f` | Fundo de foto carregando, esqueletos | |
| `linha` | `#34373a` | Divisórias e contornos decorativos | |
| `borda` | `#6f7478` | Contorno de campos e botões de contorno | 4,4:1 (3,0:1 mínimo para componentes) |
| `cinza` | `#a8acb0` | Texto secundário | 9,2:1 |
| `branco` | `#f4f4f2` | Texto principal | 19,1:1 |
| `ouro` | `#d2a94e` | Acento, botão principal, foco | 9,5:1 |
| `ouro-claro` | `#e8ca84` | Hover do acento, destaques em texto | |
| `erro` | `#ff9486` | Mensagens de erro e ações destrutivas | 9,8:1 |
| `ok` | `#93d3a4` | Confirmação | 12,1:1 |

Regras:
- Texto sobre `ouro` é sempre `preto` (9,5:1).
- Contorno de campo usa `borda`, nunca `linha`: `linha` é decorativo e não atinge 3:1.
- Erro nunca depende só da cor: leva ícone, texto e `aria-invalid`.

## Tipografia

Família única: **Archivo Variable** (`--font-sans`), com eixos de peso (100 a 900) e largura (62% a 125%),
servida por `@fontsource-variable/archivo`.

| Utilitário | Largura | Peso | Tamanho | Uso |
| --- | --- | --- | --- | --- |
| `titulo-1` | 118% | 620 | `clamp(2.375rem, 1.35rem + 4.3vw, 5.25rem)` | Título da primeira tela |
| `titulo-2` | 116% | 600 | `clamp(1.875rem, 1.3rem + 2.3vw, 3.25rem)` | Título de seção |
| `titulo-3` | 112% | 600 | `1.25rem` | Subtítulo, cartão, rótulo de bloco |
| corpo | normal | 400 | `1.0625rem`, entrelinha 1,6 | Texto corrido |
| apoio | normal | 400 | `0.9375rem` | Avisos, legendas |

- `h1`, `h2` e `h3` usam `text-wrap: balance`; parágrafos usam `text-wrap: pretty`.
- Linhas de leitura ficam entre 44 e 58 caracteres (`max-w-[44ch]` a `max-w-[58ch]`).
- Na primeira tela o título é caixa-alta, em duas linhas: a segunda em `ouro-claro`.

## Espaçamento e layout

| Utilitário | Efeito |
| --- | --- |
| `faixa` | Coluna central de até 84rem. Margem lateral de 1,25rem (2,5rem a partir de 48rem), respeitando a área segura do celular |
| `secao` | Respiro vertical fluido: `clamp(4.5rem, 3rem + 6vw, 9rem)` |

- Seções são separadas por `border-t border-linha`, sem cartões flutuantes.
- Grades editoriais usam 12 colunas (`lg:grid-cols-12`) com blocos assimétricos (5/7, 4/8).
- `scroll-padding-top: 6rem` evita que o menu fixo cubra âncoras.
- Alvos de toque têm no mínimo 44px (`min-h-11`); botões de ação, 48px a 56px.

## Raios

`--radius-fio: 2px` (padrão) e `--radius-full: 999px`. Nenhum outro raio existe.

## Movimento

| Token | Valor | Uso |
| --- | --- | --- |
| `ease-corte` | `cubic-bezier(0.23, 1, 0.32, 1)` | Entradas e hovers: saída rápida e suave |
| `ease-entre` | `cubic-bezier(0.77, 0, 0.175, 1)` | Transformações longas, como os dentes do pente |
| `animate-surgir` | 700ms | Entrada do bloco principal da primeira tela |
| `animate-pulsar` | 1,4s | Esqueleto de carregamento |
| `animate-girar` | 600ms | Indicador de envio em botões |
| `animate-varrer` | 1,6s, vai e volta | Faixa de leitura sobre a foto enquanto algo é processado (`barberAi/ScanLine.tsx`) |

Bibliotecas, cada uma com um papel:
- **CSS:** hover, foco, pressionar (`active:scale-[0.97]`), carregamento.
- **`motion`** (`src/components/motion/Reveal.tsx`): revelar ao entrar na tela, 700ms, escalonado de 80ms em 80ms.
- **GSAP + ScrollTrigger** (`src/hooks/useParallax.ts`): parallax da foto da primeira tela, carregado sob demanda.

Regras:
- Animar só `transform` e `opacity`.
- `prefers-reduced-motion`: o CSS global reduz tudo a 1ms, `Reveal` não anima e o parallax não liga.
- Um momento de parallax por página. Mais que isso vira ruído.

## Componentes

### Botões (`ui/Button.tsx`)
`Button` e `ButtonLink` compartilham o mesmo visual.

| Variante | Quando |
| --- | --- |
| `solid` (ouro) | Ação principal. Uma por tela |
| `outline` | Ação secundária |
| `ghost` | Ação discreta em barras |
| `danger` | Cancelar, apagar |

Tamanhos: `sm` (44px), `md` (48px), `lg` (56px). `busy` mostra o indicador e bloqueia segundo envio.
Estados: hover muda cor, `active` encolhe a 97%, `disabled` fica a 55% sem ponteiro.

### Campos (`ui/Field.tsx`)
`TextField`, `TextAreaField`, `SelectField`, `ChoiceGroup` (rádios nativos em linha) e `CheckboxField` (aceites, nunca pré-marcados). Rótulo sempre visível acima, dica ou
erro abaixo, ligados por `aria-describedby`. Altura de 52px. Contorno `borda`; em erro, `erro`.

### Feedback (`ui/Feedback.tsx`, `ui/Toast.tsx`)
`Skeleton` e `Loading` (carregando), `Notice` (informação ou erro), `LoadError` (falha com botão para tentar
de novo), `Empty` (lista vazia). Toasts confirmam gravações do painel.

### Diálogo (`ui/Dialog.tsx`)
Formulários do painel (cadastrar barbeiro, serviço).

### App instalado (`components/app`)
Só aparece quando o site roda como app (`useInstalledApp` em `lib/appMode.ts`); no navegador nada muda.

| Componente | Papel |
| --- | --- |
| `BottomNav` | Cinco abas, 56px de altura mais a área segura. Ativa em `ouro`, demais em `cinza` |
| `BackButton` | Voltar, no topo, fora das cinco abas |
| `AppPrompts` | Versão nova ou convite para instalar, em faixa `carvao` no pé da tela. Nunca os dois juntos |
| `OfflineBanner`, `OfflineScreen` | Faixa fina ao perder a conexão; tela no lugar do que exige internet |

- Com a barra de abas, o botão "Agendar" do topo sai: é a quinta aba.
- Tudo que encosta na borda da tela soma `env(safe-area-inset-*)`. `--moldura-app` é a altura que o app tira da primeira tela.
- Campos têm letra de 16px ou mais, senão o iPhone aproxima a tela ao tocar. O zoom da pessoa nunca é bloqueado.
- Ícones: pente `ouro` sobre `preto`, opacos. O adaptável do Android traz o pente reduzido para caber no recorte redondo.

### Foto (`ui/Photo.tsx`)
WebP em 480, 800 e 1200px com `srcset`, largura e altura declaradas (sem salto de layout), `loading="lazy"`
e `fetchPriority` alto só na primeira tela. Fotos vêm de `scripts/fotos.json` e do pipeline
`scripts/otimizar-fotos.py`, que também grava os créditos. Proporção padrão 4:5.

### Imagem na memória (`ui/BlobImage.tsx`)
Para fotos do cliente, que não têm endereço no site. Cria e libera o endereço temporário.

### Pente (`ui/Comb.tsx`)
Elemento gráfico da marca: dentes dourados cujo comprimento representa o perfil de cada corte, da nuca ao topo.
Aparece nos cartões e nas páginas de corte, no explorador de degradês da home e no comparador.

### Padrões de página
| Componente | Onde | Resumo |
| --- | --- | --- |
| `CutCard` | Catálogo e home | Foto 4:5, nome e frase. Cartão inteiro é um único link |
| Medidas do rosto (`barberAi/FaceOverlay.tsx`) | Home e `/barber-ai` | Contorno em `ouro`, linhas tracejadas em `ouro-claro`. Desenha só pontos realmente medidos |
| Barra de 0 a 100 (`barberAi/Meter.tsx`) | `/barber-ai` | 8px, `ouro` sobre `linha`, sempre com o número escrito ao lado |
| Antes e depois (`barberAi/BeforeAfter.tsx`) | `/barber-ai` | Controle deslizante nativo por baixo, funciona com as setas do teclado |
| Equipe (`home/Team.tsx`) | Home | Colunas separadas por fio de 1px, retrato 4:5 ou, sem foto, numeral dourado, hover que clareia o fundo |
| Galeria (`home/Gallery.tsx`) | Home | Grade de 12 colunas com um destaque de duas linhas e zoom suave no hover |
| Localização (`home/Location.tsx`) | Home | Endereço, ações, horários. O botão de WhatsApp só existe com número cadastrado |
| Painel (`pages/admin/*`) | `/admin` | Menu lateral no desktop, barra inferior de abas no celular |

## Acessibilidade

- Foco visível em todo elemento: contorno de 2px em `ouro-claro` com 3px de distância.
- Contraste mínimo de 4,5:1 em texto e 3:1 em contorno de componente (ver tabela de cores).
- Um `h1` por página, `aria-labelledby` em cada seção, links que abrem outra aba avisam com texto para leitor de tela.
- Formulários: erros anunciados, foco vai ao primeiro campo inválido.
- Fotos decorativas têm `alt` vazio; as informativas descrevem a cena.

## Como estender

1. Precisa de cor nova? Pergunte antes se `ouro` ou `cinza` não resolvem. Se for necessária, adicione em `@theme` e na tabela acima, com o contraste.
2. Precisa de tamanho de título novo? Prefira um dos três utilitários.
3. Componente novo vai em `src/components/ui` se for genérico, ou na pasta da página se não for.
4. Toda animação nova respeita `prefers-reduced-motion` e anima só `transform` e `opacity`.
