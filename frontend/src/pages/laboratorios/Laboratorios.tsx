import { useEffect, useState } from 'react'
import { api, mensagemDeErro } from '../../api'
import Aviso from '../../Aviso'
import {
    Acoes,
    Botao,
    Campo,
    Carregando,
    Cartao,
    Celula,
    Entrada,
    Linha,
    Pagina,
    Tabela,
    Vazio,
} from '../../ui'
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
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState<string | null>(null)

    useEffect(() => {
        api<Laboratorio[]>('/laboratorios')
            .then(setLaboratorios)
            .catch((e) => setErro(mensagemDeErro(e)))
            .finally(() => setCarregando(false))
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

    return (
        <Pagina titulo="Laboratórios" descricao="Todo medicamento pertence a um laboratório">
            <Aviso tipo="erro" texto={erro} />

            <Cartao className="mb-6 p-5">
                <form
                    onSubmit={cadastrar}
                    className="grid items-end gap-4 md:grid-cols-[1fr_1fr_1fr_auto]"
                >
                    <Campo label="Nome">
                        <Entrada value={nome} onChange={(e) => setNome(e.target.value)} required />
                    </Campo>
                    <Campo label="CNPJ (opcional)">
                        <Entrada value={cnpj} onChange={(e) => setCnpj(e.target.value)} />
                    </Campo>
                    <Campo label="Representante (opcional)">
                        <Entrada
                            value={representante}
                            onChange={(e) => setRepresentante(e.target.value)}
                        />
                    </Campo>
                    <Botao type="submit" className="min-h-11">
                        Cadastrar
                    </Botao>
                </form>
            </Cartao>

            {carregando ? (
                <Carregando />
            ) : laboratorios.length > 0 ? (
                <Tabela colunas={['Nome', 'CNPJ', 'Representante', 'Ações']}>
                    {laboratorios.map((lab) => (
                        <Linha key={lab.id}>
                            <Celula label="Nome">
                                <span className="font-semibold text-slate-900">{lab.nome}</span>
                            </Celula>
                            <Celula label="CNPJ">{formatarCnpj(lab.cnpj)}</Celula>
                            <Celula label="Representante">{lab.representante || '-'}</Celula>
                            <Acoes>
                                <Botao variante="perigo" onClick={() => excluir(lab.id)}>
                                    Excluir
                                </Botao>
                            </Acoes>
                        </Linha>
                    ))}
                </Tabela>
            ) : (
                !erro && <Vazio texto="Nenhum laboratório cadastrado ainda." />
            )}
        </Pagina>
    )
}
