import { defineWorkspace } from 'vitest/config';

/**
 * Vitest workspace configuration.
 *
 * Separates tests into two projects:
 * - `unit`: fast unit tests running in happy-dom (Node-like environment with DOM APIs)
 * - `browser`: component rendering tests using Vitest Browser Mode with Playwright
 *
 * This separation is required because `vitest-browser-svelte` and `vitest/browser`
 * can only be imported inside the Browser Mode, while regular unit tests run in
 * a standard Node pool.
 */
export default defineWorkspace([
	{
		extends: './vite.config.ts',
		test: {
			include: ['src/**/*.spec.ts'],
			exclude: ['src/**/*.svelte.spec.ts', 'src/lib/vitest-examples/Welcome.svelte.spec.ts'],
			name: 'unit',
			environment: 'happy-dom'
		}
	},
	{
		extends: './vite.config.ts',
		test: {
			include: ['src/**/*.svelte.spec.ts', 'src/lib/vitest-examples/Welcome.svelte.spec.ts'],
			name: 'browser',
			browser: {
				enabled: true,
				provider: 'playwright',
				instances: [{ browser: 'chromium' }]
			}
		}
	}
]);
