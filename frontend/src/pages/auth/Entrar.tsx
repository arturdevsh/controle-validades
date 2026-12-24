import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api, mensagemDeErro } from '../../api'
import { salvarSessao, useUsuario, type Usuario } from '../../auth'
import Aviso from '../../Aviso'
import { Botao, Campo, Entrada, Logo } from '../../ui'

// Ilustração do login: caixas numa prateleira, com as cores de situação usadas no sistema
const CAIXAS = [
    { altura: 'h-28', cor: 'bg-red-400' },
    { altura: 'h-40', cor: 'bg-amber-300' },
    { altura: 'h-24', cor: 'bg-amber-300' },
    { altura: 'h-36', cor: 'bg-marca-300' },
    { altura: 'h-28', cor: 'bg-marca-300' },
    { altura: 'h-44', cor: 'bg-marca-300' },
]

function Prateleira() {
    return (
        <div aria-hidden className="w-full max-w-md">
            <div className="flex items-end gap-3 px-4">
                {CAIXAS.map(({ altura, cor }, i) => (
                    <div key={i} className={`flex flex-1 flex-col rounded-t-md bg-white ${altura}`}>
                        <div className={`h-3 rounded-t-md ${cor}`} />
                        <div className="mx-2 mt-4 h-1.5 rounded-full bg-slate-200" />
                        <div className="mx-2 mt-1.5 h-1.5 w-1/2 rounded-full bg-slate-200" />
                    </div>
                ))}
            </div>
            <div className="h-3 rounded-full bg-marca-600" />
        </div>
    )
}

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

    return (
        <div className="grid min-h-dvh lg:grid-cols-2">
            <section className="hidden flex-col justify-between gap-12 bg-marca-900 p-12 text-white lg:flex">
                <div className="flex items-center gap-3">
                    <Logo />
                    <span className="text-xl font-bold">Shelfy</span>
                </div>
                <Prateleira />
                <div className="max-w-md">
                    <p className="text-3xl leading-tight font-bold">
                        Controle de validade de medicamentos, lote por lote
                    </p>
                    <p className="mt-3 text-marca-100">
                        Veja o que já venceu e o que vence nos próximos 30 dias.
                    </p>
                </div>
            </section>

            <main className="flex items-center justify-center p-4 lg:bg-white">
                <form onSubmit={enviar} className="w-full max-w-sm space-y-5">
                    <div>
                        <div className="mb-6 flex items-center gap-3 lg:hidden">
                            <Logo />
                            <span className="text-xl font-bold text-marca-900">Shelfy</span>
                        </div>
                        <h1 className="text-2xl font-bold text-marca-900">
                            {registrar ? 'Crie sua conta' : 'Entre na sua conta'}
                        </h1>
                    </div>
                    <Aviso tipo="erro" texto={erro} />

                    {registrar && (
                        <Campo label="Nome">
                            <Entrada
                                value={nome}
                                onChange={(e) => setNome(e.target.value)}
                                autoComplete="name"
                                required
                            />
                        </Campo>
                    )}
                    <Campo label="E-mail">
                        <Entrada
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                        />
                    </Campo>
                    <Campo label={registrar ? 'Senha (mínimo 8 caracteres)' : 'Senha'}>
                        <Entrada
                            type="password"
                            value={senha}
                            onChange={(e) => setSenha(e.target.value)}
                            autoComplete={registrar ? 'new-password' : 'current-password'}
                            minLength={registrar ? 8 : undefined}
                            required
                        />
                    </Campo>

                    <div className="space-y-2">
                        <Botao type="submit" disabled={enviando} className="min-h-11 w-full">
                            {enviando ? 'Aguarde...' : registrar ? 'Criar conta' : 'Entrar'}
                        </Botao>
                        <Botao
                            variante="secundario"
                            disabled={enviando}
                            onClick={() => entrarCom('/auth/demo', {})}
                            className="min-h-11 w-full"
                        >
                            Ver demonstração (sem cadastro)
                        </Botao>
                    </div>

                    {demorando && (
                        <p className="text-sm text-slate-600">
                            O servidor estava dormindo e está acordando. Pode levar até 1 minuto...
                        </p>
                    )}

                    <p className="text-center text-sm text-slate-600">
                        {registrar ? 'Já tem conta?' : 'Novo por aqui?'}{' '}
                        <Link
                            className="font-semibold text-marca-700"
                            to={registrar ? '/login' : '/registrar'}
                        >
                            {registrar ? 'Entrar' : 'Criar conta'}
                        </Link>
                    </p>
                </form>
            </main>
        </div>
    )
}
