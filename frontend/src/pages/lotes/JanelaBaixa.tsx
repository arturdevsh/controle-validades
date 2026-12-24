import { useState } from 'react'
import { api, mensagemDeErro } from '../../api'
import Aviso from '../../Aviso'
import { diasAteVencer, formatDate } from '../../dates'
import type { Lote } from '../../types'
import { Botao, Campo, Entrada, Janela, Selecao } from '../../ui'

// Regra FEFO (first expired, first out): vende primeiro o que vence primeiro.
// Procura outro lote do mesmo medicamento, com estoque e não vencido, que vença antes deste.
function loteQueVenceAntes(lote: Lote, lotes: Lote[]): Lote | undefined {
    return lotes
        .filter(
            (l) =>
                l.medicamento_id === lote.medicamento_id &&
                (l.quantidade ?? 0) > 0 &&
                (diasAteVencer(l.data_validade) ?? -1) >= 0 &&
                (l.data_validade ?? '') < (lote.data_validade ?? ''),
        )
        .sort((a, b) => (a.data_validade ?? '').localeCompare(b.data_validade ?? ''))[0]
}

export default function JanelaBaixa({
    lote,
    lotes,
    aoFechar,
    aoSalvar,
}: {
    lote: Lote
    lotes: Lote[]
    aoFechar: () => void
    aoSalvar: (atualizado: Lote) => void
}) {
    const vencido = (diasAteVencer(lote.data_validade) ?? 0) < 0
    const [tipo, setTipo] = useState(vencido ? 'descarte' : 'venda')
    // Vencido costuma ser descartado inteiro, então já sugerimos o total
    const [quantidade, setQuantidade] = useState(vencido ? String(lote.quantidade ?? '') : '')
    const [observacao, setObservacao] = useState('')
    const [erro, setErro] = useState<string | null>(null)
    const [enviando, setEnviando] = useState(false)

    const venceAntes = tipo === 'venda' ? loteQueVenceAntes(lote, lotes) : undefined

    async function enviar(e: React.FormEvent) {
        e.preventDefault()
        setErro(null)
        setEnviando(true) // desabilita o botão: um clique duplo daria baixa duas vezes
        try {
            const atualizado = await api<Lote>(`/lotes/${lote.id}/baixas`, {
                method: 'POST',
                body: JSON.stringify({ tipo, quantidade: Number(quantidade), observacao }),
            })
            aoSalvar(atualizado)
        } catch (e) {
            setErro(mensagemDeErro(e))
            setEnviando(false)
        }
    }

    return (
        <Janela titulo="Dar baixa no estoque" aoFechar={aoFechar}>
            <p className="mb-4 text-slate-600">
                <strong className="text-slate-900">{lote.medicamento?.nome}</strong>, lote{' '}
                {lote.numero_lote}. Em estoque: {lote.quantidade} un.
            </p>
            <Aviso tipo="erro" texto={erro} />
            {venceAntes && (
                <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                    O lote {venceAntes.numero_lote} deste medicamento vence antes, em{' '}
                    {formatDate(venceAntes.data_validade)}. Prefira vender ele primeiro.
                </p>
            )}
            <form onSubmit={enviar} className="space-y-4">
                <Campo label="Motivo">
                    <Selecao value={tipo} onChange={(e) => setTipo(e.target.value)}>
                        {/* A API também recusa a venda de lote vencido; aqui só evitamos o erro */}
                        {!vencido && <option value="venda">Venda</option>}
                        <option value="perda">Perda (quebra, extravio)</option>
                        <option value="descarte">Descarte</option>
                    </Selecao>
                </Campo>
                <Campo label="Quantidade">
                    <Entrada
                        type="number"
                        min={1}
                        max={lote.quantidade ?? 0}
                        value={quantidade}
                        onChange={(e) => setQuantidade(e.target.value)}
                        required
                    />
                </Campo>
                <Campo label="Observação (opcional)">
                    <Entrada
                        maxLength={200}
                        value={observacao}
                        onChange={(e) => setObservacao(e.target.value)}
                    />
                </Campo>
                <div className="flex justify-end gap-2 pt-2">
                    <Botao variante="secundario" onClick={aoFechar}>
                        Cancelar
                    </Botao>
                    <Botao type="submit" disabled={enviando}>
                        Dar baixa
                    </Botao>
                </div>
            </form>
        </Janela>
    )
}
