# Pente Zero: site e agenda de barbearia

Catálogo de 12 cortes, simulador para comparar estilos, agendamento sem conflito de horário e painel da barbearia.
Feito com React, TypeScript, Vite, Tailwind CSS, React Router e Lucide.

**A Pente Zero é fictícia.** Nome, endereço, equipe, preços e depoimentos são exemplos, e o site avisa isso no rodapé.

## Sobre este projeto

Site completo para barbearia, feito como projeto de portfólio e como base para entregar a barbearias reais.
O visitante escolhe o corte pela foto e reserva a cadeira; a barbearia gerencia tudo por um painel próprio.

**O que tem**
- Catálogo de 12 cortes com fotos, como pedir ao barbeiro e simulador que compara dois estilos.
- Agendamento em 4 passos. O banco de dados recusa dois atendimentos no mesmo horário, mesmo com pedidos simultâneos.
- Painel administrativo com login: agenda, serviços e preços, barbeiros (com foto e apresentação), horários de funcionamento e clientes.
- Seções de equipe, galeria, localização e depoimentos; botão de WhatsApp que aparece quando o número é cadastrado.
- Design system próprio ([DESIGN.md](DESIGN.md)), animações com `motion` e GSAP, que respeitam "reduzir movimento".
- Acessibilidade (foco visível, contraste conferido, formulários anunciados), SEO e imagens responsivas em WebP.
- Funciona sem servidor em modo demonstração e, com o Supabase ligado, vira um sistema real (ver abaixo).

**Tecnologias:** React 19, TypeScript, Vite, Tailwind CSS 4, React Router, Supabase (Postgres, Auth e Storage),
Motion, GSAP e Lucide. Testes com Vitest, incluindo as regras do banco rodando num Postgres real (PGlite).

**Quer um site assim para a sua barbearia?** Entre em contato pelo perfil do autor neste GitHub. A instalação,
a personalização com a sua marca e o suporte são serviços à parte.

**Licença:** todos os direitos reservados ([LICENSE](LICENSE)). O código está público para consulta e avaliação,
sem permissão de uso, cópia ou revenda. As fotos são do Unsplash e têm os créditos no rodapé do site.

## Rodar

Requer Node 22 ou mais novo.

```bash
npm install
npm run dev       # http://localhost:5180
npm test          # regras da agenda, formulários e banco
npm run lint
npm run build     # confere os tipos e gera dist/
npm run preview   # serve o build em http://localhost:5181
```

## Páginas

| Endereço | O que faz |
| --- | --- |
| `/` | Apresentação, cortes populares, depoimentos e próximo horário livre |
| `/cortes` e `/cortes/:corte` | Catálogo com filtro e detalhes de cada corte |
| `/simulador` | Compara dois cortes e sugere outros a partir de três perguntas |
| `/servicos` | Serviços e preços |
| `/agendar` | Serviço, barbeiro, dia e hora, dados e confirmação |
| `/admin` | Agenda, serviços, barbeiros e clientes |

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

## O que editar

| Para mudar | Arquivo |
| --- | --- |
| Nome, endereço, e-mail, horário, depoimentos | `src/config/business.ts` |
| Preços, serviços e barbeiros (com apresentação e foto) | Painel, em `/admin` |
| Valores iniciais de preços, serviços e barbeiros | `src/data/seed.ts` e `supabase/seed.sql` |
| Cortes do catálogo | `src/data/cuts.ts` |
| Títulos e descrições para buscadores | `src/config/seo.ts` |
| Cores e tipografia | `src/styles/index.css` |
| Intervalo, antecedência e janela da agenda | `src/domain/availability.ts` e a tabela `shop_settings` |
| Fotos | `scripts/fotos.json`, depois `python scripts/otimizar-fotos.py` (requer Pillow) |

Com o Supabase ligado, o horário de funcionamento usado na agenda vem da tabela `business_hours`.

## Publicar

`dist/` é um site estático. O servidor precisa devolver `index.html` para endereços que não são arquivos;
`public/_redirects` já faz isso na Netlify e na Cloudflare Pages.

Antes de publicar uma barbearia real:

1. Troque os dados em `src/config/business.ts` e os depoimentos por avaliações autorizadas.
2. Mude `isDemo` para `false`. Isso tira o aviso do rodapé e publica os dados estruturados do negócio.
3. Defina `VITE_SITE_URL` para gerar endereço canônico, imagem de compartilhamento e `sitemap.xml`.
4. Troque as fotos de banco de imagens por fotos da própria barbearia.
5. Escreva uma política de privacidade: o site guarda nome e telefone (LGPD).
6. Ponha um limite de pedidos ou captcha no agendamento, que é público e hoje não tem proteção contra robôs.

## Decisões

- **Simulador sem análise de rosto.** Compara fotos e fichas do catálogo. As sugestões são um filtro por respostas, e a página diz isso.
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
supabase        esquema, permissões e valores iniciais do banco
```

## Fotos

Fotos do Unsplash, sob a [licença Unsplash](https://unsplash.com/license). Os autores estão em `scripts/fotos.json` e no
rodapé do site. As pessoas fotografadas não têm relação com a barbearia.
