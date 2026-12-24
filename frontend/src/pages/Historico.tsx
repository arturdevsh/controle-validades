import { useEffect, useState } from 'react'
import { api, mensagemDeErro } from '../api'
import Aviso from '../Aviso'
import { formatDateTime } from '../dates'
import type { Movimentacao } from '../types'
import { Carregando, Celula, Linha, Pagina, Tabela, Vazio } from '../ui'

const NOMES: Record<Movimentacao['tipo'], string> = {
    venda: 'Venda',
    perda: 'Perda',
    descarte: 'Descarte',
    ajuste: 'Ajuste na edição',
}

export default function Historico() {
    const [movimentacoes, setMovimentacoes] = useState<Movimentacao[]>([])
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState<string | null>(null)

    useEffect(() => {
        api<Movimentacao[]>('/movimentacoes')
            .then(setMovimentacoes)
            .catch((e) => setErro(mensagemDeErro(e)))
            .finally(() => setCarregando(false))
    }, [])

    return (
        <Pagina titulo="Histórico" descricao="As últimas 100 mudanças no estoque">
            <Aviso tipo="erro" texto={erro} />
            {carregando ? (
                <Carregando />
            ) : movimentacoes.length > 0 ? (
                <Tabela
                    colunas={['Data', 'Medicamento', 'Lote', 'Motivo', 'Quantidade', 'Saldo', 'Observação']}
                >
                    {movimentacoes.map((m) => (
                        <Linha key={m.id}>
                            <Celula label="Data">{formatDateTime(m.criado_em)}</Celula>
                            <Celula label="Medicamento">
                                <span className="font-semibold text-slate-900">
                                    {m.lote.medicamento?.nome}
                                </span>{' '}
                                <span className="text-slate-500">
                                    {m.lote.medicamento?.dosagem}
                                </span>
                            </Celula>
                            <Celula label="Lote">{m.lote.numero_lote}</Celula>
                            <Celula label="Motivo">{NOMES[m.tipo]}</Celula>
                            <Celula label="Quantidade">
                                {m.variacao > 0 ? `+${m.variacao}` : m.variacao}
                            </Celula>
                            <Celula label="Saldo">{m.saldo}</Celula>
                            <Celula label="Observação">{m.observacao || '-'}</Celula>
                        </Linha>
                    ))}
                </Tabela>
            ) : (
                !erro && (
                    <Vazio texto="Nenhuma movimentação ainda. Para registrar uma, use Dar baixa na página Lotes." />
                )
            )}
        </Pagina>
    )
}
