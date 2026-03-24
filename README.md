# Airport Simulation System

## Overview
This is a simulation of airport operations managing multiple aircraft using runways and gates to prevent collisions and conflicts. Aircraft can land (use runway, land, taxi to gate) or take off (taxi to runway, take off).

## System Structure

### Files
- `server.js`: Node.js server with WebSocket real-time updates
- `package.json`: Project dependencies and scripts
- `index.html`: Main dashboard displaying overall airport status
- `runways.html`: Detailed view of runway statuses and operations
- `gates.html`: Detailed view of gate statuses and operations
- `aircraft.html`: Aircraft management interface
- `simulation.html`: Simulation control panel
- `styles.css`: Common CSS styles for web pages
- `console-app-interactive.js`: Enhanced interactive console application

### Components
- **Aircraft**: Represents individual planes with states (approaching, landing, taxiing, at_gate, departing, airborne)
- **Runway**: Airport runways that can be occupied or free
- **Gate**: Terminal gates that can be occupied or free
- **Airport**: Main controller managing all resources and operations

### Operations
1. **Landing Sequence**:
   - Aircraft approaches airport
   - Waits for available runway
   - Lands on runway (10 minutes)
   - Taxis to available gate (5 minutes)
   - Parks at gate

2. **Take-off Sequence**:
   - Aircraft at gate
   - Taxis to available runway (5 minutes)
   - Takes off from runway (10 minutes)
   - Departs airport

### Conflict Prevention
- Runways can only be used by one aircraft at a time
- Gates can only be occupied by one aircraft at a time
- Aircraft queue for resources when unavailable
- Simulation advances in time steps to manage concurrent operations

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation
```bash
npm install
```

### Running the Application

#### Real-time Web Application (Recommended)
```bash
npm start
```
Then open http://localhost:3000 in your browser.

**Features:**
- Real-time updates via WebSockets
- Live dashboard with statistics
- Interactive aircraft management
- Manual takeoff/landing controls
- Simulation controls with speed adjustment

#### Console Application (Alternative)
```bash
node console-app-interactive.js
```

**Features:**
- Interactive terminal interface
- Speed control and manual operations
- Aircraft selection and detailed info
- Weather simulation

## Technologies
- **Server**: Node.js, Express, Socket.IO (WebSockets)
- **Client**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Console App**: Node.js