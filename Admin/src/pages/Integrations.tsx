import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/integrations.css'
import {
  Bell,
  RefreshCcw,
  Plus,
  ShoppingBag,
  MessageCircle,
  CreditCard,
  MessageSquare,
  ChevronDown,
  Settings
} from 'lucide-react'

interface IntegrationItem {
  id: string
  name: string
  description: string
  status: 'Connected' | 'Not Connected'
  enabled: boolean
  icon: React.ReactNode
  color: string
  section: 'ordering' | 'payments'
}

const defaultIntegrations: IntegrationItem[] = [
  {
    id: 'swiggy',
    name: 'Swiggy API integration',
    description: 'Sync orders and menu directly with your Swiggy partner account.',
    status: 'Connected',
    enabled: true,
    icon: <ShoppingBag size={18} />,
    color: '#fdf2e9',
    section: 'ordering'
  },
  {
    id: 'zomato',
    name: 'Zomato API integration',
    description: 'Manage Zomato orders, catalog, and status directly from your POS.',
    status: 'Connected',
    enabled: true,
    icon: <ShoppingBag size={18} />,
    color: '#fef2f2',
    section: 'ordering'
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp ordering',
    description: 'Accept direct orders securely through WhatsApp Business catalog.',
    status: 'Not Connected',
    enabled: false,
    icon: <MessageCircle size={18} />,
    color: '#ecfdf5',
    section: 'ordering'
  },
  {
    id: 'razorpay',
    name: 'Razorpay payment gateway',
    description: 'Process online payments, cards, and UPI effortlessly and securely.',
    status: 'Connected',
    enabled: true,
    icon: <CreditCard size={18} />,
    color: '#eff6ff',
    section: 'payments'
  },
  {
    id: 'sms-invoice',
    name: 'SMS invoice',
    description: 'Send digital bills and payment links directly via SMS to customers.',
    status: 'Not Connected',
    enabled: false,
    icon: <MessageSquare size={18} />,
    color: '#f5f3ff',
    section: 'payments'
  }
]

const Integrations: React.FC = () => {
  const navigate = useNavigate()
  const [integrations, setIntegrations] = useState<IntegrationItem[]>(defaultIntegrations)
  const [notifications, setNotifications] = useState<string[]>([
    'Swiggy sync completed successfully',
    'Razorpay payout settled for today'
  ])
  const [isBellMenuOpen, setIsBellMenuOpen] = useState(false)
  const [isAdminMenuOpen, setIsAdminMenuOpen] = useState(false)
  const [activeModal, setActiveModal] = useState<'none' | 'profile' | 'add-custom'>('none')
  const [disconnectTarget, setDisconnectTarget] = useState<IntegrationItem | null>(null)
  const [addCustomStep, setAddCustomStep] = useState<'select-type' | 'add-details'>('select-type')
  const [customServiceType, setCustomServiceType] = useState<'ordering' | 'payments' | null>(null)
  const [customServiceName, setCustomServiceName] = useState('')
  const [customServiceDescription, setCustomServiceDescription] = useState('')

 const storedUser = JSON.parse(localStorage.getItem('userData') || '{}')
 const rawName = storedUser?.name || storedUser?.username || storedUser?.email || 'Admin'
const profileData = {
  name: rawName.toLowerCase() === 'admin2026@gmail.com' ? 'Admin' : rawName,
  role: (storedUser?.role || 'ADMIN').toUpperCase(),
  email: storedUser?.email || 'admin@gmail.com',
}
const userInitials = profileData.name.slice(0, 2).toUpperCase()

  const syncAll = () => {
    setIntegrations(prev => prev.map(item => ({ ...item, status: 'Connected', enabled: true })))
  }

  const toggleIntegration = (id: string) => {
    setIntegrations(prev => prev.map(item => {
      if (item.id !== id) return item
      const enabled = !item.enabled
      return {
        ...item,
        enabled,
        status: enabled ? 'Connected' : 'Not Connected'
      }
    }))
  }

  const handleToggleClick = (item: IntegrationItem) => {
    if (item.enabled) {
      setDisconnectTarget(item)
      return
    }

    toggleIntegration(item.id)
  }

  const confirmDisconnect = () => {
    if (!disconnectTarget) return
    toggleIntegration(disconnectTarget.id)
    setDisconnectTarget(null)
  }

  const cancelDisconnect = () => {
    setDisconnectTarget(null)
  }

  const handleLogout = () => {
    setIsAdminMenuOpen(false)
    navigate('/')
  }

  const handleOpenAddCustom = () => {
    setAddCustomStep('select-type')
    setCustomServiceType(null)
    setCustomServiceName('')
    setCustomServiceDescription('')
    setActiveModal('add-custom')
  }

  const handleSelectServiceType = (type: 'ordering' | 'payments') => {
    setCustomServiceType(type)
    setAddCustomStep('add-details')
  }

  const handleAddCustomService = () => {
    if (!customServiceName.trim() || !customServiceType) return
    
    const newService: IntegrationItem = {
      id: customServiceName.toLowerCase().replace(/\s+/g, '-'),
      name: customServiceName,
      description: customServiceDescription,
      status: 'Not Connected',
      enabled: false,
      icon: <Plus size={18} />,
      color: customServiceType === 'ordering' ? '#fdf2e9' : '#eff6ff',
      section: customServiceType
    }

    setIntegrations([...integrations, newService])
    setActiveModal('none')
    setCustomServiceName('')
    setCustomServiceDescription('')
    setCustomServiceType(null)
  }

  const handleCloseAddCustom = () => {
    if (addCustomStep === 'add-details') {
      setAddCustomStep('select-type')
    } else {
      setActiveModal('none')
      setCustomServiceName('')
      setCustomServiceDescription('')
      setCustomServiceType(null)
    }
  }

  const sections = [
    { id: 'ordering', title: 'Ordering Platforms', subtitle: '3 Apps' },
    { id: 'payments', title: 'Payments & Billing', subtitle: '2 Apps' }
  ]

  return (
    <div className="integrations-page">
      <div className="integration-page-topbar">
        <div className="integration-page-title">
          <h1>Integrations</h1>
        </div>
        <div className="integration-page-actions">
          <div className="integration-dropdown-container">
            <button
              type="button"
              className="integration-header-icon"
              aria-label="Notifications"
              onClick={() => { setIsBellMenuOpen(!isBellMenuOpen); setIsAdminMenuOpen(false) }}
            >
              <Bell size={18} />
              {notifications.length > 0 && <span className="integration-notification-dot" />}
            </button>
            {isBellMenuOpen && (
              <div className="integration-dropdown-menu">
                <div className="integration-dropdown-header">
                  Notifications
                  {notifications.length > 0 && (
                    <button className="integration-dropdown-clear" type="button" onClick={() => setNotifications([])}>Clear</button>
                  )}
                </div>
                {notifications.length > 0 ? (
                  notifications.map((notification, idx) => (
                    <div key={idx} className="integration-dropdown-item" onClick={() => setIsBellMenuOpen(false)}>
                      {notification}
                    </div>
                  ))
                ) : (
                  <div className="integration-dropdown-item integration-dropdown-empty">
                    No new notifications
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="integration-dropdown-container">
            <button
              type="button"
              className="integration-header-icon"
              aria-label="Settings"
              onClick={() => navigate('/dashboard/settings')}
            >
              <Settings size={18} />
            </button>
          </div>
          <div className="integration-dropdown-container">
            <button
              type="button"
              className="integration-user-pill"
              onClick={() => { setIsAdminMenuOpen(!isAdminMenuOpen); setIsBellMenuOpen(false) }}
            >

              className="pos-user-pill"
...

              <div className="pos-user-avatar">{userInitials}</div>
              <div className="pos-user-info">
                <div className="pos-user-name">{profileData.name}</div>
                <div className="pos-user-role">{profileData.role}</div>
              </div>
              <ChevronDown size={18} />
            </button>
            {isAdminMenuOpen && (
              <div className="integration-dropdown-menu">
                <button className="integration-dropdown-item" type="button" onClick={() => { setIsAdminMenuOpen(false); setActiveModal('profile') }}>
                  Profile
                </button>
                <button className="integration-dropdown-item integration-dropdown-item--danger" type="button" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {activeModal === 'profile' && (
        <div className="modal-overlay" onClick={() => setActiveModal('none')}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Profile</h3>
              <button className="modal-close" type="button" onClick={() => setActiveModal('none')}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-field">
                <label>Name</label>
                <input type="text" value={profileData.name} readOnly />
              </div>
              <div className="form-field">
                <label>Role</label>
                <input type="text" value={profileData.role} readOnly />
              </div>
              <div className="form-field">
                <label>Email</label>
                <input type="text" value={profileData.email} readOnly />
              </div>
            </div>
          </div>
        </div>
      )}

      {disconnectTarget && (
        <div className="modal-overlay" onClick={cancelDisconnect}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Confirm Disconnect</h3>
              <button className="modal-close" type="button" onClick={cancelDisconnect}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <p style={{ color: '#475569' }}>
                Are you sure you want to disconnect <strong>{disconnectTarget.name}</strong>?
              </p>
              <p style={{ color: '#64748b', marginTop: 8 }}>
                This will disable the integration and set its status to Not Connected.
              </p>
            </div>
            <div style={{ padding: '16px 24px', borderTop: '1px solid #e5e7eb', display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button className="btn-outline" type="button" onClick={cancelDisconnect}>
                Cancel
              </button>
              <button className="btn-primary" type="button" onClick={confirmDisconnect}>
                Disconnect
              </button>
            </div>
          </div>
        </div>
      )}

      {activeModal === 'add-custom' && (
        <div className="modal-overlay" onClick={handleCloseAddCustom}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {addCustomStep === 'select-type' ? 'Add Custom Integration' : 'Integration Details'}
              </h3>
              <button className="modal-close" type="button" onClick={handleCloseAddCustom}>
                ×
              </button>
            </div>
            <div className="modal-body">
              {addCustomStep === 'select-type' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <p style={{ color: '#64748b', marginBottom: 8 }}>Select integration type:</p>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => handleSelectServiceType('ordering')}
                    style={{ padding: '14px 16px', textAlign: 'left', justifyContent: 'flex-start' }}
                  >
                    🛵 Ordering Platform
                  </button>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => handleSelectServiceType('payments')}
                    style={{ padding: '14px 16px', textAlign: 'left', justifyContent: 'flex-start' }}
                  >
                    💳 Payments & Billing
                  </button>
                </div>
              )}
              {addCustomStep === 'add-details' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="form-field">
                    <label>Service Name</label>
                    <input
                      type="text"
                      placeholder="e.g., Custom API"
                      value={customServiceName}
                      onChange={e => setCustomServiceName(e.target.value)}
                    />
                  </div>
                  <div className="form-field">
                    <label>Description (Optional)</label>
                    <textarea
                      placeholder="Describe what this service does"
                      value={customServiceDescription}
                      onChange={e => setCustomServiceDescription(e.target.value)}
                      style={{ minHeight: 70, padding: '10px 13px', fontFamily: 'inherit' }}
                    />
                  </div>
                </div>
              )}
            </div>
            {addCustomStep === 'add-details' && (
              <div style={{ padding: '16px 24px', borderTop: '1px solid #e5e7eb', display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button className="btn-outline" type="button" onClick={handleCloseAddCustom}>
                  Back
                </button>
                <button className="btn-primary" type="button" onClick={handleAddCustomService} disabled={!customServiceName.trim()}>
                  Add Service
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="integrations-card">
        <div className="integrations-header">
          <div>
            <p className="integrations-label">Online Integration</p>
            <h2>Manage your third-party API connections and delivery services</h2>
          </div>
          <div className="integrations-actions">
            <button type="button" className="btn-outline" onClick={syncAll}>
              <RefreshCcw size={16} />
              Sync All
            </button>
            <button type="button" className="btn-primary" onClick={handleOpenAddCustom}>
              <Plus size={16} />
              Add Custom
            </button>
          </div>
        </div>

        {sections.map(section => {
          const items = integrations.filter(item => item.section === section.id)
          return (
            <div key={section.id} className="integration-section">
              <div className="section-title-row">
                <h3>{section.title}</h3>
                <span>{section.subtitle}</span>
              </div>
              <div className="integration-list">
                {items.map(item => (
                  <div key={item.id} className="integration-item">
                    <div className="integration-item-left">
                      <div className="integration-icon" style={{ background: item.color }}>
                        {item.icon}
                      </div>
                      <div>
                        <h4>{item.name}</h4>
                        <p>{item.description}</p>
                      </div>
                    </div>

                    <div className="integration-item-right">
                      <span className={`status-pill ${item.status === 'Connected' ? 'status-connected' : 'status-disconnected'}`}>
                        {item.status}
                      </span>
                      <button
                        type="button"
                        className={`toggle-button ${item.enabled ? 'toggle-on' : ''}`}
                        onClick={() => handleToggleClick(item)}
                        aria-label={`Toggle ${item.name}`}
                      >
                        <span className="toggle-knob" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Integrations
