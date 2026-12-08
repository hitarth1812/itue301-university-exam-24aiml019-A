import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function NavBar() {
  const { token, role, customer, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <span className="brand">SwiftParcel</span>

      <div className="nav-links">
        {!token && <Link to="/">Login</Link>}
        {token && role !== 'agent' && <Link to="/book">Book Parcel</Link>}
        {token && role !== 'agent' && <Link to="/my-parcels">My Parcels</Link>}
        {token && role === 'agent' && <Link to="/agent">Agent Panel</Link>}
      </div>

      {token && (
        <div className="nav-user">
          <span>
            {customer && customer.name} ({role})
          </span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      )}
    </nav>
  )
}

export default NavBar
