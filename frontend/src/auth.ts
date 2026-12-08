import { useSyncExternalStore } from 'react'

// Sessão do usuário guardada no localStorage: continua logado mesmo fechando a aba.
// O token vai em toda chamada à API (ver api.ts) e expira em 7 dias.
export interface Usuario {
    id: number
    nome: string
    email: string
}

const CHAVE = 'shelfy:sessao'
const ouvintes = new Set<() => void>()

// Cache: useSyncExternalStore exige devolver o MESMO objeto enquanto nada mudar,
// senão o React acha que mudou e renderiza em loop
let cache: { token: string; usuario: Usuario } | null = ler()

function ler() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE) ?? 'null')
    } catch {
        return null
    }
}

function avisar() {
    cache = ler()
    ouvintes.forEach((f) => f())
}

export function salvarSessao(token: string, usuario: Usuario) {
    localStorage.setItem(CHAVE, JSON.stringify({ token, usuario }))
    avisar()
}

export function sair() {
    localStorage.removeItem(CHAVE)
    avisar()
}

export function getToken(): string | null {
    return cache?.token ?? null
}

// Hook: o componente re-renderiza sozinho quando a pessoa entra ou sai
export function useUsuario(): Usuario | null {
    return useSyncExternalStore(
        (f) => {
            ouvintes.add(f)
            return () => ouvintes.delete(f)
        },
        () => cache?.usuario ?? null,
    )
}
