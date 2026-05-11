import React, { useState } from 'react'

/* ─────────────────────────────────────────────
   Types
───────────────────────────────────────────── */
type PaymentStatus = 'Paid' | 'Pending' | 'Failed' | 'Overdue'
type PaymentMethod = 'UPI' | 'Bank Transfer' | 'Card' | 'Cash'
type PlanType = 'Starter' | 'Standard' | 'Pro'
type AvatarVariant = 'a' | 'b' | 'c' | 'd'

interface Payment {
  id: string
  restaurantName: string
  restaurantInitials: string
  avatarVariant: AvatarVariant
  ownerName: string
  plan: PlanType
  amount: number
  dueDate: string
  paidDate: string | null
  method: PaymentMethod | null
  status: PaymentStatus
  invoiceId: string
}

/* ─────────────────────────────────────────────
   Seed data
───────────────────────────────────────────── */
const SEED: Payment[] = [
  { id: '1', restaurantName: 'Blue Basil Bistro', restaurantInitials: 'BB', avatarVariant: 'a', ownerName: 'James Carter', plan: 'Pro', amount: 4999, dueDate: '2026-04-30', paidDate: '2026-04-28', method: 'UPI', status: 'Paid', invoiceId: 'INV-2026-001' },
  { id: '2', restaurantName: 'Olive & Fig', restaurantInitials: 'OF', avatarVariant: 'b', ownerName: 'Priya Nair', plan: 'Standard', amount: 2999, dueDate: '2026-05-05', paidDate: null, method: null, status: 'Pending', invoiceId: 'INV-2026-002' },
  { id: '3', restaurantName: 'Saffron Street', restaurantInitials: 'SS', avatarVariant: 'c', ownerName: 'Ravi Menon', plan: 'Pro', amount: 4999, dueDate: '2026-04-30', paidDate: '2026-04-29', method: 'Bank Transfer', status: 'Paid', invoiceId: 'INV-2026-003' },
  { id: '4', restaurantName: 'Noodle Nest', restaurantInitials: 'NN', avatarVariant: 'd', ownerName: 'Lin Wei', plan: 'Starter', amount: 999, dueDate: '2026-04-20', paidDate: null, method: null, status: 'Overdue', invoiceId: 'INV-2026-004' },
  { id: '5', restaurantName: 'Spice Garden', restaurantInitials: 'SG', avatarVariant: 'a', ownerName: 'Anjali Rao', plan: 'Standard', amount: 2999, dueDate: '2026-05-05', paidDate: null, method: null, status: 'Pending', invoiceId: 'INV-2026-005' },
  { id: '6', restaurantName: 'The Fork Tales', restaurantInitials: 'TF', avatarVariant: 'b', ownerName: 'Samuel Obi', plan: 'Pro', amount: 4999, dueDate: '2026-04-15', paidDate: null, method: null, status: 'Failed', invoiceId: 'INV-2026-006' },
  { id: '7', restaurantName: 'Curry Craft', restaurantInitials: 'CC', avatarVariant: 'c', ownerName: 'Meera Pillai', plan: 'Starter', amount: 999, dueDate: '2026-05-01', paidDate: '2026-04-30', method: 'Card', status: 'Paid', invoiceId: 'INV-2026-007' },
  { id: '8', restaurantName: 'Pepper House', restaurantInitials: 'PH', avatarVariant: 'd', ownerName: 'David Tan', plan: 'Standard', amount: 2999, dueDate: '2026-04-25', paidDate: null, method: null, status: 'Overdue', invoiceId: 'INV-2026-008' },
  { id: '9', restaurantName: 'Tandoor Bros', restaurantInitials: 'TB', avatarVariant: 'a', ownerName: 'Arun Singh', plan: 'Pro', amount: 4999, dueDate: '2026-05-10', paidDate: null, method: null, status: 'Pending', invoiceId: 'INV-2026-009' },
  { id: '10', restaurantName: 'Wok & Roll', restaurantInitials: 'WR', avatarVariant: 'b', ownerName: 'Chen Li', plan: 'Standard', amount: 2999, dueDate: '2026-04-28', paidDate: '2026-04-27', method: 'UPI', status: 'Paid', invoiceId: 'INV-2026-010' },
]

const STATUSES: Array<PaymentStatus | 'All'> = ['All', 'Paid', 'Pending', 'Overdue', 'Failed']
const METHODS: PaymentMethod[] = ['UPI', 'Bank Transfer', 'Card', 'Cash']

/* ─────────────────────────────────────────────
   Helpers
───────────────────────────────────────────── */
function formatAmount(n: number): string {
  return '₹' + n.toLocaleString('en-IN')
}

function formatDate(d: string | null): string {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

/* ─────────────────────────────────────────────
   Icons
───────────────────────────────────────────── */
const IconEye: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
  </svg>
)
const IconCheck: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
)
const IconClose: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)
const IconSearch: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
)
const IconFilter: React.FC = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
)
const IconReceipt: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" />
  </svg>
)
const IconChevronRight: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
)

/* ─────────────────────────────────────────────
   Status pill
───────────────────────────────────────────── */
const StatusPill: React.FC<{ status: PaymentStatus }> = ({ status }) => {
  const styles: Record<PaymentStatus, React.CSSProperties> = {
    Paid:    { background: 'rgba(16,185,129,0.14)', color: 'var(--sa-success-strong)' },
    Pending: { background: 'rgba(217,119,6,0.14)',  color: 'var(--sa-warning)' },
    Failed:  { background: 'rgba(220,38,38,0.14)',  color: 'var(--sa-danger)' },
    Overdue: { background: 'rgba(220,38,38,0.14)',  color: 'var(--sa-danger)' },
  }
  return (
    <span style={{
      ...styles[status],
      padding: '4px 10px', borderRadius: '999px',
      fontSize: '11px', fontWeight: 800, letterSpacing: '0.4px', textTransform: 'uppercase',
    }}>
      {status}
    </span>
  )
}

/* ─────────────────────────────────────────────
   View Detail Modal
───────────────────────────────────────────── */
interface ViewModalProps {
  payment: Payment | null
  onClose: () => void
  onMarkPaid: (id: string, method: PaymentMethod) => void
}

const ViewModal: React.FC<ViewModalProps> = ({ payment, onClose, onMarkPaid }) => {
  const [method, setMethod] = useState<PaymentMethod>('UPI')

  if (!payment) return null

  const canMarkPaid = payment.status === 'Pending' || payment.status === 'Overdue' || payment.status === 'Failed'

  const rowStyle: React.CSSProperties = {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '10px 0', borderBottom: '1px solid var(--sa-border)',
  }
  const labelStyle: React.CSSProperties = { fontSize: '12px', fontWeight: 700, color: 'var(--sa-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }
  const valueStyle: React.CSSProperties = { fontSize: '14px', fontWeight: 600, color: 'var(--sa-text)' }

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
        width: '460px', maxWidth: '92vw', maxHeight: '90vh', overflowY: 'auto',
      }}>
        {/* Modal header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '20px 24px', borderBottom: '1px solid var(--sa-border)',
          position: 'sticky', top: 0, background: 'var(--sa-surface)', zIndex: 1,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: 'var(--sa-accent-tint)', color: 'var(--sa-accent)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <IconReceipt />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: '11px', fontWeight: 800, letterSpacing: '0.8px', textTransform: 'uppercase', color: 'var(--sa-text-muted)' }}>
                Invoice
              </p>
              <h2 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: 'var(--sa-text)' }}>
                {payment.invoiceId}
              </h2>
            </div>
          </div>
          <button onClick={onClose} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: 34, height: 34, borderRadius: 9,
            background: 'var(--sa-bg-soft)', border: '1px solid var(--sa-border)',
            color: 'var(--sa-text-muted)', cursor: 'pointer',
          }}>
            <IconClose />
          </button>
        </div>

        {/* Modal body */}
        <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 0 }}>

          {/* Amount banner */}
          <div style={{
            padding: '20px', borderRadius: 14, marginBottom: 20,
            background: 'linear-gradient(135deg, var(--sa-navy-800), var(--sa-navy-600))',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div>
              <p style={{ margin: '0 0 4px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.8px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.65)' }}>
                Total Amount
              </p>
              <p style={{ margin: 0, fontSize: '28px', fontWeight: 800, color: '#fff', letterSpacing: '-0.5px' }}>
                {formatAmount(payment.amount)}
              </p>
            </div>
            <StatusPill status={payment.status} />
          </div>

          {/* Details */}
          <div style={rowStyle}>
            <span style={labelStyle}>Restaurant</span>
            <span style={valueStyle}>{payment.restaurantName}</span>
          </div>
          <div style={rowStyle}>
            <span style={labelStyle}>Owner</span>
            <span style={valueStyle}>{payment.ownerName}</span>
          </div>
          <div style={rowStyle}>
            <span style={labelStyle}>Plan</span>
            <span style={valueStyle}>{payment.plan}</span>
          </div>
          <div style={rowStyle}>
            <span style={labelStyle}>Due Date</span>
            <span style={valueStyle}>{formatDate(payment.dueDate)}</span>
          </div>
          <div style={{ ...rowStyle, borderBottom: canMarkPaid ? '1px solid var(--sa-border)' : 'none' }}>
            <span style={labelStyle}>Paid Date</span>
            <span style={valueStyle}>{formatDate(payment.paidDate)}</span>
          </div>
          {payment.method && (
            <div style={{ ...rowStyle, borderBottom: 'none' }}>
              <span style={labelStyle}>Method</span>
              <span style={valueStyle}>{payment.method}</span>
            </div>
          )}

          {/* Mark as paid section */}
          {canMarkPaid && (
            <div style={{
              marginTop: 20, padding: '16px', borderRadius: 12,
              background: 'var(--sa-bg-soft)', border: '1px solid var(--sa-border)',
              display: 'flex', flexDirection: 'column', gap: 12,
            }}>
              <p style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: 'var(--sa-text)' }}>
                Mark as Paid
              </p>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <select
                  value={method}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setMethod(e.target.value as PaymentMethod)}
                  style={{
                    flex: 1, padding: '10px 12px',
                    background: 'var(--sa-surface)', border: '1.5px solid var(--sa-border)',
                    borderRadius: 10, fontSize: 13, fontFamily: 'inherit',
                    color: 'var(--sa-text)', cursor: 'pointer', outline: 'none',
                  }}
                >
                  {METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
                <button
                  onClick={() => { onMarkPaid(payment.id, method); onClose() }}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 8,
                    padding: '10px 18px', borderRadius: 10,
                    background: 'var(--sa-success)', border: 'none',
                    color: '#fff', fontWeight: 700, fontSize: '13px',
                    cursor: 'pointer', fontFamily: 'inherit',
                    boxShadow: '0 4px 14px rgba(16,185,129,0.3)',
                  }}
                >
                  <IconCheck /> Confirm Paid
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

/* ─────────────────────────────────────────────
   Main Payments page
───────────────────────────────────────────── */
const Payments: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>(SEED)
  const [search, setSearch] = useState<string>('')
  const [filterStatus, setFilterStatus] = useState<PaymentStatus | 'All'>('All')
  const [viewing, setViewing] = useState<Payment | null>(null)

  const filtered = payments.filter((p: Payment) => {
    const q = search.toLowerCase()
    const matchSearch = !q || p.restaurantName.toLowerCase().includes(q) || p.invoiceId.toLowerCase().includes(q) || p.ownerName.toLowerCase().includes(q)
    const matchStatus = filterStatus === 'All' || p.status === filterStatus
    return matchSearch && matchStatus
  })

  const handleMarkPaid = (id: string, method: PaymentMethod) => {
    const today = new Date().toISOString().split('T')[0]
    setPayments((prev: Payment[]) =>
      prev.map((p: Payment) =>
        p.id === id ? { ...p, status: 'Paid', paidDate: today, method } : p
      )
    )
  }

  /* Stats */
  const totalRevenue = payments.filter((p: Payment) => p.status === 'Paid').reduce((acc: number, p: Payment) => acc + p.amount, 0)
  const totalPending = payments.filter((p: Payment) => p.status === 'Pending').reduce((acc: number, p: Payment) => acc + p.amount, 0)
  const countPending = payments.filter((p: Payment) => p.status === 'Pending').length
  const countOverdue = payments.filter((p: Payment) => p.status === 'Overdue').length

  const iconBtnBase: React.CSSProperties = {
    width: 34, height: 34, borderRadius: 9,
    border: '1px solid transparent',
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

      {/* Header */}
      <div className="sa-page__header" style={{ gap: 4 }}>
        <h1 className="sa-page__title">Payments</h1>
        <p className="sa-page__sub">Track platform-wide payment activity and reconciliation.</p>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
        {([
          { label: 'Total Collected', value: formatAmount(totalRevenue), sub: `${payments.filter((p: Payment) => p.status === 'Paid').length} payments`, color: 'var(--sa-success)', progress: 72 },
          { label: 'Pending Amount', value: formatAmount(totalPending), sub: `${countPending} restaurants`, color: 'var(--sa-warning)', progress: 28 },
          { label: 'Overdue', value: String(countOverdue), sub: 'require action', color: 'var(--sa-danger)', progress: countOverdue * 10 },
          { label: 'Total Transactions', value: String(payments.length), sub: 'this cycle', color: 'var(--sa-accent)', progress: 88 },
        ] as Array<{ label: string; value: string; sub: string; color: string; progress: number }>).map(({ label, value, sub, color, progress }) => (
          <div key={label} className="sa-dash__stat">
            <div className="sa-dash__stat-row">
              <div className="sa-dash__stat-icon">
                <IconReceipt />
              </div>
            </div>
            <div className="sa-dash__stat-body">
              <span className="sa-dash__stat-label">{label}</span>
              <span className="sa-dash__stat-value" style={{ fontSize: '22px', color }}>{value}</span>
            </div>
            <div className="sa-dash__stat-progress">
              <div className="sa-dash__stat-progress-fill" style={{ width: `${Math.min(progress, 100)}%`, background: `linear-gradient(90deg, ${color}, ${color})` }} />
            </div>
            <span className="sa-dash__stat-foot">{sub}</span>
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
            placeholder="Search by restaurant, invoice, owner…"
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
          <select
            value={filterStatus}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterStatus(e.target.value as PaymentStatus | 'All')}
            style={filterSelectStyle}
          >
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--sa-text-dim)', marginLeft: 'auto' }}>
          {filtered.length} of {payments.length} transactions
        </span>
      </div>

      {/* Table */}
      <div className="sa-dash__panel" style={{ padding: 0, overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '60px 24px', textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: 'var(--sa-text-muted)' }}>
              No payments match your search.
            </p>
          </div>
        ) : (
          <>
            {/* Table head */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr 80px',
              gap: '12px', padding: '12px 20px',
              borderBottom: '1px solid var(--sa-border)',
              background: 'var(--sa-bg-soft)',
            }}>
              {['Restaurant', 'Invoice', 'Amount', 'Due Date', 'Paid Date', 'Status', 'Actions'].map((h) => (
                <span key={h} style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase', color: 'var(--sa-text-muted)' }}>
                  {h}
                </span>
              ))}
            </div>

            {/* Rows */}
            {filtered.map((p: Payment, idx: number) => (
              <div
                key={p.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr 80px',
                  gap: '12px', padding: '14px 20px', alignItems: 'center',
                  borderBottom: idx < filtered.length - 1 ? '1px solid var(--sa-border)' : 'none',
                  transition: 'background 0.15s ease',
                }}
                onMouseEnter={(e: React.MouseEvent<HTMLDivElement>) => { e.currentTarget.style.background = 'var(--sa-bg-soft)' }}
                onMouseLeave={(e: React.MouseEvent<HTMLDivElement>) => { e.currentTarget.style.background = '' }}
              >
                {/* Restaurant */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <div className={`sa-dash__avatar sa-dash__avatar--${p.avatarVariant}`} style={{ flexShrink: 0, fontSize: '11px' }}>
                    {p.restaurantInitials}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--sa-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.restaurantName}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--sa-text-muted)' }}>{p.plan} Plan</div>
                  </div>
                </div>

                {/* Invoice */}
                <div style={{ fontSize: '12px', fontFamily: 'monospace', color: 'var(--sa-text-muted)', letterSpacing: '0.3px' }}>
                  {p.invoiceId}
                </div>

                {/* Amount */}
                <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--sa-text)', letterSpacing: '-0.2px' }}>
                  {formatAmount(p.amount)}
                </div>

                {/* Due date */}
                <div style={{ fontSize: '13px', color: 'var(--sa-text-muted)' }}>
                  {formatDate(p.dueDate)}
                </div>

                {/* Paid date */}
                <div style={{ fontSize: '13px', color: p.paidDate ? 'var(--sa-success-strong)' : 'var(--sa-text-dim)' }}>
                  {formatDate(p.paidDate)}
                </div>

                {/* Status */}
                <div>
                  <StatusPill status={p.status} />
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                  <button
                    onClick={() => setViewing(p)}
                    title="View details"
                    style={{ ...iconBtnBase, background: 'var(--sa-accent-tint)', color: 'var(--sa-accent)' }}
                    onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.style.background = 'var(--sa-accent-light)' }}
                    onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.style.background = 'var(--sa-accent-tint)' }}
                  >
                    <IconEye />
                  </button>
                  {(p.status === 'Pending' || p.status === 'Overdue' || p.status === 'Failed') && (
                    <button
                      onClick={() => setViewing(p)}
                      title="Mark as paid"
                      style={{ ...iconBtnBase, background: 'rgba(16,185,129,0.12)', color: 'var(--sa-success-strong)' }}
                      onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.style.background = 'rgba(16,185,129,0.22)' }}
                      onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.style.background = 'rgba(16,185,129,0.12)' }}
                    >
                      <IconCheck />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      <ViewModal payment={viewing} onClose={() => setViewing(null)} onMarkPaid={handleMarkPaid} />
    </div>
  )
}

export default Payments
