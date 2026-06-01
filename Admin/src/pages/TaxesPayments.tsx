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

interface TaxesPaymentsProps {
  orders?: any[]
}

const TaxesPayments: React.FC<TaxesPaymentsProps> = ({ orders }) => {
  const { isDark } = useTheme()
  const [selectedPeriod, setSelectedPeriod] = useState('2026-04')
  const [activePaymentTab, setActivePaymentTab] = useState('methods')

  const validOrders = Array.isArray(orders) ? orders : [];
  
  // Calculate Taxes and Payments
  let totalPayments = 0;
  let totalTax = 0;
  let failedTransactions = 0;
  
  const paymentMethodMap: Record<string, { count: number, amount: number }> = {
    'CASH': { count: 0, amount: 0 },
    'CARD': { count: 0, amount: 0 },
    'UPI': { count: 0, amount: 0 },
    'OTHER': { count: 0, amount: 0 }
  };

  validOrders.forEach(o => {
    if (o.status === 'CANCELLED' || o.orderStatus === 'CANCELLED' || o.orderStatus === 'CANCEL' || o.status === 'CANCEL' || o.orderStatus === 'REJECTED') {
      failedTransactions++;
      return;
    }
    
    const amt = o.totalAmount || 0;
    const tax = o.totalTax || (amt * 0.05); // 5% fallback tax
    
    totalPayments += amt;
    totalTax += tax;
    
    const method = (o.paymentMethod || 'OTHER').toUpperCase();
    if (paymentMethodMap[method]) {
      paymentMethodMap[method].count++;
      paymentMethodMap[method].amount += amt;
    } else {
      paymentMethodMap['OTHER'].count++;
      paymentMethodMap['OTHER'].amount += amt;
    }
  });

  // Metrics Data
  const metrics: TaxMetric[] = [
    {
      title: 'Total Tax Collected',
      value: `₹${Math.round(totalTax).toLocaleString()}`,
      trend: 0,
      trendLabel: 'vs last month',
      icon: <FileText size={20} />,
      color: 'orange'
    },
    {
      title: 'Total Payments',
      value: `₹${Math.round(totalPayments).toLocaleString()}`,
      trend: 0,
      trendLabel: 'vs last month',
      icon: <DollarSign size={20} />,
      color: 'blue'
    },
    {
      title: 'Failed Transactions',
      value: failedTransactions.toString(),
      trend: 0,
      trendLabel: 'vs last month',
      icon: <AlertCircle size={20} />,
      color: 'red'
    },
    {
      title: 'Avg Payment Time',
      value: '2.1s', // Mocked metric
      trend: 0,
      trendLabel: 'faster',
      icon: <Calendar size={20} />,
      color: 'green'
    }
  ]

  // Tax Breakdown (Assuming standard 5% GST split equally into 2.5% CGST and 2.5% SGST)
  const taxBreakdown: TaxBreakdown[] = [
    {
      tax: 'CGST (Central GST)',
      rate: '2.5%',
      amount: `₹${Math.round(totalTax / 2).toLocaleString()}`,
      percentage: 50.0,
      status: 'collected'
    },
    {
      tax: 'SGST (State GST)',
      rate: '2.5%',
      amount: `₹${Math.round(totalTax / 2).toLocaleString()}`,
      percentage: 50.0,
      status: 'collected'
    }
  ]

  // Payment Methods
  const paymentMethods: PaymentMethod[] = Object.keys(paymentMethodMap).map(key => {
    const data = paymentMethodMap[key];
    const percentage = totalPayments > 0 ? (data.amount / totalPayments) * 100 : 0;
    const avg = data.count > 0 ? data.amount / data.count : 0;
    
    let label = key;
    if (key === 'UPI') label = 'UPI / Digital';
    if (key === 'CARD') label = 'Credit / Debit Card';
    if (key === 'CASH') label = 'Cash';
    
    return {
      method: label,
      transactions: data.count,
      amount: `₹${Math.round(data.amount).toLocaleString()}`,
      percentage: percentage,
      avgTransaction: `₹${Math.round(avg)}`,
      trend: 0
    };
  }).filter(m => m.transactions > 0).sort((a, b) => b.percentage - a.percentage);

  // Payment Status (Recent 5 orders)
  const paymentStatus: PaymentStatusItem[] = validOrders
    .slice(-5)
    .reverse()
    .map((o, idx) => ({
      id: o.orderId || `ORD-${999 - idx}`,
      date: o.createdAt ? new Date(o.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      status: o.status === 'CANCELLED' ? 'failed' : 'completed',
      amount: `₹${(o.totalAmount || 0).toLocaleString()}`,
      method: o.paymentMethod || 'Cash'
    }));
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
                <div className="tp-tax-total-value">₹{Math.round(totalTax).toLocaleString()}.00</div>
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
