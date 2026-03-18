import React, { useState } from 'react'

const Login: React.FC = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: replace with real auth
    console.log({ email, password, remember })
    alert('Login submitted (demo)')
  }

  return (
    <div className="page-wrap">
      <div className="card">
        <aside className="left-panel">
          <div className="brand">
            <div className="brand-icon">R</div>
            <div className="brand-name">RestaurantOS</div>
          </div>

          <h1 className="hero-title">Manage smarter.<br/>Serve better.</h1>
          <p className="hero-sub">The all-in-one OS for modern restaurant operations. Engineered for speed, designed for clarity.</p>

          <div className="features">
            <span>Live Table Tracking</span>
            <span>Instant Kitchen Sync</span>
            <span>Real-time Analytics</span>
          </div>
        </aside>

        <main className="right-panel">
          <div className="form-wrap">
            <div className="logo-top">
              <div className="logo-icon">R</div>
              <div className="logo-text">RestaurantOS</div>
            </div>

            <h2>Welcome back</h2>
            <p className="signin-sub">Sign in to your dashboard</p>

            <form onSubmit={onSubmit} className="login-form">
              <div className="field">
                <label className="label">Email address</label>
                <input
                  className="input"
                  type="email"
                  placeholder="chef@restaurant.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label className="label">Password</label>
                <div className="password-row">
                  <input
                    className="input"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                        <path d="M3 6.75 17.25 21l1.5-1.5L4.5 5.25 3 6.75Zm9 3.75c2.49 0 4.5 2.01 4.5 4.5 0 .63-.13 1.23-.37 1.77l-1.58-1.58c.01-.06.01-.13.01-.19a2.56 2.56 0 0 0-2.56-2.56c-.06 0-.13 0-.19.01l-1.58-1.58c.54-.24 1.14-.37 1.77-.37Zm0-4.5c4.5 0 8.36 2.8 9.9 6.75a10.69 10.69 0 0 1-3.49 4.63l-1.43-1.43a8.76 8.76 0 0 0 2.53-3.2C18.16 10.14 15.3 8.25 12 8.25c-.76 0-1.49.1-2.18.29L8.1 6.82A10.9 10.9 0 0 1 12 6Zm-9.9 6.75A10.67 10.67 0 0 1 6.92 8.3l1.47 1.47a8.69 8.69 0 0 0-3.9 2.98c1.35 2.61 3.83 4.38 6.75 4.72l1.89 1.89c-.37.06-.75.09-1.13.09-4.5 0-8.36-2.8-9.9-6.75Z" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                        <path d="M12 6c4.5 0 8.36 2.8 9.9 6.75C20.36 16.7 16.5 19.5 12 19.5S3.64 16.7 2.1 12.75C3.64 8.8 7.5 6 12 6Zm0 2.25c-3.3 0-6.16 1.89-7.51 4.5 1.35 2.61 4.21 4.5 7.51 4.5s6.16-1.89 7.51-4.5c-1.35-2.61-4.21-4.5-7.51-4.5Zm0 1.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <div className="form-row space-between">
                <label className="remember">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  />
                  Remember me
                </label>

                <a className="forgot" href="#">Forgot password?</a>
              </div>

              <button className="btn primary" type="submit">Sign in to Dashboard</button>
            </form>
          </div>
        </main>
      </div>
    </div>
  )
}

export default Login
