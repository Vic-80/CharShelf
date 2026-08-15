/**
 * Vitest workspace configuration.
 *
 * Separates tests into two projects:
 * - `unit`: fast unit tests running in happy-dom (Node-like environment with DOM APIs)
 * - `browser`: component rendering tests using Vitest Browser Mode with Playwright
 *
 * Exported as a plain array (no `defineWorkspace` helper) to avoid type
 * export inconsistencies across Vitest minor versions.
 *
 * Note: `name` is a top-level project property, NOT nested under `test`.
 * This is required for `--project=<name>` filtering to work.
 */
export default [
	{
		extends: './vite.config.ts',
		test: {
			name: 'unit',
			environment: 'happy-dom',
			include: ['src/**/*.spec.ts'],
			exclude: ['src/**/*.svelte.spec.ts', 'src/lib/vitest-examples/Welcome.svelte.spec.ts']
		}
	},
	{
		extends: './vite.config.ts',
		test: {
			name: 'browser',
			include: ['src/**/*.svelte.spec.ts', 'src/lib/vitest-examples/Welcome.svelte.spec.ts'],
			browser: {
				enabled: true,
				provider: 'playwright',
				instances: [{ browser: 'chromium' }]
			}
		}
	}
];
