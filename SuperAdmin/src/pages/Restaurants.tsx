import React, { useState, useEffect } from 'react'

/* ─────────────────────────────────────────────
   Types
───────────────────────────────────────────── */
type Plan = 'Starter' | 'Standard' | 'Pro'
type Status = 'Active' | 'Pending' | 'Inactive'
type AvatarVariant = 'a' | 'b' | 'c' | 'd'

interface Restaurant {
  id: string
  initials: string
  avatarVariant: AvatarVariant
  name: string
  ownerName: string
  gstNumber: string
  fssaiNumber: string
  phone: string
  email: string
  address: string
  city: string
  plan: Plan
  status: Status
}

interface FormState {
  name: string
  ownerName: string
  gstNumber: string
  fssaiNumber: string
  phone: string
  email: string
  address: string
  city: string
  plan: Plan
  status: Status
}

type FormErrors = Partial<Record<keyof FormState, string>>

/* ─────────────────────────────────────────────
   Seed data
───────────────────────────────────────────── */
const SEED: Restaurant[] = [
  {
    id: '1', initials: 'BB', avatarVariant: 'a',
    name: 'Blue Basil Bistro', ownerName: 'James Carter',
    gstNumber: '29AABCU9603R1ZX', fssaiNumber: '10020042000015',
    phone: '+1 212-555-0193', email: 'james@bluebasil.com',
    address: '142 W 34th St', city: 'New York', plan: 'Pro', status: 'Active',
  },
  {
    id: '2', initials: 'OF', avatarVariant: 'b',
    name: 'Olive & Fig', ownerName: 'Priya Nair',
    gstNumber: '33AAACM2548E1Z5', fssaiNumber: '10220042000082',
    phone: '+1 512-555-0174', email: 'priya@oliveandfig.com',
    address: '600 Congress Ave', city: 'Austin', plan: 'Standard', status: 'Pending',
  },
  {
    id: '3', initials: 'SS', avatarVariant: 'c',
    name: 'Saffron Street', ownerName: 'Ravi Menon',
    gstNumber: '27AAACR5055K1Z5', fssaiNumber: '11519999000443',
    phone: '+1 415-555-0101', email: 'ravi@saffronstreet.com',
    address: '1 Market St', city: 'San Francisco', plan: 'Pro', status: 'Active',
  },
  {
    id: '4', initials: 'NN', avatarVariant: 'd',
    name: 'Noodle Nest', ownerName: 'Lin Wei',
    gstNumber: '09AAACL3456P1ZN', fssaiNumber: '10620022000391',
    phone: '+1 312-555-0189', email: 'lin@noodlenest.com',
    address: '233 S Wacker Dr', city: 'Chicago', plan: 'Starter', status: 'Inactive',
  },
]

/* ─────────────────────────────────────────────
   Constants & helpers
───────────────────────────────────────────── */
const PLANS: Plan[] = ['Starter', 'Standard', 'Pro']
const STATUSES: Status[] = ['Active', 'Pending', 'Inactive']
const AVATAR_VARIANTS: AvatarVariant[] = ['a', 'b', 'c', 'd']

const EMPTY_FORM: FormState = {
  name: '', ownerName: '', gstNumber: '', fssaiNumber: '',
  phone: '', email: '', address: '', city: '', plan: 'Starter', status: 'Pending',
}

function getInitials(name: string): string {
  return name.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2)
}

function nextVariant(existing: Restaurant[]): AvatarVariant {
  return AVATAR_VARIANTS[existing.length % 4]
}

function uid(): string {
  return Math.random().toString(36).slice(2, 9)
}

/* ─────────────────────────────────────────────
   Icons
───────────────────────────────────────────── */
const IconPlus: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
)
const IconSearch: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
)
const IconEdit: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
)
const IconTrash: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" /><path d="M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
)
const IconClose: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)
const IconChevronRight: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
)
const IconFilter: React.FC = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
)

/* ─────────────────────────────────────────────
   Small components
───────────────────────────────────────────── */
const StatusPill: React.FC<{ status: Status }> = ({ status }) => {
  const cls =
    status === 'Active' ? 'sa-dash__pill sa-dash__pill--active'
    : status === 'Pending' ? 'sa-dash__pill sa-dash__pill--pending'
    : 'sa-dash__pill sa-dash__pill--inactive'
  return <span className={cls}>{status}</span>
}

const PlanPill: React.FC<{ plan: Plan }> = ({ plan }) => {
  const bg =
    plan === 'Pro' ? { background: 'rgba(15,107,220,0.13)', color: 'var(--sa-accent-strong)' }
    : plan === 'Standard' ? { background: 'rgba(217,119,6,0.12)', color: 'var(--sa-warning)' }
    : { background: 'rgba(100,116,139,0.15)', color: 'var(--sa-text-muted)' }
  return (
    <span style={{ ...bg, padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.4px', textTransform: 'uppercase' }}>
      {plan}
    </span>
  )
}

const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p style={{ margin: 0, fontSize: '10px', fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--sa-text-muted)', paddingBottom: '8px', borderBottom: '1px solid var(--sa-border)' }}>
    {children}
  </p>
)

interface FieldProps {
  label: string
  error?: string
  required?: boolean
  children: React.ReactNode
}
const Field: React.FC<FieldProps> = ({ label, error, required, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
    <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--sa-text)' }}>
      {label}{required && <span style={{ color: 'var(--sa-danger)', marginLeft: 2 }}>*</span>}
    </label>
    {children}
    {error && <span style={{ fontSize: '12px', color: 'var(--sa-danger)', fontWeight: 600 }}>{error}</span>}
  </div>
)

/* ─────────────────────────────────────────────
   Drawer
───────────────────────────────────────────── */
interface DrawerProps {
  open: boolean
  editing: Restaurant | null
  onClose: () => void
  onSave: (data: FormState) => void
}

const Drawer: React.FC<DrawerProps> = ({ open, editing, onClose, onSave }) => {
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})

  useEffect(() => {
    if (open) {
      setForm(editing ? {
        name: editing.name, ownerName: editing.ownerName,
        gstNumber: editing.gstNumber, fssaiNumber: editing.fssaiNumber,
        phone: editing.phone, email: editing.email,
        address: editing.address, city: editing.city,
        plan: editing.plan, status: editing.status,
      } : EMPTY_FORM)
      setErrors({})
    }
  }, [open, editing])

  const setField = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev: FormState) => ({ ...prev, [k]: e.target.value }))
    setErrors((prev: FormErrors) => ({ ...prev, [k]: undefined }))
  }

  const validate = (): FormErrors => {
    const e: FormErrors = {}
    if (!form.name.trim()) e.name = 'Restaurant name is required'
    if (!form.ownerName.trim()) e.ownerName = 'Owner name is required'
    if (!form.gstNumber.trim()) e.gstNumber = 'GST number is required'
    if (!form.fssaiNumber.trim()) e.fssaiNumber = 'FSSAI number is required'
    if (!form.email.trim()) e.email = 'Email is required'
    return e
  }

  const handleSubmit = () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    onSave(form)
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '12px 14px',
    background: 'var(--sa-bg-soft)', border: '1.5px solid var(--sa-border)',
    borderRadius: '11px', color: 'var(--sa-text)', fontSize: '14px',
    fontFamily: 'inherit', outline: 'none',
  }

  return (
    <>
      <div onClick={onClose} style={{
        position: 'fixed', inset: 0, zIndex: 40,
        background: 'rgba(7,33,65,0.32)', backdropFilter: 'blur(2px)',
        opacity: open ? 1 : 0, pointerEvents: open ? 'auto' : 'none',
        transition: 'opacity 0.25s ease',
      }} />

      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0, zIndex: 50,
        width: '440px', maxWidth: '100vw',
        background: 'var(--sa-surface)', borderLeft: '1px solid var(--sa-border)',
        boxShadow: 'var(--sa-shadow-lg)', display: 'flex', flexDirection: 'column',
        transform: open ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.28s cubic-bezier(0.4,0,0.2,1)', overflowY: 'auto',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '20px 24px', borderBottom: '1px solid var(--sa-border)',
          position: 'sticky', top: 0, background: 'var(--sa-surface)', zIndex: 1,
        }}>
          <div>
            <p style={{ margin: '0 0 3px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.8px', textTransform: 'uppercase', color: 'var(--sa-text-muted)' }}>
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
        <div style={{ flex: 1, padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <SectionLabel>Restaurant Info</SectionLabel>
          <Field label="Restaurant Name" error={errors.name} required>
            <input style={inputStyle} placeholder="e.g. Blue Basil Bistro" value={form.name} onChange={setField('name')} />
          </Field>
          <Field label="Owner Name" error={errors.ownerName} required>
            <input style={inputStyle} placeholder="e.g. James Carter" value={form.ownerName} onChange={setField('ownerName')} />
          </Field>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <Field label="Plan">
              <select style={{ ...inputStyle, cursor: 'pointer' }} value={form.plan} onChange={setField('plan')}>
                {PLANS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </Field>
            <Field label="Status">
              <select style={{ ...inputStyle, cursor: 'pointer' }} value={form.status} onChange={setField('status')}>
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
          </div>

          <SectionLabel>Legal &amp; Compliance</SectionLabel>
          <Field label="GST Number" error={errors.gstNumber} required>
            <input style={{ ...inputStyle, fontFamily: 'monospace', letterSpacing: '0.5px' }} placeholder="e.g. 29AABCU9603R1ZX" value={form.gstNumber} onChange={setField('gstNumber')} />
          </Field>
          <Field label="FSSAI License Number" error={errors.fssaiNumber} required>
            <input style={{ ...inputStyle, fontFamily: 'monospace', letterSpacing: '0.5px' }} placeholder="e.g. 10020042000015" value={form.fssaiNumber} onChange={setField('fssaiNumber')} />
          </Field>

          <SectionLabel>Contact Details</SectionLabel>
          <Field label="Email" error={errors.email} required>
            <input style={inputStyle} type="email" placeholder="e.g. owner@restaurant.com" value={form.email} onChange={setField('email')} />
          </Field>
          <Field label="Phone">
            <input style={inputStyle} type="tel" placeholder="e.g. +1 212-555-0193" value={form.phone} onChange={setField('phone')} />
          </Field>
          <Field label="Address">
            <input style={inputStyle} placeholder="e.g. 142 W 34th St" value={form.address} onChange={setField('address')} />
          </Field>
          <Field label="City">
            <input style={inputStyle} placeholder="e.g. New York" value={form.city} onChange={setField('city')} />
          </Field>
        </div>

        {/* Footer */}
        <div style={{
          padding: '16px 24px', borderTop: '1px solid var(--sa-border)',
          background: 'var(--sa-surface)', position: 'sticky', bottom: 0,
          display: 'flex', gap: '10px',
        }}>
          <button onClick={onClose} style={{
            flex: 1, padding: '12px', borderRadius: '10px',
            background: 'var(--sa-bg-soft)', border: '1px solid var(--sa-border)',
            color: 'var(--sa-text)', fontWeight: 700, fontSize: '14px',
            cursor: 'pointer', fontFamily: 'inherit',
          }}>
            Cancel
          </button>
          <button onClick={handleSubmit} style={{
            flex: 2, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            padding: '12px 18px', borderRadius: '10px',
            background: 'linear-gradient(160deg, #2563eb, #0a4f9d)',
            border: 'none', color: '#fff', fontWeight: 700, fontSize: '14px',
            cursor: 'pointer', fontFamily: 'inherit',
            boxShadow: '0 8px 20px rgba(37,99,235,0.28)',
          }}>
            {editing ? 'Save Changes' : 'Add Restaurant'}
            <IconChevronRight />
          </button>
        </div>
      </div>
    </>
  )
}

/* ─────────────────────────────────────────────
   Delete modal
───────────────────────────────────────────── */
interface DeleteModalProps {
  restaurant: Restaurant | null
  onConfirm: () => void
  onCancel: () => void
}

const DeleteModal: React.FC<DeleteModalProps> = ({ restaurant, onConfirm, onCancel }) => {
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
          display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16,
        }}>
          <IconTrash />
        </div>
        <h3 style={{ margin: '0 0 8px', fontSize: '17px', fontWeight: 800, color: 'var(--sa-text)' }}>Delete Restaurant?</h3>
        <p style={{ margin: '0 0 24px', fontSize: '14px', color: 'var(--sa-text-muted)', lineHeight: 1.5 }}>
          This will permanently remove{' '}
          <strong style={{ color: 'var(--sa-text)' }}>{restaurant.name}</strong>{' '}
          and all its data. This action cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={onCancel} style={{
            flex: 1, padding: '11px', borderRadius: 10,
            background: 'var(--sa-bg-soft)', border: '1px solid var(--sa-border)',
            fontWeight: 700, fontSize: '14px', cursor: 'pointer',
            fontFamily: 'inherit', color: 'var(--sa-text)',
          }}>Cancel</button>
          <button onClick={onConfirm} style={{
            flex: 1, padding: '11px', borderRadius: 10,
            background: 'var(--sa-danger)', border: 'none', color: '#fff',
            fontWeight: 700, fontSize: '14px', cursor: 'pointer', fontFamily: 'inherit',
          }}>Yes, Delete</button>
        </div>
      </div>
    </>
  )
}

/* ─────────────────────────────────────────────
   Main page
───────────────────────────────────────────── */
const Restaurants: React.FC = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>(SEED)
  const [search, setSearch] = useState<string>('')
  const [filterStatus, setFilterStatus] = useState<Status | 'All'>('All')
  const [filterPlan, setFilterPlan] = useState<Plan | 'All'>('All')
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false)
  const [editing, setEditing] = useState<Restaurant | null>(null)
  const [toDelete, setToDelete] = useState<Restaurant | null>(null)

  const filtered = restaurants.filter((r: Restaurant) => {
    const q = search.toLowerCase()
    const matchSearch = !q || r.name.toLowerCase().includes(q) || r.ownerName.toLowerCase().includes(q) || r.city.toLowerCase().includes(q)
    const matchStatus = filterStatus === 'All' || r.status === filterStatus
    const matchPlan = filterPlan === 'All' || r.plan === filterPlan
    return matchSearch && matchStatus && matchPlan
  })

  const openAdd = () => { setEditing(null); setDrawerOpen(true) }
  const openEdit = (r: Restaurant) => { setEditing(r); setDrawerOpen(true) }
  const closeDrawer = () => setDrawerOpen(false)

  const handleSave = (form: FormState) => {
    if (editing) {
      setRestaurants((rs: Restaurant[]) =>
        rs.map((r: Restaurant) => r.id === editing.id ? { ...r, ...form, initials: getInitials(form.name) } : r)
      )
    } else {
      const next: Restaurant = { id: uid(), initials: getInitials(form.name), avatarVariant: nextVariant(restaurants), ...form }
      setRestaurants((rs: Restaurant[]) => [next, ...rs])
    }
    setDrawerOpen(false)
  }

  const handleDelete = () => {
    if (toDelete) setRestaurants((rs: Restaurant[]) => rs.filter((r: Restaurant) => r.id !== toDelete.id))
    setToDelete(null)
  }

  const totalActive = restaurants.filter((r: Restaurant) => r.status === 'Active').length
  const totalPending = restaurants.filter((r: Restaurant) => r.status === 'Pending').length

  const iconBtnBase: React.CSSProperties = {
    width: 34, height: 34, borderRadius: 9, border: '1px solid transparent',
    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
  }

  const filterSelectStyle: React.CSSProperties = {
    padding: '7px 10px', background: 'var(--sa-bg-soft)',
    border: '1.5px solid var(--sa-border)', borderRadius: 9,
    fontSize: 13, fontFamily: 'inherit', color: 'var(--sa-text)',
    cursor: 'pointer', outline: 'none',
  }

  return (
    <div className="sa-page" style={{ gap: 22 }}>

      {/* Page header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div className="sa-page__header" style={{ gap: 4 }}>
          <h1 className="sa-page__title">Restaurants</h1>
          <p className="sa-page__sub">Manage all tenant restaurants from one place.</p>
        </div>
        <button onClick={openAdd} style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          padding: '10px 18px', borderRadius: '11px',
          background: 'linear-gradient(160deg, #2563eb, #0a4f9d)',
          border: 'none', color: '#fff', fontWeight: 700, fontSize: '13px',
          cursor: 'pointer', fontFamily: 'inherit',
          boxShadow: '0 8px 20px rgba(37,99,235,0.28)',
        }}>
          <IconPlus /> Add Restaurant
        </button>
      </div>

      {/* Summary cards */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {([ 
          { label: 'Total', value: restaurants.length, color: 'var(--sa-accent)' },
          { label: 'Active', value: totalActive, color: 'var(--sa-success)' },
          { label: 'Pending', value: totalPending, color: 'var(--sa-warning)' },
        ] as Array<{ label: string; value: number; color: string }>).map(({ label, value, color }) => (
          <div key={label} style={{
            padding: '12px 20px', background: 'var(--sa-surface)',
            border: '1px solid var(--sa-border)', borderRadius: 12,
            boxShadow: 'var(--sa-shadow-sm)', display: 'flex', flexDirection: 'column', gap: 2, minWidth: 90,
          }}>
            <span style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase', color: 'var(--sa-text-muted)' }}>{label}</span>
            <span style={{ fontSize: '24px', fontWeight: 800, color, letterSpacing: '-0.3px' }}>{value}</span>
          </div>
        ))}
      </div>

      {/* Filter bar */}
      <div style={{
        display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center',
        padding: '14px 18px', background: 'var(--sa-surface)',
        border: '1px solid var(--sa-border)', borderRadius: 14, boxShadow: 'var(--sa-shadow-sm)',
      }}>
        <div style={{ position: 'relative', flex: '1 1 200px', minWidth: 180 }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--sa-text-dim)', display: 'flex' }}>
            <IconSearch />
          </span>
          <input
            value={search}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
            placeholder="Search by name, owner, city…"
            style={{
              width: '100%', padding: '9px 12px 9px 38px',
              background: 'var(--sa-bg-soft)', border: '1.5px solid var(--sa-border)',
              borderRadius: 10, fontSize: 13, fontFamily: 'inherit',
              color: 'var(--sa-text)', outline: 'none',
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <IconFilter />
          <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--sa-text-muted)' }}>Status</span>
          <select value={filterStatus} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterStatus(e.target.value as Status | 'All')} style={filterSelectStyle}>
            <option value="All">All</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--sa-text-muted)' }}>Plan</span>
          <select value={filterPlan} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterPlan(e.target.value as Plan | 'All')} style={filterSelectStyle}>
            <option value="All">All</option>
            {PLANS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--sa-text-dim)', marginLeft: 'auto' }}>
          {filtered.length} of {restaurants.length} restaurants
        </span>
      </div>

      {/* Table */}
      <div className="sa-dash__panel" style={{ padding: 0, overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '60px 24px', textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: 'var(--sa-text-muted)' }}>
              No restaurants match your search.
            </p>
          </div>
        ) : (
          <>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '2.5fr 1.4fr 1.2fr 1.2fr 1fr 96px',
              gap: '12px', padding: '12px 20px',
              borderBottom: '1px solid var(--sa-border)',
              background: 'var(--sa-bg-soft)',
            }}>
              {['Restaurant', 'Owner', 'GST / FSSAI', 'City · Contact', 'Plan / Status', 'Actions'].map((h) => (
                <span key={h} style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase', color: 'var(--sa-text-muted)' }}>
                  {h}
                </span>
              ))}
            </div>

            {filtered.map((r: Restaurant, idx: number) => (
              <div
                key={r.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2.5fr 1.4fr 1.2fr 1.2fr 1fr 96px',
                  gap: '12px', padding: '14px 20px', alignItems: 'center',
                  borderBottom: idx < filtered.length - 1 ? '1px solid var(--sa-border)' : 'none',
                  transition: 'background 0.15s ease',
                }}
                onMouseEnter={(e: React.MouseEvent<HTMLDivElement>) => { e.currentTarget.style.background = 'var(--sa-bg-soft)' }}
                onMouseLeave={(e: React.MouseEvent<HTMLDivElement>) => { e.currentTarget.style.background = '' }}
              >
                {/* Restaurant */}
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
                  <div style={{ fontSize: '11px', fontFamily: 'monospace', color: 'var(--sa-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.gstNumber}</div>
                  <div style={{ fontSize: '11px', fontFamily: 'monospace', color: 'var(--sa-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.fssaiNumber}</div>
                </div>

                {/* City / Phone */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--sa-text)' }}>{r.city || '—'}</div>
                  <div style={{ fontSize: '12px', color: 'var(--sa-text-muted)' }}>{r.phone || '—'}</div>
                </div>

                {/* Plan / Status */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <PlanPill plan={r.plan} />
                  <StatusPill status={r.status} />
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                  <button
                    onClick={() => openEdit(r)}
                    title="Edit"
                    style={{ ...iconBtnBase, background: 'var(--sa-accent-tint)', color: 'var(--sa-accent)' }}
                    onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.style.background = 'var(--sa-accent-light)' }}
                    onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.style.background = 'var(--sa-accent-tint)' }}
                  >
                    <IconEdit />
                  </button>
                  <button
                    onClick={() => setToDelete(r)}
                    title="Delete"
                    style={{ ...iconBtnBase, background: 'rgba(220,38,38,0.08)', color: 'var(--sa-danger)' }}
                    onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.style.background = 'rgba(220,38,38,0.16)' }}
                    onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.style.background = 'rgba(220,38,38,0.08)' }}
                  >
                    <IconTrash />
                  </button>
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      <Drawer open={drawerOpen} editing={editing} onClose={closeDrawer} onSave={handleSave} />
      <DeleteModal restaurant={toDelete} onConfirm={handleDelete} onCancel={() => setToDelete(null)} />
    </div>
  )
}

export default Restaurants
