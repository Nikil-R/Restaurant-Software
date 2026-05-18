import React from 'react'

const BuildingIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 21V9l9-6 9 6v12" />
    <path d="M9 21V12h6v9" />
  </svg>
)

const TrendingIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
    <polyline points="16 7 22 7 22 13" />
  </svg>
)

const CardIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <line x1="2" y1="10" x2="22" y2="10" />
  </svg>
)

const AlertIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
)

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
)

const FileIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
)

const RefreshIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10" />
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
  </svg>
)

const ChevronIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m9 18 6-6-6-6" />
  </svg>
)

const ArrowIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
)

interface Stat {
  icon: React.FC
  label: string
  value: string
  trend: string
  trendDir: 'up' | 'down'
  progress: number
  foot: string
}

const STATS: Stat[] = [
  { icon: BuildingIcon, label: 'Total Restaurants', value: '128', trend: '+4', trendDir: 'up', progress: 78, foot: '78% of yearly target' },
  { icon: TrendingIcon, label: 'Active Subscriptions', value: '112', trend: '+2.1%', trendDir: 'up', progress: 88, foot: '88% active rate' },
  { icon: CardIcon, label: 'Monthly Revenue', value: '$48,920', trend: '+12.3%', trendDir: 'up', progress: 64, foot: '64% of MRR goal' },
  { icon: AlertIcon, label: 'Pending Payments', value: '7', trend: '-3', trendDir: 'down', progress: 18, foot: 'Down from last week' },
]

interface Restaurant {
  initial: string
  variant: 'a' | 'b' | 'c' | 'd'
  name: string
  meta: string
  status: 'active' | 'pending' | 'inactive'
}

const RESTAURANTS: Restaurant[] = [
  { initial: 'BB', variant: 'a', name: 'Blue Basil Bistro', meta: 'New York · Plan: Pro', status: 'active' },
  { initial: 'OF', variant: 'b', name: 'Olive & Fig', meta: 'Austin · Plan: Standard', status: 'pending' },
  { initial: 'SS', variant: 'c', name: 'Saffron Street', meta: 'San Francisco · Plan: Pro', status: 'active' },
  { initial: 'NN', variant: 'd', name: 'Noodle Nest', meta: 'Chicago · Plan: Starter', status: 'inactive' },
]

const STATUS_LABEL: Record<Restaurant['status'], string> = {
  active: 'Active',
  pending: 'Pending',
  inactive: 'Paused',
}

const Dashboard: React.FC = () => {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="sa-dash">
      <section className="sa-dash__welcome">
        <div className="sa-dash__welcome-row">
          <div className="sa-dash__welcome-text">
            <span className="sa-dash__welcome-eyebrow">{today}</span>
            <h1 className="sa-dash__welcome-title">Welcome back, Super Admin</h1>
            <p className="sa-dash__welcome-sub">
              Here's what's happening across your platform today.
            </p>
          </div>
          <div className="sa-dash__welcome-actions">
            <button type="button" className="sa-dash__btn sa-dash__btn--primary">
              <PlusIcon />
              Add Restaurant
            </button>
            <button type="button" className="sa-dash__btn sa-dash__btn--ghost">
              <FileIcon />
              View Reports
            </button>
          </div>
        </div>
      </section>

      <section className="sa-dash__stats">
        {STATS.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="sa-dash__stat">
              <div className="sa-dash__stat-row">
                <div className="sa-dash__stat-icon"><Icon /></div>
                <span className={`sa-dash__stat-trend sa-dash__stat-trend--${stat.trendDir}`}>
                  {stat.trend}
                </span>
              </div>
              <div className="sa-dash__stat-body">
                <span className="sa-dash__stat-label">{stat.label}</span>
                <span className="sa-dash__stat-value">{stat.value}</span>
              </div>
              <div className="sa-dash__stat-progress">
                <div
                  className="sa-dash__stat-progress-fill"
                  style={{ width: `${stat.progress}%` }}
                />
              </div>
              <span className="sa-dash__stat-foot">{stat.foot}</span>
            </div>
          )
        })}
      </section>

      <section className="sa-dash__grid">
        <div className="sa-dash__panel">
          <div className="sa-dash__panel-head">
            <h2 className="sa-dash__panel-title">Recent Restaurants</h2>
            <a href="#" className="sa-dash__panel-link">View all</a>
          </div>
          <div className="sa-dash__list">
            {RESTAURANTS.map((r) => (
              <div key={r.name} className="sa-dash__list-item">
                <div className={`sa-dash__avatar sa-dash__avatar--${r.variant}`}>
                  {r.initial}
                </div>
                <div className="sa-dash__list-text">
                  <span className="sa-dash__list-name">{r.name}</span>
                  <span className="sa-dash__list-meta">{r.meta}</span>
                </div>
                <span className={`sa-dash__pill sa-dash__pill--${r.status}`}>
                  {STATUS_LABEL[r.status]}
                </span>
                <span className="sa-dash__chev"><ChevronIcon /></span>
              </div>
            ))}
          </div>
        </div>

        <div className="sa-dash__panel">
          <div className="sa-dash__panel-head">
            <h2 className="sa-dash__panel-title">Quick Actions</h2>
          </div>
          <div className="sa-dash__actions">
            <button type="button" className="sa-dash__action">
              <span className="sa-dash__action-icon"><PlusIcon /></span>
              <span className="sa-dash__action-text">Onboard new restaurant</span>
              <span className="sa-dash__action-arrow"><ArrowIcon /></span>
            </button>
            <button type="button" className="sa-dash__action">
              <span className="sa-dash__action-icon"><CardIcon /></span>
              <span className="sa-dash__action-text">Review pending payments</span>
              <span className="sa-dash__action-arrow"><ArrowIcon /></span>
            </button>
            <button type="button" className="sa-dash__action">
              <span className="sa-dash__action-icon"><RefreshIcon /></span>
              <span className="sa-dash__action-text">Sync platform data</span>
              <span className="sa-dash__action-arrow"><ArrowIcon /></span>
            </button>
          </div>

          <div className="sa-dash__status">
            <div className="sa-dash__status-row">
              <span className="sa-dash__status-dot" />
              <span className="sa-dash__status-label">All systems operational</span>
            </div>
            <span className="sa-dash__status-sub">Last checked 2 minutes ago</span>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Dashboard
