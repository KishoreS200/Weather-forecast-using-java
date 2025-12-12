// ***********************************************
// This example commands.ts shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************

declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Custom command to select DOM element by data-testid attribute.
       * @example cy.getByTestId('greeting')
       */
      getByTestId(testId: string): Chainable<JQuery<HTMLElement>>;
      
      /**
       * Custom command to mock WebSocket connection.
       * @example cy.mockWebSocket()
       */
      mockWebSocket(): Chainable<void>;
      
      /**
       * Custom command to wait for simulation to be ready.
       * @example cy.waitForSimulation()
       */
      waitForSimulation(): Chainable<void>;
    }
  }
}

Cypress.Commands.add('getByTestId', (testId: string) => {
  return cy.get(`[data-testid="${testId}"]`);
});

Cypress.Commands.add('mockWebSocket', () => {
  cy.intercept('GET', '**/socket.io/**', {
    statusCode: 200,
    body: { ok: true }
  }).as('mockWebSocket');
});

Cypress.Commands.add('waitForSimulation', () => {
  // Wait for the simulation store to initialize
  cy.window().then((win) => {
    return new Promise((resolve) => {
      const checkSimulation = () => {
        if (win.__SIMULATION_READY__) {
          resolve(true);
        } else {
          setTimeout(checkSimulation, 100);
        }
      };
      checkSimulation();
    });
  });
});

export {};