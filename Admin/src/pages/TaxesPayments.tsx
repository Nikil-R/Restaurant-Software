import React, { useState } from 'react'
import { TrendingUp, Calendar, BarChart3, DollarSign, Users, ShoppingCart, FileText, AlertCircle } from 'lucide-react'
import { useTheme } from '../layouts/DashboardLayout'

interface TaxMetric {
  title: string
  value: string
  trend: number
  trendLabel: string
  icon: React.ReactNode
  color?: string
}

interface TaxBreakdown {
  tax: string
  rate: string
  amount: string
  percentage: number
  status: 'collected' | 'pending'
}

interface PaymentMethod {
  method: string
  transactions: number
  amount: string
  percentage: number
  avgTransaction: string
  trend: number
}

interface PaymentStatusItem {
  id: string
  date: string
  status: 'completed' | 'pending' | 'failed'
  amount: string
  method: string
}

interface TaxReminder {
  type: string
  dueDate: string
  amount: string
  priority: 'high' | 'medium' | 'low'
}

const TaxesPayments: React.FC = () => {
  const { isDark } = useTheme()
  const [selectedPeriod, setSelectedPeriod] = useState('2026-04')
  const [activePaymentTab, setActivePaymentTab] = useState('methods')

  // Metrics Data
  const metrics: TaxMetric[] = [
    {
      title: 'Total Tax Collected',
      value: '₹11,200',
      trend: 0.5,
      trendLabel: 'vs last month',
      icon: <FileText size={20} />,
      color: 'orange'
    },
    {
      title: 'Total Payments',
      value: '₹124,500',
      trend: 8.2,
      trendLabel: 'vs last month',
      icon: <DollarSign size={20} />,
      color: 'blue'
    },
    {
      title: 'Failed Transactions',
      value: '3',
      trend: -1.5,
      trendLabel: 'vs last month',
      icon: <AlertCircle size={20} />,
      color: 'red'
    },
    {
      title: 'Avg Payment Time',
      value: '2.3s',
      trend: -5.2,
      trendLabel: 'faster',
      icon: <Calendar size={20} />,
      color: 'green'
    }
  ]

  // Tax Breakdown
  const taxBreakdown: TaxBreakdown[] = [
    {
      tax: 'CGST (Central GST)',
      rate: '9%',
      amount: '₹5,635',
      percentage: 50.3,
      status: 'collected'
    },
    {
      tax: 'SGST (State GST)',
      rate: '9%',
      amount: '₹5,565',
      percentage: 49.7,
      status: 'collected'
    }
  ]

  // Payment Methods
  const paymentMethods: PaymentMethod[] = [
    {
      method: 'Credit Card',
      transactions: 256,
      amount: '₹67,230',
      percentage: 54,
      avgTransaction: '₹262.50',
      trend: 6.5
    },
    {
      method: 'Debit Card',
      transactions: 89,
      amount: '₹14,940',
      percentage: 12,
      avgTransaction: '₹167.87',
      trend: 2.1
    },
    {
      method: 'Cash',
      transactions: 142,
      amount: '₹31,125',
      percentage: 25,
      avgTransaction: '₹219.05',
      trend: 3.2
    },
    {
      method: 'UPI/Digital',
      transactions: 65,
      amount: '₹11,205',
      percentage: 9,
      avgTransaction: '₹172.38',
      trend: 15.8
    }
  ]

  // Payment Status
  const paymentStatus: PaymentStatusItem[] = [
    {
      id: 'PAY001',
      date: '2026-04-04',
      status: 'completed',
      amount: '₹2,450',
      method: 'Credit Card'
    },
    {
      id: 'PAY002',
      date: '2026-04-04',
      status: 'completed',
      amount: '₹1,890',
      method: 'Debit Card'
    },
    {
      id: 'PAY003',
      date: '2026-04-04',
      status: 'completed',
      amount: '₹3,200',
      method: 'Cash'
    },
    {
      id: 'PAY004',
      date: '2026-04-04',
      status: 'pending',
      amount: '₹1,560',
      method: 'UPI'
    },
    {
      id: 'PAY005',
      date: '2026-04-03',
      status: 'completed',
      amount: '₹2,150',
      method: 'Credit Card'
    }
  ]

  // Tax Reminders
  const taxReminders: TaxReminder[] = [
    {
      type: 'GST Payment',
      dueDate: '2026-05-20',
      amount: '₹11,200',
      priority: 'high'
    },
    {
      type: 'GST Filing',
      dueDate: '2026-05-31',
      amount: 'No Amount',
      priority: 'medium'
    },
    {
      type: 'TDS Deposit',
      dueDate: '2026-06-07',
      amount: '₹2,340',
      priority: 'medium'
    }
  ]

  return (
    <div className={`tp-page ${isDark ? 'dark-theme' : ''}`}>
      {/* Page Header */}
      <div className="tp-page-header">
        <div>
          <h2 className="tp-page-title">Taxes & Payments</h2>
          <p className="tp-page-subtitle">Tax compliance and payment management</p>
        </div>
        <div className="tp-period-selector">
          <Calendar size={18} />
          <input
            type="month"
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="tp-month-input"
          />
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="tp-metrics-grid">
        {metrics.map((metric, idx) => (
          <div key={idx} className="tp-metric-card">
            <div className="tp-metric-header">
              <h3 className="tp-metric-title">{metric.title}</h3>
              <div className={`tp-metric-icon tp-metric-icon--${metric.color}`}>
                {metric.icon}
              </div>
            </div>
            <div className="tp-metric-value">{metric.value}</div>
            <div className={`tp-metric-trend ${metric.trend >= 0 ? 'positive' : 'negative'}`}>
              {metric.trend >= 0 ? '↗' : '↘'} {Math.abs(metric.trend).toFixed(1)}% {metric.trendLabel}
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="tp-main-grid">
        {/* Left Column - Tax Info */}
        <div className="tp-left-column">
          {/* Tax Breakdown */}
          <div className="tp-card">
            <div className="tp-card-header">
              <h3 className="tp-card-title">Tax Breakdown</h3>
              <span className="tp-period-badge">April 2026</span>
            </div>
            <div className="tp-tax-summary">
              <div className="tp-tax-total">
                <div className="tp-tax-total-label">Total GST Collected</div>
                <div className="tp-tax-total-value">₹11,200.00</div>
              </div>
            </div>
            <div className="tp-tax-items">
              {taxBreakdown.map((item, idx) => (
                <div key={idx} className="tp-tax-item">
                  <div className="tp-tax-info">
                    <div className="tp-tax-name">{item.tax}</div>
                    <div className="tp-tax-rate">{item.rate}</div>
                  </div>
                  <div className="tp-tax-bar-container">
                    <div className="tp-tax-bar">
                      <div
                        className="tp-tax-bar-fill"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                  <div className="tp-tax-amounts">
                    <div className="tp-tax-amount">{item.amount}</div>
                    <div className="tp-tax-percentage">({item.percentage.toFixed(1)}%)</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="tp-tax-compliance">
              <div className="tp-compliance-badge tp-compliance-badge--success">
                ✓ All taxes collected and compliant
              </div>
            </div>
          </div>

          {/* Tax Reminders */}
          <div className="tp-card">
            <div className="tp-card-header">
              <h3 className="tp-card-title">Tax Reminders</h3>
              <span className="tp-period-badge">Upcoming</span>
            </div>
            <div className="tp-reminders">
              {taxReminders.map((reminder, idx) => (
                <div key={idx} className={`tp-reminder tp-reminder--${reminder.priority}`}>
                  <div className="tp-reminder-left">
                    <div className="tp-reminder-priority-dot"></div>
                    <div className="tp-reminder-info">
                      <div className="tp-reminder-type">{reminder.type}</div>
                      <div className="tp-reminder-date">Due: {reminder.dueDate}</div>
                    </div>
                  </div>
                  <div className="tp-reminder-amount">{reminder.amount}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Payment Methods and Status */}
        <div className="tp-right-column">
          {/* Payment Methods */}
          <div className="tp-card">
            <div className="tp-card-header">
              <h3 className="tp-card-title">Payment Methods</h3>
              <span className="tp-period-badge">April 2026</span>
            </div>
            <div className="tp-payment-methods">
              {paymentMethods.map((method, idx) => (
                <div key={idx} className="tp-payment-method-item">
                  <div className="tp-method-header">
                    <div className="tp-method-info">
                      <div className="tp-method-name">{method.method}</div>
                      <div className="tp-method-details">
                        {method.transactions} transactions • Avg: {method.avgTransaction}
                      </div>
                    </div>
                    <div className={`tp-method-trend ${method.trend >= 0 ? 'positive' : 'negative'}`}>
                      {method.trend >= 0 ? '↗' : '↘'} {Math.abs(method.trend).toFixed(1)}%
                    </div>
                  </div>
                  <div className="tp-method-bar-container">
                    <div className="tp-method-bar">
                      <div
                        className="tp-method-bar-fill"
                        style={{ width: `${method.percentage}%` }}
                      />
                    </div>
                  </div>
                  <div className="tp-method-footer">
                    <div className="tp-method-amount">{method.amount}</div>
                    <div className="tp-method-percentage">{method.percentage}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Payments */}
          <div className="tp-card">
            <div className="tp-card-header">
              <h3 className="tp-card-title">Recent Transactions</h3>
              <button className="tp-view-all">View All</button>
            </div>
            <div className="tp-payment-status-table">
              <div className="tp-table-header">
                <div className="tp-table-cell">Transaction ID</div>
                <div className="tp-table-cell">Date</div>
                <div className="tp-table-cell">Amount</div>
                <div className="tp-table-cell">Method</div>
                <div className="tp-table-cell">Status</div>
              </div>
              {paymentStatus.map((payment) => (
                <div key={payment.id} className="tp-table-row">
                  <div className="tp-table-cell">
                    <span className="tp-transaction-id">{payment.id}</span>
                  </div>
                  <div className="tp-table-cell">{payment.date}</div>
                  <div className="tp-table-cell">
                    <span className="tp-amount">{payment.amount}</span>
                  </div>
                  <div className="tp-table-cell">{payment.method}</div>
                  <div className="tp-table-cell">
                    <span className={`tp-status-badge tp-status-badge--${payment.status}`}>
                      {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TaxesPayments
