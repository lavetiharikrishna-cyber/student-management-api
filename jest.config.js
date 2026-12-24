module.exports = {
  testEnvironment: "node",
  setupFiles: ["<rootDir>/tests/testEnv.js"],
  setupFilesAfterEnv: ["<rootDir>/tests/setup.js"],
  globalSetup: "<rootDir>/tests/globalSetup.js",
  globalTeardown: "<rootDir>/tests/globalTeardown.js",
  testMatch: ["**/tests/**/*.test.js"],
  maxWorkers: 1
};
