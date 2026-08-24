/**
 * Early initialization script.
 *
 * Runs before SvelteKit hydrates to avoid a flash of the wrong theme or
 * language. Kept in a static file so it can be loaded under a strict
 * Content-Security-Policy (script-src 'self'), which blocks inline scripts.
 */

(function applyTheme() {
	try {
		const stored = localStorage.getItem('theme');
		const theme =
			stored === 'light' || stored === 'dark'
				? stored
				: window.matchMedia('(prefers-color-scheme: dark)').matches
					? 'dark'
					: 'light';
		document.documentElement.dataset.theme = theme;
	} catch {
		document.documentElement.dataset.theme = 'light';
	}
})();

(function applyLocale() {
	try {
		const stored = localStorage.getItem('lang');
		const browserLanguage =
			navigator.language || (navigator.languages && navigator.languages[0]) || 'en';
		const lang =
			stored === 'en' || stored === 'es'
				? stored
				: browserLanguage.toLowerCase().indexOf('es') === 0
					? 'es'
					: 'en';
		document.documentElement.lang = lang;
	} catch {
		document.documentElement.lang = 'en';
	}
})();
