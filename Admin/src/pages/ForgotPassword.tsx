import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { forgotPasswordAPI } from '../utils/api'

type Step = 1 | 2 | 3 | 'success'

const RESEND_COOLDOWN = 30

const ForgotPassword: React.FC = () => {
  const [step, setStep]               = useState<Step>(1)
  const [email, setEmail]             = useState('')
  const [otp, setOtp]                 = useState(['', '', '', '', '', ''])
  const [newPass, setNewPass]         = useState('')
  const [confirmPass, setConfirmPass] = useState('')
  const [showNew, setShowNew]         = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [resetToken, setResetToken]   = useState('')
  const [loading, setLoading]         = useState(false)
  const [error, setError]             = useState('')
  const [resendTimer, setResendTimer] = useState(0)
  const otpRefs  = useRef<(HTMLInputElement | null)[]>([])
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const navigate = useNavigate()

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current) }, [])

  const startResendTimer = () => {
    setResendTimer(RESEND_COOLDOWN)
    timerRef.current = setInterval(() => {
      setResendTimer(prev => {
        if (prev <= 1) { clearInterval(timerRef.current!); return 0 }
        return prev - 1
      })
    }, 1000)
  }

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setError('Please enter a valid Gmail address')
      return
    }
    setLoading(true); setError('')
    try {
      const result = await forgotPasswordAPI.sendOTP(email)
      if (result.success) {
        setStep(2); startResendTimer()
      } else {
        setError(result.data?.message || result.error || 'Failed to send OTP. Please try again.')
      }
    } catch {
      setError('Failed to send OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    const otpValue = otp.join('')
    if (otpValue.length < 6) { setError('Please enter the complete 6-digit OTP'); return }
    setLoading(true); setError('')
    try {
      const result = await forgotPasswordAPI.verifyOTP(email, otpValue)
      if (result.success) {
        const token = result.data?.data?.resetToken || ''
        setResetToken(token)
        setStep(3)
      } else {
        setError(result.data?.message || result.error || 'Invalid or expired OTP. Please try again.')
      }
    } catch {
      setError('Verification failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPass.length < 6) { setError('Password must be at least 6 characters'); return }
    if (newPass !== confirmPass) { setError('Passwords do not match'); return }
    setLoading(true); setError('')
    try {
      const result = await forgotPasswordAPI.resetPassword(resetToken, newPass)
      if (result.success) {
        setStep('success')
        setTimeout(() => navigate('/'), 3000)
      } else {
        setError(result.data?.message || result.error || 'Failed to reset password. Please try again.')
      }
    } catch {
      setError('Failed to reset password. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (resendTimer > 0) return
    setLoading(true); setError('')
    try {
      const result = await forgotPasswordAPI.sendOTP(email)
      if (result.success) {
        setOtp(['', '', '', '', '', '']); startResendTimer()
      } else {
        setError('Failed to resend OTP. Please try again.')
      }
    } catch {
      setError('Failed to resend OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return
    const next = [...otp]; next[index] = value; setOtp(next)
    if (value && index < 5) otpRefs.current[index + 1]?.focus()
  }

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) otpRefs.current[index - 1]?.focus()
  }

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (digits.length === 6) { setOtp(digits.split('')); otpRefs.current[5]?.focus() }
    e.preventDefault()
  }

  const EyeIcon = ({ visible }: { visible: boolean }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {visible ? (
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
  )

  const stepLabel: Record<1 | 2 | 3, string> = {
    1: 'Step 1 of 3 — Email',
    2: 'Step 2 of 3 — Verify OTP',
    3: 'Step 3 of 3 — New Password',
  }

  return (
    <div className="page-wrap">
      <div className="card">
        <div className="left-panel">
          <div className="brand">
            <div className="brand-icon">R</div>
            <span className="brand-name">RestaurantOS</span>
          </div>
          <h1 className="hero-title">Account Recovery</h1>
          <p className="hero-sub">Securely reset your password using the Gmail address linked to your admin account.</p>
          <div className="features">
            <span>Gmail OTP Verified</span>
            <span>Encrypted Reset</span>
            <span>Instant Access</span>
          </div>
        </div>

        <div className="right-panel">
          <div className="form-wrap">
            <div className="logo-top">
              <div className="logo-icon">R</div>
              <span className="logo-text">RestaurantOS</span>
            </div>

            {step === 'success' ? (
              <div className="fp-success-wrap">
                <div className="fp-success-icon">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <h2 className="fp-success-title">Password Reset!</h2>
                <p className="fp-success-sub">Your password has been updated successfully.<br />Redirecting to login…</p>
              </div>
            ) : (
              <>
                <div className="fp-step-badge">{stepLabel[step]}</div>

                {step === 1 && (
                  <>
                    <h2>Forgot Password?</h2>
                    <p className="signin-sub">Enter your registered Gmail to receive a one-time code.</p>
                    <form className="login-form" onSubmit={handleSendOTP}>
                      {error && <div className="login-error">{error}</div>}
                      <div className="floating-field">
                        <input
                          type="email"
                          className="input"
                          placeholder=" "
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          required
                        />
                        <label className="float-label">Gmail Address</label>
                      </div>
                      <button type="submit" className="btn primary" disabled={loading}>
                        {loading ? 'Sending OTP…' : 'Send OTP'}
                      </button>
                      <button type="button" className="fp-back-link" onClick={() => navigate('/')}>
                        ← Back to Login
                      </button>
                    </form>
                  </>
                )}

                {step === 2 && (
                  <>
                    <h2>Check Your Email</h2>
                    <p className="signin-sub">
                      Enter the 6-digit code sent to{' '}
                      <span className="fp-email-display">{email}</span>
                    </p>
                    <form className="login-form" onSubmit={handleVerifyOTP}>
                      {error && <div className="login-error">{error}</div>}
                      <div className="otp-boxes" onPaste={handleOtpPaste}>
                        {otp.map((digit, i) => (
                          <input
                            key={i}
                            ref={el => (otpRefs.current[i] = el)}
                            className={`otp-box${digit ? ' filled' : ''}`}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            value={digit}
                            onChange={e => handleOtpChange(i, e.target.value)}
                            onKeyDown={e => handleOtpKeyDown(i, e)}
                          />
                        ))}
                      </div>
                      <div className="fp-resend-row">
                        Didn&apos;t receive it?
                        <button
                          type="button"
                          className="fp-resend-btn"
                          onClick={handleResend}
                          disabled={resendTimer > 0 || loading}
                        >
                          {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}
                        </button>
                      </div>
                      <button
                        type="submit"
                        className="btn primary"
                        disabled={loading || otp.join('').length < 6}
                      >
                        {loading ? 'Verifying…' : 'Verify OTP'}
                      </button>
                      <button
                        type="button"
                        className="fp-back-link"
                        onClick={() => { setStep(1); setError(''); setOtp(['', '', '', '', '', '']) }}
                      >
                        ← Back
                      </button>
                    </form>
                  </>
                )}

                {step === 3 && (
                  <>
                    <h2>New Password</h2>
                    <p className="signin-sub">Identity verified. Set your new secure password.</p>
                    <form className="login-form" onSubmit={handleResetPassword}>
                      {error && <div className="login-error">{error}</div>}
                      <div className="floating-field password-row">
                        <input
                          type={showNew ? 'text' : 'password'}
                          className="input"
                          placeholder=" "
                          value={newPass}
                          onChange={e => setNewPass(e.target.value)}
                          required
                        />
                        <label className="float-label">New Password</label>
                        <button type="button" className="eye-btn" onClick={() => setShowNew(!showNew)}>
                          <EyeIcon visible={showNew} />
                        </button>
                      </div>
                      <div className="floating-field password-row">
                        <input
                          type={showConfirm ? 'text' : 'password'}
                          className="input"
                          placeholder=" "
                          value={confirmPass}
                          onChange={e => setConfirmPass(e.target.value)}
                          required
                        />
                        <label className="float-label">Confirm Password</label>
                        <button type="button" className="eye-btn" onClick={() => setShowConfirm(!showConfirm)}>
                          <EyeIcon visible={showConfirm} />
                        </button>
                      </div>
                      <button type="submit" className="btn primary" disabled={loading}>
                        {loading ? 'Resetting…' : 'Reset Password'}
                      </button>
                      <button
                        type="button"
                        className="fp-back-link"
                        onClick={() => { setStep(2); setError('') }}
                      >
                        ← Back
                      </button>
                    </form>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword
