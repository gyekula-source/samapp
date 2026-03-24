// Airport Simulation Interactive Console Application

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

const airport = new Airport();
let simulationTime = 0;
let events = [];
let isRunning = false;
let simulationSpeed = 1;
let selectedAircraft = null;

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
                    logEvent(`✈️ Aircraft ${aircraft.flightNumber} (${aircraft.id}) started landing on Runway ${freeRunway.id}`, 'success');
                    airport.totalLandings++;
                }
                break;

            case 'landing':
                if (aircraft.operationTime >= 10) {
                    aircraft.state = 'taxiing_to_gate';
                    aircraft.operationTime = 0;
                    logEvent(`🛤️ Aircraft ${aircraft.flightNumber} finished landing, taxiing to gate`, 'info');
                }
                break;

            case 'taxiing_to_gate':
                const freeGate = airport.getFreeGate();
                if (freeGate && aircraft.operationTime >= 5) {
                    freeGate.occupy(aircraft);
                    aircraft.runway.free();
                    aircraft.state = 'at_gate';
                    aircraft.operationTime = 0;
                    logEvent(`🏢 Aircraft ${aircraft.flightNumber} arrived at Gate ${freeGate.terminal}${freeGate.id}`, 'success');
                }
                break;

            case 'at_gate':
                if (aircraft.operationTime >= 30) {
                    aircraft.state = 'taxiing_to_runway';
                    aircraft.operationTime = 0;
                    logEvent(`🚀 Aircraft ${aircraft.flightNumber} leaving Gate ${aircraft.gate.terminal}${aircraft.gate.id} for takeoff`, 'info');
                }
                break;

            case 'taxiing_to_runway':
                const takeoffRunway = airport.getFreeRunway();
                if (takeoffRunway && aircraft.operationTime >= 5) {
                    takeoffRunway.occupy(aircraft);
                    aircraft.gate.free();
                    aircraft.state = 'taking_off';
                    aircraft.operationTime = 0;
                    logEvent(`🛫 Aircraft ${aircraft.flightNumber} positioned on Runway ${takeoffRunway.id} for takeoff`, 'info');
                }
                break;

            case 'taking_off':
                if (aircraft.operationTime >= 10) {
                    aircraft.runway.free();
                    aircraft.state = 'airborne';
                    aircraft.operationTime = 0;
                    logEvent(`✈️ Aircraft ${aircraft.flightNumber} took off successfully to ${aircraft.destination}`, 'success');
                    airport.totalTakeoffs++;
                }
                break;

            case 'airborne':
                if (aircraft.operationTime >= 5) {
                    airport.removeAircraft(aircraft.id);
                    logEvent(`🏁 Aircraft ${aircraft.flightNumber} departed airport`, 'info');
                }
                break;
        }
    });
}

function displayStatus() {
    console.clear();
    console.log('='.repeat(80));
    console.log(`🛩️  ${airport.name} (${airport.code}) - AIRPORT SIMULATION`);
    console.log('='.repeat(80));
    console.log(`⏰ Simulation Time: ${formatTime(simulationTime)} | Status: ${isRunning ? '▶️ RUNNING' : '⏸️ STOPPED'} | Speed: ${simulationSpeed}x`);
    console.log(`🌤️ Weather: ${airport.weather}`);
    console.log('');

    const stats = airport.getStats();
    console.log('📊 STATISTICS:');
    console.log('-'.repeat(50));
    console.log(`Total Aircraft: ${stats.totalAircraft} | Active: ${stats.activeAircraft}`);
    console.log(`Runways: ${stats.freeRunways}/${airport.runways.length} free | Gates: ${stats.freeGates}/${airport.gates.length} free`);
    console.log(`Operations: ${stats.landings} landings, ${stats.takeoffs} takeoffs`);
    console.log('');

    console.log('✈️ AIRCRAFT STATUS:');
    console.log('-'.repeat(50));
    if (airport.aircraft.length === 0) {
        console.log('No aircraft in simulation');
    } else {
        airport.aircraft.forEach(aircraft => {
            const runwayInfo = aircraft.runway ? ` (Runway ${aircraft.runway.id})` : '';
            const gateInfo = aircraft.gate ? ` (Gate ${aircraft.gate.terminal}${aircraft.gate.id})` : '';
            const selected = selectedAircraft && selectedAircraft.id === aircraft.id ? ' 👈 SELECTED' : '';
            console.log(`${aircraft.flightNumber} (${aircraft.id}): ${aircraft.state}${runwayInfo}${gateInfo}${selected}`);
            console.log(`   ${aircraft.airline} → ${aircraft.destination}`);
        });
    }
    console.log('');

    console.log('🛤️ RUNWAY STATUS:');
    console.log('-'.repeat(50));
    airport.runways.forEach(runway => {
        const status = runway.occupied ? `🚫 OCCUPIED by ${runway.aircraft.flightNumber}` : '✅ FREE';
        console.log(`Runway ${runway.id} (${runway.length}ft): ${status}`);
    });
    console.log('');

    console.log('🏢 GATE STATUS:');
    console.log('-'.repeat(50));
    airport.gates.forEach(gate => {
        const status = gate.occupied ? `🚫 OCCUPIED by ${gate.aircraft.flightNumber}` : '✅ FREE';
        console.log(`Gate ${gate.terminal}${gate.id} (${gate.services}): ${status}`);
    });
    console.log('');

    console.log('📝 RECENT EVENTS:');
    console.log('-'.repeat(50));
    const recentEvents = events.slice(-8);
    if (recentEvents.length === 0) {
        console.log('No events yet');
    } else {
        recentEvents.forEach(event => {
            console.log(`${event.message}`);
        });
    }
    console.log('');
    console.log('🎮 COMMANDS:');
    console.log('  (s)tart | (p)ause | (a)dd aircraft | (r)eset | (q)uit');
    console.log('  (f)aster | s(l)ower | (i)nfo <id> | (c)lear selection');
    console.log('  (t)akeoff <id> | (l)and <id> | (w)eather | (h)elp');
}

function handleCommand(command) {
    const parts = command.trim().split(' ');
    const cmd = parts[0].toLowerCase();
    const arg = parts[1];

    switch (cmd) {
        case 's':
        case 'start':
            if (!isRunning) {
                isRunning = true;
                logEvent('Simulation started', 'success');
            }
            break;
        case 'p':
        case 'pause':
            if (isRunning) {
                isRunning = false;
                logEvent('Simulation paused', 'warning');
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
            logEvent(`New aircraft ${aircraft.flightNumber} (${aircraft.id}) added (${aircraft.state})`, 'success');
            break;
        case 'r':
        case 'reset':
            airport.aircraft = [];
            airport.runways.forEach(r => r.free());
            airport.gates.forEach(g => g.free());
            airport.totalLandings = 0;
            airport.totalTakeoffs = 0;
            simulationTime = 0;
            events = [];
            isRunning = false;
            selectedAircraft = null;
            simulationSpeed = 1;
            logEvent('Simulation reset', 'warning');
            break;
        case 'f':
        case 'faster':
            if (simulationSpeed < 4) {
                simulationSpeed *= 2;
                logEvent(`Simulation speed increased to ${simulationSpeed}x`, 'info');
            }
            break;
        case 'l':
        case 'slower':
            if (simulationSpeed > 0.25) {
                simulationSpeed /= 2;
                logEvent(`Simulation speed decreased to ${simulationSpeed}x`, 'info');
            }
            break;
        case 'i':
        case 'info':
            if (arg) {
                const aircraft = airport.getAircraftById(arg);
                if (aircraft) {
                    selectedAircraft = aircraft;
                    console.log(`\n📋 Aircraft Details:`);
                    console.log(`Flight: ${aircraft.flightNumber}`);
                    console.log(`ID: ${aircraft.id}`);
                    console.log(`Airline: ${aircraft.airline}`);
                    console.log(`Destination: ${aircraft.destination}`);
                    console.log(`State: ${aircraft.state}`);
                    console.log(`Operation Time: ${aircraft.operationTime} minutes`);
                    if (aircraft.runway) console.log(`Runway: ${aircraft.runway.id}`);
                    if (aircraft.gate) console.log(`Gate: ${aircraft.gate.terminal}${aircraft.gate.id}`);
                    console.log('');
                } else {
                    console.log(`❌ Aircraft ${arg} not found`);
                }
            } else {
                console.log('❌ Please specify aircraft ID: info <id>');
            }
            break;
        case 'c':
        case 'clear':
            selectedAircraft = null;
            console.log('Selection cleared');
            break;
        case 't':
        case 'takeoff':
            if (arg) {
                const aircraft = airport.getAircraftById(arg);
                if (aircraft && aircraft.state === 'at_gate') {
                    aircraft.state = 'taxiing_to_runway';
                    aircraft.operationTime = 0;
                    logEvent(`Manual takeoff initiated for ${aircraft.flightNumber}`, 'success');
                } else {
                    console.log('❌ Aircraft not found or not ready for takeoff');
                }
            } else {
                console.log('❌ Please specify aircraft ID: takeoff <id>');
            }
            break;
        case 'land':
            if (arg) {
                const aircraft = airport.getAircraftById(arg);
                if (aircraft && aircraft.state === 'approaching') {
                    const freeRunway = airport.getFreeRunway();
                    if (freeRunway) {
                        freeRunway.occupy(aircraft);
                        aircraft.state = 'landing';
                        aircraft.operationTime = 0;
                        logEvent(`Manual landing initiated for ${aircraft.flightNumber}`, 'success');
                        airport.totalLandings++;
                    } else {
                        console.log('❌ No free runways available');
                    }
                } else {
                    console.log('❌ Aircraft not found or not approaching');
                }
            } else {
                console.log('❌ Please specify aircraft ID: land <id>');
            }
            break;
        case 'w':
        case 'weather':
            const conditions = ['Clear skies', 'Partly cloudy', 'Overcast', 'Light rain', 'Heavy rain', 'Foggy'];
            const temps = ['65°F', '72°F', '78°F', '82°F', '68°F', '75°F'];
            airport.weather = `${conditions[Math.floor(Math.random() * conditions.length)]}, ${temps[Math.floor(Math.random() * temps.length)]}`;
            logEvent(`Weather updated: ${airport.weather}`, 'info');
            break;
        case 'h':
        case 'help':
            console.log('\n🎮 AVAILABLE COMMANDS:');
            console.log('  s/start - Start simulation');
            console.log('  p/pause - Pause simulation');
            console.log('  a/add - Add random aircraft');
            console.log('  r/reset - Reset simulation');
            console.log('  q/quit - Exit application');
            console.log('  f/faster - Increase simulation speed');
            console.log('  l/slower - Decrease simulation speed');
            console.log('  i/info <id> - Show detailed aircraft info');
            console.log('  c/clear - Clear aircraft selection');
            console.log('  t/takeoff <id> - Force takeoff for aircraft');
            console.log('  land <id> - Force landing for aircraft');
            console.log('  w/weather - Change weather conditions');
            console.log('  h/help - Show this help');
            console.log('');
            break;
        case 'q':
        case 'quit':
            console.log('Exiting simulation... 👋');
            process.exit(0);
            break;
        default:
            console.log('❓ Unknown command. Type "help" for available commands.');
    }
}

function main() {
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

    console.log('🛩️ Interactive Airport Simulation Console Application');
    console.log('===================================================');
    console.log('Type "help" for available commands');
    console.log('');

    const readline = require('readline');
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        prompt: '✈️ > '
    });

    rl.prompt();

    rl.on('line', (line) => {
        handleCommand(line.trim());
        rl.prompt();
    }).on('close', () => {
        console.log('Exiting... 👋');
        process.exit(0);
    });

    setInterval(() => {
        if (isRunning) {
            advanceSimulation();
        }
        displayStatus();
    }, 2000);
}

main();