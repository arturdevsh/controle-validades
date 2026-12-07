import { formatDate, diasAteVencer } from '../dates'
import type { Lote, Medicamento } from '../types'
import { api, mensagemDeErro } from '../api'
import Aviso from '../Aviso'
import { useState, useEffect } from 'react'

function Card({ title, count }: { title: string; count: number }) {
    return (
        <div className="card bg-white shadow-md rounded-lg p-4">
            <h3 className="text-lg font-semibold">{title}</h3>
            <p className="text-2xl font-bold">{count}</p>
        </div>
    )
}

function Dashboard() {
    const [totais, setTotais] = useState({ medicamentos: 0, lotes: 0 })
    const [alertas, setAlertas] = useState<Lote[]>([])
    const [erro, setErro] = useState<string | null>(null)

    // Antes, se a API respondesse com erro, o estado virava { erro: ... } em vez de uma
    // lista, e o .map() quebrava a tela inteira (página em branco).
    useEffect(() => {
        Promise.all([
            api<Medicamento[]>('/medicamentos'),
            api<Lote[]>('/lotes'),
            api<Lote[]>('/lotes/alerta'),
        ])
            .then(([m, l, a]) => {
                setTotais({ medicamentos: m.length, lotes: l.length })
                setAlertas(a)
            })
            .catch((e) => setErro(mensagemDeErro(e)))
    }, [])

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
            <Aviso tipo="erro" texto={erro} />

            <div className="card-container grid grid-cols-3 gap-4 mb-8">
                <Card title="Medicamentos" count={totais.medicamentos} />
                <Card title="Lotes" count={totais.lotes} />
                <Card title="Alertas" count={alertas.length} />
            </div>

            <h2 className="text-2xl font-bold mb-4">
                Lotes vencidos ou vencendo em 30 dias
            </h2>
            <div className="flex overflow-x-auto gap-4">
                {alertas.length === 0 && (
                    <p className="text-gray-500">Nenhum lote vencido ou perto de vencer.</p>
                )}
                {alertas.map((lote) => {
                    const dias = diasAteVencer(lote.data_validade) ?? 0
                    const vencido = dias < 0
                    return (
                        <div
                            key={lote.id}
                            className={`min-w-[200px] shadow rounded-lg p-4 ${
                                vencido ? 'bg-red-100 border border-red-400' : 'bg-white'
                            }`}
                        >
                            <p className="font-bold">
                                {lote.medicamento?.nome ?? 'Medicamento removido'}
                            </p>
                            <p className="text-sm">Lote {lote.numero_lote}</p>
                            <p className="text-sm">{formatDate(lote.data_validade)}</p>
                            <p
                                className={`text-sm font-semibold ${
                                    vencido ? 'text-red-700' : 'text-orange-500'
                                }`}
                            >
                                {vencido
                                    ? `Vencido há ${Math.abs(dias)} dia(s)`
                                    : dias === 0
                                      ? 'Vence hoje'
                                      : `Vence em ${dias} dia(s)`}
                            </p>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default Dashboard
