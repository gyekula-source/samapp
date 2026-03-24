// Airport Simulation Data Models

class Aircraft {
    constructor(id) {
        this.id = id;
        this.state = 'approaching'; // approaching, landing, taxiing_to_gate, at_gate, taxiing_to_runway, taking_off, airborne
        this.runway = null;
        this.gate = null;
        this.operationTime = 0; // time spent in current operation
    }
}

class Runway {
    constructor(id) {
        this.id = id;
        this.occupied = false;
        this.aircraft = null;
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
        this.gates = [new Gate(1), new Gate(2), new Gate(3), new Gate(4)];
    }

    addAircraft(aircraft) {
        this.aircraft.push(aircraft);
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
        }
    }

    getFreeRunway() {
        return this.runways.find(r => !r.occupied);
    }

    getFreeGate() {
        return this.gates.find(g => !g.occupied);
    }
}

// Global instances
const airport = new Airport();
let simulationTime = 0;
let events = [];

// Utility functions
function formatTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

function logEvent(message) {
    events.push({
        time: simulationTime,
        message: message
    });
    console.log(`[${formatTime(simulationTime)}] ${message}`);
}

function resetAirport() {
    airport.aircraft = [];
    airport.runways.forEach(r => r.free());
    airport.gates.forEach(g => g.free());
    simulationTime = 0;
    events = [];
}