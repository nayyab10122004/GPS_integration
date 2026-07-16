import React from 'react';
import './Dashboard.css';

const Dashboard = ({ busLocations, selectedBus, loading }) => {
  const totalBuses = busLocations.length || 5;
  const activeBuses = busLocations.filter(b => b.status === 'active').length || 3;
  const totalStudents = busLocations.reduce((sum, b) => sum + (b.passengers || 0), 0) || 28;
console.log('Dashboard updating:', busLocations);
  return (
    <div className="dashboard-content">
      {/* Welcome Section */}
      <div className="welcome-section">
        <h2>Welcome, Admin</h2>
        <p className="date">Wednesday, July 16, 2026</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">🚌</div>
          <div className="stat-info">
            <span className="stat-value">{activeBuses}</span>
            <span className="stat-label">Active Vehicles</span>
            <span className="stat-sub">On Route</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">👨‍🎓</div>
          <div className="stat-info">
            <span className="stat-value">{totalStudents}</span>
            <span className="stat-label">Students Picked</span>
            <span className="stat-sub">Today</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">🗺️</div>
          <div className="stat-info">
            <span className="stat-value">5</span>
            <span className="stat-label">Routes Active</span>
            <span className="stat-sub">Today</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <span className="stat-value">12</span>
            <span className="stat-label">Trips Completed</span>
            <span className="stat-sub">Today</span>
          </div>
        </div>
      </div>

      {/* Student Pickup Trend */}
      <div className="trend-section">
        <h3>📊 Student Pickup Trend</h3>
        <div className="trend-bars">
          <div className="bar-wrapper">
            <div className="bar" style={{ height: '40%' }}></div>
            <span>7:00</span>
          </div>
          <div className="bar-wrapper">
            <div className="bar" style={{ height: '60%' }}></div>
            <span>7:30</span>
          </div>
          <div className="bar-wrapper">
            <div className="bar" style={{ height: '100%' }}></div>
            <span>8:00</span>
          </div>
          <div className="bar-wrapper">
            <div className="bar" style={{ height: '80%' }}></div>
            <span>8:30</span>
          </div>
          <div className="bar-wrapper">
            <div className="bar" style={{ height: '50%' }}></div>
            <span>9:00</span>
          </div>
          <div className="bar-wrapper">
            <div className="bar" style={{ height: '20%' }}></div>
            <span>9:30</span>
          </div>
        </div>
        <div className="trend-values">
          <span>28</span>
          <span>14</span>
          <span>7</span>
          <span>0</span>
        </div>
      </div>

      {/* Vehicle Details */}
      <div className="vehicle-details-section">
        <h3>🚌 Vehicle Details</h3>
        <div className="vehicle-card">
          <div className="vehicle-header">
            <h4>Bus #3</h4>
            <span className="status-badge on-route">On Route</span>
          </div>
          <div className="vehicle-info">
            <div className="info-row">
              <span>📍 Green Valley School</span>
            </div>
            <div className="info-row">
              <span><strong>Driver:</strong> Ali Hassan</span>
              <span><strong>Route:</strong> Route 2</span>
            </div>
            <div className="info-row">
              <span><strong>Speed:</strong> 32 km/h</span>
              <span><strong>Status:</strong> On Route</span>
            </div>
          </div>
        </div>
      </div>

      {/* Students on Board */}
      <div className="students-section">
        <h3>👨‍🎓 Students on Board (12)</h3>
        <div className="students-list">
          <div className="student-item">
            <span>👤</span>
            <div>
              <strong>Ahmed Khan</strong>
              <span>Grade 8</span>
            </div>
          </div>
          <div className="student-item">
            <span>👤</span>
            <div>
              <strong>Sara Ahmed</strong>
              <span>Grade 7</span>
            </div>
          </div>
          <div className="student-item">
            <span>👤</span>
            <div>
              <strong>Usman Ali</strong>
              <span>Grade 6</span>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts */}
      <div className="alerts-section">
        <h3>🔔 Alerts</h3>
        <div className="alert-item warning">
          <span>⚠️</span>
          <div>
            <strong>Bus 5 Delay</strong>
            <p>Traffic congestion on Main Street</p>
          </div>
        </div>
        <div className="alert-item success">
          <span>✅</span>
          <div>
            <strong>Trip Completed</strong>
            <p>12 trips completed today</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;