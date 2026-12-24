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
    Tabela,
    Vazio,
} from '../../ui'
import { useState, useEffect } from 'react'
import type { Laboratorio, Medicamento } from '../../types'

function MedicamentosListar() {
    const [medicamentos, setMedicamentos] = useState<Medicamento[]>([])
    const [editando, setEditando] = useState<Medicamento | null>(null)
    const [laboratorios, setLaboratorios] = useState<Laboratorio[]>([])
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState<string | null>(null)

    useEffect(() => {
        Promise.all([api<Medicamento[]>('/medicamentos'), api<Laboratorio[]>('/laboratorios')])
            .then(([m, l]) => {
                setMedicamentos(m)
                setLaboratorios(l)
            })
            .catch((e) => setErro(mensagemDeErro(e)))
            .finally(() => setCarregando(false))
    }, [])

    // Mostra o nome do laboratório na tabela a partir do id
    const nomeLab = (id: number | null) => laboratorios.find((l) => l.id === id)?.nome ?? '-'

    // Limpa o erro antigo para ele não aparecer dentro da janela de edição
    function abrir(medicamento: Medicamento | null) {
        setErro(null)
        setEditando(medicamento)
    }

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

    // Agora é um <form>: Enter também salva e os campos obrigatórios são checados
    async function salvar(e: React.FormEvent) {
        e.preventDefault()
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
        <Pagina
            titulo="Medicamentos"
            acao={
                <LinkBotao to="/medicamentos/cadastrar">
                    <Plus size={18} aria-hidden /> Cadastrar medicamento
                </LinkBotao>
            }
        >
            {!editando && <Aviso tipo="erro" texto={erro} />}
            {carregando ? (
                <Carregando />
            ) : medicamentos.length > 0 ? (
                <Tabela colunas={['Nome', 'Dosagem', 'Tipo', 'Laboratório', 'Ações']}>
                    {medicamentos.map((medicamento) => (
                        <Linha key={medicamento.id}>
                            <Celula label="Nome">
                                <span className="font-semibold text-slate-900">{medicamento.nome}</span>
                            </Celula>
                            <Celula label="Dosagem">{medicamento.dosagem || '-'}</Celula>
                            <Celula label="Tipo">{medicamento.tipo || '-'}</Celula>
                            <Celula label="Laboratório">{nomeLab(medicamento.laboratorio_id)}</Celula>
                            <Acoes>
                                <Botao variante="discreto" onClick={() => abrir(medicamento)}>
                                    Editar
                                </Botao>
                                <Botao variante="perigo" onClick={() => excluir(medicamento.id)}>
                                    Excluir
                                </Botao>
                            </Acoes>
                        </Linha>
                    ))}
                </Tabela>
            ) : (
                !erro && <Vazio texto="Nenhum medicamento cadastrado ainda." />
            )}

            {editando && (
                <Janela titulo="Editar medicamento" aoFechar={() => abrir(null)}>
                    <Aviso tipo="erro" texto={erro} />
                    <form onSubmit={salvar} className="space-y-4">
                        <Campo label="Nome">
                            <Entrada
                                value={editando.nome ?? ''}
                                onChange={(e) =>
                                    setEditando({ ...editando, nome: e.target.value })
                                }
                                required
                            />
                        </Campo>
                        <Campo label="Dosagem">
                            <Entrada
                                value={editando.dosagem ?? ''}
                                onChange={(e) =>
                                    setEditando({ ...editando, dosagem: e.target.value })
                                }
                            />
                        </Campo>
                        <Campo label="Tipo">
                            <Entrada
                                value={editando.tipo ?? ''}
                                onChange={(e) =>
                                    setEditando({ ...editando, tipo: e.target.value })
                                }
                            />
                        </Campo>
                        <Campo label="Laboratório">
                            <Selecao
                                value={editando.laboratorio_id ?? ''}
                                onChange={(e) =>
                                    setEditando({
                                        ...editando,
                                        laboratorio_id: Number(e.target.value) || null,
                                    })
                                }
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

export default MedicamentosListar
