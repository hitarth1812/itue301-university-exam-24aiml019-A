import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('customer') // TEMP: replaced in Task 2
  const [message, setMessage] = useState('')

  const { login } = useAuth()
  const navigate = useNavigate()

  function handleSubmit(event) {
    event.preventDefault()

    if (!email || !password) {
      setMessage('Please enter email and password.')
      return
    }

    // TEMP: replaced in Task 2 (real API login). Fake token + chosen role for local testing.
    login(email, 'fake-token', role)
    navigate('/my-parcels')
  }

  return (
    <div className="page">
      <h1>Login</h1>

      <form className="form" onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        {/* TEMP: replaced in Task 2 - the real role will come from the API */}
        <label htmlFor="role">Role (testing only)</label>
        <select id="role" value={role} onChange={(event) => setRole(event.target.value)}>
          <option value="customer">customer</option>
          <option value="agent">agent</option>
        </select>

        {message && <p className="error">{message}</p>}

        <button type="submit">Login</button>
      </form>
    </div>
  )
}

export default LoginPage
