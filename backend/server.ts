import 'dotenv/config'
import { app } from './app'

if (!process.env.JWT_SECRET) {
    console.error('Defina JWT_SECRET no .env (qualquer texto longo e aleatório)')
    process.exit(1)
}

const port = Number(process.env.PORT) || 3000
app.listen(port, () => {
    console.log(`Servidor rodando na porta ${port}`)
})
