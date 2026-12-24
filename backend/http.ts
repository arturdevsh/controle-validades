import { Request, Response, NextFunction } from 'express'

// Erro "esperado" (ex.: dado inválido) com o status HTTP que deve ir para o cliente
export class HttpError extends Error {
    constructor(
        public status: number,
        message: string,
    ) {
        super(message)
    }
}

// /lotes/abc ou /lotes/-1 -> 400, em vez de deixar o Prisma estourar com NaN
export function parseId(value: string): number {
    const id = Number(value)
    if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, 'ID inválido')
    return id
}

// Aceita "2026-12-10" ou ISO. Data inválida vira erro 400 (antes virava "Invalid Date" e erro 500)
export function parseDate(value: unknown, campo: string): Date {
    const date = new Date(String(value))
    if (value === undefined || value === null || value === '' || isNaN(date.getTime())) {
        throw new HttpError(400, `${campo} inválida`)
    }
    return date
}

export function requireString(value: unknown, campo: string, max = 100): string {
    if (typeof value !== 'string' || value.trim() === '' || value.length > max) {
        throw new HttpError(400, `${campo} é obrigatório (até ${max} caracteres)`)
    }
    return value.trim()
}

export function optionalInt(value: unknown, campo: string): number | undefined {
    if (value === undefined || value === null || value === '') return undefined
    const n = Number(value)
    // 2147483647 é o maior valor que cabe numa coluna INTEGER do Postgres
    if (!Number.isInteger(n) || n < 0 || n > 2147483647) throw new HttpError(400, `${campo} inválido`)
    return n
}

// Retorna 404 quando o registro não existe (antes respondia 200 com null)
export function found<T>(value: T | null, nome: string): T {
    if (value === null) throw new HttpError(404, `${nome} não encontrado`)
    return value
}

// Middleware central de erros. O Express 5 já encaminha para cá os erros de rotas async.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
    if (err instanceof HttpError) {
        return res.status(err.status).json({ erro: err.message })
    }
    const code = (err as { code?: string })?.code
    if (code === 'P2025') return res.status(404).json({ erro: 'Registro não encontrado' })
    if (code === 'P2003') {
        return res
            .status(409)
            .json({ erro: 'Operação bloqueada: existem registros vinculados a este item' })
    }
    console.error(err)
    res.status(500).json({ erro: 'Erro interno do servidor' })
}
