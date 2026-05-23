import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loginSuperAdmin } from '../services/authService'

const LogoMark = () => (
  <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
    <rect width="32" height="32" rx="9" fill="url(#sa-logo-grad)" />
    <path
      d="M10 11h9a3 3 0 0 1 0 6h-6l8 6"
      stroke="#fff"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <defs>
      <linearGradient id="sa-logo-grad" x1="0" y1="0" x2="32" y2="32">
        <stop offset="0" stopColor="#2563eb" />
        <stop offset="1" stopColor="#0a4f9d" />
      </linearGradient>
    </defs>
  </svg>
)

const MailIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
)

const LockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
)

const EyeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
)

const EyeOffIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
    <path d="m1 1 22 22" />
    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
  </svg>
)

const ArrowRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
)

const ShieldIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
)

const SparkleIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" />
  </svg>
)

const GlobeIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
  </svg>
)

const Illustration = () => (
  <svg viewBox="0 0 560 480" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="sa-login__art-svg">
    <defs>
      <linearGradient id="sa-art-card" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#f1f5fb" />
      </linearGradient>
      <linearGradient id="sa-art-bar" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#60a5fa" />
        <stop offset="1" stopColor="#2563eb" />
      </linearGradient>
      <linearGradient id="sa-art-bar-soft" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#bfd3ff" />
        <stop offset="1" stopColor="#9ec5f3" />
      </linearGradient>
      <linearGradient id="sa-art-icon" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#2563eb" />
        <stop offset="1" stopColor="#0a4f9d" />
      </linearGradient>
      <radialGradient id="sa-art-glow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#60a5fa" stopOpacity="0.45" />
        <stop offset="1" stopColor="#60a5fa" stopOpacity="0" />
      </radialGradient>
      <pattern id="sa-art-dots" width="22" height="22" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.1" fill="#ffffff" fillOpacity="0.10" />
      </pattern>
      <filter id="sa-art-shadow" x="-20%" y="-20%" width="140%" height="160%">
        <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#020617" floodOpacity="0.45" />
      </filter>
      <filter id="sa-art-shadow-sm" x="-20%" y="-20%" width="140%" height="160%">
        <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#020617" floodOpacity="0.40" />
      </filter>
    </defs>

    <rect width="560" height="480" fill="url(#sa-art-dots)" />
    <ellipse cx="280" cy="240" rx="240" ry="180" fill="url(#sa-art-glow)" />

    {/* Main dashboard mockup card */}
    <g transform="rotate(-2 280 220)" filter="url(#sa-art-shadow)">
      <rect x="80" y="70" width="400" height="300" rx="18" fill="url(#sa-art-card)" />
      <circle cx="100" cy="92" r="4" fill="#e2e8f0" />
      <circle cx="114" cy="92" r="4" fill="#e2e8f0" />
      <circle cx="128" cy="92" r="4" fill="#e2e8f0" />
      <rect x="160" y="84" width="180" height="16" rx="8" fill="#f1f5fb" />
      <rect x="430" y="84" width="40" height="16" rx="8" fill="#eff6ff" />

      <rect x="100" y="124" width="140" height="11" rx="3" fill="#0f172a" />
      <rect x="100" y="143" width="90" height="8" rx="3" fill="#cbd5e1" />

      <rect x="370" y="120" width="100" height="34" rx="8" fill="#eff6ff" />
      <circle cx="385" cy="137" r="6" fill="#2563eb" />
      <rect x="396" y="133" width="62" height="8" rx="3" fill="#2563eb" fillOpacity="0.7" />

      {/* Bar chart */}
      <g transform="translate(100 180)">
        <line x1="0" y1="160" x2="370" y2="160" stroke="#e2e8f0" strokeWidth="1" />
        <line x1="0" y1="120" x2="370" y2="120" stroke="#f1f5fb" strokeWidth="1" />
        <line x1="0" y1="80" x2="370" y2="80" stroke="#f1f5fb" strokeWidth="1" />
        <line x1="0" y1="40" x2="370" y2="40" stroke="#f1f5fb" strokeWidth="1" />

        <rect x="6"   y="100" width="32" height="60"  rx="6" fill="url(#sa-art-bar-soft)" />
        <rect x="58"  y="70"  width="32" height="90"  rx="6" fill="url(#sa-art-bar-soft)" />
        <rect x="110" y="40"  width="32" height="120" rx="6" fill="url(#sa-art-bar)" />
        <rect x="162" y="86"  width="32" height="74"  rx="6" fill="url(#sa-art-bar-soft)" />
        <rect x="214" y="22"  width="32" height="138" rx="6" fill="url(#sa-art-bar)" />
        <rect x="266" y="60"  width="32" height="100" rx="6" fill="url(#sa-art-bar-soft)" />
        <rect x="318" y="92"  width="32" height="68"  rx="6" fill="url(#sa-art-bar-soft)" />
      </g>
    </g>

    {/* Floating revenue card */}
    <g className="sa-login__art-float-1" filter="url(#sa-art-shadow-sm)">
      <g transform="rotate(5 470 96)">
        <rect x="380" y="40" width="180" height="112" rx="14" fill="#ffffff" />
        <rect x="396" y="56" width="36" height="36" rx="10" fill="url(#sa-art-icon)" />
        <path d="M404 78 L412 86 L426 70" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="498" y="60" width="48" height="22" rx="11" fill="rgba(16,185,129,0.16)" />
        <text x="522" y="76" fontSize="11" fontWeight="800" fill="#059669" textAnchor="middle">+12%</text>
        <rect x="396" y="104" width="64" height="9" rx="3" fill="#94a3b8" />
        <rect x="396" y="120" width="118" height="16" rx="4" fill="#0f172a" />
      </g>
    </g>

    {/* Floating donut card */}
    <g className="sa-login__art-float-2" filter="url(#sa-art-shadow-sm)">
      <g transform="rotate(6 80 380)">
        <rect x="10" y="320" width="150" height="140" rx="14" fill="#ffffff" />
        <g transform="translate(86 386)">
          <circle r="36" fill="none" stroke="#e2e8f0" strokeWidth="10" />
          <circle r="36" fill="none" stroke="url(#sa-art-bar)" strokeWidth="10"
                  strokeDasharray="180 226" strokeDashoffset="-30"
                  transform="rotate(-90)" />
          <text y="5" fontSize="16" fontWeight="800" fill="#0f172a" textAnchor="middle">88%</text>
        </g>
        <rect x="40" y="436" width="90" height="8" rx="3" fill="#cbd5e1" />
      </g>
    </g>
  </svg>
)

const Login: React.FC = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password')
      return
    }

    setIsSubmitting(true)
    try {
      const response = await loginSuperAdmin({
        identifier: email.trim(),
        password: password.trim(),
      })

      if (!response || !response.token) {
        setError('Login failed. Please check your credentials.')
        return
      }

      localStorage.setItem('isSuperAdminLoggedIn', 'true')
      localStorage.setItem('superAdminToken', response.token)
      localStorage.setItem('superAdminName', response.name || '')
      localStorage.setItem('superAdminRole', response.role || '')
      localStorage.setItem('superAdminInitials', response.initials || '')
      localStorage.setItem('superAdminAvatarUrl', response.avatarUrl || '')

      navigate('/dashboard')
    } catch (err: any) {
      setError(err?.message || 'Unable to login. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  React.useEffect(() => {
    if (localStorage.getItem('superAdminToken')) {
      navigate('/dashboard', { replace: true })
    }
  }, [navigate])

  return (
    <div className="sa-login">
      <section className="sa-login__form-side">
        <header className="sa-login__top">
          <div className="sa-login__logo">
            <LogoMark />
            <span className="sa-login__logo-text">RestaurantOS</span>
          </div>
          <span className="sa-login__top-link">
            Need an account?
            <a href="#">Contact admin</a>
          </span>
        </header>

        <div className="sa-login__form-wrap">
          <div className="sa-login__heading-block">
            <span className="sa-login__eyebrow">Super Admin Console</span>
            <h1 className="sa-login__title">Welcome back</h1>
            <p className="sa-login__subtitle">
              Sign in to manage every restaurant from one place.
            </p>
          </div>

          <form className="sa-login__form" onSubmit={handleLogin} noValidate>
            {error && (
              <div className="sa-login__error" role="alert">
                {error}
              </div>
            )}

            <div className="sa-login__field">
              <label className="sa-login__label" htmlFor="sa-login-email">
                Email address
              </label>
              <div className="sa-login__input-wrap">
                <span className="sa-login__input-icon">
                  <MailIcon />
                </span>
                <input
                  id="sa-login-email"
                  type="email"
                  className="sa-login__input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@restaurantos.com"
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="sa-login__field">
              <label className="sa-login__label" htmlFor="sa-login-pass">
                Password
              </label>
              <div className="sa-login__input-wrap">
                <span className="sa-login__input-icon">
                  <LockIcon />
                </span>
                <input
                  id="sa-login-pass"
                  type={showPass ? 'text' : 'password'}
                  className="sa-login__input sa-login__input--password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="sa-login__eye"
                  onClick={() => setShowPass(!showPass)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>

            <div className="sa-login__row">
              <label className="sa-login__remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <span className="sa-login__check" aria-hidden="true" />
                <span>Remember me for 30 days</span>
              </label>
              <a href="#" className="sa-login__forgot">
                Forgot password?
              </a>
            </div>

            <button type="submit" className="sa-login__submit" disabled={isSubmitting}>
              <span>{isSubmitting ? 'Signing in...' : 'Sign in to dashboard'}</span>
              <ArrowRightIcon />
            </button>
          </form>
        </div>

        <footer className="sa-login__footer-bar">
          <span>© {new Date().getFullYear()} RestaurantOS, Inc.</span>
          <div className="sa-login__footer-links">
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Status</a>
          </div>
        </footer>
      </section>

      <aside className="sa-login__panel">
        <div className="sa-login__panel-bg" aria-hidden="true">
          <span className="sa-login__orb sa-login__orb--a" />
          <span className="sa-login__orb sa-login__orb--b" />
        </div>

        <div className="sa-login__panel-inner">
          <div className="sa-login__art">
            <Illustration />
          </div>

          <div className="sa-login__panel-text">
            <h2 className="sa-login__panel-title">
              The control plane for modern restaurant operations.
            </h2>
            <p className="sa-login__panel-sub">
              Real-time analytics, multi-tenant control, and secure payment oversight — built for hospitality at scale.
            </p>

            <ul className="sa-login__features">
              <li>
                <span className="sa-login__feature-icon"><SparkleIcon /></span>
                Real-time dashboards
              </li>
              <li>
                <span className="sa-login__feature-icon"><GlobeIcon /></span>
                Multi-tenant control
              </li>
              <li>
                <span className="sa-login__feature-icon"><ShieldIcon /></span>
                SOC 2 compliant
              </li>
            </ul>
          </div>

          <div className="sa-login__trust">
            <div className="sa-login__avatars">
              <span className="sa-login__avatar" data-i="1">B</span>
              <span className="sa-login__avatar" data-i="2">O</span>
              <span className="sa-login__avatar" data-i="3">S</span>
              <span className="sa-login__avatar sa-login__avatar--more">+125</span>
            </div>
            <span className="sa-login__trust-text">
              Trusted by 128+ restaurant operators
            </span>
          </div>
        </div>
      </aside>
    </div>
  )
}

export default Login
