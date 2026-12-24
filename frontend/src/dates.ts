import type { Lote } from './types'

// O banco guarda só a data (@db.Date) e a API devolve "2026-12-10T00:00:00.000Z" (meia-noite UTC).
// Em Brasília (UTC-3) isso vira 09/12 às 21h, então toLocaleDateString() mostrava o dia ANTERIOR.
// Formatando em UTC, a data aparece exatamente como foi cadastrada.
export function formatDate(value: string | null | undefined): string {
    if (!value) return '-'
    return new Date(value).toLocaleDateString('pt-BR', { timeZone: 'UTC' })
}

// Converte o valor da API para o formato do <input type="date"> (yyyy-mm-dd)
export function toInputDate(value: string | null | undefined): string {
    return value ? value.slice(0, 10) : ''
}

// Dias até a validade (negativo = vencido)
export function diasAteVencer(value: string | null | undefined): number | null {
    if (!value) return null
    const hoje = new Date()
    const hojeUtc = Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())
    return Math.round((new Date(value).getTime() - hojeUtc) / 86_400_000)
}

// Data de hoje no fuso do navegador, no formato do <input type="date"> (yyyy-mm-dd)
export function hojeISO(): string {
    const d = new Date()
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    return `${d.getFullYear()}-${mm}-${dd}`
}

// Situação do lote, usada na etiqueta colorida. Segue a mesma regra do GET /lotes/alerta:
// 30 dias de aviso, e lote zerado não gera alerta.
export function situacaoDoLote(lote: Lote): {
    tipo: 'vencido' | 'vencendo' | 'ok' | 'zerado'
    texto: string
} {
    const dias = diasAteVencer(lote.data_validade)
    if (!lote.quantidade) return { tipo: 'zerado', texto: 'Sem estoque' }
    if (dias === null) return { tipo: 'ok', texto: 'Sem validade' }
    if (dias < 0) return { tipo: 'vencido', texto: `Vencido há ${plural(-dias)}` }
    if (dias === 0) return { tipo: 'vencendo', texto: 'Vence hoje' }
    if (dias <= 30) return { tipo: 'vencendo', texto: `Vence em ${plural(dias)}` }
    return { tipo: 'ok', texto: 'Em dia' }
}

function plural(dias: number): string {
    return dias === 1 ? '1 dia' : `${dias} dias`
}

// Para momentos com hora (criado_em). Aqui NÃO usamos UTC: queremos a hora do relógio da pessoa.
export function formatDateTime(value: string): string {
    return new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}
