import adapter from '@sveltejs/adapter-cloudflare';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	// Preprocess Svelte components with TypeScript and CSS
	preprocess: vitePreprocess(),

	kit: {
		// Cloudflare Pages adapter
		adapter: adapter({
			// See https://kit.svelte.dev/docs/adapter-cloudflare
			routes: {
				include: ['/*'],
				exclude: ['<all>']
			}
		}),

		// Alias configuration
		alias: {
			$lib: 'src/lib',
			$components: 'src/lib/components',
			$types: 'src/lib/types'
		}
	}
};

export default config;