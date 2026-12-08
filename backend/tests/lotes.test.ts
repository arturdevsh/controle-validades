import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { criarMedicamento, criarUsuario, limparBanco, prisma } from './helpers'

beforeEach(limparBanco)
afterAll(() => prisma.$disconnect())

async function usuarioComMedicamento() {
    const u = await criarUsuario()
    const med = { body: await criarMedicamento(u) }
    const lote = (numero_lote: string, data_validade: string, quantidade = 10) =>
        u.post('/lotes', {
            numero_lote,
            quantidade,
            data_recebimento: '2026-01-01',
            data_validade,
            medicamento_id: med.body.id,
        })
    return { ...u, medId: med.body.id as number, lote }
}

describe('lotes', () => {
    it('cria e lista ordenado pela validade, com o medicamento junto', async () => {
        const u = await usuarioComMedicamento()
        await u.lote('B', '2027-06-01')
        await u.lote('A', '2027-01-01')
        const res = await u.get('/lotes')
        expect(res.body.map((l: { numero_lote: string }) => l.numero_lote)).toEqual(['A', 'B'])
        expect(res.body[0].medicamento.nome).toBe('Dipirona')
    })

    it('recusa validade antes do recebimento', async () => {
        const u = await usuarioComMedicamento()
        const res = await u.lote('L1', '2025-12-31')
        expect(res.status).toBe(400)
        expect(res.body.erro).toBe('A validade não pode ser anterior ao recebimento')
    })

    it('recusa data inválida', async () => {
        const u = await usuarioComMedicamento()
        const res = await u.lote('L1', 'ontem')
        expect(res.status).toBe(400)
    })

    it('recusa medicamento de outro usuário', async () => {
        const ana = await usuarioComMedicamento()
        const bia = await criarUsuario('Bia')
        const res = await bia.post('/lotes', {
            numero_lote: 'L1',
            quantidade: 1,
            data_recebimento: '2026-01-01',
            data_validade: '2027-01-01',
            medicamento_id: ana.medId,
        })
        expect(res.status).toBe(400)
    })
})

describe('GET /lotes/alerta', () => {
    // Congela o relógio em 07/12/2026 para o teste não mudar de resultado com o passar dos dias.
    // toFake só no Date: o resto (timers) continua real, senão o banco não responde.
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'] })
        vi.setSystemTime(new Date('2026-12-07T12:00:00Z'))
    })
    afterEach(() => vi.useRealTimers())

    it('traz vencidos e os que vencem em até 30 dias, e ignora o resto', async () => {
        const u = await usuarioComMedicamento()
        await u.lote('vencido', '2026-11-01')
        await u.lote('vence-hoje', '2026-12-07')
        await u.lote('vence-em-30', '2027-01-06')
        await u.lote('longe', '2027-03-01')
        await u.lote('zerado', '2026-11-01', 0)

        const res = await u.get('/lotes/alerta')
        expect(res.body.map((l: { numero_lote: string }) => l.numero_lote)).toEqual([
            'vencido',
            'vence-hoje',
            'vence-em-30',
        ])
    })

    it('aceita outro prazo com ?dias=', async () => {
        const u = await usuarioComMedicamento()
        await u.lote('longe', '2027-03-01')
        const res = await u.get('/lotes/alerta?dias=120')
        expect(res.body).toHaveLength(1)
    })
})
