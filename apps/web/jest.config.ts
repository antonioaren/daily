import type { Config } from "jest";

const config: Config = {
  testEnvironment: "jsdom",
  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        tsconfig: "tsconfig.json",
      },
    ],
  },
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "^@daily/shared$": "<rootDir>/../../packages/shared/src/index.ts",
  },
  setupFiles: ["@testing-library/jest-dom"],
  testPathPattern: "tests/",
};

export default config;
