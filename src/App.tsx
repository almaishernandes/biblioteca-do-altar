import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { Home } from './pages/Home'
import { GuiaZelusDomus } from './pages/GuiaZelusDomus'

const Admin = lazy(() => import('./pages/Admin').then((m) => ({ default: m.Admin })))

function App() {
  return (
    <BrowserRouter>
      <div className="flex h-dvh w-screen justify-center bg-black">
        <div className="flex h-dvh w-full max-w-[480px] flex-col bg-altar-bg text-altar-text sm:shadow-2xl">
          <Navbar />
          <main className="flex-1 overflow-y-auto">
            <Routes>
              <Route path="/" element={<Home />} />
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
        </div>
      </div>
    </BrowserRouter>
  )
}

export default App
