import { api, mensagemDeErro } from '../../api'
import Aviso from '../../Aviso'
import type { Laboratorio } from '../../types'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

function MedicamentosCadastrar() {
    const [nome, setNome] = useState('')
    const [dosagem, setDosagem] = useState('')
    const [tipo, setTipo] = useState('')
    const [laboratorio_id, setLaboratorio_id] = useState('')
    const [laboratorios, setLaboratorios] = useState<Laboratorio[]>([])
    const [erro, setErro] = useState<string | null>(null)
    const [sucesso, setSucesso] = useState<string | null>(null)

    // Antes o laboratório era um campo de texto onde era preciso digitar o ID
    useEffect(() => {
        api<Laboratorio[]>('/laboratorios')
            .then(setLaboratorios)
            .catch((e) => setErro(mensagemDeErro(e)))
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setErro(null)
        setSucesso(null)
        try {
            await api('/medicamentos', {
                method: 'POST',
                body: JSON.stringify({
                    nome,
                    dosagem,
                    tipo,
                    laboratorio_id: Number(laboratorio_id),
                }),
            })
            setSucesso(`${nome} cadastrado.`)
            setNome('')
            setDosagem('')
            setTipo('')
            setLaboratorio_id('')
        } catch (e) {
            setErro(mensagemDeErro(e))
        }
    }

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <h1 className="text-3xl font-bold mb-8">Cadastrar Medicamento</h1>
            <Aviso tipo="erro" texto={erro} />
            <Aviso tipo="sucesso" texto={sucesso} />
            <form onSubmit={handleSubmit}>
                <div className="mb-4">
                    <label
                        className="block text-gray-700 text-sm font-bold mb-2"
                        htmlFor="nome"
                    >
                        Nome
                    </label>
                    <input
                        id="nome"
                        type="text"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />
                </div>
                <div className="mb-4">
                    <label
                        className="block text-gray-700 text-sm font-bold mb-2"
                        htmlFor="dosagem"
                    >
                        Dosagem
                    </label>
                    <input
                        id="dosagem"
                        type="text"
                        value={dosagem}
                        onChange={(e) => setDosagem(e.target.value)}
                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />
                </div>
                <div className="mb-4">
                    <label
                        className="block text-gray-700 text-sm font-bold mb-2"
                        htmlFor="tipo"
                    >
                        Tipo
                    </label>
                    <input
                        id="tipo"
                        type="text"
                        value={tipo}
                        onChange={(e) => setTipo(e.target.value)}
                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />
                </div>
                <div className="mb-4">
                    <label
                        className="block text-gray-700 text-sm font-bold mb-2"
                        htmlFor="laboratorio_id"
                    >
                        Laboratório
                    </label>
                    <select
                        id="laboratorio_id"
                        value={laboratorio_id}
                        onChange={(e) => setLaboratorio_id(e.target.value)}
                        className="shadow border rounded w-full py-2 px-3 text-gray-700"
                        required
                    >
                        <option value="">Selecione o laboratório</option>
                        {laboratorios.map((lab) => (
                            <option key={lab.id} value={lab.id}>
                                {lab.nome}
                            </option>
                        ))}
                    </select>
                    {laboratorios.length === 0 && (
                        <p className="text-sm text-gray-500 mt-1">
                            Nenhum laboratório cadastrado ainda.{' '}
                            <Link to="/laboratorios" className="text-blue-600">
                                Cadastrar laboratório
                            </Link>
                        </p>
                    )}
                </div>
                <button
                    type="submit"
                    className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                >
                    Cadastrar
                </button>
            </form>
        </div>
    )
}

export default MedicamentosCadastrar
