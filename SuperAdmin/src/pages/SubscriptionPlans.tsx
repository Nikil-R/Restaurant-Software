import React, { useState } from 'react'
import { usePlans, plansStore } from '../state/plansStore'

/* ─────────────────────────────────────────────
   Types
───────────────────────────────────────────── */
type PlanId = string
type PlanStatus = 'Active' | 'Cancelled' | 'Trial'
type AvatarVariant = 'a' | 'b' | 'c' | 'd'

type DurationUnit = 'days' | 'weeks' | 'months' | 'years'

interface Plan {
  id: PlanId
  name: string
  price: number
  tagline: string
  features: { label: string; included: boolean }[]
  subscribers: number
  popular?: boolean
  active?: boolean
  durationValue?: number
  durationUnit?: DurationUnit
}

interface Subscriber {
  id: string
  restaurantName: string
  initials: string
  avatarVariant: AvatarVariant
  ownerName: string
  plan: PlanId
  startDate: string
  renewalDate: string
  status: PlanStatus
}

const SUBSCRIBERS: Subscriber[] = [
  { id: '1', restaurantName: 'Blue Basil Bistro', initials: 'BB', avatarVariant: 'a', ownerName: 'James Carter',  plan: 'pro',      startDate: '2025-11-12', renewalDate: '2026-05-30', status: 'Active' },
  { id: '2', restaurantName: 'Olive & Fig',       initials: 'OF', avatarVariant: 'b', ownerName: 'Priya Nair',    plan: 'standard', startDate: '2026-01-05', renewalDate: '2026-06-05', status: 'Active' },
  { id: '3', restaurantName: 'Saffron Street',    initials: 'SS', avatarVariant: 'c', ownerName: 'Ravi Menon',    plan: 'pro',      startDate: '2025-09-22', renewalDate: '2026-05-29', status: 'Active' },
  { id: '4', restaurantName: 'Noodle Nest',       initials: 'NN', avatarVariant: 'd', ownerName: 'Lin Wei',       plan: 'starter',  startDate: '2026-02-18', renewalDate: '2026-05-20', status: 'Trial' },
  { id: '5', restaurantName: 'Spice Garden',      initials: 'SG', avatarVariant: 'a', ownerName: 'Anjali Rao',    plan: 'standard', startDate: '2025-12-01', renewalDate: '2026-06-05', status: 'Active' },
  { id: '6', restaurantName: 'The Fork Tales',    initials: 'TF', avatarVariant: 'b', ownerName: 'Samuel Obi',    plan: 'pro',      startDate: '2025-08-10', renewalDate: '2026-05-15', status: 'Cancelled' },
  { id: '7', restaurantName: 'Curry Craft',       initials: 'CC', avatarVariant: 'c', ownerName: 'Meera Pillai',  plan: 'starter',  startDate: '2026-03-01', renewalDate: '2026-06-01', status: 'Active' },
  { id: '8', restaurantName: 'Pepper House',      initials: 'PH', avatarVariant: 'd', ownerName: 'David Tan',     plan: 'standard', startDate: '2025-10-25', renewalDate: '2026-05-25', status: 'Active' },
  { id: '9', restaurantName: 'Tandoor Bros',      initials: 'TB', avatarVariant: 'a', ownerName: 'Arun Singh',    plan: 'pro',      startDate: '2026-01-20', renewalDate: '2026-06-10', status: 'Active' },
  { id: '10', restaurantName: 'Wok & Roll',       initials: 'WR', avatarVariant: 'b', ownerName: 'Chen Li',       plan: 'standard', startDate: '2025-11-30', renewalDate: '2026-05-28', status: 'Active' },
]

/* ─────────────────────────────────────────────
   Helpers
───────────────────────────────────────────── */
const formatAmount = (n: number) => '₹' + n.toLocaleString('en-IN')
const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

/* ─────────────────────────────────────────────
   Icons
───────────────────────────────────────────── */
const IconCheck: React.FC<{ muted?: boolean }> = ({ muted }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke={muted ? 'var(--sa-text-dim)' : 'var(--sa-success-strong)'}
    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
)
const IconMinus: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--sa-text-dim)" strokeWidth="2.5" strokeLinecap="round">
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
)
const IconStar: React.FC = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
)
const IconLayers: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" />
  </svg>
)
const IconUsers: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
)
const IconTrending: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" /><polyline points="16 7 22 7 22 13" />
  </svg>
)
const IconCrown: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 18h20l-2-11-5 4-5-7-5 7-5-4 2 11z" />
  </svg>
)

/* ─────────────────────────────────────────────
   Status pill (same vocabulary as Payments)
───────────────────────────────────────────── */
const StatusPill: React.FC<{ status: PlanStatus }> = ({ status }) => {
  const styles: Record<PlanStatus, React.CSSProperties> = {
    Active:    { background: 'rgba(16,185,129,0.14)', color: 'var(--sa-success-strong)' },
    Trial:     { background: 'rgba(217,119,6,0.14)',  color: 'var(--sa-warning)' },
    Cancelled: { background: 'rgba(220,38,38,0.14)',  color: 'var(--sa-danger)' },
  }
  return (
    <span style={{
      ...styles[status],
      padding: '4px 10px', borderRadius: 999,
      fontSize: 11, fontWeight: 800, letterSpacing: '0.4px', textTransform: 'uppercase',
    }}>{status}</span>
  )
}

/* ─────────────────────────────────────────────
   Plan Card
───────────────────────────────────────────── */
const PlanCard: React.FC<{ plan: Plan; onEdit: () => void }> = ({ plan, onEdit }) => {
  const isPopular = !!plan.popular
  const isInactive = plan.active === false
  const [hovered, setHovered] = useState(false)
  const [btnHover, setBtnHover] = useState(false)

  const hoverLift = hovered ? -10 : 0
  const headerBackground = isInactive
    ? 'linear-gradient(135deg, #4b5563 0%, #6b7280 60%, #9ca3af 130%)'
    : 'linear-gradient(135deg, var(--sa-navy-800) 0%, var(--sa-navy-600) 60%, var(--sa-accent) 130%)'

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative',
        display: 'flex', flexDirection: 'column',
        background: 'var(--sa-surface)',
        border: '1px solid transparent',
        borderRadius: 'var(--sa-radius)',
        boxShadow: hovered
          ? '0 28px 60px rgba(7,33,65,0.18), 0 0 0 1px var(--sa-accent-tint)'
          : 'var(--sa-shadow-sm)',
        overflow: 'hidden',
        transform: `translateY(${hoverLift}px)`,
        transition: 'transform .25s ease, box-shadow .25s ease, border-color .2s ease',
        cursor: 'pointer',
      }}>
      {/* Card header */}
      <div style={{
        padding: '24px 24px 20px',
        background: headerBackground,
        color: '#fff',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(circle at 90% 0%, rgba(255,255,255,0.16), transparent 45%)',
          pointerEvents: 'none',
        }} />
        {isInactive ? (
          <span style={{
            position: 'absolute', top: 16, right: 16,
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '4px 10px', borderRadius: 999,
            background: 'rgba(0,0,0,0.28)',
            color: '#fff', fontSize: 10, fontWeight: 800,
            letterSpacing: '0.8px', textTransform: 'uppercase',
            zIndex: 1,
          }}>
            Inactive
          </span>
        ) : isPopular && (
          <span style={{
            position: 'absolute', top: 16, right: 16,
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '4px 10px', borderRadius: 999,
            background: 'rgba(255,255,255,0.18)',
            color: '#fff', fontSize: 10, fontWeight: 800,
            letterSpacing: '0.8px', textTransform: 'uppercase',
            zIndex: 1,
          }}>
            <IconStar /> Most Popular
          </span>
        )}

        <h3 style={{
          margin: 0, fontSize: 20, fontWeight: 800, letterSpacing: '-0.3px',
        }}>{plan.name}</h3>

        <p style={{
          margin: '4px 0 16px', fontSize: 13,
          color: 'var(--sa-text-muted)',
        }}>{plan.tagline}</p>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span style={{ fontSize: 34, fontWeight: 800, letterSpacing: '-0.8px' }}>
            {formatAmount(plan.price)}
          </span>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--sa-text-muted)' }}>
            {(() => {
              const v = plan.durationValue ?? 1
              const unit = plan.durationUnit ?? 'months'
              const singular: Record<DurationUnit, string> = { days: 'day', weeks: 'week', months: 'month', years: 'year' }
              const label = v === 1 ? singular[unit] : unit
              return v === 1 ? `/ ${label}` : `/ ${v} ${label}`
            })()}
          </span>
        </div>
      </div>

      {/* Features */}
      <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
        {plan.features.map((f) => (
          <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: 20, height: 20, borderRadius: 6,
              background: f.included ? 'rgba(16,185,129,0.12)' : 'var(--sa-bg-soft)',
            }}>
              {f.included ? <IconCheck /> : <IconMinus />}
            </span>
            <span style={{
              fontSize: 13, fontWeight: 600,
              color: f.included ? 'var(--sa-text)' : 'var(--sa-text-dim)',
            }}>{f.label}</span>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div style={{
        padding: '16px 24px 20px',
        borderTop: '1px solid var(--sa-border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
      }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--sa-text-muted)' }}>
          {plan.subscribers} {plan.subscribers === 1 ? 'subscriber' : 'subscribers'}
        </span>
        <button
          onClick={onEdit}
          onMouseEnter={() => setBtnHover(true)}
          onMouseLeave={() => setBtnHover(false)}
          style={{
            padding: '8px 16px', borderRadius: 10, fontSize: 13, fontWeight: 700,
            cursor: 'pointer', fontFamily: 'inherit',
            background: btnHover ? 'var(--sa-accent)' : 'var(--sa-surface)',
            color: btnHover ? '#fff' : 'var(--sa-text)',
            border: `1.5px solid ${btnHover ? 'var(--sa-accent)' : 'var(--sa-border)'}`,
            boxShadow: btnHover ? '0 4px 14px rgba(15,107,220,0.3)' : 'none',
            transition: 'background .18s ease, color .18s ease, border-color .18s ease, box-shadow .18s ease',
          }}>Edit Plan</button>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────
   Plan pill (compact, used in subscriber rows)
───────────────────────────────────────────── */
const PlanPill: React.FC<{ planId: PlanId; plans: Plan[] }> = ({ planId, plans }) => {
  const plan = plans.find((p) => p.id === planId)
  if (!plan) return null
  const tones: Record<string, { bg: string; color: string }> = {
    starter:  { bg: 'var(--sa-bg-soft)',     color: 'var(--sa-text-muted)' },
    standard: { bg: 'var(--sa-accent-tint)', color: 'var(--sa-accent)' },
    pro:      { bg: 'linear-gradient(135deg, var(--sa-navy-700), var(--sa-accent))', color: '#fff' },
  }
  const tone = tones[planId] || { bg: 'var(--sa-accent-tint)', color: 'var(--sa-accent)' }
  return (
    <span style={{
      display: 'inline-block',
      padding: '4px 10px', borderRadius: 999,
      background: tone.bg, color: tone.color,
      fontSize: 11, fontWeight: 800, letterSpacing: '0.4px', textTransform: 'uppercase',
    }}>{plan.name}</span>
  )
}

/* ─────────────────────────────────────────────
   Edit Plan Modal
───────────────────────────────────────────── */
const IconClose: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)
const IconPlus: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
)
const IconTrash: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" />
  </svg>
)

interface EditModalProps {
  plan: Plan | null
  mode: 'edit' | 'create'
  onClose: () => void
  onSave: (updated: Plan) => void
  onDelete: (id: PlanId) => void
}

const EditPlanModal: React.FC<EditModalProps> = ({ plan, mode, onClose, onSave, onDelete }) => {
  const [draft, setDraft] = useState<Plan | null>(plan)

  React.useEffect(() => { setDraft(plan) }, [plan])

  if (!plan || !draft) return null
  const isCreate = mode === 'create'

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 12px',
    background: 'var(--sa-surface)', border: '1.5px solid var(--sa-border)',
    borderRadius: 10, fontSize: 13, fontFamily: 'inherit',
    color: 'var(--sa-text)', outline: 'none',
  }
  const labelStyle: React.CSSProperties = {
    display: 'block', marginBottom: 6,
    fontSize: 11, fontWeight: 800, letterSpacing: '0.5px',
    textTransform: 'uppercase', color: 'var(--sa-text-muted)',
  }

  const updateFeature = (idx: number, patch: Partial<{ label: string; included: boolean }>) => {
    setDraft({
      ...draft,
      features: draft.features.map((f, i) => (i === idx ? { ...f, ...patch } : f)),
    })
  }

  const addFeature = () => {
    setDraft({ ...draft, features: [...draft.features, { label: '', included: true }] })
  }

  const removeFeature = (idx: number) => {
    setDraft({ ...draft, features: draft.features.filter((_, i) => i !== idx) })
  }

  return (
    <>
      <div onClick={onClose} style={{
        position: 'fixed', inset: 0, zIndex: 60,
        background: 'rgba(7,33,65,0.38)', backdropFilter: 'blur(3px)',
      }} />
      <div style={{
        position: 'fixed', top: '50%', left: '50%', zIndex: 70,
        transform: 'translate(-50%,-50%)',
        background: 'var(--sa-surface)', border: '1px solid var(--sa-border)',
        borderRadius: 'var(--sa-radius)', boxShadow: 'var(--sa-shadow-lg)',
        width: 520, maxWidth: '92vw', maxHeight: '90vh', overflowY: 'auto',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '20px 24px', borderBottom: '1px solid var(--sa-border)',
          position: 'sticky', top: 0, background: 'var(--sa-surface)', zIndex: 1,
        }}>
          <div>
            <p style={{ margin: 0, fontSize: 11, fontWeight: 800, letterSpacing: '0.8px', textTransform: 'uppercase', color: 'var(--sa-text-muted)' }}>
              {isCreate ? 'New Plan' : 'Edit Plan'}
            </p>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: 'var(--sa-text)' }}>
              {isCreate ? 'Create a subscription plan' : plan.name}
            </h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {!isCreate && (
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer', userSelect: 'none' }}>
                <span style={{
                  fontSize: 11, fontWeight: 800, letterSpacing: '0.5px', textTransform: 'uppercase',
                  color: draft.active === false ? 'var(--sa-text-dim)' : 'var(--sa-success-strong)',
                }}>
                  {draft.active === false ? 'Inactive' : 'Active'}
                </span>
                <span
                  onClick={() => setDraft({ ...draft, active: draft.active === false })}
                  role="switch"
                  aria-checked={draft.active !== false}
                  style={{
                    position: 'relative', display: 'inline-block',
                    width: 38, height: 22, borderRadius: 999,
                    background: draft.active === false ? 'var(--sa-border)' : 'var(--sa-success-strong, #10b981)',
                    transition: 'background .18s ease',
                  }}>
                  <span style={{
                    position: 'absolute', top: 2,
                    left: draft.active === false ? 2 : 18,
                    width: 18, height: 18, borderRadius: '50%',
                    background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.25)',
                    transition: 'left .18s ease',
                  }} />
                </span>
              </label>
            )}
            <button onClick={onClose} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: 34, height: 34, borderRadius: 9,
              background: 'var(--sa-bg-soft)', border: '1px solid var(--sa-border)',
              color: 'var(--sa-text-muted)', cursor: 'pointer',
            }}>
              <IconClose />
            </button>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={labelStyle}>Plan Name</label>
            <input
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Tagline</label>
            <input
              value={draft.tagline}
              onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Duration</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <input
                type="number"
                min={1}
                placeholder="e.g. 1"
                value={draft.durationValue ?? ''}
                onChange={(e) => setDraft({ ...draft, durationValue: Number(e.target.value) || 0 })}
                style={inputStyle}
              />
              <select
                value={draft.durationUnit ?? 'months'}
                onChange={(e) => setDraft({ ...draft, durationUnit: e.target.value as DurationUnit })}
                style={{ ...inputStyle, cursor: 'pointer' }}
              >
                <option value="days">Days</option>
                <option value="weeks">Weeks</option>
                <option value="months">Months</option>
                <option value="years">Years</option>
              </select>
            </div>
          </div>

          <div>
            <label style={labelStyle}>Price</label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={draft.price}
              onChange={(e) => {
                const v = e.target.value.replace(/[^0-9]/g, '')
                setDraft({ ...draft, price: v === '' ? 0 : Number(v) })
              }}
              style={inputStyle}
            />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ ...labelStyle, marginBottom: 0 }}>Features</span>
              <button
                onClick={addFeature}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '6px 10px', borderRadius: 8,
                  background: 'var(--sa-accent-tint)', color: 'var(--sa-accent)',
                  border: 'none', cursor: 'pointer', fontFamily: 'inherit',
                  fontSize: 12, fontWeight: 700,
                }}>
                <IconPlus /> Add
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {draft.features.map((f, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="checkbox"
                    checked={f.included}
                    onChange={(e) => updateFeature(idx, { included: e.target.checked })}
                    style={{ width: 16, height: 16, accentColor: 'var(--sa-accent)', cursor: 'pointer' }}
                  />
                  <input
                    value={f.label}
                    onChange={(e) => updateFeature(idx, { label: e.target.value })}
                    placeholder="Feature description"
                    style={{ ...inputStyle, flex: 1 }}
                  />
                  <button
                    onClick={() => removeFeature(idx)}
                    title="Remove feature"
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      width: 34, height: 34, borderRadius: 9,
                      background: 'rgba(220,38,38,0.10)', color: 'var(--sa-danger)',
                      border: 'none', cursor: 'pointer',
                    }}>
                    <IconTrash />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10,
          padding: '16px 24px', borderTop: '1px solid var(--sa-border)',
          background: 'var(--sa-bg-soft)',
        }}>
          <div>
            {!isCreate && (
              <button
                onClick={() => {
                  if (window.confirm(`Delete the "${plan.name}" plan? This cannot be undone.`)) {
                    onDelete(plan.id)
                  }
                }}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '10px 16px', borderRadius: 10, fontSize: 13, fontWeight: 700,
                  cursor: 'pointer', fontFamily: 'inherit',
                  background: 'rgba(220,38,38,0.10)', color: 'var(--sa-danger)',
                  border: '1.5px solid rgba(220,38,38,0.25)',
                }}>
                <IconTrash /> Delete Plan
              </button>
            )}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={onClose}
              style={{
                padding: '10px 18px', borderRadius: 10, fontSize: 13, fontWeight: 700,
                cursor: 'pointer', fontFamily: 'inherit',
                background: 'var(--sa-surface)', color: 'var(--sa-text)',
                border: '1.5px solid var(--sa-border)',
              }}>Cancel</button>
            <button
              onClick={() => onSave(draft)}
              style={{
                padding: '10px 18px', borderRadius: 10, fontSize: 13, fontWeight: 700,
                cursor: 'pointer', fontFamily: 'inherit',
                background: 'var(--sa-accent)', color: '#fff',
                border: 'none',
                boxShadow: '0 4px 14px rgba(15,107,220,0.3)',
              }}>{isCreate ? 'Create Plan' : 'Save Changes'}</button>
          </div>
        </div>
      </div>
    </>
  )
}

/* ─────────────────────────────────────────────
   Main page
───────────────────────────────────────────── */
const SubscriptionPlans: React.FC = () => {
  const [planFilter, setPlanFilter] = useState<PlanId | 'all'>('all')
  const plans = usePlans() as Plan[]
  const [editing, setEditing] = useState<Plan | null>(null)
  const [modalMode, setModalMode] = useState<'edit' | 'create'>('edit')
  const [subPage, setSubPage] = useState(1)
  const SUBS_PER_PAGE = 5

  React.useEffect(() => { setSubPage(1) }, [planFilter])

  const totalSubscribers = SUBSCRIBERS.filter((s) => s.status !== 'Cancelled').length
  const mrr = plans.reduce((sum, p) => sum + p.price * p.subscribers, 0)
  const mostPopular = [...plans].sort((a, b) => b.subscribers - a.subscribers)[0]

  const filteredSubs = SUBSCRIBERS.filter((s) => planFilter === 'all' || s.plan === planFilter)
  const totalPages = Math.max(1, Math.ceil(filteredSubs.length / SUBS_PER_PAGE))
  const currentPage = Math.min(subPage, totalPages)
  const pageStart = (currentPage - 1) * SUBS_PER_PAGE
  const pagedSubs = filteredSubs.slice(pageStart, pageStart + SUBS_PER_PAGE)

  const handleSave = (updated: Plan) => {
    plansStore.upsert(updated)
    setEditing(null)
  }

  const handleDelete = (id: PlanId) => {
    plansStore.remove(id)
    setEditing(null)
  }

  const openEdit = (p: Plan) => { setModalMode('edit'); setEditing(p) }
  const openCreate = () => {
    setModalMode('create')
    setEditing({
      id: `plan-${Date.now()}`,
      name: '',
      price: 0,
      tagline: '',
      features: [{ label: '', included: true }],
      subscribers: 0,
      active: true,
      durationValue: 1,
      durationUnit: 'months',
    })
  }

  const stats: Array<{ icon: React.FC; label: string; value: string; sub: string; color: string }> = [
    { icon: IconLayers,   label: 'Active Plans',      value: String(plans.length),     sub: 'tier offerings',   color: 'var(--sa-accent)' },
    { icon: IconUsers,    label: 'Total Subscribers', value: String(totalSubscribers), sub: 'paying restaurants', color: 'var(--sa-success)' },
    { icon: IconTrending, label: 'Monthly Revenue',   value: formatAmount(mrr),        sub: 'recurring',        color: 'var(--sa-warning)' },
    { icon: IconCrown,    label: 'Most Popular',      value: mostPopular.name,         sub: `${mostPopular.subscribers} subscribers`, color: 'var(--sa-accent-strong)' },
  ]

  return (
    <div className="sa-page" style={{ gap: 22 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div className="sa-page__header" style={{ gap: 4 }}>
          <h1 className="sa-page__title">Subscription Plans</h1>
          <p className="sa-page__sub">Manage plan catalog, pricing, and view who's subscribed to what.</p>
        </div>
        <button
          onClick={openCreate}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '10px 16px', borderRadius: 10, fontSize: 13, fontWeight: 700,
            background: 'var(--sa-accent)', color: '#fff',
            border: 'none', cursor: 'pointer', fontFamily: 'inherit',
            boxShadow: '0 4px 14px rgba(15,107,220,0.3)',
          }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New Plan
        </button>
      </div>

      {/* Stat strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
        {stats.map(({ icon: Icon, label, value, sub, color }) => (
          <div key={label} className="sa-dash__stat">
            <div className="sa-dash__stat-row">
              <div className="sa-dash__stat-icon"><Icon /></div>
            </div>
            <div className="sa-dash__stat-body">
              <span className="sa-dash__stat-label">{label}</span>
              <span className="sa-dash__stat-value" style={{ fontSize: 22, color }}>{value}</span>
            </div>
            <span className="sa-dash__stat-foot">{sub}</span>
          </div>
        ))}
      </div>

      {/* Plan cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: 18, alignItems: 'stretch',
      }}>
        {plans.map((p) => <PlanCard key={p.id} plan={p} onEdit={() => openEdit(p)} />)}
      </div>

      {/* Subscribers section header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 12, marginTop: 6,
      }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: 'var(--sa-text)', letterSpacing: '-0.2px' }}>
            Subscribers
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--sa-text-muted)' }}>
            Restaurants currently on a plan
          </p>
        </div>

        <div style={{ display: 'flex', gap: 6, padding: 4, background: 'var(--sa-surface)', border: '1px solid var(--sa-border)', borderRadius: 12, boxShadow: 'var(--sa-shadow-sm)' }}>
          {[{ id: 'all' as const, label: 'All' }, ...plans.map((p) => ({ id: p.id as PlanId | 'all', label: p.name }))].map((tab) => {
            const active = planFilter === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setPlanFilter(tab.id)}
                style={{
                  padding: '6px 14px', borderRadius: 9, border: 'none', cursor: 'pointer',
                  fontFamily: 'inherit', fontSize: 12, fontWeight: 700,
                  background: active ? 'var(--sa-accent)' : 'transparent',
                  color: active ? '#fff' : 'var(--sa-text-muted)',
                  transition: 'background .15s ease, color .15s ease',
                }}>{tab.label}</button>
            )
          })}
        </div>
      </div>

      {/* Subscribers table */}
      <div className="sa-dash__panel" style={{ padding: 0, overflow: 'hidden' }}>
        {filteredSubs.length === 0 ? (
          <div style={{ padding: '60px 24px', textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: 'var(--sa-text-muted)' }}>
              No subscribers on this plan yet.
            </p>
          </div>
        ) : (
          <>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
              gap: 12, padding: '12px 20px',
              borderBottom: '1px solid var(--sa-border)',
              background: 'var(--sa-bg-soft)',
            }}>
              {['Restaurant', 'Plan', 'Start Date', 'Renewal', 'Status'].map((h) => (
                <span key={h} style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase', color: 'var(--sa-text-muted)' }}>
                  {h}
                </span>
              ))}
            </div>

            {pagedSubs.map((s, idx) => (
              <div
                key={s.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
                  gap: 12, padding: '14px 20px', alignItems: 'center',
                  borderBottom: idx < pagedSubs.length - 1 ? '1px solid var(--sa-border)' : 'none',
                  transition: 'background .15s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--sa-bg-soft)' }}
                onMouseLeave={(e) => { e.currentTarget.style.background = '' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <div className={`sa-dash__avatar sa-dash__avatar--${s.avatarVariant}`} style={{ flexShrink: 0, fontSize: 11 }}>
                    {s.initials}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--sa-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {s.restaurantName}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--sa-text-muted)' }}>{s.ownerName}</div>
                  </div>
                </div>
                <div><PlanPill planId={s.plan} plans={plans} /></div>
                <div style={{ fontSize: 13, color: 'var(--sa-text-muted)' }}>{formatDate(s.startDate)}</div>
                <div style={{ fontSize: 13, color: 'var(--sa-text-muted)' }}>{formatDate(s.renewalDate)}</div>
                <div><StatusPill status={s.status} /></div>
              </div>
            ))}

            {totalPages > 1 && (
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                gap: 12, padding: '12px 20px',
                borderTop: '1px solid var(--sa-border)',
                background: 'var(--sa-bg-soft)',
              }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--sa-text-muted)' }}>
                  Showing {pageStart + 1}–{Math.min(pageStart + SUBS_PER_PAGE, filteredSubs.length)} of {filteredSubs.length}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button
                    onClick={() => setSubPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    style={{
                      padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 700,
                      fontFamily: 'inherit',
                      background: 'var(--sa-surface)', color: 'var(--sa-text)',
                      border: '1px solid var(--sa-border)',
                      cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                      opacity: currentPage === 1 ? 0.5 : 1,
                    }}>Prev</button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => {
                    const isCurrent = n === currentPage
                    return (
                      <button
                        key={n}
                        onClick={() => setSubPage(n)}
                        style={{
                          minWidth: 30, padding: '6px 10px', borderRadius: 8,
                          fontSize: 12, fontWeight: 700, fontFamily: 'inherit',
                          background: isCurrent ? 'var(--sa-accent)' : 'var(--sa-surface)',
                          color: isCurrent ? '#fff' : 'var(--sa-text)',
                          border: `1px solid ${isCurrent ? 'var(--sa-accent)' : 'var(--sa-border)'}`,
                          cursor: 'pointer',
                        }}>{n}</button>
                    )
                  })}
                  <button
                    onClick={() => setSubPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    style={{
                      padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 700,
                      fontFamily: 'inherit',
                      background: 'var(--sa-surface)', color: 'var(--sa-text)',
                      border: '1px solid var(--sa-border)',
                      cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                      opacity: currentPage === totalPages ? 0.5 : 1,
                    }}>Next</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <EditPlanModal plan={editing} mode={modalMode} onClose={() => setEditing(null)} onSave={handleSave} onDelete={handleDelete} />
    </div>
  )
}

export default SubscriptionPlans
