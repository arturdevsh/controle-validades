import { useEffect, useRef, type ComponentProps, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { situacaoDoLote } from './dates'
import type { Lote } from './types'

// Peças visuais usadas em todas as telas. Antes cada página repetia as mesmas classes
// do Tailwind; agora mudar um botão aqui muda todos os botões do sistema.

export function Logo({ className = 'size-8' }: { className?: string }) {
    return <img src="/favicon.svg" alt="" className={className} />
}

// Cabeçalho + conteúdo de uma página interna. "acao" é o botão do canto (ex.: Cadastrar lote)
export function Pagina({
    titulo,
    descricao,
    acao,
    children,
}: {
    titulo: string
    descricao?: string
    acao?: ReactNode
    children: ReactNode
}) {
    return (
        <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-10">
            <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-marca-900 md:text-3xl">{titulo}</h1>
                    {descricao && <p className="mt-1 text-slate-600">{descricao}</p>}
                </div>
                {acao}
            </header>
            {children}
        </div>
    )
}

export function Cartao({ className = '', ...props }: ComponentProps<'div'>) {
    return <div className={`rounded-xl border border-slate-200 bg-white ${className}`} {...props} />
}

const VARIANTES = {
    primario: 'px-4 bg-marca-700 text-white hover:bg-marca-800',
    secundario: 'px-4 border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
    discreto: 'px-2 text-marca-700 hover:bg-marca-50',
    perigo: 'px-2 text-red-700 hover:bg-red-50',
}

// ComponentProps<'button'> faz o Botao aceitar tudo que um <button> aceita (onClick, disabled...)
export function Botao({
    variante = 'primario',
    className = '',
    type = 'button',
    ...props
}: ComponentProps<'button'> & { variante?: keyof typeof VARIANTES }) {
    return (
        <button
            type={type}
            className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold whitespace-nowrap transition-colors disabled:opacity-50 ${VARIANTES[variante]} ${className}`}
            {...props}
        />
    )
}

// O <label> em volta do campo liga os dois: clicar no texto foca o campo
export function Campo({ label, children }: { label: string; children: ReactNode }) {
    return (
        <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</span>
            {children}
        </label>
    )
}

const CLASSE_CAMPO =
    'block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-marca-600 focus:outline-2 focus:outline-marca-600/25'

export function Entrada(props: ComponentProps<'input'>) {
    return <input className={CLASSE_CAMPO} {...props} />
}

export function Selecao(props: ComponentProps<'select'>) {
    return <select className={CLASSE_CAMPO} {...props} />
}

// Com espaço é uma tabela normal. Sem espaço (celular, tablet) cada linha vira um bloco e
// cada <Celula> mostra o nome da coluna ao lado do valor. "@container" + "@min-[60rem]:" olham a
// largura da própria tabela (960px), não a da tela: o menu lateral também ocupa espaço.
export function Tabela({ colunas, children }: { colunas: string[]; children: ReactNode }) {
    return (
        <Cartao className="@container overflow-hidden">
            <table className="block w-full text-left text-sm @min-[60rem]:table">
                <thead className="hidden bg-slate-50 text-slate-600 @min-[60rem]:table-header-group">
                    <tr>
                        {colunas.map((c) => (
                            <th
                                key={c}
                                className={`px-4 py-3 font-semibold ${c === 'Ações' ? 'text-right' : ''}`}
                            >
                                {c}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="block divide-y divide-slate-200 @min-[60rem]:table-row-group">
                    {children}
                </tbody>
            </table>
        </Cartao>
    )
}

export function Linha({ children }: { children: ReactNode }) {
    return <tr className="block px-4 py-3 @lg:grid @lg:grid-cols-2 @lg:gap-x-10 @min-[60rem]:table-row @min-[60rem]:p-0 @min-[60rem]:hover:bg-slate-50">{children}</tr>
}

export function Celula({ label, children }: { label: string; children: ReactNode }) {
    return (
        <td className="flex items-center justify-between gap-4 py-1 text-right @min-[60rem]:table-cell @min-[60rem]:px-4 @min-[60rem]:py-3 @min-[60rem]:text-left">
            <span className="text-slate-500 @min-[60rem]:hidden">{label}</span>
            <span>{children}</span>
        </td>
    )
}

export function Acoes({ children }: { children: ReactNode }) {
    return (
        <td className="block pt-2 @lg:col-span-2 @min-[60rem]:table-cell @min-[60rem]:px-4 @min-[60rem]:py-2">
            <div className="flex justify-end gap-1">{children}</div>
        </td>
    )
}

// Lista vazia: diz o que falta e oferece o próximo passo, em vez de uma tabela em branco
export function Vazio({ texto, children }: { texto: string; children?: ReactNode }) {
    return (
        <Cartao className="flex flex-col items-center gap-4 px-6 py-12 text-center text-slate-600">
            <p>{texto}</p>
            {children}
        </Cartao>
    )
}

export function Carregando() {
    return <p className="py-12 text-center text-slate-500">Carregando...</p>
}

const CORES_SITUACAO = {
    vencido: 'bg-red-100 text-red-800',
    vencendo: 'bg-amber-100 text-amber-900',
    ok: 'bg-marca-50 text-marca-800',
    zerado: 'bg-slate-100 text-slate-600',
}

// O texto diz a situação; a cor só reforça (quem não distingue cores também entende)
export function Situacao({ lote }: { lote: Lote }) {
    const { tipo, texto } = situacaoDoLote(lote)
    return (
        <span
            className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${CORES_SITUACAO[tipo]}`}
        >
            {texto}
        </span>
    )
}

// Janela de edição. O <dialog> nativo já prende o foco, escurece o fundo e fecha com Esc.
export function Janela({
    titulo,
    aoFechar,
    children,
}: {
    titulo: string
    aoFechar: () => void
    children: ReactNode
}) {
    const ref = useRef<HTMLDialogElement>(null)

    // showModal() só existe no elemento real do navegador, por isso ref + useEffect
    useEffect(() => {
        const dialog = ref.current
        dialog?.showModal()
        return () => dialog?.close()
    }, [])

    return (
        <dialog
            ref={ref}
            aria-label={titulo}
            onCancel={(e) => {
                e.preventDefault() // quem decide fechar é o React, mudando o estado da página
                aoFechar()
            }}
            className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl bg-white p-6 text-slate-800 backdrop:bg-marca-900/50"
        >
            <div className="mb-4 flex items-center justify-between gap-4">
                <h2 className="text-xl font-bold text-marca-900">{titulo}</h2>
                <button
                    type="button"
                    onClick={aoFechar}
                    aria-label="Fechar"
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                    <X size={20} />
                </button>
            </div>
            {children}
        </dialog>
    )
}

// Mesma aparência do botão principal, mas é um link: leva para outra página
export function LinkBotao({ to, children }: { to: string; children: ReactNode }) {
    return (
        <Link
            to={to}
            className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition-colors ${VARIANTES.primario}`}
        >
            {children}
        </Link>
    )
}
