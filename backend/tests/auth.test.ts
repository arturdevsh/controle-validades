import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { app, limparBanco, prisma, request } from './helpers'

beforeEach(limparBanco)
afterAll(() => prisma.$disconnect())

const dados = { nome: 'Ana', email: 'ana@teste.com', senha: 'senha-forte-123' }

describe('POST /auth/registrar', () => {
    it('cria a conta e devolve um token, sem o hash da senha', async () => {
        const res = await request(app).post('/auth/registrar').send(dados)
        expect(res.status).toBe(201)
        expect(res.body.token).toEqual(expect.any(String))
        expect(res.body.usuario).toEqual({ id: 1, nome: 'Ana', email: 'ana@teste.com' })
        expect(JSON.stringify(res.body)).not.toContain('senha')
    })

    it('guarda a senha como hash, nunca em texto puro', async () => {
        await request(app).post('/auth/registrar').send(dados)
        const u = await prisma.usuario.findUniqueOrThrow({ where: { email: dados.email } })
        expect(u.senha_hash).not.toBe(dados.senha)
        expect(u.senha_hash).toMatch(/^\$2[aby]\$/) // formato do bcrypt
    })

    it('recusa e-mail repetido (mesmo com maiúsculas)', async () => {
        await request(app).post('/auth/registrar').send(dados)
        const res = await request(app)
            .post('/auth/registrar')
            .send({ ...dados, email: 'ANA@teste.com' })
        expect(res.status).toBe(409)
    })

    it.each([
        [{ ...dados, email: 'nao-e-email' }, 'E-mail inválido'],
        [{ ...dados, senha: '123' }, 'A senha precisa ter entre 8 e 72 caracteres'],
        [{ ...dados, nome: '' }, 'Nome é obrigatório (até 100 caracteres)'],
    ])('valida os campos (%#)', async (body, erro) => {
        const res = await request(app).post('/auth/registrar').send(body)
        expect(res.status).toBe(400)
        expect(res.body.erro).toBe(erro)
    })
})

describe('POST /auth/login', () => {
    beforeEach(async () => {
        await request(app).post('/auth/registrar').send(dados)
    })

    it('entra com e-mail e senha certos', async () => {
        const res = await request(app)
            .post('/auth/login')
            .send({ email: dados.email, senha: dados.senha })
        expect(res.status).toBe(200)
        expect(res.body.token).toEqual(expect.any(String))
    })

    it('dá a mesma resposta para senha errada e e-mail inexistente', async () => {
        const senhaErrada = await request(app)
            .post('/auth/login')
            .send({ email: dados.email, senha: 'errada-123' })
        const semConta = await request(app)
            .post('/auth/login')
            .send({ email: 'ninguem@teste.com', senha: dados.senha })
        expect(senhaErrada.status).toBe(401)
        expect(semConta.status).toBe(401)
        expect(senhaErrada.body).toEqual(semConta.body)
    })
})

describe('rotas protegidas', () => {
    it('sem token responde 401', async () => {
        const res = await request(app).get('/medicamentos')
        expect(res.status).toBe(401)
    })

    it('com token inválido responde 401', async () => {
        const res = await request(app)
            .get('/medicamentos')
            .set('Authorization', 'Bearer token.falso.aqui')
        expect(res.status).toBe(401)
    })

    it('GET /auth/me devolve o usuário do token', async () => {
        const { body } = await request(app).post('/auth/registrar').send(dados)
        const res = await request(app).get('/auth/me').set('Authorization', `Bearer ${body.token}`)
        expect(res.body.email).toBe(dados.email)
    })
})

describe('POST /auth/demo', () => {
    it('cria uma conta nova com dados de exemplo e alertas', async () => {
        const res = await request(app).post('/auth/demo')
        expect(res.status).toBe(201)
        const auth = { Authorization: `Bearer ${res.body.token}` }

        const meds = await request(app).get('/medicamentos').set(auth)
        expect(meds.body).toHaveLength(4)
        const alerta = await request(app).get('/lotes/alerta').set(auth)
        expect(alerta.body).toHaveLength(4) // vencido + 3 vencendo em até 30 dias
    })

    it('cada clique é uma conta separada', async () => {
        const a = await request(app).post('/auth/demo')
        const b = await request(app).post('/auth/demo')
        expect(a.body.usuario.id).not.toBe(b.body.usuario.id)
    })
})
