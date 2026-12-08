import { useEffect, useState } from 'react'
import { api, mensagemDeErro } from '../../api'
import Aviso from '../../Aviso'
import type { Laboratorio } from '../../types'

// 12345678000190 -> 12.345.678/0001-90 (a API guarda só os dígitos)
function formatarCnpj(cnpj: string | null) {
    if (!cnpj) return '-'
    return cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5')
}

// Cadastro e lista na mesma tela: laboratório tem poucos campos
export default function Laboratorios() {
    const [laboratorios, setLaboratorios] = useState<Laboratorio[]>([])
    const [nome, setNome] = useState('')
    const [cnpj, setCnpj] = useState('')
    const [representante, setRepresentante] = useState('')
    const [erro, setErro] = useState<string | null>(null)

    useEffect(() => {
        api<Laboratorio[]>('/laboratorios')
            .then(setLaboratorios)
            .catch((e) => setErro(mensagemDeErro(e)))
    }, [])

    async function cadastrar(e: React.FormEvent) {
        e.preventDefault()
        setErro(null)
        try {
            const novo = await api<Laboratorio>('/laboratorios', {
                method: 'POST',
                body: JSON.stringify({ nome, cnpj, representante }),
            })
            setLaboratorios((atual) =>
                [...atual, novo].sort((a, b) => (a.nome ?? '').localeCompare(b.nome ?? '')),
            )
            setNome('')
            setCnpj('')
            setRepresentante('')
        } catch (e) {
            setErro(mensagemDeErro(e))
        }
    }

    async function excluir(id: number) {
        if (!confirm('Excluir este laboratório?')) return
        setErro(null)
        try {
            await api(`/laboratorios/${id}`, { method: 'DELETE' })
            setLaboratorios((atual) => atual.filter((l) => l.id !== id))
        } catch (e) {
            setErro(mensagemDeErro(e)) // 409 se ainda houver medicamentos desse laboratório
        }
    }

    const input = 'shadow border rounded py-2 px-3 text-gray-700'

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <h1 className="text-3xl font-bold mb-8">Laboratórios</h1>
            <Aviso tipo="erro" texto={erro} />

            <form
                onSubmit={cadastrar}
                className="bg-white shadow-md rounded-lg p-6 mb-8 flex flex-wrap gap-2"
            >
                <input
                    className={input}
                    placeholder="Nome"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    required
                />
                <input
                    className={input}
                    placeholder="CNPJ (opcional)"
                    value={cnpj}
                    onChange={(e) => setCnpj(e.target.value)}
                />
                <input
                    className={input}
                    placeholder="Representante (opcional)"
                    value={representante}
                    onChange={(e) => setRepresentante(e.target.value)}
                />
                <button
                    type="submit"
                    className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                >
                    Cadastrar
                </button>
            </form>

            <table className="min-w-full bg-white shadow-md rounded-lg">
                <thead>
                    <tr>
                        {['Nome', 'CNPJ', 'Representante', 'Ações'].map((t) => (
                            <th
                                key={t}
                                className="py-2 px-4 bg-gray-200 text-gray-600 font-semibold text-center"
                            >
                                {t}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {laboratorios.map((lab) => (
                        <tr key={lab.id}>
                            <td className="py-2 px-4 border-b text-center">{lab.nome}</td>
                            <td className="py-2 px-4 border-b text-center">
                                {formatarCnpj(lab.cnpj)}
                            </td>
                            <td className="py-2 px-4 border-b text-center">
                                {lab.representante || '-'}
                            </td>
                            <td className="py-2 px-4 border-b text-center">
                                <button
                                    onClick={() => excluir(lab.id)}
                                    className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
                                >
                                    Excluir
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
