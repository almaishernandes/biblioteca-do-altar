import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { MobileNav } from './components/MobileNav'
import { Home } from './pages/Home'
import { AtualidadesPage } from './pages/AtualidadesPage'
import { SitesCatolicosPage } from './pages/SitesCatolicosPage'
import { SantuariosPage } from './pages/SantuariosPage'
import { GuiaZelusDomus } from './pages/GuiaZelusDomus'
import { MensagemDoDiaPage } from './pages/MensagemDoDiaPage'
import { SorteioPage } from './pages/SorteioPage'

const Admin = lazy(() => import('./pages/Admin').then((m) => ({ default: m.Admin })))

function AppShell() {
  const location = useLocation()
  const mostrarMobileNav =
    location.pathname === '/' ||
    location.pathname === '/atualidades' ||
    location.pathname === '/sites-catolicos' ||
    location.pathname === '/santuarios' ||
    location.pathname === '/mensagem-do-dia' ||
    location.pathname === '/sorteio'

  return (
    <div className="flex h-dvh w-screen justify-center bg-black">
      <div className="flex h-dvh w-full max-w-[480px] flex-col bg-altar-bg text-altar-text sm:shadow-2xl">
        <Navbar />
        <main className="flex-1 overflow-y-auto scroll-smooth">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/atualidades" element={<AtualidadesPage />} />
            <Route path="/sites-catolicos" element={<SitesCatolicosPage />} />
            <Route path="/santuarios" element={<SantuariosPage />} />
            <Route path="/mensagem-do-dia" element={<MensagemDoDiaPage />} />
            <Route path="/sorteio" element={<SorteioPage />} />
            <Route path="/livros/guia-zelusdomus" element={<GuiaZelusDomus />} />
            <Route
              path="/admin"
              element={
                <Suspense fallback={null}>
                  <Admin />
                </Suspense>
              }
            />
          </Routes>
        </main>
        {mostrarMobileNav && <MobileNav />}
      </div>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}

export default App
