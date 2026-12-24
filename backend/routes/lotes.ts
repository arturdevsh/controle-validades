import { Router } from 'express'
import { prisma } from '../db'
import { usuarioId } from '../auth'
import { DIA_MS, hojeBrasil } from '../datas'
import { found, HttpError, optionalInt, parseDate, parseId, requireString } from '../http'

const router = Router()

// O que a pessoa pode escolher ao dar baixa. "ajuste" fica de fora: só a edição do lote cria.
const TIPOS_BAIXA = ['venda', 'perda', 'descarte'] as const
type TipoBaixa = (typeof TIPOS_BAIXA)[number]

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
    const limite = new Date(hojeBrasil().getTime() + dias * DIA_MS)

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
    const data = await lerDados(req.body, usuario_id)

    const lote = await prisma.$transaction(async (tx) => {
        // FOR UPDATE trava a linha: uma baixa simultânea espera esta edição terminar,
        // então a diferença registrada no histórico é sempre a real
        const [antes] = await tx.$queryRaw<{ quantidade: number | null }[]>`
            SELECT quantidade FROM lote WHERE id = ${id} FOR UPDATE`
        const atualizado = await tx.lote.update({
            where: { id },
            data,
            include: { medicamento: true },
        })
        const variacao = data.quantidade - (antes?.quantidade ?? 0)
        if (variacao !== 0) {
            await tx.movimentacao.create({
                data: { lote_id: id, tipo: 'ajuste', variacao, saldo: data.quantidade },
            })
        }
        return atualizado
    })
    res.json(lote)
})

// Dá baixa no estoque: { tipo: 'venda' | 'perda' | 'descarte', quantidade, observacao? }
router.post('/:id/baixas', async (req, res) => {
    const { id, data_validade } = await doUsuario(parseId(req.params.id), usuarioId(req))

    const tipo = req.body.tipo as TipoBaixa
    if (!TIPOS_BAIXA.includes(tipo)) throw new HttpError(400, 'Tipo de baixa inválido')
    const quantidade = optionalInt(req.body.quantidade, 'Quantidade')
    if (!quantidade) throw new HttpError(400, 'Quantidade deve ser maior que zero')
    const observacao = req.body.observacao
        ? requireString(req.body.observacao, 'Observação', 200)
        : null
    if (tipo === 'venda' && data_validade && data_validade < hojeBrasil()) {
        throw new HttpError(400, 'Lote vencido não pode ser vendido. Registre como descarte.')
    }

    // Transação: ou a quantidade muda E o histórico é gravado, ou nada acontece
    const lote = await prisma.$transaction(async (tx) => {
        // A checagem do estoque vai dentro do próprio UPDATE (quantidade >= pedida).
        // Se lêssemos antes e gravássemos depois, duas vendas ao mesmo tempo poderiam
        // ler o mesmo saldo e vender mais do que existe.
        const { count } = await tx.lote.updateMany({
            where: { id, quantidade: { gte: quantidade } },
            data: { quantidade: { decrement: quantidade } },
        })
        const atual = found(
            await tx.lote.findUnique({ where: { id }, include: { medicamento: true } }),
            'Lote',
        )
        const saldo = atual.quantidade ?? 0
        if (count === 0) {
            throw new HttpError(409, `Estoque insuficiente: este lote tem ${saldo} un.`)
        }
        await tx.movimentacao.create({
            data: { lote_id: id, tipo, variacao: -quantidade, saldo, observacao },
        })
        return atual
    })
    res.status(201).json(lote)
})

router.delete('/:id', async (req, res) => {
    const { id } = await doUsuario(parseId(req.params.id), usuarioId(req))
    // Excluir serve para cadastro errado. Se já houve baixa, apagar o lote apagaria o histórico
    const baixas = await prisma.movimentacao.count({
        where: { lote_id: id, tipo: { not: 'ajuste' } },
    })
    if (baixas > 0) {
        throw new HttpError(409, 'Este lote já teve baixas e não pode ser excluído')
    }
    // Remove alertas e ajustes do lote junto, numa transação (senão a FK bloqueia o delete)
    await prisma.$transaction([
        prisma.alerta.deleteMany({ where: { lote_id: id } }),
        prisma.movimentacao.deleteMany({ where: { lote_id: id, tipo: 'ajuste' } }),
        prisma.lote.delete({ where: { id } }),
    ])
    res.status(204).end()
})

export default router
