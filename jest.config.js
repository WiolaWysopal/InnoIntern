module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/apps'],
  testMatch: ['**/*.spec.ts'],
  moduleNameMapper: {
    '^@org/shared-dto$': '<rootDir>/libs/shared/dto/src/index.ts',
    '^@org/db$': '<rootDir>/packages/db/src/index.ts',
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  transform: {
    '^.+\\.ts$': 'ts-jest',
  },
  collectCoverageFrom: [
    'apps/**/*.ts',
    '!apps/**/*.module.ts',
    '!apps/**/main.ts',
    '!apps/**/*.dto.ts',
  ],
};
