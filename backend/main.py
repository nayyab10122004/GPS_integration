from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import json
from datetime import datetime

# Initialize FastAPI app
app = FastAPI(
    title="Student Pick-and-Drop GPS API",
    description="Real-time GPS tracking for student transportation",
    version="1.0.0"
)

# Configure CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Store active WebSocket connections and bus locations
active_connections = []
bus_locations = {}

# Root endpoint
@app.get("/")
async def root():
    return {
        "message": "Student Pick-and-Drop GPS API",
        "version": "1.0.0",
        "status": "running",
        "timestamp": datetime.now().isoformat()
    }

# Health check endpoint
@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

# Get all bus locations
@app.get("/api/gps/buses")
async def get_bus_locations():
    """Get real-time locations of all buses"""
    # If we have real data, return it
    if bus_locations:
        return list(bus_locations.values())
    
    # Otherwise return mock data
    return [
        {
            "bus_id": 1,
            "latitude": 33.6844,
            "longitude": 73.0479,
            "speed": 25.5,
            "status": "active",
            "last_updated": datetime.now().isoformat(),
            "driver": "Ahmed Khan",
            "passengers": 15
        },
        {
            "bus_id": 2,
            "latitude": 33.6924,
            "longitude": 73.0229,
            "speed": 30.2,
            "status": "active",
            "last_updated": datetime.now().isoformat(),
            "driver": "Muhammad Ali",
            "passengers": 12
        },
        {
            "bus_id": 3,
            "latitude": 33.6784,
            "longitude": 73.0579,
            "speed": 0,
            "status": "idle",
            "last_updated": datetime.now().isoformat(),
            "driver": "Sara Khan",
            "passengers": 0
        }
    ]

# Get specific bus location
@app.get("/api/gps/bus/{bus_id}")
async def get_bus_location(bus_id: int):
    """Get location of specific bus"""
    if bus_id in bus_locations:
        return bus_locations[bus_id]
    
    # Mock data
    return {
        "bus_id": bus_id,
        "latitude": 33.6844,
        "longitude": 73.0479,
        "speed": 30.2,
        "heading": 180,
        "last_updated": datetime.now().isoformat(),
        "driver": "Ahmed Khan",
        "passengers": 15
    }

# Update bus location
@app.post("/api/gps/update")
async def update_location(location_data: dict):
    """Update a bus's current location"""
    bus_id = location_data.get("bus_id")
    if bus_id:
        bus_locations[bus_id] = {
            **location_data,
            "last_updated": datetime.now().isoformat()
        }
        return {
            "status": "success",
            "message": f"Bus {bus_id} location updated",
            "timestamp": datetime.now().isoformat()
        }
    return {"status": "error", "message": "Bus ID required"}

# Get routes
@app.get("/api/routes")
async def get_routes():
    """Get all available routes"""
    return [
        {
            "id": 1,
            "name": "Route A - Blue Area",
            "total_stops": 8,
            "estimated_time": 45,
            "stops": [
                {"lat": 33.6844, "lng": 73.0479, "name": "G-11 Stop", "students": 12},
                {"lat": 33.6854, "lng": 73.0489, "name": "G-10 Stop", "students": 8},
                {"lat": 33.6864, "lng": 73.0499, "name": "G-9 Stop", "students": 10}
            ]
        },
        {
            "id": 2,
            "name": "Route B - F-10",
            "total_stops": 6,
            "estimated_time": 35,
            "stops": [
                {"lat": 33.6924, "lng": 73.0229, "name": "F-11 Stop", "students": 10},
                {"lat": 33.6934, "lng": 73.0239, "name": "F-10 Stop", "students": 6},
                {"lat": 33.6944, "lng": 73.0249, "name": "F-9 Stop", "students": 5}
            ]
        }
    ]

# Get pickup points
@app.get("/api/students/pickup")
async def get_pickup_points():
    """Get all student pickup points"""
    return [
        {
            "id": 1,
            "lat": 33.6844,
            "lng": 73.0479,
            "student_count": 15,
            "address": "Sector G-11, Islamabad",
            "pickup_time": "07:30 AM"
        },
        {
            "id": 2,
            "lat": 33.6854,
            "lng": 73.0489,
            "student_count": 8,
            "address": "Sector G-10, Islamabad",
            "pickup_time": "07:45 AM"
        },
        {
            "id": 3,
            "lat": 33.6924,
            "lng": 73.0229,
            "student_count": 10,
            "address": "Sector F-11, Islamabad",
            "pickup_time": "08:00 AM"
        }
    ]

# WebSocket endpoint for real-time updates
@app.websocket("/ws/locations")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    active_connections.append(websocket)
    print(f"Client connected. Total connections: {len(active_connections)}")
    
    try:
        while True:
            # Receive location data from client
            data = await websocket.receive_text()
            location_data = json.loads(data)
            
            # Update bus location
            bus_id = location_data.get("bus_id")
            if bus_id:
                bus_locations[bus_id] = {
                    **location_data,
                    "last_updated": datetime.now().isoformat()
                }
                
                # Broadcast to all connected clients
                for connection in active_connections:
                    try:
                        await connection.send_text(json.dumps({
                            "type": "location_update",
                            "data": bus_locations[bus_id],
                            "timestamp": datetime.now().isoformat()
                        }))
                    except:
                        pass
                        
    except WebSocketDisconnect:
        active_connections.remove(websocket)
        print(f"Client disconnected. Total connections: {len(active_connections)}")