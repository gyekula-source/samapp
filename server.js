const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Serve static files
app.use(express.static(path.join(__dirname)));
app.use(express.json());

// Simulation classes (same as console app)
class Aircraft {
    constructor(id) {
        this.id = id;
        this.state = 'approaching';
        this.runway = null;
        this.gate = null;
        this.operationTime = 0;
        this.flightNumber = this.generateFlightNumber();
        this.airline = this.getRandomAirline();
        this.destination = this.getRandomDestination();
    }

    generateFlightNumber() {
        const airlines = ['AA', 'UA', 'DL', 'SW', 'WN', 'JB', 'NK'];
        const airline = airlines[Math.floor(Math.random() * airlines.length)];
        const number = Math.floor(Math.random() * 9000) + 1000;
        return `${airline}${number}`;
    }

    getRandomAirline() {
        const airlines = ['American Airlines', 'United Airlines', 'Delta Air Lines', 'Southwest Airlines', 'JetBlue Airways', 'Spirit Airlines'];
        return airlines[Math.floor(Math.random() * airlines.length)];
    }

    getRandomDestination() {
        const destinations = ['New York (JFK)', 'Los Angeles (LAX)', 'Chicago (ORD)', 'Dallas (DFW)', 'Denver (DEN)', 'Seattle (SEA)', 'Miami (MIA)', 'Boston (BOS)'];
        return destinations[Math.floor(Math.random() * destinations.length)];
    }
}

class Runway {
    constructor(id) {
        this.id = id;
        this.occupied = false;
        this.aircraft = null;
        this.length = 10000 + Math.floor(Math.random() * 2000);
    }

    occupy(aircraft) {
        this.occupied = true;
        this.aircraft = aircraft;
        aircraft.runway = this;
    }

    free() {
        this.occupied = false;
        if (this.aircraft) {
            this.aircraft.runway = null;
        }
        this.aircraft = null;
    }
}

class Gate {
    constructor(id) {
        this.id = id;
        this.occupied = false;
        this.aircraft = null;
        this.terminal = String.fromCharCode(65 + Math.floor(Math.random() * 3));
        this.services = ['jetway', 'power', 'water'][Math.floor(Math.random() * 3)];
    }

    occupy(aircraft) {
        this.occupied = true;
        this.aircraft = aircraft;
        aircraft.gate = this;
    }

    free() {
        this.occupied = false;
        if (this.aircraft) {
            this.aircraft.gate = null;
        }
        this.aircraft = null;
    }
}

class Airport {
    constructor() {
        this.aircraft = [];
        this.runways = [new Runway(1), new Runway(2)];
        this.gates = [];
        for (let i = 1; i <= 8; i++) {
            this.gates.push(new Gate(i));
        }
        this.name = 'International Airport';
        this.code = 'INT';
        this.weather = 'Clear skies, 72°F';
        this.totalLandings = 0;
        this.totalTakeoffs = 0;
    }

    addAircraft(aircraft) {
        this.aircraft.push(aircraft);
        this.broadcastUpdate();
    }

    removeAircraft(id) {
        const index = this.aircraft.findIndex(a => a.id === id);
        if (index !== -1) {
            const aircraft = this.aircraft[index];
            if (aircraft.runway) {
                aircraft.runway.free();
            }
            if (aircraft.gate) {
                aircraft.gate.free();
            }
            this.aircraft.splice(index, 1);
            this.broadcastUpdate();
        }
    }

    getFreeRunway() {
        return this.runways.find(r => !r.occupied);
    }

    getFreeGate() {
        return this.gates.find(g => !g.occupied);
    }

    getAircraftById(id) {
        return this.aircraft.find(a => a.id === id);
    }

    getStats() {
        const stats = {
            totalAircraft: this.aircraft.length,
            activeAircraft: this.aircraft.filter(a => a.state !== 'airborne').length,
            freeRunways: this.runways.filter(r => !r.occupied).length,
            freeGates: this.gates.filter(g => !g.occupied).length,
            landings: this.totalLandings,
            takeoffs: this.totalTakeoffs
        };
        return stats;
    }

    broadcastUpdate() {
        const data = {
            airport: {
                name: this.name,
                code: this.code,
                weather: this.weather,
                stats: this.getStats()
            },
            aircraft: this.aircraft.map(a => ({
                id: a.id,
                flightNumber: a.flightNumber,
                airline: a.airline,
                destination: a.destination,
                state: a.state,
                runway: a.runway ? { id: a.runway.id, length: a.runway.length } : null,
                gate: a.gate ? { id: a.gate.id, terminal: a.gate.terminal, services: a.gate.services } : null,
                operationTime: a.operationTime
            })),
            runways: this.runways.map(r => ({
                id: r.id,
                occupied: r.occupied,
                length: r.length,
                aircraft: r.aircraft ? r.aircraft.flightNumber : null
            })),
            gates: this.gates.map(g => ({
                id: g.id,
                occupied: g.occupied,
                terminal: g.terminal,
                services: g.services,
                aircraft: g.aircraft ? g.aircraft.flightNumber : null
            })),
            simulationTime: simulationTime,
            isRunning: isRunning,
            simulationSpeed: simulationSpeed,
            events: events.slice(-10)
        };
        io.emit('update', data);
    }
}

const airport = new Airport();
let simulationTime = 0;
let events = [];
let isRunning = false;
let simulationSpeed = 1;

function formatTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

function logEvent(message, type = 'info') {
    events.push({
        time: simulationTime,
        message: message,
        type: type,
        timestamp: new Date().toISOString()
    });
    console.log(`[${formatTime(simulationTime)}] ${message}`);
}

function advanceSimulation() {
    simulationTime += 5 * simulationSpeed;

    airport.aircraft.forEach(aircraft => {
        aircraft.operationTime += 5 * simulationSpeed;

        switch (aircraft.state) {
            case 'approaching':
                const freeRunway = airport.getFreeRunway();
                if (freeRunway) {
                    freeRunway.occupy(aircraft);
                    aircraft.state = 'landing';
                    aircraft.operationTime = 0;
                    logEvent(`Aircraft ${aircraft.flightNumber} started landing on Runway ${freeRunway.id}`, 'success');
                    airport.totalLandings++;
                }
                break;

            case 'landing':
                if (aircraft.operationTime >= 10) {
                    aircraft.state = 'taxiing_to_gate';
                    aircraft.operationTime = 0;
                    logEvent(`Aircraft ${aircraft.flightNumber} finished landing, taxiing to gate`, 'info');
                }
                break;

            case 'taxiing_to_gate':
                const freeGate = airport.getFreeGate();
                if (freeGate && aircraft.operationTime >= 5) {
                    freeGate.occupy(aircraft);
                    aircraft.runway.free();
                    aircraft.state = 'at_gate';
                    aircraft.operationTime = 0;
                    logEvent(`Aircraft ${aircraft.flightNumber} arrived at Gate ${freeGate.terminal}${freeGate.id}`, 'success');
                }
                break;

            case 'at_gate':
                if (aircraft.operationTime >= 30) {
                    aircraft.state = 'taxiing_to_runway';
                    aircraft.operationTime = 0;
                    logEvent(`Aircraft ${aircraft.flightNumber} leaving Gate ${aircraft.gate.terminal}${aircraft.gate.id} for takeoff`, 'info');
                }
                break;

            case 'taxiing_to_runway':
                const takeoffRunway = airport.getFreeRunway();
                if (takeoffRunway && aircraft.operationTime >= 5) {
                    takeoffRunway.occupy(aircraft);
                    aircraft.gate.free();
                    aircraft.state = 'taking_off';
                    aircraft.operationTime = 0;
                    logEvent(`Aircraft ${aircraft.flightNumber} positioned on Runway ${takeoffRunway.id} for takeoff`, 'info');
                }
                break;

            case 'taking_off':
                if (aircraft.operationTime >= 10) {
                    aircraft.runway.free();
                    aircraft.state = 'airborne';
                    aircraft.operationTime = 0;
                    logEvent(`Aircraft ${aircraft.flightNumber} took off successfully to ${aircraft.destination}`, 'success');
                    airport.totalTakeoffs++;
                }
                break;

            case 'airborne':
                if (aircraft.operationTime >= 5) {
                    airport.removeAircraft(aircraft.id);
                    logEvent(`Aircraft ${aircraft.flightNumber} departed airport`, 'info');
                }
                break;
        }
    });
}

// API endpoints
app.get('/api/status', (req, res) => {
    res.json({
        airport: {
            name: airport.name,
            code: airport.code,
            weather: airport.weather,
            stats: airport.getStats()
        },
        aircraft: airport.aircraft,
        runways: airport.runways,
        gates: airport.gates,
        simulationTime: simulationTime,
        isRunning: isRunning,
        simulationSpeed: simulationSpeed,
        events: events.slice(-10)
    });
});

app.post('/api/start', (req, res) => {
    isRunning = true;
    logEvent('Simulation started', 'success');
    airport.broadcastUpdate();
    res.json({ success: true });
});

app.post('/api/pause', (req, res) => {
    isRunning = false;
    logEvent('Simulation paused', 'warning');
    airport.broadcastUpdate();
    res.json({ success: true });
});

app.post('/api/reset', (req, res) => {
    airport.aircraft = [];
    airport.runways.forEach(r => r.free());
    airport.gates.forEach(g => g.free());
    airport.totalLandings = 0;
    airport.totalTakeoffs = 0;
    simulationTime = 0;
    events = [];
    isRunning = false;
    simulationSpeed = 1;
    logEvent('Simulation reset', 'warning');
    airport.broadcastUpdate();
    res.json({ success: true });
});

app.post('/api/set-speed', (req, res) => {
    const { speed } = req.body;

    if (typeof speed !== 'number' || speed <= 0) {
        return res.status(400).json({ success: false, message: 'Invalid speed value' });
    }

    simulationSpeed = speed;
    logEvent(`Simulation speed set to ${speed}x`, 'info');
    airport.broadcastUpdate();
    res.json({ success: true, simulationSpeed });
});

app.post('/api/step', (req, res) => {
    advanceSimulation();
    airport.broadcastUpdate();
    res.json({ success: true, simulationTime });
});

app.post('/api/remove-aircraft/:id', (req, res) => {
    const aircraft = airport.getAircraftById(req.params.id);
    if (!aircraft) {
        return res.status(404).json({ success: false, message: 'Aircraft not found' });
    }

    airport.removeAircraft(req.params.id);
    logEvent(`Aircraft ${aircraft.flightNumber} removed manually`, 'warning');
    airport.broadcastUpdate();
    res.json({ success: true });
});

app.post('/api/add-aircraft', (req, res) => {
    const id = `AC${Date.now().toString().slice(-4)}`;
    const aircraft = new Aircraft(id);
    aircraft.state = Math.random() > 0.5 ? 'approaching' : 'at_gate';
    if (aircraft.state === 'at_gate') {
        const freeGate = airport.getFreeGate();
        if (freeGate) {
            freeGate.occupy(aircraft);
            aircraft.gate = freeGate;
        }
    }
    airport.addAircraft(aircraft);
    logEvent(`New aircraft ${aircraft.flightNumber} added`, 'success');
    res.json({ success: true, aircraft: aircraft });
});

app.post('/api/takeoff/:id', (req, res) => {
    const aircraft = airport.getAircraftById(req.params.id);
    if (aircraft && aircraft.state === 'at_gate') {
        aircraft.state = 'taxiing_to_runway';
        aircraft.operationTime = 0;
        logEvent(`Manual takeoff initiated for ${aircraft.flightNumber}`, 'success');
        airport.broadcastUpdate();
        res.json({ success: true });
    } else {
        res.status(400).json({ success: false, message: 'Aircraft not ready for takeoff' });
    }
});

app.post('/api/land/:id', (req, res) => {
    const aircraft = airport.getAircraftById(req.params.id);
    if (aircraft && aircraft.state === 'approaching') {
        const freeRunway = airport.getFreeRunway();
        if (freeRunway) {
            freeRunway.occupy(aircraft);
            aircraft.state = 'landing';
            aircraft.operationTime = 0;
            logEvent(`Manual landing initiated for ${aircraft.flightNumber}`, 'success');
            airport.totalLandings++;
            airport.broadcastUpdate();
            res.json({ success: true });
        } else {
            res.status(400).json({ success: false, message: 'No free runways' });
        }
    } else {
        res.status(400).json({ success: false, message: 'Aircraft not approaching' });
    }
});

// WebSocket connection
io.on('connection', (socket) => {
    console.log('Client connected');
    airport.broadcastUpdate();

    socket.on('disconnect', () => {
        console.log('Client disconnected');
    });
});

// Initialize with some aircraft
const aircraft1 = new Aircraft('AA101');
aircraft1.state = 'approaching';
airport.addAircraft(aircraft1);

const aircraft2 = new Aircraft('UA202');
aircraft2.state = 'at_gate';
const gate = airport.getFreeGate();
if (gate) {
    gate.occupy(aircraft2);
    aircraft2.gate = gate;
}
airport.addAircraft(aircraft2);

// Simulation loop
setInterval(() => {
    if (isRunning) {
        advanceSimulation();
    }
    airport.broadcastUpdate();
}, 2000);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Airport Simulation Server running on port ${PORT}`);
    console.log(`Open http://localhost:${PORT} in your browser`);
});