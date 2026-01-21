// Configurar el entorno de test antes de ejecutar los tests
process.env.NODE_ENV = 'test';

// Suprimir logs de console durante los tests (opcional)
global.console = {
  ...console,
  log: jest.fn(), // Silenciar console.log
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  // Mantener error para debugging
  error: console.error,
};
