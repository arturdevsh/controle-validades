import { formatDate, toInputDate } from '../../dates'
import { api, mensagemDeErro } from '../../api'
import Aviso from '../../Aviso'
import { useState, useEffect } from 'react'
import type { Lote, Medicamento } from '../../types'

function LotesListar() {
    const [lotes, setLotes] = useState<Lote[]>([])
    const [medicamentos, setMedicamentos] = useState<Medicamento[]>([])
    const [editando, setEditando] = useState<Lote | null>(null)
    const [erro, setErro] = useState<string | null>(null)

    useEffect(() => {
        Promise.all([api<Lote[]>('/lotes'), api<Medicamento[]>('/medicamentos')])
            .then(([l, m]) => {
                setLotes(l)
                setMedicamentos(m)
            })
            .catch((e) => setErro(mensagemDeErro(e)))
    }, [])

    async function excluir(id: number) {
        if (!confirm('Excluir este lote?')) return
        setErro(null)
        try {
            await api(`/lotes/${id}`, { method: 'DELETE' })
            setLotes((atual) => atual.filter((l) => l.id !== id))
        } catch (e) {
            setErro(mensagemDeErro(e))
        }
    }

    // Recebe o evento do <form>: preventDefault impede o navegador de recarregar a página
    async function salvar(e: React.FormEvent) {
        e.preventDefault()
        if (!editando) return
        setErro(null)
        try {
            const atualizado = await api<Lote>(`/lotes/${editando.id}`, {
                method: 'PUT',
                body: JSON.stringify(editando),
            })
            // A lista é ordenada por validade; reordena caso a data tenha mudado
            setLotes((atual) =>
                atual
                    .map((l) => (l.id === atualizado.id ? atualizado : l))
                    .sort((a, b) => (a.data_validade ?? '').localeCompare(b.data_validade ?? '')),
            )
            setEditando(null)
        } catch (e) {
            setErro(mensagemDeErro(e))
        }
    }

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <h1 className="text-3xl font-bold mb-8">Listar Lotes</h1>
            <Aviso tipo="erro" texto={erro} />
            {editando && (
                <div className="bg-white p-4 shadow-md rounded-lg mb-4">
                    <h2 className="text-xl font-bold mb-2">Editar Lote</h2>
                    <form onSubmit={salvar}>
                        <div className="mb-2">
                            <label className="block text-gray-700 text-sm font-bold mb-2">
                                Número do Lote
                            </label>
                            <input
                                type="text"
                                value={editando.numero_lote ?? ''}
                                onChange={(e) =>
                                    setEditando({
                                        ...editando,
                                        numero_lote: e.target.value,
                                    })
                                }
                                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                            />
                        </div>
                        <div className="mb-2">
                            <label className="block text-gray-700 text-sm font-bold mb-2">
                                Data de Validade
                            </label>
                            <input
                                type="date"
                                value={
                                    toInputDate(editando.data_validade)
                                }
                                onChange={(e) =>
                                    setEditando({
                                        ...editando,
                                        data_validade: e.target.value,
                                    })
                                }
                                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                            />
                        </div>
                        <div className="mb-2">
                            <label className="block text-gray-700 text-sm font-bold mb-2">
                                Quantidade
                            </label>
                            <input
                                type="number"
                                value={editando.quantidade ?? ''}
                                onChange={(e) =>
                                    setEditando({
                                        ...editando,
                                        quantidade: e.target.value === '' ? null : Number(e.target.value),
                                    })
                                }
                                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                            />
                        </div>
                        <div className="mb-2">
                            <label className="block text-gray-700 text-sm font-bold mb-2">
                                Data de Recebimento
                            </label>
                            <input
                                type="date"
                                value={
                                    toInputDate(editando.data_recebimento)
                                }
                                onChange={(e) =>
                                    setEditando({
                                        ...editando,
                                        data_recebimento: e.target.value,
                                    })
                                }
                                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                            />
                        </div>
                        <div className="mb-2">
                            <label className="block text-gray-700 text-sm font-bold mb-2">
                                Medicamento
                            </label>
                            <select
                                value={editando.medicamento_id ?? ''}
                                onChange={(e) =>
                                    setEditando({
                                        ...editando,
                                        medicamento_id: Number(e.target.value) || null,
                                    })
                                }
                                className="shadow border rounded w-full py-2 px-3 text-gray-700"
                            >
                                {medicamentos.map((med) => (
                                    <option key={med.id} value={med.id}>
                                        {med.nome}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <button
                            type="submit"
                            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                        >
                            Salvar Alterações
                        </button>
                        <button
                            type="button"
                            onClick={() => setEditando(null)}
                            className="bg-gray-400 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded ml-2"
                        >
                            Cancelar
                        </button>
                    </form>
                </div>
            )}
            <table className="min-w-full bg-white shadow-md rounded-lg">
                <thead>
                    <tr>
                        <th className="py-2 px-4 bg-gray-200 text-gray-600 font-semibold text-center">
                            Numero
                        </th>
                        <th className="py-2 px-4 bg-gray-200 text-gray-600 font-semibold text-center">
                            Data de Validade
                        </th>
                        <th className="py-2 px-4 bg-gray-200 text-gray-600 font-semibold text-center">
                            Quantidade
                        </th>
                        <th className="py-2 px-4 bg-gray-200 text-gray-600 font-semibold text-center">
                            Data de Recebimento
                        </th>
                        <th className="py-2 px-4 bg-gray-200 text-gray-600 font-semibold text-center">
                            Medicamento
                        </th>
                        <th className="py-2 px-4 bg-gray-200 text-gray-600 font-semibold text-center">
                            Ações
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {lotes.map((lote) => (
                        <tr key={lote.id}>
                            <td className="py-2 px-4 border-b text-center">
                                {lote.numero_lote}
                            </td>
                            <td className="py-2 px-4 border-b text-center">
                                {formatDate(lote.data_validade)}
                            </td>
                            <td className="py-2 px-4 border-b text-center">
                                {lote.quantidade}
                            </td>
                            <td className="py-2 px-4 border-b text-center">
                                {formatDate(lote.data_recebimento)}
                            </td>
                            <td className="py-2 px-4 border-b text-center">
                                {lote.medicamento?.nome || 'N/A'}
                                {/* Exibe o nome do medicamento relacionado */}
                            </td>
                            <td className="py-2 px-4 border-b text-center">
                                <div className="flex gap-2 justify-center">
                                    <button
                                        onClick={() => setEditando(lote)}
                                        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                                    >
                                        Editar
                                    </button>
                                    <button
                                        onClick={() => excluir(lote.id)}
                                        className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded ml-2"
                                    >
                                        Excluir
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default LotesListar
