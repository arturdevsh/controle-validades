import { api, mensagemDeErro } from '../../api'
import Aviso from '../../Aviso'
import { hojeISO } from '../../dates'
import type { Medicamento } from '../../types'
import { useState, useEffect } from 'react'

function LotesCadastrar() {
    const [numero, setNumero] = useState('')
    const [data_validade, setData_validade] = useState('')
    const [quantidade, setQuantidade] = useState('')
    const [data_recebimento, setData_recebimento] = useState('')
    const [medicamento_id, setMedicamento_id] = useState('')
    const [medicamentos, setMedicamentos] = useState<Medicamento[]>([])
    const [erro, setErro] = useState<string | null>(null)
    const [sucesso, setSucesso] = useState<string | null>(null)

    // Carregar medicamentos para o select
    useEffect(() => {
        api<Medicamento[]>('/medicamentos')
            .then(setMedicamentos)
            .catch((e) => setErro(mensagemDeErro(e)))
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setErro(null)
        setSucesso(null)

        // Os inputs de data devolvem "yyyy-mm-dd". Comparar essas strings com a data de
        // hoje no mesmo formato evita o bug de fuso: new Date('2026-12-07') é meia-noite
        // UTC, que no Brasil ainda é dia 06 às 21h.
        const hoje = hojeISO()
        if (data_recebimento > hoje) {
            return setErro('A data de recebimento não pode ser maior que hoje.')
        }
        if (data_validade < data_recebimento) {
            return setErro('A data de validade não pode ser menor que a data de recebimento.')
        }

        try {
            await api('/lotes', {
                method: 'POST',
                body: JSON.stringify({
                    numero_lote: numero,
                    data_validade,
                    quantidade: Number(quantidade),
                    data_recebimento,
                    medicamento_id: Number(medicamento_id),
                }),
            })
            setSucesso(`Lote ${numero} cadastrado.`)
            setNumero('')
            setData_validade('')
            setQuantidade('')
            setData_recebimento('')
            setMedicamento_id('')
        } catch (e) {
            setErro(mensagemDeErro(e))
        }
    }

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <h1 className="text-3xl font-bold mb-8">Cadastrar Lote</h1>
            <Aviso tipo="erro" texto={erro} />
            <Aviso tipo="sucesso" texto={sucesso} />
            <form onSubmit={handleSubmit}>
                <div className="mb-4">
                    <label
                        className="block text-gray-700 text-sm font-bold mb-2"
                        htmlFor="numero"
                    >
                        Número
                    </label>
                    <input
                        className="shadow appearance-none border rounded py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        id="numero"
                        type="text"
                        value={numero}
                        onChange={(e) => setNumero(e.target.value)}
                    />
                </div>
                <div className="mb-4">
                    <label
                        className="block text-gray-700 text-sm font-bold mb-2"
                        htmlFor="data_validade"
                    >
                        Data de Validade
                    </label>
                    <input
                        className="shadow appearance-none border rounded py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        id="data_validade"
                        type="date"
                        value={data_validade}
                        onChange={(e) => setData_validade(e.target.value)}
                    />
                </div>
                <div className="mb-4">
                    <label
                        className="block text-gray-700 text-sm font-bold mb-2"
                        htmlFor="quantidade"
                    >
                        Quantidade
                    </label>
                    <input
                        className="shadow appearance-none border rounded py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        id="quantidade"
                        type="number"
                        value={quantidade}
                        onChange={(e) => setQuantidade(e.target.value)}
                    />
                </div>
                <div className="mb-4">
                    <label
                        className="block text-gray-700 text-sm font-bold mb-2"
                        htmlFor="data_recebimento"
                    >
                        Data de Recebimento
                    </label>
                    <input
                        className="shadow appearance-none border rounded py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        id="data_recebimento"
                        type="date"
                        value={data_recebimento}
                        onChange={(e) => setData_recebimento(e.target.value)}
                    />
                </div>
                <div className="mb-4">
                    <label
                        className="block text-gray-700 text-sm font-bold mb-2"
                        htmlFor="medicamento_id"
                    >
                        Medicamento
                    </label>
                    <select
                        id="medicamento_id"
                        value={medicamento_id}
                        onChange={(e) => setMedicamento_id(e.target.value)}
                        className="shadow border rounded py-2 px-3 text-gray-700"
                    >
                        <option value="">Selecione um medicamento</option>
                        {medicamentos.map((med) => (
                            <option key={med.id} value={med.id}>
                                {med.nome}
                            </option>
                        ))}
                    </select>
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

export default LotesCadastrar
