# Minha BRK — réplica em PHP

## Requisitos

- PHP 8.3 ou superior.
- Nenhuma dependência de Composer, aplicação Node.js ou banco de dados é necessária.
- Netlify Functions para o proxy server-side de autenticação.

## Executar localmente

Para as páginas PHP:

```bash
php -S 127.0.0.1:8887 -t public index.php
```

Para emular a função serverless, use o Netlify CLI em outro terminal:

```bash
netlify dev --port 8889
```

Acesse `http://127.0.0.1:8887/` ou `http://127.0.0.1:8887/login`. O `index.php` da raiz é o front controller e o roteador do servidor embutido do PHP. Os arquivos estáticos são servidos de `public/`.

As variáveis `BRK_LOGIN` e `BRK_PASSWORD`, restritas ao contexto `dev`, foram usadas somente para a captura e os testes da referência autenticada. Não são incorporadas ao build nem necessárias para o funcionamento do site: cada usuário informa seus dados no formulário.

## Build

```bash
php build.php
```

O build renderiza os templates PHP e grava uma versão estática de cada rota em `public/`. O `netlify.toml` define o mesmo comando, publica `public/` e mantém os deep links apontando para os arquivos correspondentes.

Rotas públicas geradas:

- `/`, `/home`, `/login` e a rota legada `/brk-facil/vont`: escolha entre acessar a conta e cadastrar-se.
- `/login/dados-de-login`: acesso por e-mail ou CPF/CNPJ e senha.
- `/login/esqueci-minha-senha`: identificação para recuperação de senha.
- `/cadastro`: boas-vindas do cadastro.
- `/cadastro/documento`: identificação do titular.

Rotas autenticadas:

- `/cdc/selecao`: seleção do imóvel após o login.
- `/home-logado`: dashboard, renderizado em uma única sessão no navegador.
- `/home-logado/*`: contas, consumo, serviços, perfil, atendimento e subpáginas, tratados pelo roteador client-side.
- Deep links autenticados redirecionam para `/login/dados-de-login?next=...` quando não existe uma sessão em memória.

## Estrutura

- `index.php`: front controller, mapa de rotas e helpers de URL, escape e SVG inline.
- `templates/page.php`: head, shells público/autenticado, loading global, acessibilidade e preferências de cookies.
- `templates/login-home.php`, `login-form.php`, `forgot-password.php`, `register-welcome.php` e `register-document.php`: telas públicas.
- `templates/dashboard.php`: menu, navegação mobile, rodapé e shell do dashboard.
- `netlify/functions/login.mts`: proxy `POST /api/login` para o endpoint fornecido pelo usuário.
- `public/assets/styles.css`: estilos das telas públicas.
- `public/assets/app.js`: abas, máscaras CPF/CNPJ, validações, visibilidade da senha e autenticação.
- `public/assets/dashboard.css`: layout, loading, cards, gráfico, menus e responsividade autenticada.
- `public/assets/dashboard-data.js`: catálogo de serviços e adaptadores dos dados do endpoint.
- `public/assets/dashboard-pages.js`: renderização das páginas autenticadas e dos estados iniciais dos serviços.
- `public/assets/dashboard.js`: autenticação, navegação por History API, seleção de CDC, loading e interações locais.
- `public/assets/dashboard/img/` e `public/assets/dashboard/brk/`: imagens reais usadas no dashboard, serviços, bancos, consumo e atendimento.
- `public/assets/*.woff2`: fallbacks locais das fontes originais.
- `build.php`: geração das páginas estáticas para o Netlify.

Os fundos, fontes e favicon usam primeiro as URLs originais; cópias locais assumem quando essas requisições falham por rede ou CORS. Logotipos, vetores e imagens do dashboard foram extraídos da referência autenticada.

## Autenticação e privacidade

A função `login.mts` recebe login e senha por JSON em POST, valida apenas tamanho e presença e chama o endpoint externo por HTTPS. Não registra payloads, credenciais ou respostas em logs. A resposta usa `Cache-Control: no-store, private`, `Referrer-Policy: no-referrer` e `X-Content-Type-Options: nosniff`.

Credenciais e dados pessoais não são gravados no repositório, banco de dados, cookies, localStorage ou sessionStorage. Os dados retornados permanecem apenas na memória da aba durante a navegação client-side. A senha é removida do input após o acesso e nunca é renderizada no dashboard. O logout limpa o estado e retorna ao login.

Não há rastreadores, scripts de marketing, gravação de sessão, webchat ou injetores de terceiros. A interface de cookies e os controles visuais de acessibilidade são locais.

## Operações de negócio

A integração fornecida alimenta imóveis, perfil, consumo, contas pagas e catálogo de serviços. Pagamentos, Pix, alterações cadastrais, descadastros, cortes, religações, agendamentos e envios de solicitações não são executados: esses controles apresentam apenas um estado local de indisponibilidade. Links institucionais e o agendamento externo usam os destinos públicos originais sem credenciais na URL.

## Loading e interações

O overlay autenticado reproduz o backdrop com 50% de opacidade, o texto “Aguarde um momento” e os quatro pontos brancos animados com delays de 200/400/600/800 ms e ciclo de 1,4 s. O spinner de bootstrap usa o SVG e as animações extraídos da referência.

Foram implementados dropdown/busca de imóveis, seleção de CDC, filtros de contas, expansão do histórico, métricas Valor/Volume, scroll horizontal do gráfico no mobile, acordeões, dias de vencimento, busca/FAQ de atendimento e estados iniciais dos serviços capturados.

## Verificações

```bash
php -l index.php
php -l build.php
php -l templates/page.php
node --check public/assets/app.js
node --check public/assets/dashboard-data.js
node --check public/assets/dashboard-pages.js
node --check public/assets/dashboard.js
node --check netlify/functions/login.mts
```

A referência foi acessada em navegador Chromium com Playwright. Foram capturados loading, dashboard, menus, submenus e páginas internas em 1440×900 e 390×844. Testes cobriram o endpoint real, seleção de imóvel, navegação, contas, consumo, catálogo com 30 cards, perfil, atendimento, subpáginas, logout, deep links e responsividade. Também foi verificado que credenciais não aparecem nas URLs ou no repositório e que a senha não permanece no DOM.
