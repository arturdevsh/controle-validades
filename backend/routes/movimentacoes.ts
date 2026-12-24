import { Router } from 'express'
import { prisma } from '../db'
import { usuarioId } from '../auth'

const router = Router()

// Histórico do usuário, do mais recente para o mais antigo.
// O take evita carregar anos de histórico de uma vez.
router.get('/', async (req, res) => {
    const movimentacoes = await prisma.movimentacao.findMany({
        where: { lote: { medicamento: { usuario_id: usuarioId(req) } } },
        include: { lote: { include: { medicamento: true } } },
        orderBy: [{ criado_em: 'desc' }, { id: 'desc' }],
        take: 100,
    })
    res.json(movimentacoes)
})

export default router
