/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: "ts-jest/presets/default-esm",
  testEnvironment: "jsdom",
  setupFiles: ["<rootDir>/jest.setup.cjs"],
  roots: ["<rootDir>/src", "<rootDir>/examples/demo"],
  modulePaths: ["<rootDir>"],
  moduleDirectories: ["node_modules", "<rootDir>", "<rootDir>/src"],
  extensionsToTreatAsEsm: [".ts", ".tsx"],
  resolver: "ts-jest-resolver",
  transform: {
    "^.+\\.tsx?$": ["ts-jest", { useESM: true, tsconfig: "<rootDir>/tsconfig.jest.json" }],
    // eventsource-parser 4 ships ESM only and the specs run as CommonJS, so compile it here.
    "/node_modules/eventsource-parser/.+\\.js$": [
      "ts-jest",
      {
        diagnostics: false,
        tsconfig: {
          allowJs: true,
          module: "commonjs",
          moduleResolution: "node",
          target: "ES2022",
          isolatedModules: true,
          ignoreDeprecations: "6.0",
        },
      },
    ],
  },
  moduleNameMapper: {
    "^(\\.{1,2}/.*)\\.js$": "$1",
  },
  // Two patterns because pnpm resolves packages through node_modules/.pnpm/<name>@<version>/.
  transformIgnorePatterns: [
    "/node_modules/(?!(\\.pnpm|eventsource-parser)/)",
    "/node_modules/\\.pnpm/(?!eventsource-parser@)",
  ],
  testMatch: ["**/*.test.ts", "**/*.spec.ts", "**/*.test.tsx", "**/*.spec.tsx"],
};
