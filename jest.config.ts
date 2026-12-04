import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({
  dir: "./",
});

const config: Config = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
  },
  watchman: false,

  collectCoverage: true,
  collectCoverageFrom: ["app/**/*.{ts,tsx}", "backend/**/*.{ts,tsx}"],
  coverageReporters: ["text", "json-summary", "html"],
};

export default createJestConfig(config);
