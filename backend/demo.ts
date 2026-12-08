import { randomBytes } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { prisma } from './db'

const DIA_MS = 24 * 60 * 60 * 1000

// Data "hoje + N dias" (meia-noite UTC), no mesmo formato que o banco guarda
function emDias(n: number): Date {
    const agora = new Date()
    const hoje = Date.UTC(agora.getUTCFullYear(), agora.getUTCMonth(), agora.getUTCDate())
    return new Date(hoje + n * DIA_MS)
}

// Cria um usuário de demonstração NOVO a cada clique, já com dados de exemplo.
// Cada visitante (ex.: um recrutador) ganha a própria conta: um não bagunça os dados do outro.
// As datas são relativas a hoje, então o dashboard sempre mostra vencidos e "vence em X dias".
export async function criarContaDemo() {
    const sufixo = randomBytes(4).toString('hex')
    const senha_hash = await bcrypt.hash(randomBytes(16).toString('hex'), 10)

    return prisma.$transaction(async (tx) => {
        const usuario = await tx.usuario.create({
            data: { nome: 'Visitante', email: `demo-${sufixo}@shelfy.demo`, senha_hash },
        })
        const usuario_id = usuario.id

        const ems = await tx.laboratorio.create({
            data: { nome: 'EMS', cnpj: '57507378000101', representante: 'Carla Souza', usuario_id },
        })
        const eurofarma = await tx.laboratorio.create({
            data: { nome: 'Eurofarma', cnpj: '61190096000192', usuario_id },
        })

        const meds = [
            { nome: 'Dipirona', dosagem: '500mg', tipo: 'Comprimido', laboratorio_id: ems.id },
            { nome: 'Amoxicilina', dosagem: '500mg', tipo: 'Cápsula', laboratorio_id: eurofarma.id },
            { nome: 'Ibuprofeno', dosagem: '400mg', tipo: 'Comprimido', laboratorio_id: ems.id },
            { nome: 'Soro fisiológico', dosagem: '0,9% 500ml', tipo: 'Solução', laboratorio_id: eurofarma.id },
        ]
        const [dipirona, amoxicilina, ibuprofeno, soro] = await Promise.all(
            meds.map((m) => tx.medicamento.create({ data: { ...m, usuario_id } })),
        )

        // [medicamento, lote, quantidade, recebido há N dias, vence em N dias]
        const lotes: [number, string, number, number, number][] = [
            [dipirona.id, 'DIP-2301', 40, 300, -5], // vencido
            [amoxicilina.id, 'AMX-1187', 12, 200, 3],
            [ibuprofeno.id, 'IBU-0420', 25, 150, 12],
            [soro.id, 'SF-7781', 60, 90, 27],
            [dipirona.id, 'DIP-2415', 100, 30, 240],
            [amoxicilina.id, 'AMX-1302', 30, 20, 365],
        ]
        await tx.lote.createMany({
            data: lotes.map(([medicamento_id, numero_lote, quantidade, recebido, vence]) => ({
                medicamento_id,
                numero_lote,
                quantidade,
                data_recebimento: emDias(-recebido),
                data_validade: emDias(vence),
            })),
        })

        return usuario
    })
}
