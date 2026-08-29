import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { FlatCompat } from '@eslint/eslintrc';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends('next/core-web-vitals'),
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'v2/**',
      'coverage/**',
      'dist/**',
      '*.config.js',
      '*.config.mjs',
      '*.config.ts',
      'jest.setup.js',
      '*.setup.js',
      'diagnose.js',
      'disk-analyzer.js',
      'extract_code.js',
      'jsdoc-extractor.js',
      'convert_logger.py',
    ],
  },
];

export default eslintConfig;
