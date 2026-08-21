<script lang="ts">
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
	import { locale, t, toggleLocale } from '$lib/i18n';
	import type { Locale } from '$lib/i18n/types';

	let currentLocale = $state<Locale>('en');

	function translateKey(key: string): string {
		return get(t)(key);
	}

	let label = $derived(
		currentLocale === 'en'
			? translateKey('language.switchToSpanish')
			: translateKey('language.switchToEnglish')
	);

	let targetCode = $derived(currentLocale === 'en' ? 'ES' : 'EN');
	let targetFlag = $derived(currentLocale === 'en' ? '🇪🇸' : '🇺🇸');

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
	<span class="flag" aria-hidden="true">{targetFlag}</span>
	<span aria-hidden="true">{targetCode}</span>
</button>

<style>
	.language-toggle {
		min-width: 3.75rem;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.35rem;
		padding: 0.35rem 0.65rem;
		background: transparent;
		color: var(--text-muted);
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		font-family: var(--font-mono);
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		line-height: 1;
		cursor: pointer;
		transition:
			color 0.18s ease,
			border-color 0.18s ease;
	}

	.language-toggle:hover {
		color: var(--text);
		border-color: var(--text-faint);
	}

	.flag {
		font-size: 0.85rem;
		line-height: 1;
	}
</style>
