import { Router } from 'express'
import { prisma } from '../db'
import { found, optionalInt, parseDate, parseId } from '../http'

const router = Router()

router.get('/', async (req, res) => {
    const alertas = await prisma.alerta.findMany()
    res.json(alertas)
})

router.post('/', async (req, res) => {
    const { dias_antes_vencimento, lote_id, data_gerado, status } = req.body
    const alerta = await prisma.alerta.create({
        data: {
            dias_antes_vencimento: optionalInt(dias_antes_vencimento, 'Dias') ?? null,
            lote_id: optionalInt(lote_id, 'Lote') ?? null,
            data_gerado: parseDate(data_gerado, 'Data'),
            status: typeof status === 'string' ? status : null,
        },
    })
    res.json(alerta)
})

router.get('/:id', async (req, res) => {
        const alerta = await prisma.alerta.findUnique({
        where: { id: parseId(req.params.id) },
    })
    res.json(found(alerta, 'Alerta'))
})

router.put('/:id', async (req, res) => {
        const { dias_antes_vencimento, lote_id, data_gerado, status } = req.body
    const alerta = await prisma.alerta.update({
        where: { id: parseId(req.params.id) },
        data: {
            dias_antes_vencimento: optionalInt(dias_antes_vencimento, 'Dias') ?? null,
            lote_id: optionalInt(lote_id, 'Lote') ?? null,
            data_gerado: parseDate(data_gerado, 'Data'),
            status: typeof status === 'string' ? status : null,
        },
    })
    res.json(alerta)
})

router.delete('/:id', async (req, res) => {
        await prisma.alerta.delete({ where: { id: parseId(req.params.id) } })
    res.status(204).end()
})

export default router
