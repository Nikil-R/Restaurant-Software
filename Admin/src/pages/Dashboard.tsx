import React from 'react'

const Dashboard: React.FC = () => {
  return (
    <div className="dashboard-page">
      <div className="empty-state" style={{ padding: '100px 20px' }}>
        <div className="empty-state-icon">📊</div>
        <h3>Dashboard Overview</h3>
        <p>Analytics and real-time statistics will be available here soon. Stay tuned!</p>
      </div>
    </div>
  )
}

export default Dashboard
