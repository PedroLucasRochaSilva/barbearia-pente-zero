# Pente Zero: site e agenda de barbearia

Catálogo de 23 cortes, área de tranças, consultor que lê o formato do rosto numa selfie (Barber AI), simulador para comparar estilos, agendamento sem conflito de horário e painel da barbearia.
Feito com React, TypeScript, Vite, Tailwind CSS, React Router e Lucide.

**A Pente Zero é fictícia.** Nome, endereço, equipe, preços e depoimentos são exemplos, e o site avisa isso no rodapé.

## Sobre este projeto

Site completo para barbearia, feito como projeto de portfólio e como base para entregar a barbearias reais.
O visitante escolhe o corte pela foto e reserva a cadeira; a barbearia gerencia tudo por um painel próprio.

**O que tem**
- Catálogo de 23 cortes com fotos de modelos brancos e negros, como pedir ao barbeiro e simulador que compara dois estilos.
- Página de tranças (nagô, box braids, twist, fulani, miçangas, knotless, boho e nagô com degradê), com fotos, duração e cuidados.
- **Barber AI:** mede o rosto em uma selfie, no próprio aparelho, e indica cinco cortes com motivo e orientação para o barbeiro.
  Com chaves de API, ganha análise pelo Claude e simulação do corte na foto ([detalhes](#barber-ai)).
- Agendamento em 4 passos. O banco de dados recusa dois atendimentos no mesmo horário, mesmo com pedidos simultâneos.
- Painel administrativo com login: agenda, serviços e preços, barbeiros (com foto e apresentação), horários de funcionamento e clientes.
- Seções de equipe, galeria, localização e depoimentos; botão de WhatsApp que aparece quando o número é cadastrado.
- Design system próprio ([DESIGN.md](DESIGN.md)), animações com `motion` e GSAP, que respeitam "reduzir movimento".
- Acessibilidade (foco visível, contraste conferido, formulários anunciados), SEO e imagens responsivas em WebP.
- Funciona sem servidor em modo demonstração e, com o Supabase ligado, vira um sistema real (ver abaixo).

**Tecnologias:** React 19, TypeScript, Vite, Tailwind CSS 4, React Router, Supabase (Postgres, Auth e Storage),
MediaPipe, Motion, GSAP e Lucide. Testes com Vitest, incluindo as regras do banco rodando num Postgres real (PGlite).

**Quer um site assim para a sua barbearia?** Entre em contato pelo perfil do autor neste GitHub. A instalação,
a personalização com a sua marca e o suporte são serviços à parte.

**Licença:** todos os direitos reservados ([LICENSE](LICENSE)). O código está público para consulta e avaliação,
sem permissão de uso, cópia ou revenda. As fotos são do Unsplash e têm os créditos no rodapé do site.

## Rodar

Requer Node 22 ou mais novo.

```bash
npm install
npm run dev       # http://localhost:5180
npm test          # agenda, formulários, banco e Barber AI
npm run lint
npm run build     # confere os tipos e gera dist/
npm run preview   # serve o build em http://localhost:5181
```

## Páginas

| Endereço | O que faz |
| --- | --- |
| `/` | Apresentação, cortes populares, depoimentos e próximo horário livre |
| `/cortes` e `/cortes/:corte` | Catálogo com filtro e detalhes de cada corte |
| `/barber-ai` | Selfie ou foto da galeria, análise do rosto, cinco cortes e simulação |
| `/trancas` | Tipos de trança com fotos, quanto duram e como cuidar |
| `/simulador` | Compara dois cortes e sugere outros a partir de três perguntas |
| `/servicos` | Serviços e preços |
| `/agendar` | Serviço, barbeiro, dia e hora, dados e confirmação |
| `/admin` | Agenda, serviços, barbeiros e clientes |

## App para celular

O mesmo site vira app de duas formas. Nenhuma custa nada nem passa por loja.

| | Site instalado (PWA) | APK |
| --- | --- | --- |
| Aparelho | iPhone e Android | Só Android |
| Como instala | Pelo navegador, no endereço publicado (HTTPS) | Abrindo o arquivo `.apk` |
| Atualização | Sozinha: aparece "Há uma versão nova do app" | Instalar um APK novo por cima |
| IA paga do Barber AI | Se as chaves estiverem na hospedagem | Sempre desligada: o APK não tem servidor |

**Instalar no iPhone:** abra o site no Safari, toque em Compartilhar e em *Adicionar à Tela de Início*. Se o ícone de
compartilhar não aparecer, toque antes nos três pontos.
**Instalar no Android:** abra o site no Chrome e toque em *Instalar* no convite, ou no menu de três pontos, *Instalar app*.

### O que muda no app instalado

- Barra de abas embaixo, botão de voltar no topo e respeito ao recorte da câmera e à barra do sistema.
- Abre sem internet: cortes, simulador e fotos já vistas funcionam. Preços, horários e agendamento pedem conexão e avisam.
- O convite para instalar aparece depois de 8 segundos, some no app instalado, no agendamento e no painel e, se fechado,
  só volta em 30 dias.

### Service worker

`scripts/sw.js` é o modelo; `scripts/service-worker.ts` grava `dist/sw.js` no build, com a lista de arquivos e a versão.

- Na instalação guarda código, estilos, fonte e ícones. Fotos do catálogo entram ao serem vistas, e os modelos do Barber AI,
  só depois do primeiro uso.
- **Nunca guarda** nada de outro endereço (Supabase), de `/api` ou que não seja leitura. Fotos de clientes não passam por ele.
- A versão nova só entra quando a pessoa toca em *Atualizar* ou fecha o app, para não interromper um agendamento.
- Não existe em `npm run dev`. Para testar, use `npm run build` e `npm run preview`.

### Gerar o APK

Requer Java 21 e o Android SDK. No PowerShell:

```powershell
.\scripts\construir-apk.ps1
```

O arquivo sai em `android/app/build/outputs/apk/debug/app-debug.apk`. É um APK **de teste**: serve para instalar direto no
aparelho, não para a Play Store. APK e chaves de assinatura ficam fora do git. O Capacitor está na versão 8 porque a 9 exige
Node 24.

Se mudar `public/icone.svg`, rode `node scripts/gerar-icones.mjs`, `node scripts/gerar-recursos-app.mjs` e
`npx @capacitor/assets generate --android`.

Se o emulador não ligar e o nome do usuário do Windows tiver acento, abra-o pelo caminho curto da pasta
(no Prompt de Comando, `dir /x C:\Users` mostra qual é).

### O que foi testado no app

- No Chromium, em tamanho de iPhone e de Android, com a versão de produção: instalação do service worker, páginas sem internet,
  atualização, convites (simulados) e Barber AI com câmera simulada, com e sem internet.
- No emulador (Android 17): abas, botão voltar, links externos, permissão e captura da câmera, análise do rosto, modo avião e
  agendamento até a tela de confirmação, sem confirmar.
- **Falta testar:** um iPhone de verdade (Safari), um Android de verdade e a instalação a partir do site publicado.

## Modo demonstração e modo real

Sem configuração, o site roda em **modo demonstração**:

- Agendamentos e mudanças do painel ficam só no navegador de quem usa. Outro aparelho não os vê.
- O painel abre sem senha, porque não há servidor para conferir uma.
- Em `/admin` dá para criar agendamentos de exemplo e apagar tudo.

**Não use esse modo para atender clientes.** Para isso, ligue o Supabase.

### Ligar o Supabase

1. Crie um projeto no [Supabase](https://supabase.com).
2. No SQL Editor, rode os arquivos de `supabase/migrations`, em ordem de nome, e depois `supabase/seed.sql`.
3. Em Authentication, desligue o cadastro público e crie o usuário de quem vai usar o painel.
4. Dê acesso ao painel a esse usuário, no SQL Editor:

   ```sql
   insert into public.admins select id from auth.users where email = 'email-do-usuario';
   ```

5. Copie `.env.example` para `.env.local`, preencha a URL e a chave *publishable* e rode `npm run build` de novo.

O banco recusa sobreposição de horários mesmo com pedidos simultâneos. Visitantes só enxergam o catálogo e os horários
ocupados, sem dados de clientes. Nunca ponha a chave *secret* (ou `service_role`) neste projeto: tudo que começa com
`VITE_` vai para o navegador.

O que já foi testado: a migração e as permissões, em um Postgres local (PGlite, `tests/migration.test.ts`).
O que falta testar: o site ligado a um projeto Supabase de verdade. Faça um agendamento e um login antes de publicar.

## Barber AI

O cliente tira uma selfie ou envia uma foto, confere, responde o que quiser e recebe cinco cortes. São três camadas, e a
tela sempre diz qual delas gerou o resultado:

| Camada | Precisa de | Para onde vai a foto | Custo |
| --- | --- | --- | --- |
| Medição e sugestões por regras | Nada | Não sai do aparelho | Zero |
| Análise por IA (Claude) | `BARBER_AI_CLAUDE_KEY` | Anthropic, só com autorização do cliente | Cerca de US$ 0,05 por análise com o modelo padrão |
| Simulação do corte na foto (Gemini) | `BARBER_AI_GEMINI_KEY` | Google, só com autorização do cliente | US$ 0,0336 por imagem |

Sem chave, a análise por IA não aparece e a simulação é mostrada como indisponível. Nada é inventado no lugar.
Os preços são de dezembro de 2026 e o custo do Claude é uma estimativa; confira antes de ligar.

### Ligar a IA

1. Crie a chave do Claude em [platform.claude.com](https://platform.claude.com) e a do Gemini no
   [Google AI Studio](https://aistudio.google.com). As duas exigem cobrança ativa. **Defina um limite de gasto em cada conta.**
2. No computador, preencha `BARBER_AI_CLAUDE_KEY` e `BARBER_AI_GEMINI_KEY` em `.env.local` e reinicie `npm run dev`.
3. Na Netlify, cadastre as mesmas variáveis em *Environment variables* e publique de novo. `netlify.toml` e
   `netlify/functions/barber-ai.ts` já estão prontos.

Se a tela disser que a IA não está disponível, o motivo está no registro do servidor (o terminal do `npm run dev` ou os logs da
função na Netlify), em uma linha que começa com `[barber-ai]`:

- `credit balance is too low`: falta comprar crédito na conta do Claude.
- `limit: 0 ... on Free Tier`: falta ativar a cobrança no projeto da chave do Gemini.

Nunca use o prefixo `VITE_` nessas chaves: ele as colocaria no navegador. Os nomes são próprios de propósito. Se fossem
`ANTHROPIC_API_KEY` ou `GEMINI_API_KEY`, uma chave que já existisse na máquina ou na hospedagem ligaria a cobrança sozinha.
Em outra hospedagem, basta chamar `createBarberAi` (`server/handler.ts`), que usa `Request` e `Response` padrão.

### Privacidade e proteção

- A foto, o resultado e as simulações ficam só na memória da aba. Recarregar, fechar ou usar "Apagar" elimina tudo.
- O envio exige marcar uma autorização, que começa desmarcada e diz quem recebe. O servidor recusa pedido sem ela.
- Só vai o recorte do rosto, sem metadados. O servidor não grava nem registra a foto. Não há reconhecimento de identidade,
  e as instruções ao Claude proíbem identificar a pessoa ou deduzir idade, etnia e saúde.
- O MediaPipe envia métricas de uso ao Google e não tem opção para desligar. A página bloqueia isso com uma política de
  conexões (`scripts/connect-policy.ts`): só fala com o próprio site e com o seu Supabase. Se incluir outro serviço no
  navegador, como um medidor de visitas, acrescente o endereço ali.
- O servidor confere origem, tamanho e tipo real das imagens, e limita pedidos por pessoa. Nenhum texto livre do cliente
  entra nas instruções da IA.
- Antes de ligar as chaves em uma barbearia real, inclua a Anthropic e o Google na política de privacidade (LGPD).

### Como a medição funciona

1. O MediaPipe marca 478 pontos no rosto e separa o cabelo do fundo. Fotos escuras, desfocadas, de lado, sem rosto ou com
   mais de uma pessoa são recusadas com o motivo.
2. O código desfaz o giro da cabeça e compensa a distorção de perto. A distância da câmera é estimada na foto tirada pelo
   site; num arquivo, vale uma média.
3. Comprimento, testa, mandíbula e queixo viram proporções da largura das maçãs e são comparados com sete formatos.
4. Cada corte tem volume no topo, na lateral e na franja. A nota diz o quanto isso equilibra o formato e atende às respostas.

**Limites:** a régua (`REFERENCE` em `src/domain/barberAi/geometry.ts`) veio de 13 retratos do catálogo, não de uma amostra
da população, e os formatos e volumes são regras de visagismo escritas à mão. É uma estimativa estética. A medição no
aparelho não reconhece textura do cabelo nem entradas; a textura é a que o cliente informa. Muitos rostos ficam entre dois
formatos, e nesse caso o primeiro colocado pode mudar de uma foto para outra; por isso a tela mostra os três mais próximos.
Uma foto muito desfocada e ao mesmo tempo com muito ruído (pouca luz) pode passar pela conferência de qualidade.

O primeiro uso baixa cerca de 9 MB (comprimidos) de modelos e código de visão, só para quem usa o Barber AI.

### O que foi testado

- Medidas, qualidade da foto, sugestões e servidor, com testes automáticos. As APIs pagas são substituídas por respostas falsas.
- No navegador: envio de foto, fotos ruins, resultado, agendamento, celular e a recusa da câmera. A captura foi testada com
  um vídeo simulado de 1280x720, levemente desfocado.
- Com chaves reais, as duas APIs responderam, mas recusaram os pedidos por falta de crédito e de cobrança ativa.
- **Falta testar:** um resultado real do Claude e do Gemini, a câmera em um celular de verdade e a função publicada na Netlify.

## O que editar

| Para mudar | Arquivo |
| --- | --- |
| Nome, endereço, e-mail, horário, depoimentos | `src/config/business.ts` |
| Preços, serviços e barbeiros (com apresentação e foto) | Painel, em `/admin` |
| Valores iniciais de preços, serviços e barbeiros | `src/data/seed.ts` e `supabase/seed.sql` |
| Cortes do catálogo | `src/data/cuts.ts` |
| Cortes e regras do Barber AI | `src/domain/barberAi/styles.ts` e `recommend.ts` |
| Títulos e descrições para buscadores | `src/config/seo.ts` |
| Cores e tipografia | `src/styles/index.css` |
| Intervalo, antecedência e janela da agenda | `src/domain/availability.ts` e a tabela `shop_settings` |
| Fotos | `scripts/fotos.json`, depois `python scripts/otimizar-fotos.py` (requer Pillow) |

Com o Supabase ligado, o horário de funcionamento usado na agenda vem da tabela `business_hours`.

## Publicar

`dist/` é um site estático. O servidor precisa devolver `index.html` para endereços que não são arquivos;
`public/_redirects` já faz isso na Netlify e na Cloudflare Pages. A IA do Barber AI precisa também de uma função de servidor,
já pronta para a Netlify; sem ela, o site funciona com a medição no aparelho. A câmera e a instalação como app só funcionam em
endereço HTTPS.

Na Netlify, o plano gratuito basta. Cadastre `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` em *Environment variables*
**antes** do build: sem elas, o site publicado fica em modo demonstração. `netlify.toml` já define o comando, a pasta, a versão
do Node e o cache.

Antes de publicar uma barbearia real:

1. Troque os dados em `src/config/business.ts` e os depoimentos por avaliações autorizadas.
2. Mude `isDemo` para `false`. Isso tira o aviso do rodapé e publica os dados estruturados do negócio.
3. Defina `VITE_SITE_URL` para gerar endereço canônico, imagem de compartilhamento e `sitemap.xml`.
4. Troque as fotos de banco de imagens por fotos da própria barbearia.
5. Escreva uma política de privacidade: o site guarda nome e telefone (LGPD).
6. Ponha um limite de pedidos ou captcha no agendamento, que é público e hoje não tem proteção contra robôs.

## Decisões

- **Simulador e Barber AI são coisas separadas.** O simulador compara fotos e fichas do catálogo, e suas sugestões são um filtro por respostas. Quem lê o rosto é o Barber AI, e cada página diz o que faz.
- **Na simulação, o rosto é sempre o da foto original.** Só a área do cabelo da imagem gerada é colada por cima (`src/lib/hairEdit.ts`), mesmo que o editor altere o resto.
- **O pente da marca informa.** Cada dente é um ponto da cabeça, da nuca ao topo, e seu comprimento é o do cabelo ali.
- **As escolhas do agendamento ficam no endereço da página.** Voltar, recarregar e compartilhar funcionam. Nome e telefone nunca vão para o endereço.
- **Agenda de 30 em 30 minutos**, com 30 minutos de antecedência e até 30 dias à frente. Só aparecem horários em que o serviço cabe inteiro.
- **Serviços e barbeiros são desativados, não apagados**, para manter o histórico.
- **Clientes são identificados pelo telefone**, a partir dos agendamentos. Não há cadastro separado.
- **Sem aviso automático ao cliente.** Confirmar ou cancelar no painel não envia mensagem; o painel mostra o telefone para ligar.

## Skills usadas na construção

- **frontend-design** e **design-taste-frontend**: direção visual, tipografia e texto. Da segunda usei só os princípios;
  o kit e o verificador dela pedem outra estrutura e evitam páginas escuras, e o pedido era preto e dourado em React.
- **emil-design-eng**: animações e resposta dos botões.
- **web-design-guidelines**: acessibilidade, formulários e responsividade.
- **unsplash-asset-images**: escolha das fotos.
- **superpowers**: processo de trabalho.

Não havia Skill própria de React, Tailwind ou SEO. No lugar, usei a documentação atual das bibliotecas (Context7) e as
diretrizes acima.

## Organização

O design system (cores, tipografia, espaçamento, movimento e componentes) está documentado em [DESIGN.md](DESIGN.md).

```
src/config      dados da barbearia e SEO
src/data        catálogo de cortes e valores iniciais
src/domain      regras puras: agenda, validação, dinheiro, sugestões
src/services    armazenamento: navegador (demonstração) ou Supabase
src/hooks       dados e estados compartilhados
src/components  interface, por área
src/pages       uma página por rota, carregada sob demanda
server          API do Barber AI: Claude, Gemini e proteções
netlify         função que publica essa API na Netlify
supabase        esquema, permissões e valores iniciais do banco
android         projeto do APK (Capacitor)
assets          imagens que geram o ícone e a abertura do APK
public/modelos  modelos de visão do MediaPipe, do Google (licença Apache 2.0)
```

## Fotos

Fotos do Unsplash, sob a [licença Unsplash](https://unsplash.com/license). Os autores estão em `scripts/fotos.json` e no
rodapé do site. As pessoas fotografadas não têm relação com a barbearia.
