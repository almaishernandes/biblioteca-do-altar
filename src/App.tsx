import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { Home } from './pages/Home'
import { GuiaZelusDomus } from './pages/GuiaZelusDomus'
import { EventosIgrejaCatolica } from './pages/EventosIgrejaCatolica'

const Admin = lazy(() => import('./pages/Admin').then((m) => ({ default: m.Admin })))

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/livros/guia-zelusdomus" element={<GuiaZelusDomus />} />
            <Route path="/igreja-catolica" element={<EventosIgrejaCatolica />} />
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
        <Footer />
      </div>
    </BrowserRouter>
  )
}

export default App
