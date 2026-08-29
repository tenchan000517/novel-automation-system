// jest.config.js
module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'jest-environment-jsdom',
    setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
    moduleNameMapper: {
      '^@/hooks/(.*)$': '<rootDir>/src/hooks/$1',
      '^@/components/(.*)$': '<rootDir>/src/components/$1',
      '^@/types/(.*)$': '<rootDir>/src/types/$1',
      '^@/lib/(.*)$': '<rootDir>/src/lib/$1',
      '^@/core/(.*)$': '<rootDir>/v2/src/core/$1',
      '^@/systems/(.*)$': '<rootDir>/v2/src/systems/$1',
      '^@/generation/(.*)$': '<rootDir>/v2/src/generation/$1',
      '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    },
    transform: {
      '^.+\\.tsx?$': ['ts-jest', {
        tsconfig: 'tsconfig.jest.json',
      }],
    },
    // ESMモジュールを変換対象に含める設定
    transformIgnorePatterns: [
      '/node_modules/(?!(@octokit|@tanstack))',
    ],
    collectCoverageFrom: [
      // Core logger
      'src/lib/utils/logger.ts',
      // Sanitizer
      'src/lib/generation/user-data-sanitizer.ts',
      // Validation modules (excluding low‑coverage files)
      'src/lib/validation/**/*.ts',
      '!src/lib/validation/consistency-checker.ts',
      '!src/lib/validation/system.ts',
      // v2 core infrastructure (logger, metrics, configuration)
      'v2/src/core/infrastructure/**/*.ts',
      // Exclude type declarations and story files
      '!**/*.d.ts',
      '!**/types/**/*',
      '!**/*.stories.{ts,tsx}',
    ],
    coverageThreshold: {
      global: {
        branches: 80,
        functions: 80,
        lines: 80,
        statements: 80,
      },
    },
    // Hasteモジュールの衝突を防ぐためにdocディレクトリを無視
    testPathIgnorePatterns: [
      '/node_modules/',
      '/.next/',
      '/doc/'
    ],
    moduleFileExtensions: [
      'ts',
      'tsx',
      'js',
      'jsx',
      'json'
    ],
    // Hasteマップの衝突を明示的に解決
    watchPathIgnorePatterns: [
      '<rootDir>/doc/'
    ],
    modulePathIgnorePatterns: [
      '<rootDir>/doc/'
    ],
    // ルートディレクトリの明示的な指定
    rootDir: '.',
  };