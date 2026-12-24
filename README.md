# Shelfy: controle de validade de medicamentos

Sistema para farmácias e estoques acompanharem medicamentos **por lote** e verem, num painel, o que já venceu ou vai vencer nos próximos 30 dias.

## Funcionalidades
- Botão **Ver demonstração**: entra sem cadastro numa conta com dados de exemplo
- Conta de usuário com login (JWT); cada usuário vê só os próprios dados
- Cadastro de laboratórios
- Cadastro de medicamentos (nome, dosagem, tipo, laboratório)
- Cadastro de lotes (número, quantidade, recebimento, validade)
- Baixa de estoque (venda, perda ou descarte) com histórico, e aviso quando outro lote do mesmo medicamento vence antes (FEFO)
- Dashboard com lotes **vencidos** (em vermelho) e **vencendo em até 30 dias**
- Funciona no computador, no tablet e no celular
- Validações: datas coerentes, campos obrigatórios, IDs válidos

## Stack
| Camada | Tecnologias |
|---|---|
| Front | React 19, TypeScript, Vite, Tailwind CSS, React Router |
| API | Node.js, Express 5, TypeScript (tsx), JWT + bcrypt |
| Banco | PostgreSQL + Prisma ORM 7 |
| Qualidade | Vitest + Supertest, ESLint, GitHub Actions, Docker |

## Modelo de dados
```
usuario 1───N laboratorio 1───N medicamento 1───N lote 1───N movimentacao
usuario 1───N medicamento
```

## Rodando com Docker (recomendado)

Precisa só do Docker instalado. Um comando sobe o banco, a API e o front:

```bash
docker compose up --build
```

- Front: http://localhost:5173
- API: http://localhost:3000
- Postgres: `localhost:5432` (usuário/senha `shelfy`, banco `controle_validades`)

A API aplica as migrations do Prisma sozinha ao iniciar. Os dados ficam num volume e
sobrevivem a um `docker compose down`; para apagar tudo, use `docker compose down -v`.

## Rodando sem Docker

```bash
# API
cd backend
cp .env.example .env      # preencha DATABASE_URL e JWT_SECRET
npm install               # também gera o Prisma Client
npm run db:deploy         # cria as tabelas (aplica as migrations)
npm run dev               # http://localhost:3000

# Front (outro terminal)
cd frontend
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

## Testes

A API tem testes de integração: cada teste faz requisições HTTP de verdade (Supertest)
contra um banco Postgres separado (`controle_validades_test`), que é zerado entre os testes.

```bash
docker compose up -d db   # só o banco
cd backend
npm test                  # ou npm run test:watch enquanto programa
```

O GitHub Actions (`.github/workflows/ci.yml`) roda os testes, o lint e o build do front
e dos Dockerfiles em todo push e pull request.

## Deploy
API no Render (Docker), front na Vercel e Postgres na nuvem. Passo a passo em [DEPLOY.md](DEPLOY.md).

## Banco e migrations
O schema fica em `backend/prisma/schema.prisma` e cada mudança vira uma migration em
`backend/prisma/migrations`. Para alterar o banco: edite o schema e rode `npm run db:migrate`.

Se o seu banco local foi criado com o antigo `db:push`, marque a migration inicial como já
aplicada uma única vez: `npx prisma migrate resolve --applied 20261207041942_init`.

## Endpoints
Fora `/auth/registrar`, `/auth/login` e `/auth/demo`, todas as rotas exigem o header
`Authorization: Bearer <token>` e só enxergam os dados do usuário do token.

| Método | Rota | Descrição |
|---|---|---|
| POST | `/auth/registrar` | Cria conta (nome, email, senha) e devolve o token |
| POST | `/auth/login` | Devolve o token |
| POST | `/auth/demo` | Cria uma conta de demonstração com dados de exemplo |
| GET | `/auth/me` | Usuário logado |
| GET/POST | `/medicamentos` | Lista / cria |
| GET/PUT/DELETE | `/medicamentos/:id` | Detalhe / edita / remove (409 se tiver lotes) |
| GET/POST | `/lotes` | Lista (por validade) / cria |
| GET | `/lotes/alerta?dias=30` | Vencidos + vencendo em N dias |
| GET/PUT/DELETE | `/lotes/:id` | Detalhe / edita (mudança de quantidade vira ajuste no histórico) / remove (409 se já teve baixa) |
| POST | `/lotes/:id/baixas` | Dá baixa: `tipo` (venda, perda, descarte), `quantidade`, `observacao` |
| GET | `/movimentacoes` | Últimas 100 mudanças no estoque |
| GET/POST | `/laboratorios` | Lista / cria |
| GET/PUT/DELETE | `/laboratorios/:id` | Detalhe / edita / remove (409 se tiver medicamentos) |

## Próximos passos
- Link da demo no topo do README
