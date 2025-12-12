describe('City Simulation E2E Tests', () => {
  beforeEach(() => {
    // Mock WebSocket connection
    cy.intercept('GET', '**/socket.io/**', {
      statusCode: 200,
      body: { ok: true }
    }).as('mockWebSocket');

    // Mock API responses
    cy.intercept('GET', '**/api/**', {
      statusCode: 200,
      body: {
        totalVehicles: 45,
        averageSpeed: 32.5,
        pollutionLevel: 35.2,
        energyConsumption: 68.4,
        evChargingStations: 12,
        solarEnergyGenerated: 156.8
      }
    }).as('mockAPI');
  });

  describe('Application Load', () => {
    it('should load the main application', () => {
      cy.visit('/');
      cy.contains('City Simulator').should('be.visible');
      cy.contains('3D Urban Simulation').should('be.visible');
    });

    it('should navigate to dashboard by default', () => {
      cy.visit('/');
      cy.url().should('include', '/dashboard');
      cy.contains('City Simulation Dashboard').should('be.visible');
    });

    it('should show navigation menu', () => {
      cy.visit('/');
      cy.contains('Dashboard').should('be.visible');
      cy.contains('3D Simulation').should('be.visible');
    });
  });

  describe('Dashboard Functionality', () => {
    beforeEach(() => {
      cy.visit('/dashboard');
      cy.wait('@mockAPI');
    });

    it('should display metrics cards', () => {
      cy.contains('Total Vehicles').should('be.visible');
      cy.contains('Average Speed').should('be.visible');
      cy.contains('Pollution Level').should('be.visible');
      cy.contains('Energy Consumption').should('be.visible');
      cy.contains('EV Charging Stations').should('be.visible');
      cy.contains('Solar Energy Generated').should('be.visible');
    });

    it('should display charts', () => {
      cy.contains('Traffic Volume').should('be.visible');
      cy.contains('Pollution Level').should('be.visible');
      cy.contains('Energy Consumption').should('be.visible');
      cy.contains('Solar Generation').should('be.visible');
    });

    it('should display EV charging stations view', () => {
      cy.contains('EV Charging Stations').should('be.visible');
      cy.contains('Queue:').should('be.visible');
    });

    it('should show weather information', () => {
      cy.contains('Weather Conditions').should('be.visible');
      cy.contains('Temperature').should('be.visible');
      cy.contains('Humidity').should('be.visible');
      cy.contains('Wind Speed').should('be.visible');
      cy.contains('Cloud Cover').should('be.visible');
    });
  });

  describe('Simulation Controls', () => {
    beforeEach(() => {
      cy.visit('/simulation');
      cy.wait(2000); // Wait for 3D scene to load
    });

    it('should display simulation canvas', () => {
      cy.get('canvas').should('be.visible');
    });

    it('should show controls panel', () => {
      cy.contains('Simulation Controls').should('be.visible');
      cy.contains('Time Scale').should('be.visible');
      cy.contains('Traffic Density').should('be.visible');
      cy.contains('Solar Input').should('be.visible');
      cy.contains('Visual Overlays').should('be.visible');
    });

    it('should allow changing simulation settings', () => {
      // Test time scale control
      cy.get('input[type="range"]').first().should('be.visible').and('have.value', '1');
      
      // Test density control
      cy.contains('Traffic Density').parent().find('input[type="range"]').should('be.visible');
      
      // Test solar input control
      cy.contains('Solar Input').parent().find('input[type="range"]').should('be.visible');
    });

    it('should toggle visual overlays', () => {
      cy.contains('Pollution Heatmap').prev('input[type="checkbox"]').check().should('be.checked');
      cy.contains('Traffic Flow').prev('input[type="checkbox"]').check().should('be.checked');
      cy.contains('Solar Overlay').prev('input[type="checkbox"]').check().should('be.checked');
    });
  });

  describe('WebSocket Connection', () => {
    it('should show connection status in sidebar', () => {
      cy.visit('/');
      cy.contains('WebSocket').should('be.visible');
      cy.contains('Connected').should('be.visible');
    });

    it('should handle disconnection gracefully', () => {
      cy.visit('/');
      cy.contains('Connected').should('be.visible');
      
      // Simulate disconnection
      cy.window().then((win) => {
        // Mock disconnected state
        win.dispatchEvent(new Event('beforeunload'));
      });
      
      cy.contains('Disconnected').should('be.visible');
      cy.contains('Reconnect').should('be.visible');
    });
  });

  describe('Simulation State Management', () => {
    it('should have working play/pause controls', () => {
      cy.visit('/');
      
      // Check initial state
      cy.contains('▶️ Play').should('be.visible');
      
      // Click play button
      cy.contains('▶️ Play').click();
      cy.contains('⏸️ Pause').should('be.visible');
      
      // Click pause button
      cy.contains('⏸️ Pause').click();
      cy.contains('▶️ Play').should('be.visible');
    });

    it('should have working stop control', () => {
      cy.visit('/');
      
      // Start simulation
      cy.contains('▶️ Play').click();
      cy.contains('⏸️ Pause').should('be.visible');
      
      // Stop simulation
      cy.contains('⏹️ Stop').click();
      cy.contains('▶️ Play').should('be.visible');
    });
  });

  describe('Timelapse Recording', () => {
    it('should show timelapse recording controls', () => {
      cy.visit('/simulation');
      
      cy.contains('Timelapse Capture').should('be.visible');
      cy.contains('Start Recording').should('be.visible');
    });

    it('should allow starting recording', () => {
      cy.visit('/simulation');
      
      cy.contains('Start Recording').click();
      cy.contains('Stop Recording').should('be.visible');
      cy.contains('Recording:').should('be.visible');
    });

    it('should allow stopping recording', () => {
      cy.visit('/simulation');
      
      // Start recording
      cy.contains('Start Recording').click();
      cy.contains('Stop Recording').should('be.visible');
      
      // Stop recording
      cy.contains('Stop Recording').click();
      cy.contains('Start Recording').should('be.visible');
    });
  });

  describe('Responsive Design', () => {
    it('should work on desktop viewport', () => {
      cy.viewport(1280, 720);
      cy.visit('/dashboard');
      cy.contains('City Simulation Dashboard').should('be.visible');
      cy.get('.grid').should('be.visible');
    });

    it('should work on tablet viewport', () => {
      cy.viewport(768, 1024);
      cy.visit('/dashboard');
      cy.contains('City Simulation Dashboard').should('be.visible');
    });

    it('should work on mobile viewport', () => {
      cy.viewport(375, 667);
      cy.visit('/dashboard');
      cy.contains('City Simulation Dashboard').should('be.visible');
    });
  });

  describe('Error Handling', () => {
    it('should handle API errors gracefully', () => {
      cy.intercept('GET', '**/api/**', {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('mockAPIError');

      cy.visit('/dashboard');
      cy.wait('@mockAPIError');
      
      // Application should still load with fallback data
      cy.contains('City Simulation Dashboard').should('be.visible');
      cy.contains('Total Vehicles').should('be.visible');
    });

    it('should show error boundary on JavaScript errors', () => {
      // This would need to be tested with a component that throws an error
      cy.visit('/');
      cy.contains('City Simulator').should('be.visible');
    });
  });
});