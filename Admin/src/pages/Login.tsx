import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loginService, authContextManager } from '../services/loginservice'

const Login: React.FC = () => {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [showPass, setShowPass] = useState(false)
  const navigate                = useNavigate()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    try {
      const result = await loginService.login({
        identifier: email,
        password: password,
      })

      if (result.success) {
        // Notify auth context about successful login
        authContextManager.onLoginSuccess()
        // Redirect to dashboard
        navigate('/dashboard')
      } else {
        setError(result.message || 'Login failed. Please try again.')
      }
    } catch (err) {
      setError('Unexpected error during login')
      console.error('Login error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-wrap">
      <div className="card">
        <div className="left-panel">
          <div className="brand">
            <div className="brand-icon">R</div>
            <span className="brand-name">RestaurantOS</span>
          </div>
          <h1 className="hero-title">Manage smarter. Serve better.</h1>
          <p className="hero-sub">The all-in-one OS for modern restaurant operations. Engineered for speed, designed for clarity.</p>
          <div className="features">
            <span>Live Table Tracking</span>
            <span>Instant Kitchen Sync</span>
            <span>Real-time Analytics</span>
          </div>
        </div>
        <div className="right-panel">
          <div className="form-wrap">
            <div className="logo-top">
              <div className="logo-icon">R</div>
              <span className="logo-text">RestaurantOS</span>
            </div>
            <h2>Welcome back</h2>
            <p className="signin-sub">Sign in to your dashboard</p>
            <form className="login-form" onSubmit={handleLogin}>
              {error && <div style={{ color: '#e11d48', fontSize: 13, fontWeight: 600, marginBottom: 12 }}>{error}</div>}
              
              <div className="field">
                <label className="label">Email or Phone Number</label>
                <input 
                  type="text" 
                  className="input" 
                  placeholder="Enter email or phone number" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)} 
                  required 
                />
              </div>

              <div className="field">
                <label className="label">Password</label>
                <div className="password-row">
                  <input 
                    type={showPass ? 'text' : 'password'} 
                    className="input" 
                    placeholder="admin" 
                    value={password} 
                    onChange={e => setPassword(e.target.value)} 
                    required 
                  />
                  <button type="button" className="eye-btn" onClick={() => setShowPass(!showPass)}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      {showPass ? (
                        <>
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                          <line x1="1" y1="1" x2="23" y2="23" />
                        </>
                      ) : (
                        <>
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </>
                      )}
                    </svg>
                  </button>
                </div>
              </div>

              <div className="form-row space-between">
                <label className="remember">
                  <input type="checkbox" /> Remember me
                </label>
                <a href="#" className="forgot">Forgot password?</a>
              </div>

              <button type="submit" className="btn primary" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign in to Dashboard'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
