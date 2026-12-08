import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import NavBar from './components/NavBar.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import LoginPage from './pages/LoginPage.jsx'
import BookParcelPage from './pages/BookParcelPage.jsx'
import MyParcelsPage from './pages/MyParcelsPage.jsx'

// AgentPanel is only downloaded when someone opens /agent
const AgentPanel = lazy(() => import('./pages/AgentPanel.jsx'))

function App() {
  return (
    <>
      <NavBar />

      <main>
      <Routes>
        <Route path="/" element={<LoginPage />} />

        <Route
          path="/book"
          element={
            <ProtectedRoute>
              <BookParcelPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-parcels"
          element={
            <ProtectedRoute>
              <MyParcelsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/agent"
          element={
            <ProtectedRoute agentOnly>
              <Suspense
                fallback={
                  <div className="page">
                    <div className="loading-state" role="status">
                      <span className="spinner" aria-hidden="true"></span>
                      <span>Loading agent tools…</span>
                    </div>
                  </div>
                }
              >
                <AgentPanel />
              </Suspense>
            </ProtectedRoute>
          }
        />
      </Routes>
      </main>
    </>
  )
}

export default App
