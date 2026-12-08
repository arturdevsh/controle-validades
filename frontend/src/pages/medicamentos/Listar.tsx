import { api, mensagemDeErro } from '../../api'
import Aviso from '../../Aviso'
import { useState, useEffect } from 'react'
import type { Medicamento } from '../../types'

function MedicamentosListar() {
    const [medicamentos, setMedicamentos] = useState<Medicamento[]>([])
    const [editando, setEditando] = useState<Medicamento | null>(null)
    const [erro, setErro] = useState<string | null>(null)

    useEffect(() => {
        api<Medicamento[]>('/medicamentos')
            .then(setMedicamentos)
            .catch((e) => setErro(mensagemDeErro(e)))
    }, [])

    async function excluir(id: number) {
        if (!confirm('Excluir este medicamento?')) return
        setErro(null)
        try {
            await api(`/medicamentos/${id}`, { method: 'DELETE' })
            // Forma de função: usa a lista mais recente, não a que existia quando o clique começou
            setMedicamentos((atual) => atual.filter((m) => m.id !== id))
        } catch (e) {
            // Ex.: 409 quando o medicamento ainda tem lotes
            setErro(mensagemDeErro(e))
        }
    }

    async function salvar() {
        if (!editando) return
        setErro(null)
        try {
            const atualizado = await api<Medicamento>(`/medicamentos/${editando.id}`, {
                method: 'PUT',
                body: JSON.stringify(editando),
            })
            setMedicamentos((atual) => atual.map((m) => (m.id === atualizado.id ? atualizado : m)))
            setEditando(null)
        } catch (e) {
            // Antes o erro era ignorado e o formulário fechava como se tivesse salvo
            setErro(mensagemDeErro(e))
        }
    }

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <h1 className="text-3xl font-bold mb-8">Listar Medicamentos</h1>
            <Aviso tipo="erro" texto={erro} />

            {editando && (
                <div className="bg-white shadow-md rounded-lg p-6 mb-8">
                    <h2 className="text-xl font-bold mb-4">
                        Editando: {editando.nome}
                    </h2>
                    <input
                        className="border rounded p-2 mr-2"
                        value={editando.nome ?? ''}
                        onChange={(e) =>
                            setEditando({ ...editando, nome: e.target.value })
                        }
                        placeholder="Nome"
                    />
                    <input
                        className="border rounded p-2 mr-2"
                        value={editando.dosagem ?? ''}
                        onChange={(e) =>
                            setEditando({
                                ...editando,
                                dosagem: e.target.value,
                            })
                        }
                        placeholder="Dosagem"
                    />
                    <input
                        className="border rounded p-2 mr-2"
                        value={editando.tipo ?? ''}
                        onChange={(e) =>
                            setEditando({ ...editando, tipo: e.target.value })
                        }
                        placeholder="Tipo"
                    />
                    <button
                        onClick={salvar}
                        className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
                    >
                        Salvar
                    </button>
                    <button
                        onClick={() => setEditando(null)}
                        className="bg-gray-400 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded ml-2"
                    >
                        Cancelar
                    </button>
                </div>
            )}

            <table className="min-w-full bg-white shadow-md rounded-lg">
                <thead>
                    <tr>
                        <th className="py-2 px-4 bg-gray-200 text-gray-600 font-semibold text-center">
                            Nome
                        </th>
                        <th className="py-2 px-4 bg-gray-200 text-gray-600 font-semibold text-center">
                            Dosagem
                        </th>
                        <th className="py-2 px-4 bg-gray-200 text-gray-600 font-semibold text-center">
                            Tipo
                        </th>
                        <th className="py-2 px-4 bg-gray-200 text-gray-600 font-semibold text-center">
                            Ações
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {medicamentos.map((medicamento) => (
                        <tr key={medicamento.id}>
                            <td className="py-2 px-4 border-b text-center">
                                {medicamento.nome}
                            </td>
                            <td className="py-2 px-4 border-b text-center">
                                {medicamento.dosagem}
                            </td>
                            <td className="py-2 px-4 border-b text-center">
                                {medicamento.tipo}
                            </td>
                            <td className="py-2 px-4 border-b text-center">
                                <div className="flex gap-2 justify-center">
                                    <button
                                        onClick={() => setEditando(medicamento)}
                                        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                                    >
                                        Editar
                                    </button>

                                    <button
                                        onClick={() => excluir(medicamento.id)}
                                        className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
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

export default MedicamentosListar
