import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api, mensagemDeErro } from '../../api'
import { salvarSessao, useUsuario, type Usuario } from '../../auth'
import Aviso from '../../Aviso'

// Uma tela só para "entrar" e "criar conta": o modo muda quais campos aparecem e a rota chamada
export default function Entrar({ modo }: { modo: 'login' | 'registrar' }) {
    const usuario = useUsuario()
    const [nome, setNome] = useState('')
    const [email, setEmail] = useState('')
    const [senha, setSenha] = useState('')
    const [erro, setErro] = useState<string | null>(null)
    const [enviando, setEnviando] = useState(false)
    const [demorando, setDemorando] = useState(false)

    // No plano grátis do Render a API "dorme" sem uso e leva até 1 minuto para acordar.
    // Se a resposta demorar, avisamos em vez de deixar a pessoa achando que travou.
    useEffect(() => {
        if (!enviando) return setDemorando(false)
        const t = setTimeout(() => setDemorando(true), 4000)
        return () => clearTimeout(t)
    }, [enviando])

    // Já logado: vai direto para o dashboard
    if (usuario) return <Navigate to="/" replace />

    const registrar = modo === 'registrar'

    async function entrarCom(rota: string, body: object) {
        setErro(null)
        setEnviando(true)
        try {
            const res = await api<{ token: string; usuario: Usuario }>(rota, {
                method: 'POST',
                body: JSON.stringify(body),
            })
            salvarSessao(res.token, res.usuario) // useUsuario muda e o <Navigate> acima redireciona
        } catch (e) {
            setErro(mensagemDeErro(e))
        } finally {
            setEnviando(false)
        }
    }

    function enviar(e: React.FormEvent) {
        e.preventDefault()
        if (registrar) entrarCom('/auth/registrar', { nome, email, senha })
        else entrarCom('/auth/login', { email, senha })
    }

    const input =
        'shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring'

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
            <form onSubmit={enviar} className="bg-white shadow-md rounded-lg p-8 w-full max-w-sm">
                <h1 className="text-3xl font-bold mb-1">SHELFY</h1>
                <p className="text-gray-500 mb-6">
                    {registrar ? 'Crie sua conta' : 'Entre para ver seus lotes'}
                </p>
                <Aviso tipo="erro" texto={erro} />

                {registrar && (
                    <label className="block mb-4">
                        <span className="block text-gray-700 text-sm font-bold mb-2">Nome</span>
                        <input
                            className={input}
                            value={nome}
                            onChange={(e) => setNome(e.target.value)}
                            autoComplete="name"
                            required
                        />
                    </label>
                )}
                <label className="block mb-4">
                    <span className="block text-gray-700 text-sm font-bold mb-2">E-mail</span>
                    <input
                        className={input}
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                    />
                </label>
                <label className="block mb-6">
                    <span className="block text-gray-700 text-sm font-bold mb-2">Senha</span>
                    <input
                        className={input}
                        type="password"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        autoComplete={registrar ? 'new-password' : 'current-password'}
                        minLength={registrar ? 8 : undefined}
                        required
                    />
                </label>

                <button
                    type="submit"
                    disabled={enviando}
                    className="w-full bg-blue-500 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-2 px-4 rounded"
                >
                    {enviando ? 'Aguarde...' : registrar ? 'Criar conta' : 'Entrar'}
                </button>

                <button
                    type="button"
                    disabled={enviando}
                    onClick={() => entrarCom('/auth/demo', {})}
                    className="w-full mt-2 border border-blue-500 text-blue-600 hover:bg-blue-50 disabled:opacity-50 font-bold py-2 px-4 rounded"
                >
                    Ver demonstração (sem cadastro)
                </button>

                {demorando && (
                    <p className="text-sm text-gray-500 mt-3">
                        O servidor estava dormindo e está acordando. Pode levar até 1 minuto...
                    </p>
                )}

                <p className="text-sm text-center mt-4">
                    {registrar ? (
                        <>
                            Já tem conta?{' '}
                            <Link className="text-blue-600" to="/login">
                                Entrar
                            </Link>
                        </>
                    ) : (
                        <>
                            Novo por aqui?{' '}
                            <Link className="text-blue-600" to="/registrar">
                                Criar conta
                            </Link>
                        </>
                    )}
                </p>
            </form>
        </div>
    )
}
