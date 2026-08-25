<script lang="ts">
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
	import { locale, t, toggleLocale } from '$lib/i18n';
	import type { Locale } from '$lib/i18n/types';

	let currentLocale = $state<Locale>('en');

	function translateKey(key: string): string {
		return get(t)(key);
	}

	// aria-label/title announce the action (what clicking will do).
	let label = $derived(
		currentLocale === 'en'
			? translateKey('language.switchToSpanish')
			: translateKey('language.switchToEnglish')
	);

	// Visible text shows the CURRENT locale, not the target.
	let currentCode = $derived(currentLocale === 'en' ? 'EN' : 'ES');

	onMount(() => {
		const unsubscribe = locale.subscribe((value) => {
			currentLocale = value;
		});

		return unsubscribe;
	});
</script>

<button
	type="button"
	class="language-toggle"
	onclick={toggleLocale}
	aria-label={label}
	title={label}
>
	<span aria-hidden="true">{currentCode}</span>
</button>

<style>
	.language-toggle {
		min-width: 2.75rem;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 0.35rem 0.65rem;
		background: transparent;
		color: var(--text-muted);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		font-family: var(--font-body);
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		line-height: 1;
		cursor: pointer;
		transition: all 0.3s var(--ease-smooth);
	}

	.language-toggle:hover {
		color: var(--brand);
		border-color: var(--brand);
		background: var(--brand-soft);
	}
</style>
