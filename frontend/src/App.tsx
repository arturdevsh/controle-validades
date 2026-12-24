import {
    BrowserRouter as Router,
    Link,
    Navigate,
    Outlet,
    Route,
    Routes,
    useLocation,
} from 'react-router-dom'
import { Building2, History, LayoutDashboard, LogOut, Package, Pill } from 'lucide-react'
import { sair, useUsuario } from './auth'
import { Logo } from './ui'
import Entrar from './pages/auth/Entrar'
import Laboratorios from './pages/laboratorios/Laboratorios'
import Dashboard from './pages/Dashboard'
import Historico from './pages/Historico'
import MedicamentosCadastrar from './pages/medicamentos/Cadastrar'
import MedicamentosListar from './pages/medicamentos/Listar'
import LotesCadastrar from './pages/lotes/Cadastrar'
import LotesListar from './pages/lotes/Listar'

// O mesmo menu aparece na lateral (computador) e embaixo (celular). "secao" marca o item
// como ativo também nas páginas de dentro, como /lotes/cadastrar.
const MENU = [
    { to: '/', secao: '/', texto: 'Painel', Icone: LayoutDashboard },
    { to: '/lotes/listar', secao: '/lotes', texto: 'Lotes', Icone: Package },
    { to: '/historico', secao: '/historico', texto: 'Histórico', Icone: History },
    { to: '/medicamentos/listar', secao: '/medicamentos', texto: 'Medicamentos', Icone: Pill },
    { to: '/laboratorios', secao: '/laboratorios', texto: 'Laboratórios', Icone: Building2 },
]

function Menu() {
    const { pathname } = useLocation()
    return MENU.map(({ to, secao, texto, Icone }) => {
        const ativo = secao === '/' ? pathname === '/' : pathname.startsWith(secao)
        return (
            <Link
                key={to}
                to={to}
                aria-current={ativo ? 'page' : undefined}
                className={`flex flex-auto flex-col items-center gap-1 rounded-lg px-1 py-2 text-[11px] font-medium transition-colors md:flex-none md:flex-row md:gap-3 md:px-3 md:py-2.5 md:text-sm ${
                    ativo
                        ? 'bg-marca-50 text-marca-800 md:bg-marca-700 md:text-white'
                        : 'text-slate-600 md:text-marca-100 md:hover:bg-marca-800'
                }`}
            >
                <Icone size={20} aria-hidden />
                {texto}
            </Link>
        )
    })
}

// Layout das páginas internas: sem login, manda para /login
function AreaLogada() {
    const usuario = useUsuario()
    if (!usuario) return <Navigate to="/login" replace />

    return (
        <div className="min-h-dvh md:flex">
            {/* Lateral no computador, barra no topo no celular */}
            <aside className="flex items-center justify-between bg-marca-900 px-4 py-3 text-white md:sticky md:top-0 md:h-dvh md:w-60 md:shrink-0 md:flex-col md:items-stretch md:p-4">
                <div className="flex items-center gap-3 md:mb-8 md:px-2 md:pt-2">
                    <Logo />
                    <span className="text-xl font-bold">Shelfy</span>
                </div>
                <nav aria-label="Principal" className="hidden flex-col gap-1 md:flex">
                    <Menu />
                </nav>
                <div className="flex items-center gap-3 md:mt-auto md:justify-between md:border-t md:border-marca-700 md:px-2 md:pt-4">
                    <span className="max-w-32 truncate text-sm font-medium">{usuario.nome}</span>
                    <button
                        onClick={sair}
                        className="flex items-center gap-2 rounded-lg p-2 text-sm text-marca-100 hover:bg-marca-800"
                    >
                        <LogOut size={18} aria-hidden />
                        Sair
                    </button>
                </div>
            </aside>

            {/* pb-24 no celular: espaço para o menu fixo não cobrir o fim da página */}
            <main className="min-w-0 flex-1 pb-24 md:pb-0">
                <Outlet />
            </main>

            <nav
                aria-label="Principal"
                className="fixed inset-x-0 bottom-0 flex border-t border-slate-200 bg-white px-1 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] md:hidden"
            >
                <Menu />
            </nav>
        </div>
    )
}

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/login" element={<Entrar modo="login" />} />
                <Route path="/registrar" element={<Entrar modo="registrar" />} />
                <Route element={<AreaLogada />}>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/medicamentos/cadastrar" element={<MedicamentosCadastrar />} />
                    <Route path="/medicamentos/listar" element={<MedicamentosListar />} />
                    <Route path="/lotes/cadastrar" element={<LotesCadastrar />} />
                    <Route path="/lotes/listar" element={<LotesListar />} />
                    <Route path="/historico" element={<Historico />} />
                    <Route path="/laboratorios" element={<Laboratorios />} />
                </Route>
            </Routes>
        </Router>
    )
}

export default App
