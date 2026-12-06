import { Router } from 'express'
import { prisma } from '../db'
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

router.get('/', async (_req, res) => {
    res.json(await prisma.laboratorio.findMany({ orderBy: { nome: 'asc' } }))
})

router.post('/', async (req, res) => {
    const laboratorio = await prisma.laboratorio.create({ data: lerDados(req.body) })
    res.status(201).json(laboratorio)
})

router.get('/:id', async (req, res) => {
    const laboratorio = await prisma.laboratorio.findUnique({
        where: { id: parseId(req.params.id) },
    })
    res.json(found(laboratorio, 'Laboratório'))
})

router.put('/:id', async (req, res) => {
    const laboratorio = await prisma.laboratorio.update({
        where: { id: parseId(req.params.id) },
        data: lerDados(req.body),
    })
    res.json(laboratorio)
})

router.delete('/:id', async (req, res) => {
    await prisma.laboratorio.delete({ where: { id: parseId(req.params.id) } })
    res.status(204).end()
})

export default router
