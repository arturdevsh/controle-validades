import { api, mensagemDeErro } from '../../api'
import Aviso from '../../Aviso'
import { Botao, Campo, Cartao, Entrada, Pagina, Selecao } from '../../ui'
import { hojeISO } from '../../dates'
import type { Medicamento } from '../../types'
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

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
        <Pagina titulo="Cadastrar lote" descricao="Registre a chegada de um medicamento ao estoque">
            <Aviso tipo="erro" texto={erro} />
            <Aviso tipo="sucesso" texto={sucesso} />
            <Cartao className="max-w-2xl p-5 md:p-6">
                <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                        <Campo label="Medicamento">
                            <Selecao
                                value={medicamento_id}
                                onChange={(e) => setMedicamento_id(e.target.value)}
                                required
                            >
                                <option value="">Selecione um medicamento</option>
                                {medicamentos.map((med) => (
                                    <option key={med.id} value={med.id}>
                                        {med.nome} {med.dosagem}
                                    </option>
                                ))}
                            </Selecao>
                        </Campo>
                    </div>
                    <Campo label="Número do lote">
                        <Entrada
                            value={numero}
                            onChange={(e) => setNumero(e.target.value)}
                            required
                        />
                    </Campo>
                    <Campo label="Quantidade">
                        <Entrada
                            type="number"
                            min={0}
                            value={quantidade}
                            onChange={(e) => setQuantidade(e.target.value)}
                            required
                        />
                    </Campo>
                    <Campo label="Data de recebimento">
                        <Entrada
                            type="date"
                            value={data_recebimento}
                            onChange={(e) => setData_recebimento(e.target.value)}
                            required
                        />
                    </Campo>
                    <Campo label="Data de validade">
                        <Entrada
                            type="date"
                            value={data_validade}
                            onChange={(e) => setData_validade(e.target.value)}
                            required
                        />
                    </Campo>
                    <div className="flex items-center gap-4 sm:col-span-2">
                        <Botao type="submit">Cadastrar lote</Botao>
                        <Link to="/lotes/listar" className="text-sm font-semibold text-marca-700">
                            Ver todos os lotes
                        </Link>
                    </div>
                </form>
            </Cartao>
        </Pagina>
    )
}

export default LotesCadastrar
