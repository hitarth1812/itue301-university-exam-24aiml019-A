import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function NavBar() {
  const { token, role, customer, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  // NavLink is a Link that also adds the class "active" to the link of the page you are on
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <span className="brand">SwiftParcel</span>

        <nav className="nav-links" aria-label="Main">
          {!token && (
            <NavLink to="/" className="nav-link">
              Login
            </NavLink>
          )}
          {token && role !== 'agent' && (
            <NavLink to="/book" className="nav-link">
              Book Parcel
            </NavLink>
          )}
          {token && role !== 'agent' && (
            <NavLink to="/my-parcels" className="nav-link">
              My Parcels
            </NavLink>
          )}
          {token && role === 'agent' && (
            <NavLink to="/agent" className="nav-link">
              Agent Panel
            </NavLink>
          )}
        </nav>

        {token && (
          <div className="nav-user">
            <span className="user-name">{customer && customer.name}</span>
            <span className="role-badge">{role}</span>
            <button type="button" className="btn btn-light btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  )
}

export default NavBar
