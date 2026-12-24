import request from 'supertest'
import { app } from '../app'
import { prisma } from '../db'

// Apaga todos os dados entre os testes, para um teste não depender do outro.
// RESTART IDENTITY zera os ids; CASCADE apaga também o que depende das tabelas.
export async function limparBanco() {
    await prisma.$executeRawUnsafe(
        'TRUNCATE movimentacao, alerta, lote, medicamento, laboratorio, usuario RESTART IDENTITY CASCADE',
    )
}

let contador = 0

// Cria um usuário novo e devolve um "cliente" que já manda o token em toda requisição
export async function criarUsuario(nome = 'Teste') {
    contador++
    const res = await request(app)
        .post('/auth/registrar')
        .send({ nome, email: `user${contador}@teste.com`, senha: 'senha-forte-123' })
    const auth = { Authorization: `Bearer ${res.body.token}` }
    return {
        usuario: res.body.usuario as { id: number; email: string },
        get: (url: string) => request(app).get(url).set(auth),
        post: (url: string, body: object) => request(app).post(url).set(auth).send(body),
        put: (url: string, body: object) => request(app).put(url).set(auth).send(body),
        delete: (url: string) => request(app).delete(url).set(auth),
    }
}

export { app, prisma, request }

type Cliente = Awaited<ReturnType<typeof criarUsuario>>

// Medicamento exige laboratório: cria os dois e devolve o medicamento
export async function criarMedicamento(u: Cliente, nome = 'Dipirona') {
    const lab = await u.post('/laboratorios', { nome: 'EMS' })
    const med = await u.post('/medicamentos', { nome, laboratorio_id: lab.body.id })
    return med.body as { id: number; nome: string; laboratorio_id: number }
}
