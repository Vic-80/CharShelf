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
		position: fixed;
		bottom: 1.25rem;
		right: 1.25rem;
		width: 2.75rem;
		height: 2.75rem;
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--surface);
		color: var(--text);
		border: 1px solid var(--border);
		border-radius: 50%;
		box-shadow: var(--shadow);
		cursor: pointer;
		font-size: 1.1rem;
		transition:
			transform 0.2s ease,
			border-color 0.2s ease;
		z-index: 100;
	}

	.theme-toggle:hover {
		border-color: var(--text-faint);
		transform: translateY(-2px);
	}
</style>
