import { Router, Request, Response, NextFunction } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { prisma } from './db'
import { criarContaDemo } from './demo'
import { HttpError, requireString } from './http'

// Em produção o segredo vem do ambiente. Sem ele a API nem sobe (ver server.ts).
function segredo(): string {
    const s = process.env.JWT_SECRET
    if (!s) throw new Error('JWT_SECRET não configurado')
    return s
}

// Conteúdo do token. "sub" (subject) é o nome padrão do JWT para "de quem é o token".
interface Payload {
    sub: number
}

export function gerarToken(usuarioId: number): string {
    return jwt.sign({ sub: usuarioId }, segredo(), { expiresIn: '7d' })
}

// Middleware: exige "Authorization: Bearer <token>" e guarda o id do usuário na requisição
export function autenticar(req: Request, _res: Response, next: NextFunction) {
    const [tipo, token] = (req.headers.authorization ?? '').split(' ')
    if (tipo !== 'Bearer' || !token) throw new HttpError(401, 'Faça login para continuar')
    try {
        const payload = jwt.verify(token, segredo()) as unknown as Payload
        req.usuarioId = Number(payload.sub)
    } catch {
        // Token adulterado, assinado com outro segredo ou expirado
        throw new HttpError(401, 'Sessão inválida ou expirada, faça login de novo')
    }
    next()
}

// Lê o id que o middleware guardou. Só faz sentido em rotas protegidas.
export function usuarioId(req: Request): number {
    if (!req.usuarioId) throw new HttpError(401, 'Faça login para continuar')
    return req.usuarioId
}

function lerEmail(value: unknown): string {
    const email = requireString(value, 'E-mail', 255).toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'E-mail inválido')
    return email
}

function lerSenha(value: unknown): string {
    if (typeof value !== 'string' || value.length < 8 || value.length > 72) {
        // bcrypt ignora o que passa de 72 bytes, por isso o limite
        throw new HttpError(400, 'A senha precisa ter entre 8 e 72 caracteres')
    }
    return value
}

// Nunca devolver o hash da senha para o cliente
function publico(u: { id: number; nome: string; email: string }) {
    return { id: u.id, nome: u.nome, email: u.email }
}

export const authRouter = Router()

authRouter.post('/registrar', async (req, res) => {
    const nome = requireString(req.body?.nome, 'Nome')
    const email = lerEmail(req.body?.email)
    const senha = lerSenha(req.body?.senha)

    const existe = await prisma.usuario.findUnique({ where: { email } })
    if (existe) throw new HttpError(409, 'Já existe uma conta com esse e-mail')

    // O banco guarda só o hash: nem quem tem acesso ao banco consegue ler a senha
    const senha_hash = await bcrypt.hash(senha, 10)
    const usuario = await prisma.usuario.create({ data: { nome, email, senha_hash } })
    res.status(201).json({ token: gerarToken(usuario.id), usuario: publico(usuario) })
})

authRouter.post('/login', async (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const senha = typeof req.body?.senha === 'string' ? req.body.senha : ''

    const usuario = await prisma.usuario.findUnique({ where: { email } })
    const ok = usuario !== null && (await bcrypt.compare(senha, usuario.senha_hash))
    // Mesma mensagem para e-mail inexistente e senha errada: não revela quais e-mails têm conta
    if (!usuario || !ok) throw new HttpError(401, 'E-mail ou senha incorretos')

    res.json({ token: gerarToken(usuario.id), usuario: publico(usuario) })
})

authRouter.get('/me', autenticar, async (req, res) => {
    const usuario = await prisma.usuario.findUnique({ where: { id: usuarioId(req) } })
    if (!usuario) throw new HttpError(401, 'Usuário não existe mais')
    res.json(publico(usuario))
})

// Botão "Ver demonstração" na tela de login: entra sem cadastro, numa conta com dados de exemplo
authRouter.post('/demo', async (_req, res) => {
    const usuario = await criarContaDemo()
    res.status(201).json({ token: gerarToken(usuario.id), usuario: publico(usuario) })
})
