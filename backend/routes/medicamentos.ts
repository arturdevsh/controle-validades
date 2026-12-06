import { Router } from 'express'
import { prisma } from '../db'
import { found, optionalInt, parseId, requireString } from '../http'

const router = Router()

function lerDados(body: Record<string, unknown>) {
    return {
        nome: requireString(body.nome, 'Nome'),
        dosagem: typeof body.dosagem === 'string' ? body.dosagem.trim() : null,
        tipo: typeof body.tipo === 'string' ? body.tipo.trim() : null,
        // O front manda 0 quando nenhum laboratório foi escolhido
        laboratorio_id: optionalInt(body.laboratorio_id, 'Laboratório') || null,
    }
}

router.get('/', async (_req, res) => {
    const medicamentos = await prisma.medicamento.findMany({ orderBy: { nome: 'asc' } })
    res.json(medicamentos)
})

router.post('/', async (req, res) => {
    const medicamento = await prisma.medicamento.create({ data: lerDados(req.body) })
    res.status(201).json(medicamento)
})

router.get('/:id', async (req, res) => {
    const medicamento = await prisma.medicamento.findUnique({
        where: { id: parseId(req.params.id) },
    })
    res.json(found(medicamento, 'Medicamento'))
})

router.put('/:id', async (req, res) => {
    const medicamento = await prisma.medicamento.update({
        where: { id: parseId(req.params.id) },
        data: lerDados(req.body),
    })
    res.json(medicamento)
})

// Se houver lotes vinculados, o banco bloqueia (FK) e o errorHandler responde 409
router.delete('/:id', async (req, res) => {
    await prisma.medicamento.delete({ where: { id: parseId(req.params.id) } })
    res.status(204).end()
})

export default router
