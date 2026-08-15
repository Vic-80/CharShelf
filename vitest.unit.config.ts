import { defineConfig } from 'vitest/config';
import { sveltekit } from '@sveltejs/kit/vite';

/**
 * Vitest configuration for fast unit tests.
 *
 * Runs in happy-dom (lightweight browser-like environment) so DOMParser
 * and other web APIs are available. Used by `pnpm test:unit`.
 */
export default defineConfig({
	plugins: [sveltekit()],
	test: {
		include: ['src/**/*.spec.ts'],
		exclude: [
			'src/**/*.svelte.spec.ts',
			'src/lib/vitest-examples/Welcome.svelte.spec.ts',
			'**/node_modules/**',
			'**/dist/**'
		],
		environment: 'happy-dom',
		globals: false,
		run: true
	}
});
