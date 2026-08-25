<script lang="ts">
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
	import { t } from '$lib/i18n';

	type Theme = 'light' | 'dark';

	let theme = $state<Theme>('light');
	let translate = $state<(key: string) => string>(get(t));

	function getCurrentTheme(): Theme {
		if (typeof window === 'undefined') return 'light';

		const stored = localStorage.getItem('theme');

		if (stored === 'light' || stored === 'dark') return stored;

		return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
	}

	onMount(() => {
		theme = getCurrentTheme();

		const unsubscribe = t.subscribe((value) => {
			translate = value;
		});

		return unsubscribe;
	});

	function toggle() {
		theme = theme === 'light' ? 'dark' : 'light';
		localStorage.setItem('theme', theme);
		document.documentElement.dataset.theme = theme;
	}

	let label = $derived(
		theme === 'light' ? translate('theme.toggleToDark') : translate('theme.toggleToLight')
	);
</script>

<button type="button" class="theme-toggle" onclick={toggle} aria-label={label} title={label}>
	<span aria-hidden="true">{theme === 'light' ? '🌙' : '☀️'}</span>
</button>

<style>
	.theme-toggle {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		padding: 0;
		background: transparent;
		color: var(--text-muted);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		font-size: 0.9rem;
		cursor: pointer;
		transition: all 0.3s var(--ease-smooth);
	}

	.theme-toggle:hover {
		color: var(--brand);
		border-color: var(--brand);
		background: var(--brand-soft);
	}
</style>
