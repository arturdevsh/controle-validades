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

## Rodando localmente

```bash
# API
cd backend
cp .env.example .env      # preencha DATABASE_URL
npm install               # também gera o Prisma Client
npm run db:push           # cria as tabelas
npm run dev               # http://localhost:3000

# Front (outro terminal)
cd frontend
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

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
- Testes automatizados e deploy
