# Ritmo — Metas semanais

Aplicação web para organizar atividades recorrentes, acompanhar metas semanais e registrar pequenas conquistas ao longo da semana.

[layout de referência no Figma](https://www.figma.com/design/pYxjORuGG52K8AMrjQEtIA/Ritmo-%E2%80%94-Metas-semanais?node-id=4-3).

## Acesso

- Aplicação: https://ritmo-metas.up.railway.app
- Repositório: https://github.com/rianbr10/ritmo

A versão publicada permite testar o login com Google e o recebimento de e-mails sem configurar serviços externos. Para executar localmente, siga os passos abaixo.

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, Lucide |
| Backend | Bun, TypeScript, Hono, Zod |
| Banco de dados | PostgreSQL 17, Drizzle ORM, Drizzle Kit |
| Autenticação | Better Auth, Google OAuth 2.0 |
| E-mail | Brevo (API REST) |
| Infraestrutura | Docker, Docker Compose, Bun workspaces |
| Qualidade | ESLint, TypeScript, Bun Test |

## Funcionalidades

- Cadastro e login com e-mail e senha ou Google.
- Recuperação e redefinição de senha por e-mail.
- Gerenciamento de sessões e vinculação de métodos de autenticação.
- Criação, edição e exclusão de metas semanais.
- Registro diário de atividades, progresso semanal e histórico de conclusões.
- Desfazer conclusões da semana atual.
- Atualização otimista da interface com reversão em caso de falha.
- Visualização dos últimos dados disponíveis durante uma desconexão, com operações de escrita bloqueadas.
- Interface responsiva baseada no design de referência, com estados de carregamento, vazio, erro e conclusão.

## Arquitetura

O monorepo usa Bun workspaces para instalar as dependências e executar os scripts pela raiz. Frontend e backend ficam em aplicações separadas.

```mermaid
flowchart TD
    U[Navegador] --> W[React / TanStack Query]
    W -->|HTTP JSON + cookie de sessão| A[Bun / Hono]
    A --> B[Better Auth]
    A --> S[Serviços e regras de negócio]
    B -->|Drizzle Adapter| D[(PostgreSQL)]
    S -->|Drizzle ORM| D
    B --> G[Google OAuth]
    B --> M[Serviço de e-mail]
    M -->|API REST| E[Brevo]
```

Em desenvolvimento, Vite e API são executados separadamente. Em produção, o Hono também serve os arquivos estáticos gerados pelo Vite, permitindo que frontend e API utilizem a mesma origem. O banco permanece em um serviço independente.

### Estrutura do projeto

```text
ritmo/
├── apps/
│   ├── api/
│   │   ├── drizzle/          # Migrations versionadas
│   │   ├── src/
│   │   │   ├── db/           # Conexão e schemas
│   │   │   ├── middlewares/  # Autorização de requisições
│   │   │   ├── routes/       # Endpoints HTTP
│   │   │   ├── services/     # Regras de negócio e persistência
│   │   │   ├── utils/        # Datas e erros de banco
│   │   │   ├── validators/   # Validação de entrada
│   │   │   ├── auth.ts       # Configuração de autenticação
│   │   │   ├── app.ts        # Aplicação Hono
│   │   │   └── index.ts      # Entrada do servidor
│   │   └── tests/           # Testes de integração
│   └── web/
│       ├── public/
│       └── src/
│           ├── components/  # UI, autenticação e dashboard
│           ├── hooks/       # Consultas, ações e conectividade
│           ├── lib/         # Clientes HTTP, auth e utilitários
│           ├── pages/       # Telas da aplicação
│           └── types/       # Contratos de dados do frontend
├── .dockerignore
├── compose.yaml
├── Dockerfile
├── bun.lock
├── package.json
└── README.md
```

## Executando localmente

### 1. Pré-requisitos

- Git.
- Bun 1.4.5 (versão utilizada no desenvolvimento e no Dockerfile).
- Docker com o plugin Docker Compose (`docker compose`), em execução.
- Node.js compatível com as ferramentas do frontend (Node.js 24 utilizado no ambiente de desenvolvimento).

### 2. Clone e instale as dependências

```bash
git clone https://github.com/rianbr10/ritmo.git
cd ritmo
bun install --frozen-lockfile
```

### 3. Configure o ambiente

No PowerShell:

```powershell
Copy-Item .env.example .env
Copy-Item apps/api/.env.example apps/api/.env
Copy-Item apps/web/.env.example apps/web/.env
```

Em Linux/macOS:

```bash
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

Gere um segredo para o Better Auth:

```bash
bun -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Copie o valor gerado para `BETTER_AUTH_SECRET` em `apps/api/.env`. Os valores locais de banco e URLs já estão nos arquivos de exemplo.

O `.env.example` da API já vem com `RESET_PASSWORD_LOG=true`. Mantenha `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `BREVO_API_KEY` e `EMAIL_FROM` vazios para executar sem serviços externos. Nesse cenário, o link de recuperação aparece no terminal do backend. Em produção, o registro do link fica desativado.

### 4. Inicie o PostgreSQL e aplique as migrations

```bash
bun run db:up
docker compose ps
bun run db:migrate
```

Aguarde o PostgreSQL ficar saudável (`healthy`) antes de executar as migrations. O banco local utiliza a porta 5432 e um volume persistente.

### 5. Inicie a aplicação

Abra dois terminais na raiz do repositório.

Terminal 1 — API:

```bash
bun run dev:api
```

Terminal 2 — frontend:

```bash
bun run dev:web
```

| Serviço | Endereço |
| --- | --- |
| Aplicação | http://localhost:5173 |
| API | http://localhost:3333 |
| Health check | http://localhost:3333/health |

Crie uma conta com e-mail e senha para começar. Esse fluxo não exige configuração do Google ou do Brevo.

Para inspecionar o banco local:

```bash
bun run db:studio
```

Para encerrar o PostgreSQL, preservando o volume:

```bash
bun run db:down
```

> Não utilize `docker compose down -v` a menos que queira excluir os dados locais.

## Variáveis de ambiente

Os arquivos `.env.example` documentam os valores necessários. Arquivos `.env` reais não devem ser versionados.

### Raiz — Docker Compose local

| Variável | Valor local de exemplo |
| --- | --- |
| `POSTGRES_USER` | `ritmo` |
| `POSTGRES_PASSWORD` | `ritmo_local_dev` (somente desenvolvimento) |
| `POSTGRES_DB` | `ritmo` |

### API — `apps/api/.env`

| Variável | Finalidade |
| --- | --- |
| `DATABASE_URL` | URL de conexão PostgreSQL |
| `PORT` | Porta do servidor (3333 localmente) |
| `BETTER_AUTH_SECRET` | Segredo privado de autenticação |
| `BETTER_AUTH_URL` | URL pública/base do backend |
| `FRONTEND_URL` | Origem autorizada do frontend |
| `GOOGLE_CLIENT_ID` | Identificador OAuth do Google (opcional localmente) |
| `GOOGLE_CLIENT_SECRET` | Segredo OAuth do Google (opcional localmente) |
| `BREVO_API_KEY` | Chave privada da API do Brevo (opcional localmente) |
| `EMAIL_FROM` | Endereço de e-mail de um remetente verificado no Brevo, sem nome de exibição |
| `RESET_PASSWORD_LOG` | Registro do link de recuperação no terminal, somente em desenvolvimento |
| `NODE_ENV` | Utilize `production` para habilitar o frontend estático no Hono |

### Frontend — `apps/web/.env`

| Variável | Finalidade |
| --- | --- |
| `VITE_API_URL` | Endereço da API em desenvolvimento (`http://localhost:3333`) |

No build de produção, o frontend utiliza a origem atual do navegador para acessar a API. Nenhuma credencial privada deve ser incluída em variáveis `VITE_*`.

### Google OAuth (opcional em desenvolvimento)

Crie ou utilize um cliente OAuth do tipo aplicação web no Google Cloud. Configure o nome do aplicativo como Ritmo e adicione:

- Origem JavaScript autorizada: `http://localhost:5173`.
- URI de redirecionamento autorizado: `http://localhost:3333/api/auth/callback/google`.

Preencha `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` no ambiente da API. Se a aplicação OAuth estiver em modo de teste, adicione os usuários autorizados no Google Cloud.

### Recuperação de senha por e-mail

Para habilitar o envio real localmente, crie uma conta no Brevo, verifique um remetente e gere uma chave de API com acesso a e-mails transacionais. Preencha `BREVO_API_KEY` e `EMAIL_FROM` em `apps/api/.env`. O remetente deve ser apenas o endereço de e-mail verificado; o nome Ritmo é definido no serviço de e-mail. Para não registrar links no terminal, use `RESET_PASSWORD_LOG=false`.

Sem essas credenciais, o fluxo local continua disponível:

1. Crie uma conta com e-mail e senha e saia da aplicação.
2. Na tela de entrada, clique em **Esqueci minha senha** e informe o e-mail cadastrado.
3. Procure a mensagem `[DEV] Password reset:` no terminal da API.
4. Abra o link exibido, defina uma nova senha e entre novamente.

O link vale por uma hora.

## Ambiente local e produção

| Recurso | Local (sem credenciais externas) | Produção (Railway) |
| --- | --- | --- |
| Cadastro e login com senha | Disponível | Disponível |
| Login com Google | Requer configuração OAuth própria | Configurado |
| Recuperação de senha | Link no terminal da API | E-mail enviado pelo Brevo |
| Envio real de e-mail | Requer configuração do Brevo | Configurado |
| Metas, progresso e histórico | Disponível | Disponível |
| Consulta offline de dados em memória | Disponível após carregar o dashboard | Mesmo comportamento |
| PostgreSQL | Container local, via Docker Compose | Serviço separado no Railway |
| Origem | Frontend e API em portas distintas, HTTP | Mesma origem pública, HTTPS |

O botão de login com Google permanece visível localmente mesmo sem credenciais. Nesse caso, a tentativa de login retorna uma mensagem de falha. Para testar essa funcionalidade sem criar um cliente OAuth, utilize a versão publicada.

O Brevo está configurado em produção com um remetente de e-mail gratuito, sem domínio próprio autenticado. O provedor pode substituir o endereço exibido por um endereço de seu domínio. Durante a validação da recuperação de senha, a mensagem chegou à pasta de spam. Caso não encontre o e-mail, verifique essa pasta. Um domínio próprio com DKIM e DMARC é uma melhoria de entregabilidade, não uma garantia de entrega na caixa de entrada.

## Regras de negócio

| Regra | Comportamento |
| --- | --- |
| Semana | Domingo a sábado, no fuso `America/Sao_Paulo` |
| Frequência | De 1 a 7 vezes por semana |
| Nome da meta | Obrigatório e único entre as metas ativas do usuário, desconsiderando espaços externos e diferenças de caixa |
| Conclusão diária | Cada meta pode ser marcada uma vez por dia |
| Meta concluída | Ao atingir a frequência semanal, novas marcações são bloqueadas |
| Desfazer | Remove uma conclusão da semana atual e recalcula o progresso |
| Edição | Preserva as conclusões existentes; reduzir a frequência abaixo do realizado não apaga os registros |
| Exclusão | Desativa a meta e remove suas conclusões da semana atual, preservando registros de semanas anteriores no banco |
| Isolamento | O usuário só pode acessar ou alterar suas próprias metas e conclusões |

O progresso semanal é calculado pela soma das conclusões consideradas para cada meta dividida pela soma das frequências das metas ativas. Quando a frequência é reduzida, a contribuição da meta ao progresso é limitada à nova frequência. O histórico não é artificialmente reduzido por essa alteração.

## API

Os endpoints de metas, conclusões e dashboard exigem uma sessão autenticada. As rotas de autenticação são fornecidas pelo Better Auth.

| Método | Rota | Finalidade |
| --- | --- | --- |
| GET | `/health` | Verificar disponibilidade da API e conexão com o banco |
| GET | `/api/me` | Consultar o usuário autenticado |
| GET | `/api/goals` | Listar metas ativas |
| POST | `/api/goals` | Criar meta |
| PATCH | `/api/goals/:id` | Editar meta |
| DELETE | `/api/goals/:id` | Excluir meta |
| POST | `/api/completions/:goalId` | Registrar conclusão diária |
| DELETE | `/api/completions/:id` | Desfazer conclusão |
| GET | `/api/dashboard` | Consultar semana, progresso, metas e histórico |
| — | `/api/auth/*` | Autenticação e gerenciamento de sessões |

Exemplo de corpo para criar uma meta:

```json
{
  "title": "Meditar",
  "target": 3
}
```

A API utiliza códigos HTTP apropriados para entrada inválida, ausência de autenticação, recurso inexistente e conflitos de negócio. Regras críticas são validadas no servidor, independentemente das restrições da interface.

## Decisões técnicas

### Persistência e concorrência

O PostgreSQL armazena usuários, sessões, contas de autenticação, metas e conclusões. O Drizzle ORM é utilizado para consultas tipadas e o Drizzle Kit para migrations.

Restrições de unicidade no banco e transações com bloqueio de linha da meta ajudam a impedir marcações duplicadas e ultrapassagem da frequência semanal em requisições concorrentes. A leitura do dashboard utiliza uma transação de leitura consistente para calcular progresso e histórico.

### Estado do frontend e sincronização

O TanStack Query gerencia os dados recebidos da API e sua revalidação. Ao marcar ou desfazer uma conclusão, a interface aplica a alteração otimista; em caso de falha, restaura o estado anterior. Conflitos retornados pelo servidor provocam atualização dos dados.

O dashboard revalida dados ao retornar à janela, ao recuperar a conexão e periodicamente enquanto está em uso. A mudança do dia no fuso de São Paulo também provoca revalidação.

### Autenticação e segurança

O Better Auth mantém sessões no PostgreSQL e utiliza cookies para autenticar as requisições. O sistema distingue logout voluntário de perda de sessão e revoga sessões anteriores ao redefinir a senha.

As rotas privadas verificam a sessão e o vínculo dos recursos com o usuário. Entradas são validadas com Zod, operações de escrita verificam a origem quando informada, e o login possui limitação de tentativas.

O aviso específico para contas exclusivamente Google atende ao design de referência, com o trade-off de revelar o método de cadastro para um endereço existente. Há limitação de tentativas no login, mas ela não elimina o risco de enumeração.

### Modo offline

A aplicação mantém os últimos dados consultados em memória durante uma desconexão e bloqueia alterações enquanto estiver offline. Não há fila de operações offline nem suporte completo a PWA. A abertura inicial ou recarga da página sem conexão não é garantida. O cache não é persistido em disco e a consulta depende da sessão e dos dados previamente disponíveis em memória.

## Testes e qualidade

A suíte existente reúne cinco testes unitários de datas e dez testes de integração da API. Os testes abrangem limites de semana e fuso horário, validação de frequência, nomes duplicados, isolamento entre usuários, concorrência nas conclusões e desfazer.

Os testes de integração utilizam um banco separado, `ritmo_test`, para não alterar os dados de desenvolvimento.

### Prepare o banco de testes (primeira execução)

Com o PostgreSQL local em execução:

```bash
docker exec ritmo-postgres createdb -U ritmo ritmo_test
```

Se o banco já existir, não é necessário recriá-lo.

No PowerShell, a partir da raiz:

```powershell
Copy-Item apps/api/.env.test.example apps/api/.env.test
cd apps/api
bun --env-file=.env.test x drizzle-kit migrate
cd ../..
```

Em Linux/macOS, utilize `cp` no lugar de `Copy-Item`.

### Execute as verificações

Na raiz do projeto:

```bash
bun run lint
bun run typecheck
bun run test
bun run build
```

O comando `test` executa a suíte unitária e de integração. O `build` inclui a verificação de TypeScript do frontend. Os testes automatizados não substituem a validação visual e dos fluxos externos de OAuth e e-mail.

### Validação realizada

- A suíte de 15 testes passou durante o desenvolvimento. Lint, typecheck e build também foram executados com sucesso; após a troca do provedor de e-mail, o typecheck passou novamente.
- A aplicação foi publicada no Railway e os fluxos principais foram verificados manualmente, incluindo recuperação de senha pelo Brevo.
- Uma segunda instalação foi realizada a partir de um clone do GitHub, com dependências instaladas pelo lockfile, banco novo, migrations e arquivos de ambiente de exemplo. Cadastro, operações de metas e recuperação pelo link no terminal funcionaram sem credenciais de Google ou Brevo.

## Comandos disponíveis

| Comando | Descrição |
| --- | --- |
| `bun run dev:web` | Iniciar frontend em desenvolvimento |
| `bun run dev:api` | Iniciar API em desenvolvimento |
| `bun run build` | Gerar build do frontend |
| `bun run start` | Iniciar servidor da API |
| `bun run lint` | Analisar código do frontend com ESLint |
| `bun run typecheck` | Verificar tipos da API |
| `bun run test` | Executar testes automatizados |
| `bun run db:up` | Iniciar PostgreSQL local |
| `bun run db:down` | Encerrar serviços do Compose |
| `bun run db:generate` | Gerar migrations a partir do schema |
| `bun run db:migrate` | Aplicar migrations pendentes |
| `bun run db:studio` | Abrir Drizzle Studio |

## Build e execução em produção

O Dockerfile utiliza a imagem oficial do Bun, instala as dependências a partir do lockfile, executa lint e typecheck, compila o frontend e inicia o servidor com um usuário sem privilégios de root.

Para construir a imagem localmente:

```bash
docker build -t ritmo:production .
```

Para testar a imagem com o banco local, inicie o PostgreSQL com `bun run db:up`, aplique as migrations e execute o comando abaixo (PowerShell, supondo que a pasta do clone se chama `ritmo`, como nas instruções anteriores):

```powershell
docker run --rm -d `
  --name ritmo-app `
  --network ritmo_default `
  --env-file apps/api/.env `
  -e DATABASE_URL=postgresql://ritmo:ritmo_local_dev@ritmo-postgres:5432/ritmo `
  -e BETTER_AUTH_URL=http://localhost:8080 `
  -e FRONTEND_URL=http://localhost:8080 `
  -e RESET_PASSWORD_LOG=false `
  -e PORT=3333 `
  -p 127.0.0.1:8080:3333 `
  ritmo:production
```

Acesse http://localhost:8080 e confira http://localhost:8080/health. Nesse modo, `NODE_ENV=production` desabilita o log de recuperação de senha mesmo se a variável estiver habilitada; o envio exige configuração real do Brevo. Para testar Google OAuth nesse endereço, autorize também a origem `http://localhost:8080` e o callback `http://localhost:8080/api/auth/callback/google` no Google Cloud.

Para encerrar o container:

```bash
docker stop ritmo-app
```

### Hospedagem

O deploy está no Railway, com um serviço Docker para a aplicação e um serviço PostgreSQL com volume persistente. O serviço da aplicação está conectado à branch `main` do GitHub.

Configuração utilizada:

- `DATABASE_URL=${{Postgres.DATABASE_URL}}` (referência ao serviço PostgreSQL do Railway).
- `NODE_ENV=production`, `PORT=3333`, `RESET_PASSWORD_LOG=false`.
- `BETTER_AUTH_URL` e `FRONTEND_URL` apontando para `https://ritmo-metas.up.railway.app`.
- Segredo de autenticação, credenciais Google OAuth, chave Brevo e remetente configurados nas variáveis privadas do serviço.
- Callback Google: `https://ritmo-metas.up.railway.app/api/auth/callback/google`, com a origem pública autorizada no Google Cloud.
- Comando de pre-deploy: `/bin/sh -c "cd /app/apps/api && bunx drizzle-kit migrate"`.
- Health check: `/health`.

O reconhecimento do IP para rate limiting utiliza o cabeçalho `x-real-ip` e pressupõe um proxy confiável. Em outra infraestrutura, essa configuração precisa ser revisada.

### Serviço de e-mail

O envio de recuperação de senha utiliza `fetch` nativo do Bun para chamar a API REST do Brevo. Não há SDK adicional. O serviço usa um timeout de 10 segundos, verifica o status HTTP e registra falhas desse serviço sem incluir credenciais ou links de recuperação. A aceitação de uma mensagem pela API não garante a entrega na caixa de entrada.
