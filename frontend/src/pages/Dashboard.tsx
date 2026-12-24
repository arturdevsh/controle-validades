import { useState, useEffect } from 'react'
import { Plus } from 'lucide-react'
import { formatDate, diasAteVencer } from '../dates'
import type { Lote, Medicamento } from '../types'
import { api, mensagemDeErro } from '../api'
import Aviso from '../Aviso'
import { Carregando, Cartao, LinkBotao, Pagina, Situacao, Vazio } from '../ui'

function Numero({ titulo, valor, cor }: { titulo: string; valor: number; cor?: string }) {
    return (
        <Cartao className="p-4 md:p-5">
            <p className={`text-3xl font-bold md:text-4xl ${cor ?? 'text-marca-900'}`}>{valor}</p>
            <p className="mt-1 text-sm text-slate-600">{titulo}</p>
        </Cartao>
    )
}

function Dashboard() {
    const [totais, setTotais] = useState({ medicamentos: 0, lotes: 0 })
    const [alertas, setAlertas] = useState<Lote[]>([])
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState<string | null>(null)

    // Antes, se a API respondesse com erro, o estado virava { erro: ... } em vez de uma
    // lista, e o .map() quebrava a tela inteira (página em branco).
    useEffect(() => {
        Promise.all([
            api<Medicamento[]>('/medicamentos'),
            api<Lote[]>('/lotes'),
            api<Lote[]>('/lotes/alerta'),
        ])
            .then(([m, l, a]) => {
                setTotais({ medicamentos: m.length, lotes: l.length })
                setAlertas(a)
            })
            .catch((e) => setErro(mensagemDeErro(e)))
            .finally(() => setCarregando(false))
    }, [])

    const vencidos = alertas.filter((l) => (diasAteVencer(l.data_validade) ?? 0) < 0).length
    const vencendo = alertas.length - vencidos

    return (
        <Pagina
            titulo="Painel"
            descricao="O que já venceu e o que vence nos próximos 30 dias"
            acao={
                <LinkBotao to="/lotes/cadastrar">
                    <Plus size={18} aria-hidden /> Cadastrar lote
                </LinkBotao>
            }
        >
            <Aviso tipo="erro" texto={erro} />
            {carregando && <Carregando />}
            {/* Com erro, não mostramos zeros: "0 vencidos" seria uma informação falsa */}
            {!carregando && !erro && (
                <>
                    <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
                        <Numero
                            titulo="Lotes vencidos"
                            valor={vencidos}
                            cor={vencidos > 0 ? 'text-red-700' : undefined}
                        />
                        <Numero
                            titulo="Vencem em 30 dias"
                            valor={vencendo}
                            cor={vencendo > 0 ? 'text-amber-700' : undefined}
                        />
                        <Numero titulo="Lotes cadastrados" valor={totais.lotes} />
                        <Numero titulo="Medicamentos" valor={totais.medicamentos} />
                    </div>

                    <h2 className="mb-3 text-lg font-bold text-marca-900">Precisam de atenção</h2>
                    {alertas.length === 0 ? (
                        <Vazio texto="Nenhum lote vencido ou perto de vencer." />
                    ) : (
                        <Cartao className="divide-y divide-slate-200">
                            {alertas.map((lote) => (
                                <div
                                    key={lote.id}
                                    className="flex items-center justify-between gap-4 px-4 py-3 md:px-5 md:py-4"
                                >
                                    <div className="min-w-0">
                                        <p className="font-semibold text-slate-900">
                                            {lote.medicamento?.nome ?? 'Medicamento removido'}{' '}
                                            <span className="font-normal text-slate-500">
                                                {lote.medicamento?.dosagem}
                                            </span>
                                        </p>
                                        <p className="text-sm text-slate-600">
                                            Lote {lote.numero_lote}, {lote.quantidade} un.
                                        </p>
                                    </div>
                                    <div className="shrink-0 text-right">
                                        <Situacao lote={lote} />
                                        <p className="mt-1 text-sm text-slate-600">
                                            {formatDate(lote.data_validade)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </Cartao>
                    )}
                </>
            )}
        </Pagina>
    )
}

export default Dashboard
