import cors from 'cors'
import express from 'express'
import medicamentosRouter from './routes/medicamentos'
import laboratoriosRouter from './routes/laboratorios'
import lotesRouter from './routes/lotes'
import movimentacoesRouter from './routes/movimentacoes'
import { authRouter, autenticar } from './auth'
import { errorHandler } from './http'

// O app fica separado do app.listen (server.ts) para os testes poderem
// importar a API e fazer requisições sem abrir uma porta de verdade.
export const app = express()

// Só o front configurado pode chamar a API (várias origens separadas por vírgula)
const origins = (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map((o) => o.trim())
app.use(cors({ origin: origins }))
app.use(express.json({ limit: '100kb' }))

app.get('/', (_req, res) => {
    res.json({ status: 'ok', message: 'API Controle de Validades' })
})

app.use('/auth', authRouter)

// Daqui para baixo, tudo exige login
app.use('/medicamentos', autenticar, medicamentosRouter)
app.use('/laboratorios', autenticar, laboratoriosRouter)
app.use('/lotes', autenticar, lotesRouter)
app.use('/movimentacoes', autenticar, movimentacoesRouter)

app.use(errorHandler)
