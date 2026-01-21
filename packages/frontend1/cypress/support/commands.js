// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************

// Comando personalizado para agregar producto al carrito
Cypress.Commands.add('agregarProductoAlCarrito', (indiceProducto = 0) => {
  // Esperar a que carguen los productos
  cy.get('[data-testid="producto-card"]', { timeout: 10000 })
    .should('have.length.greaterThan', 0);
  
  // Hacer clic en el botón de agregar al carrito del producto especificado
  cy.get('[data-testid="producto-card"]')
    .eq(indiceProducto)
    .within(() => {
      cy.get('[data-testid="btn-agregar-carrito"]').click();
    });
});

// Comando para ir al carrito
Cypress.Commands.add('irAlCarrito', () => {
  cy.get('[data-testid="icono-carrito"]').click();
});
