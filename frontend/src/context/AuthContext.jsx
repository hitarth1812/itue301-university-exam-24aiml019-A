import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

// the key we use to save the login in the browser
const STORAGE_KEY = 'swiftparcel_auth'

// Read the saved login (if any) when the app starts.
// try/catch because localStorage can be blocked or hold bad JSON.
function loadSavedAuth() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return JSON.parse(saved)
  } catch (error) {
    console.log('Could not read saved login', error)
  }
  return { customer: null, token: null, role: null }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadSavedAuth)

  function login(customer, token, role) {
    const newAuth = { customer, token, role }
    setAuth(newAuth)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newAuth))
    } catch (error) {
      console.log('Could not save login', error)
    }
  }

  function logout() {
    setAuth({ customer: null, token: null, role: null })
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch (error) {
      console.log('Could not clear login', error)
    }
  }

  const value = {
    customer: auth.customer,
    token: auth.token,
    role: auth.role,
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// small helper so components can write: const { token } = useAuth()
export function useAuth() {
  return useContext(AuthContext)
}
