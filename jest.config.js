module.exports = {
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/apps'],
  testMatch: ['**/*.spec.ts', '**/*.spec.tsx'],
  testPathIgnorePatterns: ['<rootDir>/apps/.*/e2e/', '<rootDir>/apps/.*-e2e/'],
  moduleNameMapper: {
    '^@org/shared-dto$': '<rootDir>/libs/shared/dto/src/index.ts',
    '^@org/db$': '<rootDir>/packages/db/src/index.ts',
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  transform: {
    '^.+\\.(ts|tsx)$': [
      'ts-jest',
      {
        tsconfig: {
          jsx: 'react-jsx',
          module: 'commonjs',
          moduleResolution: 'node',
        },
      },
    ],
  },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  collectCoverageFrom: [
    'apps/**/*.{ts,tsx}',
    '!apps/**/*.module.ts',
    '!apps/**/main.ts',
    '!apps/**/*.dto.ts',
    '!apps/**/e2e/**',
    '!apps/**/*-e2e/**',
  ],
};
