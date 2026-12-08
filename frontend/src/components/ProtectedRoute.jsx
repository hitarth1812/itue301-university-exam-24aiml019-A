import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

// Wrap a page with this to protect it.
// No token -> go to login. agentOnly page but not an agent -> go to /my-parcels.
function ProtectedRoute({ children, agentOnly }) {
  const { token, role } = useAuth()

  if (!token) {
    return <Navigate to="/" replace />
  }

  if (agentOnly && role !== 'agent') {
    return <Navigate to="/my-parcels" replace />
  }

  return children
}

export default ProtectedRoute
