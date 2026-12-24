// Faixa de mensagem usada nas telas: vermelha para erro, verde para sucesso
export default function Aviso({ tipo, texto }: { tipo: 'erro' | 'sucesso'; texto: string | null }) {
    if (!texto) return null
    const cor =
        tipo === 'erro'
            ? 'bg-red-50 border-red-200 text-red-800'
            : 'bg-green-50 border-green-200 text-green-800'
    // role="alert" faz o leitor de tela falar a mensagem assim que ela aparece
    return (
        <div role="alert" className={`mb-4 rounded-lg border px-4 py-3 text-sm ${cor}`}>
            {texto}
        </div>
    )
}
