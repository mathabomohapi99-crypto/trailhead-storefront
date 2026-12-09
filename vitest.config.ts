import {defineConfig} from 'vitest/config';

// Separate from vite.config.ts so the tests do not load the Hydrogen and React Router plugins
export default defineConfig({test: {include: ['app/**/*.test.ts']}});