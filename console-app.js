// Airport Simulation Console Application

// Import the simulation modules
// Since we're in a single file for simplicity, we'll include the classes here

// Airport Simulation Console Application

// Import the simulation modules
// Since we're in a single file for simplicity, we'll include the classes here

class Aircraft {
    constructor(id) {
        this.id = id;
        this.state = 'approaching'; // approaching, landing, taxiing_to_gate, at_gate, taxiing_to_runway, taking_off, airborne
        this.runway = null;
        this.gate = null;
        this.operationTime = 0; // time spent in current operation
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
        this.length = 10000 + Math.floor(Math.random() * 2000); // Random length between 10k-12k feet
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
        this.terminal = String.fromCharCode(65 + Math.floor(Math.random() * 3)); // A, B, or C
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
}

// Global instances
const airport = new Airport();
let simulationTime = 0;
let events = [];
let isRunning = false;
let simulationSpeed = 1; // 1x speed
let selectedAircraft = null;

// Utility functions
function formatTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

function logEvent(message, type = 'info') {
    events.push({
        time: simulationTime,
        message: message,
        type: type
    });
    const prefix = type === 'success' ? '✅' : type === 'warning' ? '⚠️' : type === 'error' ? '❌' : 'ℹ️';
    console.log(`${prefix} [${formatTime(simulationTime)}] ${message}`);
}

// Simulation engine
function advanceSimulation() {
    simulationTime += 5; // Advance 5 minutes per step

    // Process each aircraft
    airport.aircraft.forEach(aircraft => {
        aircraft.operationTime += 5;

        switch (aircraft.state) {
            case 'approaching':
                // Try to land
                const freeRunway = airport.getFreeRunway();
                if (freeRunway) {
                    freeRunway.occupy(aircraft);
                    aircraft.state = 'landing';
                    aircraft.operationTime = 0;
                    logEvent(`Aircraft ${aircraft.id} started landing on Runway ${freeRunway.id}`);
                }
                break;

            case 'landing':
                if (aircraft.operationTime >= 10) { // Landing takes 10 minutes
                    aircraft.state = 'taxiing_to_gate';
                    aircraft.operationTime = 0;
                    logEvent(`Aircraft ${aircraft.id} finished landing, taxiing to gate`);
                }
                break;

            case 'taxiing_to_gate':
                const freeGate = airport.getFreeGate();
                if (freeGate && aircraft.operationTime >= 5) { // Taxiing takes 5 minutes
                    freeGate.occupy(aircraft);
                    aircraft.runway.free();
                    aircraft.state = 'at_gate';
                    aircraft.operationTime = 0;
                    logEvent(`Aircraft ${aircraft.id} arrived at Gate ${freeGate.id}`);
                }
                break;

            case 'at_gate':
                // Wait for takeoff command or just stay
                // For simplicity, aircraft at gate will eventually request takeoff
                if (aircraft.operationTime >= 30) { // Stay at gate for 30 minutes
                    aircraft.state = 'taxiing_to_runway';
                    aircraft.operationTime = 0;
                    logEvent(`Aircraft ${aircraft.id} leaving Gate ${aircraft.gate.id} for takeoff`);
                }
                break;

            case 'taxiing_to_runway':
                const takeoffRunway = airport.getFreeRunway();
                if (takeoffRunway && aircraft.operationTime >= 5) { // Taxiing takes 5 minutes
                    takeoffRunway.occupy(aircraft);
                    aircraft.gate.free();
                    aircraft.state = 'taking_off';
                    aircraft.operationTime = 0;
                    logEvent(`Aircraft ${aircraft.id} positioned on Runway ${takeoffRunway.id} for takeoff`);
                }
                break;

            case 'taking_off':
                if (aircraft.operationTime >= 10) { // Takeoff takes 10 minutes
                    aircraft.runway.free();
                    aircraft.state = 'airborne';
                    aircraft.operationTime = 0;
                    logEvent(`Aircraft ${aircraft.id} took off successfully`);
                }
                break;

            case 'airborne':
                // Aircraft has departed, remove after some time
                if (aircraft.operationTime >= 5) {
                    airport.removeAircraft(aircraft.id);
                    logEvent(`Aircraft ${aircraft.id} departed airport`);
                }
                break;
        }
    });
}

// Display functions
function displayStatus() {
    console.clear();
    console.log('='.repeat(60));
    console.log('AIRPORT SIMULATION - CONSOLE APPLICATION');
    console.log('='.repeat(60));
    console.log(`Simulation Time: ${formatTime(simulationTime)}`);
    console.log(`Status: ${isRunning ? 'RUNNING' : 'STOPPED'}`);
    console.log('');

    // Aircraft status
    console.log('AIRCRAFT STATUS:');
    console.log('-'.repeat(40));
    if (airport.aircraft.length === 0) {
        console.log('No aircraft in simulation');
    } else {
        airport.aircraft.forEach(aircraft => {
            const runwayInfo = aircraft.runway ? ` (Runway ${aircraft.runway.id})` : '';
            const gateInfo = aircraft.gate ? ` (Gate ${aircraft.gate.id})` : '';
            console.log(`${aircraft.id}: ${aircraft.state}${runwayInfo}${gateInfo}`);
        });
    }
    console.log('');

    // Runway status
    console.log('RUNWAY STATUS:');
    console.log('-'.repeat(40));
    airport.runways.forEach(runway => {
        const status = runway.occupied ? `OCCUPIED by ${runway.aircraft.id}` : 'FREE';
        console.log(`Runway ${runway.id}: ${status}`);
    });
    console.log('');

    // Gate status
    console.log('GATE STATUS:');
    console.log('-'.repeat(40));
    airport.gates.forEach(gate => {
        const status = gate.occupied ? `OCCUPIED by ${gate.aircraft.id}` : 'FREE';
        console.log(`Gate ${gate.id}: ${status}`);
    });
    console.log('');

    // Recent events
    console.log('RECENT EVENTS:');
    console.log('-'.repeat(40));
    const recentEvents = events.slice(-5);
    if (recentEvents.length === 0) {
        console.log('No events yet');
    } else {
        recentEvents.forEach(event => {
            console.log(`[${formatTime(event.time)}] ${event.message}`);
        });
    }
    console.log('');
    console.log('Commands: (s)tart, (p)ause, (a)dd aircraft, (r)eset, (q)uit');
}

// Command handling
function handleCommand(command) {
    switch (command.toLowerCase()) {
        case 's':
        case 'start':
            if (!isRunning) {
                isRunning = true;
                console.log('Simulation started');
            }
            break;
        case 'p':
        case 'pause':
            if (isRunning) {
                isRunning = false;
                console.log('Simulation paused');
            }
            break;
        case 'a':
        case 'add':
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
            logEvent(`New aircraft ${id} added (${aircraft.state})`);
            break;
        case 'r':
        case 'reset':
            airport.aircraft = [];
            airport.runways.forEach(r => r.free());
            airport.gates.forEach(g => g.free());
            simulationTime = 0;
            events = [];
            isRunning = false;
            console.log('Simulation reset');
            break;
        case 'q':
        case 'quit':
            console.log('Exiting simulation...');
            process.exit(0);
            break;
        default:
            console.log('Unknown command. Use: s(start), p(pause), a(add), r(reset), q(quit)');
    }
}

// Main application loop
function main() {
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

    console.log('Airport Simulation Console Application');
    console.log('=====================================');
    console.log('Controls:');
    console.log('  s/start - Start simulation');
    console.log('  p/pause - Pause simulation');
    console.log('  a/add - Add random aircraft');
    console.log('  r/reset - Reset simulation');
    console.log('  q/quit - Exit application');
    console.log('');

    // Set up input handling
    const readline = require('readline');
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        prompt: '> '
    });

    rl.prompt();

    rl.on('line', (line) => {
        handleCommand(line.trim());
        rl.prompt();
    }).on('close', () => {
        console.log('Exiting...');
        process.exit(0);
    });

    // Simulation loop
    setInterval(() => {
        if (isRunning) {
            advanceSimulation();
        }
        displayStatus();
    }, 2000); // Update every 2 seconds
}

// Run the application
main();