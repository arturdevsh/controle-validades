import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { app, criarMedicamento, criarUsuario, limparBanco, prisma, request } from './helpers'

// Relógio parado em 07/12/2026 às 9h de Brasília (só o Date; os timers continuam reais)
beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-07T12:00:00Z'))
    await limparBanco()
})
afterEach(() => vi.useRealTimers())
afterAll(() => prisma.$disconnect())

async function comLote(quantidade = 10, data_validade = '2027-06-01') {
    const u = await criarUsuario()
    const med = await criarMedicamento(u)
    const dados = {
        numero_lote: 'L1',
        quantidade,
        data_recebimento: '2026-01-01',
        data_validade,
        medicamento_id: med.id,
    }
    const { body } = await u.post('/lotes', dados)
    return { ...u, dados, url: `/lotes/${body.id}`, baixas: `/lotes/${body.id}/baixas` }
}

describe('POST /lotes/:id/baixas', () => {
    it('diminui a quantidade e grava no histórico', async () => {
        const u = await comLote(10)
        const res = await u.post(u.baixas, { tipo: 'venda', quantidade: 3, observacao: 'Balcão' })
        expect(res.status).toBe(201)
        expect(res.body.quantidade).toBe(7)
        expect(res.body.medicamento.nome).toBe('Dipirona')

        const hist = await u.get('/movimentacoes')
        expect(hist.body).toHaveLength(1)
        expect(hist.body[0]).toMatchObject({
            tipo: 'venda',
            variacao: -3,
            saldo: 7,
            observacao: 'Balcão',
            lote: { numero_lote: 'L1', medicamento: { nome: 'Dipirona' } },
        })
    })

    it('recusa quando não há estoque e não grava nada', async () => {
        const u = await comLote(2)
        const res = await u.post(u.baixas, { tipo: 'venda', quantidade: 3 })
        expect(res.status).toBe(409)
        expect(res.body.erro).toBe('Estoque insuficiente: este lote tem 2 un.')
        expect((await u.get(u.url)).body.quantidade).toBe(2)
        expect((await u.get('/movimentacoes')).body).toEqual([])
    })

    it('duas vendas ao mesmo tempo não vendem mais do que existe', async () => {
        const u = await comLote(10)
        const respostas = await Promise.all(
            Array.from({ length: 5 }, () => u.post(u.baixas, { tipo: 'venda', quantidade: 4 })),
        )
        const status = respostas.map((r) => r.status).sort()
        expect(status).toEqual([201, 201, 409, 409, 409])
        expect((await u.get(u.url)).body.quantidade).toBe(2)
        expect((await u.get('/movimentacoes')).body).toHaveLength(2)
    })

    it('lote vencido não pode ser vendido, só descartado', async () => {
        const u = await comLote(10, '2026-12-06')
        expect((await u.post(u.baixas, { tipo: 'venda', quantidade: 1 })).status).toBe(400)
        expect((await u.post(u.baixas, { tipo: 'descarte', quantidade: 10 })).status).toBe(201)
    })

    it('às 22h de Brasília, um lote que vence hoje ainda pode ser vendido', async () => {
        const u = await comLote(10, '2026-12-07')
        vi.setSystemTime(new Date('2026-12-08T01:00:00Z')) // em UTC já é dia 08
        expect((await u.post(u.baixas, { tipo: 'venda', quantidade: 1 })).status).toBe(201)
    })

    it.each([
        { tipo: 'ajuste', quantidade: 1 },
        { tipo: 'venda', quantidade: 0 },
        { tipo: 'venda', quantidade: -1 },
        { tipo: 'venda', quantidade: 1.5 },
        { tipo: 'venda', quantidade: 99999999999 },
        { quantidade: 1 },
    ])('recusa dados inválidos: %o', async (body) => {
        const u = await comLote()
        expect((await u.post(u.baixas, body)).status).toBe(400)
    })

    it('um usuário não mexe nem vê o estoque de outro', async () => {
        const ana = await comLote()
        const bia = await criarUsuario('Bia')
        expect((await bia.post(ana.baixas, { tipo: 'venda', quantidade: 1 })).status).toBe(404)
        await ana.post(ana.baixas, { tipo: 'venda', quantidade: 1 })
        expect((await bia.get('/movimentacoes')).body).toEqual([])
    })
})

describe('histórico na edição e na exclusão', () => {
    it('mudar a quantidade na edição registra um ajuste; mudar outro campo, não', async () => {
        const u = await comLote(10)
        await u.put(u.url, { ...u.dados, numero_lote: 'L2' })
        expect((await u.get('/movimentacoes')).body).toEqual([])
        await u.put(u.url, { ...u.dados, quantidade: 12 })
        const hist = await u.get('/movimentacoes')
        expect(hist.body).toHaveLength(1)
        expect(hist.body[0]).toMatchObject({ tipo: 'ajuste', variacao: 2, saldo: 12 })
    })

    it('exclui lote só com ajuste, mas não lote que já teve baixa', async () => {
        const u = await comLote(10)
        await u.put(u.url, { ...u.dados, quantidade: 12 })
        expect((await u.delete(u.url)).status).toBe(204)

        const outro = await comLote(10)
        await outro.post(outro.baixas, { tipo: 'perda', quantidade: 1 })
        expect((await outro.delete(outro.url)).status).toBe(409)
    })

    it('a conta demo tem histórico que bate com a quantidade dos lotes', async () => {
        const { body } = await request(app).post('/auth/demo').send({})
        const res = await request(app)
            .get('/movimentacoes')
            .set({ Authorization: `Bearer ${body.token}` })
        expect(res.body).toHaveLength(3)
        expect(res.body[0].saldo).toBe(res.body[0].lote.quantidade)
    })
})
