import { formatDate, toInputDate } from '../../dates'
import { api, mensagemDeErro } from '../../api'
import Aviso from '../../Aviso'
import { Plus } from 'lucide-react'
import {
    Acoes,
    Botao,
    Campo,
    Carregando,
    Celula,
    Entrada,
    Janela,
    Linha,
    LinkBotao,
    Pagina,
    Selecao,
    Situacao,
    Tabela,
    Vazio,
} from '../../ui'
import { useState, useEffect } from 'react'
import type { Lote, Medicamento } from '../../types'
import JanelaBaixa from './JanelaBaixa'

function LotesListar() {
    const [lotes, setLotes] = useState<Lote[]>([])
    const [medicamentos, setMedicamentos] = useState<Medicamento[]>([])
    const [editando, setEditando] = useState<Lote | null>(null)
    const [baixando, setBaixando] = useState<Lote | null>(null)
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState<string | null>(null)

    useEffect(() => {
        Promise.all([api<Lote[]>('/lotes'), api<Medicamento[]>('/medicamentos')])
            .then(([l, m]) => {
                setLotes(l)
                setMedicamentos(m)
            })
            .catch((e) => setErro(mensagemDeErro(e)))
            .finally(() => setCarregando(false))
    }, [])

    // Limpa o erro antigo para ele não aparecer dentro da janela de edição
    function abrir(lote: Lote | null) {
        setErro(null)
        setEditando(lote)
    }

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
        <Pagina
            titulo="Lotes"
            descricao="Em ordem de validade: o que vence primeiro aparece primeiro"
            acao={
                <LinkBotao to="/lotes/cadastrar">
                    <Plus size={18} aria-hidden /> Cadastrar lote
                </LinkBotao>
            }
        >
            {!editando && <Aviso tipo="erro" texto={erro} />}
            {carregando ? (
                <Carregando />
            ) : lotes.length > 0 ? (
                <Tabela
                    colunas={['Medicamento', 'Lote', 'Quantidade', 'Recebido', 'Validade', 'Situação', 'Ações']}
                >
                    {lotes.map((lote) => (
                        <Linha key={lote.id}>
                            <Celula label="Medicamento">
                                <span className="font-semibold text-slate-900">
                                    {lote.medicamento?.nome ?? '-'}
                                </span>{' '}
                                <span className="text-slate-500">{lote.medicamento?.dosagem}</span>
                            </Celula>
                            <Celula label="Lote">
                                <span className="md:whitespace-nowrap">{lote.numero_lote}</span>
                            </Celula>
                            <Celula label="Quantidade">{lote.quantidade}</Celula>
                            <Celula label="Recebido">{formatDate(lote.data_recebimento)}</Celula>
                            <Celula label="Validade">{formatDate(lote.data_validade)}</Celula>
                            <Celula label="Situação">
                                <Situacao lote={lote} />
                            </Celula>
                            <Acoes>
                                <Botao
                                    variante="discreto"
                                    disabled={!lote.quantidade}
                                    onClick={() => setBaixando(lote)}
                                >
                                    Dar baixa
                                </Botao>
                                <Botao variante="discreto" onClick={() => abrir(lote)}>
                                    Editar
                                </Botao>
                                <Botao variante="perigo" onClick={() => excluir(lote.id)}>
                                    Excluir
                                </Botao>
                            </Acoes>
                        </Linha>
                    ))}
                </Tabela>
            ) : (
                !erro && <Vazio texto="Nenhum lote cadastrado ainda." />
            )}

            {baixando && (
                <JanelaBaixa
                    lote={baixando}
                    lotes={lotes}
                    aoFechar={() => setBaixando(null)}
                    aoSalvar={(atualizado) => {
                        setLotes((atual) =>
                            atual.map((l) => (l.id === atualizado.id ? atualizado : l)),
                        )
                        setBaixando(null)
                    }}
                />
            )}

            {editando && (
                <Janela titulo="Editar lote" aoFechar={() => abrir(null)}>
                    <Aviso tipo="erro" texto={erro} />
                    <form onSubmit={salvar} className="space-y-4">
                        <Campo label="Medicamento">
                            <Selecao
                                value={editando.medicamento_id ?? ''}
                                onChange={(e) =>
                                    setEditando({
                                        ...editando,
                                        medicamento_id: Number(e.target.value) || null,
                                    })
                                }
                            >
                                {medicamentos.map((med) => (
                                    <option key={med.id} value={med.id}>
                                        {med.nome} {med.dosagem}
                                    </option>
                                ))}
                            </Selecao>
                        </Campo>
                        <Campo label="Número do lote">
                            <Entrada
                                value={editando.numero_lote ?? ''}
                                onChange={(e) =>
                                    setEditando({ ...editando, numero_lote: e.target.value })
                                }
                                required
                            />
                        </Campo>
                        <Campo label="Quantidade">
                            <Entrada
                                type="number"
                                min={0}
                                value={editando.quantidade ?? ''}
                                onChange={(e) =>
                                    setEditando({
                                        ...editando,
                                        quantidade:
                                            e.target.value === '' ? null : Number(e.target.value),
                                    })
                                }
                                required
                            />
                        </Campo>
                        <Campo label="Data de recebimento">
                            <Entrada
                                type="date"
                                value={toInputDate(editando.data_recebimento)}
                                onChange={(e) =>
                                    setEditando({ ...editando, data_recebimento: e.target.value })
                                }
                                required
                            />
                        </Campo>
                        <Campo label="Data de validade">
                            <Entrada
                                type="date"
                                value={toInputDate(editando.data_validade)}
                                onChange={(e) =>
                                    setEditando({ ...editando, data_validade: e.target.value })
                                }
                                required
                            />
                        </Campo>
                        <div className="flex justify-end gap-2 pt-2">
                            <Botao variante="secundario" onClick={() => abrir(null)}>
                                Cancelar
                            </Botao>
                            <Botao type="submit">Salvar</Botao>
                        </div>
                    </form>
                </Janela>
            )}
        </Pagina>
    )
}

export default LotesListar
