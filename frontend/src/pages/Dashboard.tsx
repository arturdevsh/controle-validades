import { formatDate, diasAteVencer } from '../dates'
import type { Lote } from '../types'
import { API_URL } from '../api'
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
    const [medicamentos, setMedicamentos] = useState([])
    const [lotes, setLotes] = useState([])
    const [alertas, setAlertas] = useState<Lote[]>([])

    useEffect(() => {
        fetch(`${API_URL}/medicamentos`)
            .then((res) => res.json())
            .then((data) => setMedicamentos(data))
    }, [])

    useEffect(() => {
        fetch(`${API_URL}/lotes`)
            .then((res) => res.json())
            .then((data) => setLotes(data))
    }, [])

    useEffect(() => {
        fetch(`${API_URL}/lotes/alerta`)
            .then((res) => res.json())
            .then((data) => setAlertas(data))
    }, [])

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

            <div className="card-container grid grid-cols-3 gap-4 mb-8">
                <Card title="Medicamentos" count={medicamentos.length} />
                <Card title="Lotes" count={lotes.length} />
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
