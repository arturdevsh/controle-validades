import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import medicamentosRouter from './routes/medicamentos'
import laboratoriosRouter from './routes/laboratorios'
import lotesRouter from './routes/lotes'
import alertasRouter from './routes/alertas'
import { errorHandler } from './http'

const app = express()
const port = Number(process.env.PORT) || 3000

// Só o front configurado pode chamar a API (várias origens separadas por vírgula)
const origins = (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map((o) => o.trim())
app.use(cors({ origin: origins }))

// express.json() já vem no Express; o body-parser separado não é necessário
app.use(express.json({ limit: '100kb' }))

app.get('/', (_req, res) => {
    res.json({ status: 'ok', message: 'API Controle de Validades' })
})

app.use('/medicamentos', medicamentosRouter)
app.use('/laboratorios', laboratoriosRouter)
app.use('/lotes', lotesRouter)
app.use('/alertas', alertasRouter)

app.use(errorHandler)

app.listen(port, () => {
    console.log(`Servidor rodando na porta ${port}`)
})
