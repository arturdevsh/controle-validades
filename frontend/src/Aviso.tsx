// Faixa de mensagem usada nas telas: vermelha para erro, verde para sucesso
export default function Aviso({ tipo, texto }: { tipo: 'erro' | 'sucesso'; texto: string | null }) {
    if (!texto) return null
    const cor =
        tipo === 'erro'
            ? 'bg-red-100 border-red-400 text-red-800'
            : 'bg-green-100 border-green-400 text-green-800'
    return <div className={`border rounded p-3 mb-4 ${cor}`}>{texto}</div>
}
