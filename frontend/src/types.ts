// Tipos que espelham o que a API devolve (ver backend/prisma/schema.prisma)
export interface Laboratorio {
    id: number
    nome: string | null
    cnpj: string | null
    representante: string | null
}

export interface Medicamento {
    id: number
    nome: string | null
    dosagem: string | null
    tipo: string | null
    laboratorio_id: number | null
}

export interface Lote {
    id: number
    numero_lote: string | null
    quantidade: number | null
    data_recebimento: string | null
    data_validade: string | null
    medicamento_id: number | null
    medicamento?: Medicamento | null
}

export interface Movimentacao {
    id: number
    tipo: 'venda' | 'perda' | 'descarte' | 'ajuste'
    variacao: number // negativa = saiu do estoque
    saldo: number
    observacao: string | null
    criado_em: string
    lote: Lote
}
