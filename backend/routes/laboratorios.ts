import { Router } from 'express'
import { prisma } from '../db'
import { usuarioId } from '../auth'
import { found, parseId, requireString } from '../http'

const router = Router()

function lerDados(body: Record<string, unknown>) {
    const cnpj = typeof body.cnpj === 'string' ? body.cnpj.replace(/\D/g, '') : ''
    return {
        nome: requireString(body.nome, 'Nome'),
        // Guarda só os 14 dígitos; formato com pontos é responsabilidade da tela
        cnpj: cnpj.length === 14 ? cnpj : null,
        representante: typeof body.representante === 'string' ? body.representante.trim() : null,
    }
}

// Busca o laboratório só entre os do usuário logado. O de outro usuário dá 404,
// como se não existisse (não revelamos que aquele id existe).
async function doUsuario(id: number, usuario_id: number) {
    return found(await prisma.laboratorio.findFirst({ where: { id, usuario_id } }), 'Laboratório')
}

router.get('/', async (req, res) => {
    res.json(
        await prisma.laboratorio.findMany({
            where: { usuario_id: usuarioId(req) },
            orderBy: { nome: 'asc' },
        }),
    )
})

router.post('/', async (req, res) => {
    const laboratorio = await prisma.laboratorio.create({
        data: { ...lerDados(req.body), usuario_id: usuarioId(req) },
    })
    res.status(201).json(laboratorio)
})

router.get('/:id', async (req, res) => {
    res.json(await doUsuario(parseId(req.params.id), usuarioId(req)))
})

router.put('/:id', async (req, res) => {
    const { id } = await doUsuario(parseId(req.params.id), usuarioId(req))
    const laboratorio = await prisma.laboratorio.update({ where: { id }, data: lerDados(req.body) })
    res.json(laboratorio)
})

// Se houver medicamentos vinculados, o banco bloqueia (FK) e o errorHandler responde 409
router.delete('/:id', async (req, res) => {
    const { id } = await doUsuario(parseId(req.params.id), usuarioId(req))
    await prisma.laboratorio.delete({ where: { id } })
    res.status(204).end()
})

export default router
