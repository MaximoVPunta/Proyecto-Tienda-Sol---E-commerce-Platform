describe("Carrito de Compras E2E", () => {
  
  beforeEach(() => {
    cy.visit("http://localhost:3001/");
  });

  it("debe entrar a un producto, agregar cantidad y añadirlo al carrito", () => {
    // 1. Verificar que la página carga correctamente
    cy.contains("Bienvenido a Tienda Sol", { timeout: 10000 }).should("be.visible");

    // 2. Esperar a que carguen los productos
    cy.get('.MuiGrid-container', { timeout: 15000 })
      .should('exist');

    // 3. Hacer clic en la imagen o título del primer producto para entrar al detalle
    cy.get('article').first().within(() => {
      cy.get('a').first().click();
    });

    // 4. Verificar que entramos a la página de detalle del producto
    cy.url().should('include', '/producto/');
    cy.wait(1000);

    // 5. Incrementar la cantidad 2 veces (3)
    cy.get('button[aria-label="Aumentar cantidad"]').click();
    cy.wait(300);
    cy.get('button[aria-label="Aumentar cantidad"]').click();
    cy.wait(300);

    // 6. Verificar que la cantidad es 3
    // La cantidad debería estar visible en algún lugar
    cy.contains('3').should('be.visible');

    // 7. Hacer clic en "Agregar al carrito"
    cy.contains('button', 'Agregar al carrito').click();
    cy.wait(1000);

    // 8. Ir al carrito haciendo clic en el ícono del header
    cy.get('header').within(() => {
      cy.get('button[aria-label*="Carrito de compras"]').click();
    });

    // 9. Verificar que estamos en la página del carrito
    cy.url().should('include', '/carrito');
    cy.contains('Mi Carrito de Compras').should('be.visible');

    // 10. Verificar que el producto está en el carrito con cantidad 3
    cy.contains('Productos (1)').should('be.visible');
    cy.get('[role="status"][aria-live="polite"]').should('contain', '3');

    // 11. Verificar que el subtotal y total existen
    cy.contains('Subtotal').should('be.visible');
    cy.contains('Total').should('be.visible');

    // 12. Decrementar la cantidad una vez
    cy.get('button[aria-label="Disminuir cantidad"]')
      .first()
      .click();
    cy.wait(500);

    // 13. Verificar que ahora la cantidad es 2
    cy.get('[role="status"][aria-live="polite"]').should('contain', '2');

    // 14. Eliminar el producto del carrito
    cy.get('button[aria-label*="Eliminar"]').first().click();

    // 15. Verificar que el carrito está vacío
    cy.contains('Tu carrito está vacío', { timeout: 5000 })
      .should('be.visible');

    // 16. Verificar que aparece el botón "Explorar productos"
    cy.contains('Explorar productos', { timeout: 5000 }).should('be.visible');
  });
});