// URL da API vem do .env (VITE_API_URL). Em desenvolvimento, cai no localhost.
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

// Todas as chamadas passam por aqui. O fetch só falha sozinho quando a rede cai:
// uma resposta 400 ou 500 chega como "sucesso". Por isso checamos res.ok e
// transformamos o { erro } que a API devolve num Error com a mensagem certa.
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
    let res: Response
    try {
        res = await fetch(`${API_URL}${path}`, {
            ...options,
            headers: { 'Content-Type': 'application/json', ...options.headers },
        })
    } catch {
        throw new Error('Não foi possível conectar à API. Ela está rodando?')
    }

    if (res.status === 204) return undefined as T // DELETE não tem corpo
    const body = await res.json().catch(() => null)
    if (!res.ok) throw new Error(body?.erro ?? `Erro ${res.status}`)
    return body as T
}

export function mensagemDeErro(e: unknown): string {
    return e instanceof Error ? e.message : 'Erro inesperado'
}
