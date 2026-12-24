export const DIA_MS = 24 * 60 * 60 * 1000

// "Hoje" no horário de Brasília, como meia-noite UTC (o formato das colunas @db.Date).
// O servidor em produção roda em UTC: depois das 21h no Brasil lá já é amanhã, e um lote que
// vence hoje seria tratado como vencido. O formato en-CA devolve yyyy-mm-dd.
export function hojeBrasil(): Date {
    return new Date(new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' }))
}
