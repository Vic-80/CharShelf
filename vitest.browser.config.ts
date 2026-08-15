import { defineConfig } from 'vitest/config';
import { sveltekit } from '@sveltejs/kit/vite';

/**
 * Vitest configuration for component rendering tests.
 *
 * Uses Vitest Browser Mode with Playwright to actually render Svelte
 * components in a real browser. Used by `pnpm test:browser`.
 */
export default defineConfig({
	plugins: [sveltekit()],
	test: {
		include: ['src/**/*.svelte.spec.ts', 'src/lib/vitest-examples/Welcome.svelte.spec.ts'],
		browser: {
			enabled: true,
			provider: 'playwright',
			instances: [{ browser: 'chromium' }]
		}
	}
});
