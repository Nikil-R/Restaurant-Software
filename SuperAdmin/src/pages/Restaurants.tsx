import React, { useState, useEffect } from 'react'
import { usePlans } from '../state/plansStore'
import { restaurantService } from '../services/restaurantService'

/* ─────────────────────────────────────────────
   Types
───────────────────────────────────────────── */
type Plan = 'Starter' | 'Standard' | 'Pro'
type Status = 'Active' | 'Pending' | 'Inactive'

interface Restaurant {
  id: string
  initials: string
  avatarVariant: 'a' | 'b' | 'c' | 'd'
  name: string
  ownerName: string
  gstNumber: string
  fssaiNumber: string
  phone: string
  email: string
  streetNumber: string
  streetName: string
  areaName: string
  city: string
  state: string
  pincode: string
  plan: Plan
  status: Status
  amount?: string
  createdAt?: string
}

/* ─────────────────────────────────────────────
   Seed data
───────────────────────────────────────────── *

/* ─────────────────────────────────────────────
   Helpers
───────────────────────────────────────────── */
const PLANS: Plan[] = ['Starter', 'Standard', 'Pro']
const STATUSES: Status[] = ['Active', 'Inactive']
const AVATAR_VARIANTS = ['a', 'b', 'c', 'd'] as const

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function nextVariant(existing: Restaurant[]): 'a' | 'b' | 'c' | 'd' {
  return AVATAR_VARIANTS[existing.length % 4]
}

function uid() {
  return Math.random().toString(36).slice(2, 9)
}

function getDeterministicDate(tenantId: number, email: string): string {
  const stored = localStorage.getItem('tenant_created_' + email)
  if (stored) return stored
  const baseDay = 1 + (tenantId % 28)
  const baseMonth = 2 - (tenantId % 3)
  const date = new Date(2026, baseMonth, baseDay)
  return date.toISOString()
}

const EMPTY_FORM = {
  name: '',
  ownerName: '',
  gstNumber: '',
  fssaiNumber: '',
  phone: '',
  email: '',
  streetNumber: '',
  streetName: '',
  areaName: '',
  city: '',
  state: '',
  pincode: '',
  plan: 'Starter' as Plan,
  status: 'Pending' as Status,
  amount: '',
}

/* ─────────────────────────────────────────────
   Icons (inline SVG, no external dep)
───────────────────────────────────────────── */
const IconPlus = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
)
const IconSearch = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
)
const IconEdit = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
)
const IconTrash = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
)
const IconClose = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)
const IconChevronRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
)
const IconFilter = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
)

/* ─────────────────────────────────────────────
   Pill component
───────────────────────────────────────────── */
const StatusPill: React.FC<{ status: Status }> = ({ status }) => {
  const cls =
    status === 'Active' ? 'sa-dash__pill sa-dash__pill--active'
    : status === 'Pending' ? 'sa-dash__pill sa-dash__pill--pending'
    : 'sa-dash__pill sa-dash__pill--inactive'
  return <span className={cls}>{status}</span>
}

const PlanPill: React.FC<{ plan: Plan }> = ({ plan }) => {
  const style: React.CSSProperties =
    plan === 'Pro'
      ? { background: 'rgba(15,107,220,0.13)', color: 'var(--sa-accent-strong)', padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.4px', textTransform: 'uppercase' }
      : plan === 'Standard'
      ? { background: 'rgba(217,119,6,0.12)', color: 'var(--sa-warning)', padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.4px', textTransform: 'uppercase' }
      : { background: 'rgba(100,116,139,0.15)', color: 'var(--sa-text-muted)', padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.4px', textTransform: 'uppercase' }
  return <span style={style}>{plan}</span>
}

/* ─────────────────────────────────────────────
   Drawer form
───────────────────────────────────────────── */
interface DrawerProps {
  open: boolean
  editing: Restaurant | null
  onClose: () => void
  onSave: (data: typeof EMPTY_FORM) => void
}

const Drawer: React.FC<DrawerProps> = ({ open, editing, onClose, onSave }) => {
  const allPlans = usePlans()
  const activePlans = allPlans.filter((p) => p.active !== false)
  const [form, setForm] = useState<typeof EMPTY_FORM>(EMPTY_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof typeof EMPTY_FORM, string>>>({})
  React.useEffect(() => {
    if (open) {
      const defaultPlan = (activePlans[0]?.name as Plan) || 'Starter'
      setForm(editing ? {
        name: editing.name,
        ownerName: editing.ownerName,
        gstNumber: editing.gstNumber,
        fssaiNumber: editing.fssaiNumber,
        phone: editing.phone,
        email: editing.email,
        streetNumber: editing.streetNumber || '',
        streetName: editing.streetName || '',
        areaName: editing.areaName || '',
        city: editing.city || '',
        state: editing.state || '',
        pincode: editing.pincode || '',
        plan: editing.plan,
        status: editing.status,
        amount: editing.amount || '',
      } : { ...EMPTY_FORM, plan: defaultPlan })
      setErrors({})
    }
  }, [open, editing])

  const set = (k: keyof typeof EMPTY_FORM) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm(f => ({ ...f, [k]: e.target.value }))
    setErrors(er => ({ ...er, [k]: undefined }))
  }

  const validate = () => {
    const e: Partial<Record<keyof typeof EMPTY_FORM, string>> = {}
    if (!form.name.trim()) e.name = 'Restaurant name is required'
    if (!form.ownerName.trim()) e.ownerName = 'Owner name is required'
    if (!form.gstNumber.trim()) e.gstNumber = 'GST number is required'
    if (!form.fssaiNumber.trim()) e.fssaiNumber = 'FSSAI number is required'
    if (!form.email.trim()) {
      e.email = 'Email is required'
    } else if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,6}$/.test(form.email.trim())) {
      e.email = 'Must be a valid email address'
    }
    if (!form.phone.trim()) {
      e.phone = 'Phone number is required'
    } else if (!/^[0-9]{10}$/.test(form.phone.trim())) {
      e.phone = 'Phone must be exactly 10 digits'
    }
    if (!form.city.trim()) e.city = 'City is required'
    if (!form.state.trim()) e.state = 'State is required'
    if (!form.pincode.trim()) {
      e.pincode = 'Pincode is required'
    } else if (!/^[0-9]{6}$/.test(form.pincode.trim())) {
      e.pincode = 'Pincode must be exactly 6 digits'
    }
    const addressStr = [form.streetNumber, form.streetName, form.areaName].filter(Boolean).join(', ');
    if (!addressStr.trim()) e.streetName = 'Address is required'
    return e
  }

  const handleSubmit = () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    onSave(form)
  }

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, zIndex: 40,
          background: 'rgba(7,33,65,0.32)',
          backdropFilter: 'blur(2px)',
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          transition: 'opacity 0.25s ease',
        }}
      />

      {/* Drawer panel */}
      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0, zIndex: 50,
        width: '440px', maxWidth: '100vw',
        background: 'var(--sa-surface)',
        borderLeft: '1px solid var(--sa-border)',
        boxShadow: 'var(--sa-shadow-lg)',
        display: 'flex', flexDirection: 'column',
        transform: open ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.28s cubic-bezier(0.4,0,0.2,1)',
        overflowY: 'auto',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '20px 24px',
          borderBottom: '1px solid var(--sa-border)',
          background: 'var(--sa-surface)',
          position: 'sticky', top: 0, zIndex: 1,
        }}>
          <div>
            <p style={{ margin: 0, fontSize: '11px', fontWeight: 800, letterSpacing: '0.8px', textTransform: 'uppercase', color: 'var(--sa-text-muted)', marginBottom: '3px' }}>
              {editing ? 'Edit Restaurant' : 'New Restaurant'}
            </p>
            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: 'var(--sa-text)' }}>
              {editing ? editing.name : 'Add Restaurant'}
            </h2>
          </div>
          <button onClick={onClose} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: 36, height: 36, borderRadius: 10,
            background: 'var(--sa-bg-soft)', border: '1px solid var(--sa-border)',
            color: 'var(--sa-text-muted)', cursor: 'pointer',
          }}>
            <IconClose />
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Section: Basic Info */}
          <SectionLabel>Restaurant Info</SectionLabel>

          <Field label="Restaurant Name" error={errors.name} required>
            <input className="sa-login__input" style={{ paddingLeft: '14px' }} placeholder="e.g. Blue Basil Bistro" value={form.name} onChange={set('name')} />
          </Field>

          <Field label="Owner Name" error={errors.ownerName} required>
            <input className="sa-login__input" style={{ paddingLeft: '14px' }} placeholder="e.g. James Carter" value={form.ownerName} onChange={set('ownerName')} />
          </Field>

          <div style={{ display: 'grid', gridTemplateColumns: editing ? '1fr 1fr' : '1fr', gap: '14px' }}>
            <Field label="Plan" error={errors.plan}>
              <select className="sa-login__input" style={{ paddingLeft: '14px', cursor: 'pointer' }} value={form.plan} onChange={set('plan')}>
                {allPlans.map(p => {
                  const inactive = p.active === false
                  return (
                    <option key={p.id} value={p.name} disabled={inactive}>
                      {p.name}{inactive ? ' (Inactive)' : ''}
                    </option>
                  )
                })}
              </select>
            </Field>
            {editing && (
              <Field label="Status" error={errors.status}>
                <select className="sa-login__input" style={{ paddingLeft: '14px', cursor: 'pointer' }} value={form.status} onChange={set('status')}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </Field>
            )}
          </div>

          {/* Section: Legal */}
          <SectionLabel>Legal & Compliance</SectionLabel>

          <Field label="GST Number" error={errors.gstNumber} required>
            <input className="sa-login__input" style={{ paddingLeft: '14px', fontFamily: 'monospace', letterSpacing: '0.5px' }} placeholder="e.g. 29AABCU9603R1ZX" value={form.gstNumber} onChange={set('gstNumber')} />
          </Field>

          <Field label="FSSAI License Number" error={errors.fssaiNumber} required>
            <input className="sa-login__input" style={{ paddingLeft: '14px', fontFamily: 'monospace', letterSpacing: '0.5px' }} placeholder="e.g. 10020042000015" value={form.fssaiNumber} onChange={set('fssaiNumber')} />
          </Field>

          {/* Section: Contact */}
          <SectionLabel>Contact Details</SectionLabel>

          <Field label="Email" error={errors.email} required>
            <input className="sa-login__input" style={{ paddingLeft: '14px' }} type="email" placeholder="e.g. owner@restaurant.com" value={form.email} onChange={set('email')} />
          </Field>
          <Field label="Phone" error={errors.phone} required>
            <input className="sa-login__input" style={{ paddingLeft: '14px' }} type="tel" placeholder="e.g. 9876543210" value={form.phone} onChange={set('phone')} />
          </Field>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <Field label="Street Number" error={errors.streetNumber}>
              <input className="sa-login__input" style={{ paddingLeft: '14px' }} placeholder="e.g. 142" value={form.streetNumber} onChange={set('streetNumber')} />
            </Field>
            <Field label="Street Name" error={errors.streetName} required>
              <input className="sa-login__input" style={{ paddingLeft: '14px' }} placeholder="e.g. W 34th St" value={form.streetName} onChange={set('streetName')} />
            </Field>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <Field label="Area Name" error={errors.areaName}>
              <input className="sa-login__input" style={{ paddingLeft: '14px' }} placeholder="e.g. Manhattan" value={form.areaName} onChange={set('areaName')} />
            </Field>
            <Field label="City" error={errors.city} required>
              <input className="sa-login__input" style={{ paddingLeft: '14px' }} placeholder="e.g. New York" value={form.city} onChange={set('city')} />
            </Field>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <Field label="State" error={errors.state} required>
              <input className="sa-login__input" style={{ paddingLeft: '14px' }} placeholder="e.g. NY" value={form.state} onChange={set('state')} />
            </Field>
            <Field label="Pincode" error={errors.pincode} required>
              <input className="sa-login__input" style={{ paddingLeft: '14px' }} placeholder="e.g. 560001" value={form.pincode} onChange={set('pincode')} />
            </Field>
          </div>

        </div>

        {/* Footer */}
        <div style={{
          padding: '16px 24px',
          borderTop: '1px solid var(--sa-border)',
          background: 'var(--sa-surface)',
          position: 'sticky', bottom: 0,
          display: 'flex', gap: '10px',
        }}>
          <button onClick={onClose} style={{
            flex: 1, padding: '12px', borderRadius: '10px',
            background: 'var(--sa-bg-soft)', border: '1px solid var(--sa-border)',
            color: 'var(--sa-text)', fontWeight: 700, fontSize: '14px', cursor: 'pointer',
            fontFamily: 'inherit',
          }}>
            Cancel
          </button>
          <button onClick={handleSubmit} className="sa-login__submit" style={{
            flex: 2, padding: '12px 18px', borderRadius: '10px', margin: 0,
          }}>
            {editing ? 'Save Changes' : 'Add Restaurant'}
            <IconChevronRight />
          </button>
        </div>
      </div>
    </>
  )
}

/* Small helpers */
const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p style={{
    margin: 0, fontSize: '10px', fontWeight: 800, letterSpacing: '1px',
    textTransform: 'uppercase', color: 'var(--sa-text-muted)',
    paddingBottom: '8px', borderBottom: '1px solid var(--sa-border)',
  }}>{children}</p>
)

const Field: React.FC<{ label: string; error?: string; required?: boolean; children: React.ReactNode }> = ({ label, error, required, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
    <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--sa-text)', letterSpacing: '0.1px' }}>
      {label}{required && <span style={{ color: 'var(--sa-danger)', marginLeft: 2 }}>*</span>}
    </label>
    {children}
    {error && <span style={{ fontSize: '12px', color: 'var(--sa-danger)', fontWeight: 600 }}>{error}</span>}
  </div>
)

/* ─────────────────────────────────────────────
   Delete confirm modal
───────────────────────────────────────────── */
const DeleteModal: React.FC<{ restaurant: Restaurant | null; onConfirm: () => void; onCancel: () => void }> = ({ restaurant, onConfirm, onCancel }) => {
  if (!restaurant) return null
  return (
    <>
      <div onClick={onCancel} style={{
        position: 'fixed', inset: 0, zIndex: 60,
        background: 'rgba(7,33,65,0.38)', backdropFilter: 'blur(3px)',
      }} />
      <div style={{
        position: 'fixed', top: '50%', left: '50%', zIndex: 70,
        transform: 'translate(-50%,-50%)',
        background: 'var(--sa-surface)', border: '1px solid var(--sa-border)',
        borderRadius: 'var(--sa-radius)', boxShadow: 'var(--sa-shadow-lg)',
        padding: '28px 30px', width: '380px', maxWidth: '90vw',
      }}>
        <div style={{
          width: 48, height: 48, borderRadius: 14,
          background: 'rgba(220,38,38,0.1)', color: 'var(--sa-danger)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 16,
        }}>
          <IconTrash />
        </div>
        <h3 style={{ margin: '0 0 8px', fontSize: '17px', fontWeight: 800, color: 'var(--sa-text)' }}>Delete Restaurant?</h3>
        <p style={{ margin: '0 0 24px', fontSize: '14px', color: 'var(--sa-text-muted)', lineHeight: 1.5 }}>
          This will permanently remove <strong style={{ color: 'var(--sa-text)' }}>{restaurant.name}</strong> and all its data. This action cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={onCancel} style={{
            flex: 1, padding: '11px', borderRadius: 10,
            background: 'var(--sa-bg-soft)', border: '1px solid var(--sa-border)',
            fontWeight: 700, fontSize: '14px', cursor: 'pointer', fontFamily: 'inherit', color: 'var(--sa-text)',
          }}>Cancel</button>
          <button onClick={onConfirm} style={{
            flex: 1, padding: '11px', borderRadius: 10,
            background: 'var(--sa-danger)', border: 'none',
            color: '#fff', fontWeight: 700, fontSize: '14px', cursor: 'pointer', fontFamily: 'inherit',
          }}>Yes, Delete</button>
        </div>
      </div>
    </>
  )
}

/* ─────────────────────────────────────────────
   Main Restaurants page
───────────────────────────────────────────── */
const Restaurants: React.FC = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<Status | 'All'>('All')
  const [filterPlan, setFilterPlan] = useState<Plan | 'All'>('All')

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<Restaurant | null>(null)
  const [toDelete, setToDelete] = useState<Restaurant | null>(null)

  /* Map API status → local Status type */
  const mapStatus = (s: string): Status => {
    if (s === 'ACTIVE') return 'Active'
    if (s === 'PENDING') return 'Pending'
    return 'Inactive'
  }

  /* Fetch all restaurants from API */
  const fetchRestaurants = async () => {
    setLoading(true)
    setFetchError(null)
    try {
      const res = await restaurantService.getAllRestaurants()
      const mapped: Restaurant[] = (res.data || []).map((t, idx) => {
        const addressParts = (t.address || '').split(',').map(s => s.trim())
        let streetNumber = ''
        let streetName = ''
        let areaName = ''
        if (addressParts.length === 1) {
          streetName = addressParts[0]
        } else if (addressParts.length === 2) {
          streetName = addressParts[0]
          areaName = addressParts[1]
        } else if (addressParts.length >= 3) {
          streetNumber = addressParts[0]
          streetName = addressParts[1]
          areaName = addressParts.slice(2).join(', ')
        }

        const savedPlan = localStorage.getItem('tenant_plan_' + t.email) as Plan | null

        return {
          id: String(t.tenantId),
          initials: getInitials(t.restaurantName || ''),
          avatarVariant: AVATAR_VARIANTS[idx % 4],
          name: t.restaurantName || '',
          ownerName: t.ownerName || '',
          gstNumber: t.gstNumber || '',
          fssaiNumber: t.fssaiNumber || '',
          phone: t.phone || '',
          email: t.email || '',
          streetNumber,
          streetName,
          areaName,
          city: t.city || '',
          state: t.state || '',
          pincode: t.pincode || '',
          plan: savedPlan || 'Starter',
          status: mapStatus(t.status),
          createdAt: getDeterministicDate(t.tenantId, t.email || ''),
        }
      })
      setRestaurants(mapped)
    } catch (err: any) {
      setFetchError(err.message || 'Failed to load restaurants')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchRestaurants() }, [])

  /* Filtered list */
  const filtered = restaurants.filter(r => {
    const q = search.toLowerCase()
    const matchSearch = !q || r.name.toLowerCase().includes(q) || r.ownerName.toLowerCase().includes(q) || r.city.toLowerCase().includes(q)
    const matchStatus = filterStatus === 'All' || r.status === filterStatus
    const matchPlan = filterPlan === 'All' || r.plan === filterPlan
    return matchSearch && matchStatus && matchPlan
  })

  /* CRUD */
  const openAdd = () => { setEditing(null); setDrawerOpen(true) }
  const openEdit = (r: Restaurant) => { setEditing(r); setDrawerOpen(true) }
  const closeDrawer = () => setDrawerOpen(false)

  const handleSave = async (form: typeof EMPTY_FORM) => {
    try {
      let statusEnum = 'PENDING';
      if (form.status === 'Active') statusEnum = 'ACTIVE';
      if (form.status === 'Inactive') statusEnum = 'SUSPENDED';

      const addressStr = [form.streetNumber, form.streetName, form.areaName].filter(Boolean).join(', ');

      const payload = {
        restaurantName: form.name,
        email: form.email,
        phone: form.phone,
        gstNumber: form.gstNumber,
        fssaiNumber: form.fssaiNumber,
        address: addressStr,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        status: statusEnum,
        selectedSubscriptionId: null
      };

      if (editing) {
        await restaurantService.updateRestaurant(Number(editing.id), payload);
      } else {
        await restaurantService.addRestaurant(payload);
        localStorage.setItem('tenant_created_' + form.email, new Date().toISOString());
      }

      localStorage.setItem('tenant_plan_' + form.email, form.plan);
      setDrawerOpen(false);
      await fetchRestaurants();
    } catch (error: any) {
      console.error('Failed to save restaurant:', error);
      alert('Failed to save restaurant: ' + (error.message || error));
    }
  }

  const handleDelete = async () => {
    if (toDelete) {
      try {
        await restaurantService.deleteRestaurant(Number(toDelete.id));
        localStorage.removeItem('tenant_plan_' + toDelete.email);
        localStorage.removeItem('tenant_created_' + toDelete.email);
        setToDelete(null);
        await fetchRestaurants();
      } catch (error: any) {
        console.error('Failed to delete restaurant:', error);
        alert('Failed to delete restaurant: ' + (error.message || error));
      }
    }
  }

  /* Summary stats */
  const totalActive = restaurants.filter(r => r.status === 'Active').length
  const totalPending = restaurants.filter(r => r.status === 'Pending').length

  return (
    <div className="sa-page" style={{ gap: 22 }}>

      {/* Page header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div className="sa-page__header" style={{ gap: 4 }}>
          <h1 className="sa-page__title">Restaurants</h1>
          <p className="sa-page__sub">Manage all tenant restaurants from one place.</p>
        </div>
      </div>

      {/* Summary mini-cards */}
<div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', width: '100%' }}>

  {/* Total card */}
  <div style={{
    padding: '24px 36px', background: 'var(--sa-surface)',
    border: '1px solid var(--sa-border)', borderRadius: 14,
    boxShadow: 'var(--sa-shadow-sm)',
    display: 'flex', flexDirection: 'column', gap: 4, minWidth: 220, flex: 1,
  }}>
    <span style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase', color: 'var(--sa-text-muted)' }}>Total</span>
    <span style={{ fontSize: '40px', fontWeight: 800, color: 'var(--sa-accent)', letterSpacing: '-0.3px', lineHeight: 1 }}>{restaurants.length}</span>
    <div style={{ marginTop: 12, borderTop: '1px solid var(--sa-border)', paddingTop: 12 }}>
      <button onClick={openAdd} className="sa-login__submit" style={{
        margin: 0, padding: '10px 18px', borderRadius: 10,
        fontSize: 13, width: '100%', justifyContent: 'center',
        display: 'flex', alignItems: 'center', gap: 6,
      }}>
        <IconPlus /> Add Restaurant
      </button>
    </div>
  </div>

  {/* Active card */}
  <div style={{
    padding: '24px 36px', background: 'var(--sa-surface)',
    border: '1px solid var(--sa-border)', borderRadius: 14,
    boxShadow: 'var(--sa-shadow-sm)',
    display: 'flex', flexDirection: 'column', gap: 4, minWidth: 180, flex: 1,
  }}>
    <span style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase', color: 'var(--sa-text-muted)' }}>Active</span>
    <span style={{ fontSize: '40px', fontWeight: 800, color: 'var(--sa-success)', letterSpacing: '-0.3px', lineHeight: 1 }}>{totalActive}</span>
  </div>

  {/* Pending card */}
  <div style={{
    padding: '24px 36px', background: 'var(--sa-surface)',
    border: '1px solid var(--sa-border)', borderRadius: 14,
    boxShadow: 'var(--sa-shadow-sm)',
    display: 'flex', flexDirection: 'column', gap: 4, minWidth: 180, flex: 1,
  }}>
    <span style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase', color: 'var(--sa-text-muted)' }}>Pending</span>
    <span style={{ fontSize: '40px', fontWeight: 800, color: 'var(--sa-warning)', letterSpacing: '-0.3px', lineHeight: 1 }}>{totalPending}</span>
  </div>

</div>

      {/* Filters bar */}
      <div style={{
        display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center',
        padding: '14px 18px',
        background: 'var(--sa-surface)', border: '1px solid var(--sa-border)',
        borderRadius: 14, boxShadow: 'var(--sa-shadow-sm)',
      }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 200px', minWidth: 180 }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--sa-text-dim)', display: 'flex' }}>
            <IconSearch />
          </span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, owner, city…"
            style={{
              width: '100%', padding: '9px 12px 9px 38px',
              background: 'var(--sa-bg-soft)', border: '1.5px solid var(--sa-border)',
              borderRadius: 10, fontSize: 13, fontFamily: 'inherit',
              color: 'var(--sa-text)', outline: 'none',
            }}
          />
        </div>

        {/* Status filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          <IconFilter />
          <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--sa-text-muted)' }}>Status</span>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value as Status | 'All')}
            style={{
              padding: '7px 10px', background: 'var(--sa-bg-soft)',
              border: '1.5px solid var(--sa-border)', borderRadius: 9,
              fontSize: 13, fontFamily: 'inherit', color: 'var(--sa-text)',
              cursor: 'pointer', outline: 'none',
            }}
          >
            <option>All</option>
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>

        {/* Plan filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--sa-text-muted)' }}>Plan</span>
          <select
            value={filterPlan}
            onChange={e => setFilterPlan(e.target.value as Plan | 'All')}
            style={{
              padding: '7px 10px', background: 'var(--sa-bg-soft)',
              border: '1.5px solid var(--sa-border)', borderRadius: 9,
              fontSize: 13, fontFamily: 'inherit', color: 'var(--sa-text)',
              cursor: 'pointer', outline: 'none',
            }}
          >
            <option>All</option>
            {PLANS.map(p => <option key={p}>{p}</option>)}
          </select>
        </div>

        {/* Result count */}
        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--sa-text-dim)', marginLeft: 'auto' }}>
          {filtered.length} of {restaurants.length} restaurants
        </span>
      </div>

      {/* Table / list panel */}
      <div className="sa-dash__panel" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '60px 24px', textAlign: 'center' }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              border: '3px solid var(--sa-border)',
              borderTopColor: 'var(--sa-accent)',
              animation: 'spin 0.8s linear infinite',
              margin: '0 auto 12px',
            }} />
            <p style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: 'var(--sa-text-muted)' }}>
              Loading restaurants…
            </p>
            <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
          </div>
        ) : fetchError ? (
          <div style={{ padding: '40px 24px', textAlign: 'center' }}>
            <p style={{ margin: '0 0 12px', fontSize: '15px', fontWeight: 700, color: 'var(--sa-danger)' }}>
              Failed to load restaurants
            </p>
            <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--sa-text-muted)' }}>{fetchError}</p>
            <button onClick={fetchRestaurants} style={{
              padding: '8px 20px', borderRadius: 9, cursor: 'pointer',
              background: 'var(--sa-accent)', color: '#fff', border: 'none',
              fontWeight: 700, fontSize: '13px', fontFamily: 'inherit',
            }}>Retry</button>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '60px 24px', textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: 'var(--sa-text-muted)' }}>
              No restaurants match your search.
            </p>
          </div>
        ) : (
          <>
            {/* Table header */}
            <div style={{
              display: 'grid',
             gridTemplateColumns: '2fr 1.2fr 1.1fr 1.1fr 0.9fr 0.9fr 60px',
              gap: '12px',
              padding: '12px 20px',
              borderBottom: '1px solid var(--sa-border)',
              background: 'var(--sa-bg-soft)',
            }}>
              {['Restaurant', 'Owner', 'GST / FSSAI', 'City · Contact', 'Plan / Status', 'Timeline', 'Actions'].map(h => (
                <span key={h} style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase', color: 'var(--sa-text-muted)' }}>{h}</span>
              ))}
            </div>

            {/* Rows */}
            {filtered.map((r, idx) => (
              <div
                key={r.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1.2fr 1.1fr 1.1fr 0.9fr 0.9fr 60px',
                  gap: '12px',
                  padding: '14px 20px',
                  alignItems: 'center',
                  borderBottom: idx < filtered.length - 1 ? '1px solid var(--sa-border)' : 'none',
                  transition: 'background 0.15s ease',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--sa-bg-soft)')}
                onMouseLeave={e => (e.currentTarget.style.background = '')}
              >
                {/* Name + initials */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                  <div className={`sa-dash__avatar sa-dash__avatar--${r.avatarVariant}`} style={{ flexShrink: 0, fontSize: '11px' }}>
                    {r.initials}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--sa-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--sa-text-muted)' }}>{r.email}</div>
                  </div>
                </div>

                {/* Owner */}
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--sa-text)' }}>{r.ownerName}</div>

                {/* GST / FSSAI */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <div style={{ fontSize: '11px', fontFamily: 'monospace', color: 'var(--sa-text)', letterSpacing: '0.3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.gstNumber}</div>
                  <div style={{ fontSize: '11px', fontFamily: 'monospace', color: 'var(--sa-text-muted)', letterSpacing: '0.3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.fssaiNumber}</div>
                </div>

                {/* City / phone */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--sa-text)' }}>{r.city || '—'}</div>
                  <div style={{ fontSize: '12px', color: 'var(--sa-text-muted)' }}>{r.phone || '—'}</div>
                </div>

                {/* Plan / Status */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <PlanPill plan={r.plan} />
                  <StatusPill status={r.status} />
                </div>

                {/* Timeline */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--sa-text)' }}>
                    {r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--sa-text-muted)' }}>Added</div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                  <button
                    onClick={() => openEdit(r)}
                    title="Edit"
                    style={{
                      width: 34, height: 34, borderRadius: 9,
                      background: 'var(--sa-accent-tint)', border: '1px solid transparent',
                      color: 'var(--sa-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer', transition: 'background 0.15s ease',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--sa-accent-light)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'var(--sa-accent-tint)')}
                  >
                    <IconEdit />
                  </button>
                  <button
                    onClick={() => setToDelete(r)}
                    title="Delete"
                    style={{
                      width: 34, height: 34, borderRadius: 9,
                      background: 'rgba(220,38,38,0.08)', border: '1px solid transparent',
                      color: 'var(--sa-danger)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer', transition: 'background 0.15s ease',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(220,38,38,0.15)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'rgba(220,38,38,0.08)')}
                  >
                    <IconTrash />
                  </button>
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Drawer */}
      <Drawer open={drawerOpen} editing={editing} onClose={closeDrawer} onSave={handleSave} />

      {/* Delete modal */}
      <DeleteModal restaurant={toDelete} onConfirm={handleDelete} onCancel={() => setToDelete(null)} />
    </div>
  )
}

export default Restaurants
