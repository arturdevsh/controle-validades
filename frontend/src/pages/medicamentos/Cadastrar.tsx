import { api, mensagemDeErro } from '../../api'
import Aviso from '../../Aviso'
import { Botao, Campo, Cartao, Entrada, Pagina, Selecao } from '../../ui'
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
        <Pagina titulo="Cadastrar medicamento">
            <Aviso tipo="erro" texto={erro} />
            <Aviso tipo="sucesso" texto={sucesso} />
            <Cartao className="max-w-2xl p-5 md:p-6">
                <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                        <Campo label="Nome">
                            <Entrada value={nome} onChange={(e) => setNome(e.target.value)} required />
                        </Campo>
                    </div>
                    <Campo label="Dosagem">
                        <Entrada
                            placeholder="Ex.: 500mg"
                            value={dosagem}
                            onChange={(e) => setDosagem(e.target.value)}
                        />
                    </Campo>
                    <Campo label="Tipo">
                        <Entrada
                            placeholder="Ex.: Comprimido"
                            value={tipo}
                            onChange={(e) => setTipo(e.target.value)}
                        />
                    </Campo>
                    <div className="sm:col-span-2">
                        <Campo label="Laboratório">
                            <Selecao
                                value={laboratorio_id}
                                onChange={(e) => setLaboratorio_id(e.target.value)}
                                required
                            >
                                <option value="">Selecione o laboratório</option>
                                {laboratorios.map((lab) => (
                                    <option key={lab.id} value={lab.id}>
                                        {lab.nome}
                                    </option>
                                ))}
                            </Selecao>
                        </Campo>
                        {laboratorios.length === 0 && (
                            <p className="mt-2 text-sm text-slate-600">
                                Nenhum laboratório cadastrado ainda.{' '}
                                <Link to="/laboratorios" className="font-semibold text-marca-700">
                                    Cadastrar laboratório
                                </Link>
                            </p>
                        )}
                    </div>
                    <div className="flex items-center gap-4 sm:col-span-2">
                        <Botao type="submit">Cadastrar medicamento</Botao>
                        <Link
                            to="/medicamentos/listar"
                            className="text-sm font-semibold text-marca-700"
                        >
                            Ver todos
                        </Link>
                    </div>
                </form>
            </Cartao>
        </Pagina>
    )
}

export default MedicamentosCadastrar
