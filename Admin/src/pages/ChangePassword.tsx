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

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'rgba(0,0,0,0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
    >
      <div
        style={{
          width: '420px',
          background: '#1e293b',
          borderRadius: '18px',
          padding: '28px',
          color: '#fff',
          boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
          position: 'relative'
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
            color: '#94a3b8',
            cursor: 'pointer'
          }}
        >
          <X size={20} />
        </button>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: '#84cc16',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Lock size={20} color="#fff" />
          </div>

          <h2
            style={{
              margin: 0,
              fontSize: '28px',
              fontWeight: '700'
            }}
          >
            Change Password
          </h2>
        </div>

        <p
          style={{
            color: '#94a3b8',
            marginTop: '12px',
            fontSize: '14px',
            lineHeight: '22px'
          }}
        >
          For your security, please enter your current password before
          setting a new one.
        </p>

        <hr
          style={{
            border: 'none',
            borderTop: '1px solid #334155',
            margin: '20px 0'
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
              style={{
                width: '100%',
                padding: '14px',
                paddingRight: '45px',
                borderRadius: '10px',
                border: '1px solid #475569',
                background: '#0f172a',
                color: '#fff',
                outline: 'none',
                fontSize: '14px'
              }}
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
                color: '#94a3b8',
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
              style={{
                width: '100%',
                padding: '14px',
                paddingRight: '45px',
                borderRadius: '10px',
                border: '1px solid #475569',
                background: '#0f172a',
                color: '#fff',
                outline: 'none',
                fontSize: '14px'
              }}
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
                color: '#94a3b8',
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
        <div style={{ marginBottom: '24px' }}>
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
              style={{
                width: '100%',
                padding: '14px',
                paddingRight: '45px',
                borderRadius: '10px',
                border: '1px solid #475569',
                background: '#0f172a',
                color: '#fff',
                outline: 'none',
                fontSize: '14px'
              }}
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
                color: '#94a3b8',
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
            justifyContent: 'space-between',
            gap: '12px'
          }}
        >
          <button
            onClick={() => navigate('/dashboard')}
            style={{
              flex: 1,
              padding: '14px',
              borderRadius: '10px',
              border: '1px solid #475569',
              background: '#334155',
              color: '#fff',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            style={{
              flex: 1,
              padding: '14px',
              borderRadius: '10px',
              border: 'none',
              background: '#84cc16',
              color: '#fff',
              fontWeight: '700',
              cursor: 'pointer'
            }}
          >
            Update Password
          </button>
        </div>
      </div>
    </div>
  )
}

export default ChangePassword