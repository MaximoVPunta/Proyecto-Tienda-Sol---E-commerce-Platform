export default {
  testEnvironment: 'node',
  transform: {
    '^.+\\.js$': 'babel-jest',
  },
  testMatch: [
    '**/__tests__/**/*.test.js',
  ],
  collectCoverageFrom: [
    'main/**/*.js',
    '!main/docs/**',
  ],
  coverageDirectory: 'coverage',
  verbose: true,
  // Establecer NODE_ENV a test para prevenir que server.js inicie el servidor
  setupFiles: ['<rootDir>/jest.setup.js'],
  // Cerrar conexiones después de todos los tests
  globalTeardown: '<rootDir>/jest.teardown.js',
};
