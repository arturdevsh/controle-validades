import { Router } from 'express'
import { prisma } from '../db'
import { usuarioId } from '../auth'
import { found, HttpError, optionalInt, parseId, requireString } from '../http'

const router = Router()

async function lerDados(body: Record<string, unknown>, usuario_id: number) {
    // Todo medicamento tem um fabricante, então o laboratório é obrigatório
    const laboratorio_id = optionalInt(body.laboratorio_id, 'Laboratório')
    if (!laboratorio_id) throw new HttpError(400, 'Laboratório é obrigatório')
    // Sem essa checagem daria para vincular o laboratório de outro usuário
    const lab = await prisma.laboratorio.findFirst({ where: { id: laboratorio_id, usuario_id } })
    if (!lab) throw new HttpError(400, 'Laboratório não encontrado')
    return {
        nome: requireString(body.nome, 'Nome'),
        dosagem: typeof body.dosagem === 'string' ? body.dosagem.trim() : null,
        tipo: typeof body.tipo === 'string' ? body.tipo.trim() : null,
        laboratorio_id,
    }
}

async function doUsuario(id: number, usuario_id: number) {
    return found(await prisma.medicamento.findFirst({ where: { id, usuario_id } }), 'Medicamento')
}

router.get('/', async (req, res) => {
    const medicamentos = await prisma.medicamento.findMany({
        where: { usuario_id: usuarioId(req) },
        orderBy: { nome: 'asc' },
    })
    res.json(medicamentos)
})

router.post('/', async (req, res) => {
    const usuario_id = usuarioId(req)
    const medicamento = await prisma.medicamento.create({
        data: { ...(await lerDados(req.body, usuario_id)), usuario_id },
    })
    res.status(201).json(medicamento)
})

router.get('/:id', async (req, res) => {
    res.json(await doUsuario(parseId(req.params.id), usuarioId(req)))
})

router.put('/:id', async (req, res) => {
    const usuario_id = usuarioId(req)
    const { id } = await doUsuario(parseId(req.params.id), usuario_id)
    const medicamento = await prisma.medicamento.update({
        where: { id },
        data: await lerDados(req.body, usuario_id),
    })
    res.json(medicamento)
})

// Se houver lotes vinculados, o banco bloqueia (FK) e o errorHandler responde 409
router.delete('/:id', async (req, res) => {
    const { id } = await doUsuario(parseId(req.params.id), usuarioId(req))
    await prisma.medicamento.delete({ where: { id } })
    res.status(204).end()
})

export default router
