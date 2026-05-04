import React, { useState } from 'react'
import { Eye, EyeOff, Lock, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const ChangePassword = () => {
  const navigate = useNavigate()

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const handleSubmit = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      alert('Please fill all fields')
      return
    }

    if (newPassword !== confirmPassword) {
      alert('Passwords do not match')
      return
    }

    alert('Password Updated Successfully')
    navigate('/dashboard')
  }

  const inputStyle = {
    width: '100%',
    padding: '14px',
    paddingRight: '45px',
    borderRadius: '12px',
    border: '1px solid #cbd5e1',
    background: '#ffffff',
    color: '#0f172a',
    outline: 'none',
    fontSize: '14px',
    boxSizing: 'border-box' as const
  }

  return (
    <>
      {/* BLUR SCREEN */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backdropFilter: 'blur(5px)',
          WebkitBackdropFilter: 'blur(5px)',
          zIndex: 999
        }}
      />

      {/* MODAL */}
      <div
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '430px',
          background: '#ffffff',
          borderRadius: '22px',
          padding: '30px',
          color: '#0f172a',
          boxShadow: '0 20px 50px rgba(0,0,0,0.18)',
          border: '1px solid #e2e8f0',
          zIndex: 1000
        }}
      >
        {/* Close Button */}
        <button
          onClick={() => navigate('/dashboard')}
          style={{
            position: 'absolute',
            right: '18px',
            top: '18px',
            background: 'transparent',
            border: 'none',
            color: '#64748b',
            cursor: 'pointer'
          }}
        >
          <X size={22} />
        </button>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '14px',
              background: '#2563eb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 20px rgba(37,99,235,0.25)'
            }}
          >
            <Lock size={22} color="#fff" />
          </div>

          <h2
            style={{
              margin: 0,
              fontSize: '24px',
              fontWeight: '700'
            }}
          >
            Change Password
          </h2>
        </div>

        <p
          style={{
            color: '#64748b',
            marginTop: '14px',
            fontSize: '14px',
            lineHeight: '24px'
          }}
        >
          For your security, please enter your current password
          before setting a new one.
        </p>

        <hr
          style={{
            border: 'none',
            borderTop: '1px solid #e2e8f0',
            margin: '22px 0'
          }}
        />

        {/* Current Password */}
        <div style={{ marginBottom: '18px' }}>
          <label
            style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            Current Password
          </label>

          <div style={{ position: 'relative' }}>
            <input
              type={showCurrent ? 'text' : 'password'}
              placeholder="Enter your current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              style={inputStyle}
            />

            <button
              onClick={() => setShowCurrent(!showCurrent)}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                color: '#64748b',
                cursor: 'pointer'
              }}
            >
              {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* New Password */}
        <div style={{ marginBottom: '6px' }}>
          <label
            style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            New Password
          </label>

          <div style={{ position: 'relative' }}>
            <input
              type={showNew ? 'text' : 'password'}
              placeholder="Enter your new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={inputStyle}
            />

            <button
              onClick={() => setShowNew(!showNew)}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                color: '#64748b',
                cursor: 'pointer'
              }}
            >
              {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <p
          style={{
            color: '#94a3b8',
            fontSize: '12px',
            marginBottom: '18px'
          }}
        >
          Maximum 6 characters
        </p>

        {/* Confirm Password */}
        <div style={{ marginBottom: '26px' }}>
          <label
            style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            Confirm Password
          </label>

          <div style={{ position: 'relative' }}>
            <input
              type={showConfirm ? 'text' : 'password'}
              placeholder="Confirm your new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              style={inputStyle}
            />

            <button
              onClick={() => setShowConfirm(!showConfirm)}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                color: '#64748b',
                cursor: 'pointer'
              }}
            >
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Buttons */}
        <div
          style={{
            display: 'flex',
            gap: '14px'
          }}
        >
          <button
            onClick={() => navigate('/dashboard')}
            style={{
              flex: 1,
              padding: '14px',
              borderRadius: '12px',
              border: '1px solid #cbd5e1',
              background: '#f1f5f9',
              color: '#0f172a',
              fontWeight: '600',
              cursor: 'pointer',
              fontSize: '15px'
            }}
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            style={{
              flex: 1,
              padding: '14px',
              borderRadius: '12px',
              border: 'none',
              background: '#2563eb',
              color: '#ffffff',
              fontWeight: '700',
              cursor: 'pointer',
              fontSize: '15px',
              boxShadow: '0 8px 20px rgba(37,99,235,0.25)'
            }}
          >
            Update Password
          </button>
        </div>
      </div>
    </>
  )
}

export default ChangePassword