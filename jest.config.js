module.exports = {
  testEnvironment: 'node',
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  testMatch: ['**/test/**/*.test.js'],
  setupFilesAfterEnv: ['<rootDir>/test/setup.js'],
  moduleNameMapper: {
    '^webtorrent$': '<rootDir>/test/__mocks__/webtorrent.js'
  },
  transformIgnorePatterns: [
    'node_modules/(?!(webtorrent)/)'
  ]
};
