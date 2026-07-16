import React, { useState, useEffect } from 'react';
import MapComponent from './components/MapComponent';
import Dashboard from './components/Dashboard';
import './App.css';

function App() {
  const [busLocations, setBusLocations] = useState([]);
  const [selectedBus, setSelectedBus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ws, setWs] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchBusLocations = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/gps/buses');
      const data = await response.json();
      setBusLocations(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching bus locations:', error);
    }
  };

  const connectWebSocket = () => {
    try {
      const socket = new WebSocket('ws://localhost:8000/ws/locations');
      
      socket.onopen = () => {
        console.log('WebSocket connected');
      };
      
      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'location_update') {
            const updatedBus = data.data;
            setBusLocations(prev => {
              const index = prev.findIndex(b => b.bus_id === updatedBus.bus_id);
              if (index >= 0) {
                const newLocations = [...prev];
                newLocations[index] = updatedBus;
                return newLocations;
              }
              return [...prev, updatedBus];
            });
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };
      
      socket.onclose = () => {
        console.log('WebSocket disconnected, reconnecting...');
        setTimeout(connectWebSocket, 3000);
      };
      
      setWs(socket);
    } catch (error) {
      console.error('Error connecting to WebSocket:', error);
    }
  };

  useEffect(() => {
    fetchBusLocations();
    connectWebSocket();
    return () => {
      if (ws) ws.close();
    };
  }, []);

  const simulateMovement = () => {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    
    busLocations.forEach(bus => {
      const location = {
        bus_id: bus.bus_id,
        latitude: bus.latitude + (Math.random() - 0.5) * 0.001,
        longitude: bus.longitude + (Math.random() - 0.5) * 0.001,
        speed: 20 + Math.random() * 15,
        status: bus.status,
        passengers: bus.passengers
      };
      ws.send(JSON.stringify(location));
    });
  };

  useEffect(() => {
    const interval = setInterval(simulateMovement, 3000);
    return () => clearInterval(interval);
  }, [busLocations, ws]);

  return (
    <div className="App">
      {/* Header */}
      <header className="app-header">
        <div className="logo-section">
          <div className="logo-icon">🛡️</div>
          <div>
            <h1>SafeX Student Transport</h1>
            <p className="subtitle">Real-Time GPS Tracking System</p>
          </div>
        </div>
        <div className="header-right">
          <div className="time-display">
            {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
          <span className={'live-indicator ' + (ws?.readyState === WebSocket.OPEN ? 'connected' : 'disconnected')}>
            ● {ws?.readyState === WebSocket.OPEN ? 'LIVE' : 'CONNECTING...'}
          </span>
        </div>
      </header>
      
      <div className="main-container">
        <div className="map-wrapper">
          <MapComponent 
            busLocations={busLocations}
            onBusSelect={setSelectedBus}
          />
        </div>
        <div className="dashboard-wrapper">
          <Dashboard 
            busLocations={busLocations}
            selectedBus={selectedBus}
            loading={loading}
          />
        </div>
      </div>
      
      {/* Footer */}
      <footer className="app-footer">
        <p>© 2026 SafeX Solutions | Student Pick-and-Drop System v2.0</p>
      </footer>
    </div>
  );
}

export default App;