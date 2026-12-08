# Shelfy: controle de validade de medicamentos

Sistema para farmácias e estoques acompanharem medicamentos **por lote** e verem, num painel, o que já venceu ou vai vencer nos próximos 30 dias.

## Funcionalidades
- Cadastro de medicamentos (nome, dosagem, tipo, laboratório)
- Cadastro de lotes (número, quantidade, recebimento, validade)
- Dashboard com lotes **vencidos** (em vermelho) e **vencendo em até 30 dias**
- Validações: datas coerentes, campos obrigatórios, IDs válidos

## Stack
| Camada | Tecnologias |
|---|---|
| Front | React 19, TypeScript, Vite, Tailwind CSS, React Router |
| API | Node.js, Express 5, TypeScript (tsx) |
| Banco | PostgreSQL + Prisma ORM 7 |

## Modelo de dados
```
laboratorio 1───N medicamento 1───N lote 1───N alerta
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
cp .env.example .env      # preencha DATABASE_URL
npm install               # também gera o Prisma Client
npm run db:deploy         # cria as tabelas (aplica as migrations)
npm run dev               # http://localhost:3000

# Front (outro terminal)
cd frontend
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

## Banco e migrations
O schema fica em `backend/prisma/schema.prisma` e cada mudança vira uma migration em
`backend/prisma/migrations`. Para alterar o banco: edite o schema e rode `npm run db:migrate`.

Se o seu banco local foi criado com o antigo `db:push`, marque a migration inicial como já
aplicada uma única vez: `npx prisma migrate resolve --applied 20261207041942_init`.

## Endpoints
| Método | Rota | Descrição |
|---|---|---|
| GET/POST | `/medicamentos` | Lista / cria |
| GET/PUT/DELETE | `/medicamentos/:id` | Detalhe / edita / remove (409 se tiver lotes) |
| GET/POST | `/lotes` | Lista (por validade) / cria |
| GET | `/lotes/alerta?dias=30` | Vencidos + vencendo em N dias |
| GET/PUT/DELETE | `/lotes/:id` | Detalhe / edita / remove |
| GET/POST | `/laboratorios` | Lista / cria |

## Próximos passos
- Autenticação (hoje a API é aberta)
- Cadastro de laboratórios na interface
- Testes automatizados, CI e deploy
