import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { criarMedicamento, criarUsuario, limparBanco, prisma } from './helpers'

beforeEach(limparBanco)
afterAll(() => prisma.$disconnect())

describe('medicamentos', () => {
    it('cria, lista, edita e exclui', async () => {
        const ana = await criarUsuario()
        const lab = await ana.post('/laboratorios', { nome: 'EMS' })
        const criado = await ana.post('/medicamentos', {
            nome: ' Dipirona ',
            dosagem: '500mg',
            laboratorio_id: lab.body.id,
        })
        expect(criado.status).toBe(201)
        expect(criado.body.nome).toBe('Dipirona') // espaços removidos

        const lista = await ana.get('/medicamentos')
        expect(lista.body).toHaveLength(1)

        const editado = await ana.put(`/medicamentos/${criado.body.id}`, {
            nome: 'Dipirona Sódica',
            laboratorio_id: lab.body.id,
        })
        expect(editado.body.nome).toBe('Dipirona Sódica')

        expect((await ana.delete(`/medicamentos/${criado.body.id}`)).status).toBe(204)
        expect((await ana.get('/medicamentos')).body).toHaveLength(0)
    })

    it('exige nome', async () => {
        const ana = await criarUsuario()
        const lab = await ana.post('/laboratorios', { nome: 'EMS' })
        const res = await ana.post('/medicamentos', { nome: '', laboratorio_id: lab.body.id })
        expect(res.status).toBe(400)
    })

    it('exige laboratório', async () => {
        const ana = await criarUsuario()
        const res = await ana.post('/medicamentos', { nome: 'Dipirona' })
        expect(res.status).toBe(400)
        expect(res.body.erro).toBe('Laboratório é obrigatório')
    })

    it('responde 400 para id que não é número e 404 para id que não existe', async () => {
        const ana = await criarUsuario()
        expect((await ana.get('/medicamentos/abc')).status).toBe(400)
        expect((await ana.get('/medicamentos/999')).status).toBe(404)
    })

    it('não deixa excluir medicamento com lotes (409)', async () => {
        const ana = await criarUsuario()
        const med = { body: await criarMedicamento(ana) }
        await ana.post('/lotes', {
            numero_lote: 'L1',
            quantidade: 10,
            data_recebimento: '2026-01-01',
            data_validade: '2027-01-01',
            medicamento_id: med.body.id,
        })
        const res = await ana.delete(`/medicamentos/${med.body.id}`)
        expect(res.status).toBe(409)
    })
})

describe('isolamento entre usuários', () => {
    it('um usuário não vê, edita nem exclui o medicamento do outro', async () => {
        const ana = await criarUsuario('Ana')
        const bia = await criarUsuario('Bia')
        const med = { body: await criarMedicamento(ana) }
        const url = `/medicamentos/${med.body.id}`

        expect((await bia.get('/medicamentos')).body).toHaveLength(0)
        expect((await bia.get(url)).status).toBe(404)
        const labBia = await bia.post('/laboratorios', { nome: 'Lab da Bia' })
        expect((await bia.put(url, { nome: 'Hackeado', laboratorio_id: labBia.body.id })).status).toBe(404)
        expect((await bia.delete(url)).status).toBe(404)

        // E o da Ana continua intacto
        expect((await ana.get(url)).body.nome).toBe('Dipirona')
    })

    it('não deixa usar o laboratório de outro usuário', async () => {
        const ana = await criarUsuario('Ana')
        const bia = await criarUsuario('Bia')
        const lab = await ana.post('/laboratorios', { nome: 'EMS' })
        const res = await bia.post('/medicamentos', { nome: 'X', laboratorio_id: lab.body.id })
        expect(res.status).toBe(400)
    })
})
