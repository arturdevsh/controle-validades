import { Router } from 'express'
import { prisma } from '../db'
import { usuarioId } from '../auth'
import { found, HttpError, optionalInt, parseDate, parseId, requireString } from '../http'

const router = Router()
const DIA_MS = 24 * 60 * 60 * 1000

// O lote não tem dono direto: ele pertence ao usuário dono do medicamento
const doUsuarioWhere = (usuario_id: number) => ({ medicamento: { usuario_id } })

async function doUsuario(id: number, usuario_id: number) {
    return found(
        await prisma.lote.findFirst({
            where: { id, ...doUsuarioWhere(usuario_id) },
            include: { medicamento: true },
        }),
        'Lote',
    )
}

async function lerDados(body: Record<string, unknown>, usuario_id: number) {
    const data_validade = parseDate(body.data_validade, 'Data de validade')
    const data_recebimento = parseDate(body.data_recebimento, 'Data de recebimento')
    if (data_validade < data_recebimento) {
        throw new HttpError(400, 'A validade não pode ser anterior ao recebimento')
    }
    const medicamento_id = optionalInt(body.medicamento_id, 'Medicamento')
    if (!medicamento_id) throw new HttpError(400, 'Medicamento é obrigatório')
    const med = await prisma.medicamento.findFirst({ where: { id: medicamento_id, usuario_id } })
    if (!med) throw new HttpError(400, 'Medicamento não encontrado')
    return {
        numero_lote: requireString(body.numero_lote, 'Número do lote'),
        quantidade: optionalInt(body.quantidade, 'Quantidade') ?? 0,
        medicamento_id,
        data_validade,
        data_recebimento,
    }
}

router.get('/', async (req, res) => {
    const lotes = await prisma.lote.findMany({
        where: doUsuarioWhere(usuarioId(req)),
        include: { medicamento: true },
        orderBy: { data_validade: 'asc' },
    })
    res.json(lotes)
})

// Lotes VENCIDOS + lotes que vencem nos próximos N dias (padrão 30): /lotes/alerta?dias=60
// Antes o filtro começava em "hoje" (gte), então um lote já vencido sumia do alerta,
// justamente o caso mais grave.
router.get('/alerta', async (req, res) => {
    const dias = Math.min(Math.max(Number(req.query.dias) || 30, 1), 365)
    const agora = new Date()
    const hoje = new Date(Date.UTC(agora.getFullYear(), agora.getMonth(), agora.getDate()))
    const limite = new Date(hoje.getTime() + dias * DIA_MS)

    const lotes = await prisma.lote.findMany({
        where: {
            data_validade: { lte: limite },
            quantidade: { gt: 0 }, // lote zerado não precisa de alerta
            ...doUsuarioWhere(usuarioId(req)),
        },
        include: { medicamento: true },
        orderBy: { data_validade: 'asc' },
    })
    res.json(lotes)
})

router.post('/', async (req, res) => {
    const lote = await prisma.lote.create({ data: await lerDados(req.body, usuarioId(req)) })
    res.status(201).json(lote)
})

router.get('/:id', async (req, res) => {
    res.json(await doUsuario(parseId(req.params.id), usuarioId(req)))
})

router.put('/:id', async (req, res) => {
    const usuario_id = usuarioId(req)
    const { id } = await doUsuario(parseId(req.params.id), usuario_id)
    const lote = await prisma.lote.update({
        where: { id },
        data: await lerDados(req.body, usuario_id),
        include: { medicamento: true },
    })
    res.json(lote)
})

router.delete('/:id', async (req, res) => {
    const { id } = await doUsuario(parseId(req.params.id), usuarioId(req))
    // Remove os alertas do lote junto, numa transação (senão a FK bloqueia o delete)
    await prisma.$transaction([
        prisma.alerta.deleteMany({ where: { lote_id: id } }),
        prisma.lote.delete({ where: { id } }),
    ])
    res.status(204).end()
})

export default router
