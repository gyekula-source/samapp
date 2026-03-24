// Airport Simulation Engine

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

// Initialize with some sample data for testing
function initializeSampleData() {
    // Add a few aircraft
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
}

// Uncomment to initialize with sample data
// initializeSampleData();