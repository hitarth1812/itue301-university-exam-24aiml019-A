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
              <Suspense fallback={<p className="page">Loading agent tools…</p>}>
                <AgentPanel />
              </Suspense>
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  )
}

export default App
