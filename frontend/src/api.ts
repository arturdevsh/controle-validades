import { getToken, sair } from './auth'

// URL da API vem do .env (VITE_API_URL). Em desenvolvimento, cai no localhost.
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

// Todas as chamadas passam por aqui. O fetch só falha sozinho quando a rede cai:
// uma resposta 400 ou 500 chega como "sucesso". Por isso checamos res.ok e
// transformamos o { erro } que a API devolve num Error com a mensagem certa.
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = getToken()
    let res: Response
    try {
        res = await fetch(`${API_URL}${path}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                // Prova para a API de quem é a requisição (ver backend/auth.ts)
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...options.headers,
            },
        })
    } catch {
        throw new Error('Não foi possível conectar à API. Ela está rodando?')
    }

    // Token expirado ou inválido: encerra a sessão e o app volta para a tela de login
    if (res.status === 401 && token) sair()

    if (res.status === 204) return undefined as T // DELETE não tem corpo
    const body = await res.json().catch(() => null)
    if (!res.ok) throw new Error(body?.erro ?? `Erro ${res.status}`)
    return body as T
}

export function mensagemDeErro(e: unknown): string {
    return e instanceof Error ? e.message : 'Erro inesperado'
}
