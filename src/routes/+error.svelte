<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/stores';
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
	import { t } from '$lib/i18n';
	import type { TranslateParams } from '$lib/i18n/types';

	let translate = $state<(key: string, params?: TranslateParams) => string>(get(t));

	onMount(() => {
		const unsubscribe = t.subscribe((value) => {
			translate = value;
		});

		return unsubscribe;
	});

	let status = $derived($page.status);
	let notFound = $derived(status === 404);
	let title = $derived(translate(notFound ? 'common.notFoundTitle' : 'common.errorTitle'));
	let text = $derived(translate(notFound ? 'common.notFoundText' : 'common.errorText'));
</script>

<svelte:head>
	<title>{title} — PaperShelf</title>
</svelte:head>

<main class="error-page">
	<div class="error-card">
		<span class="error-status">{status}</span>
		<h1 class="error-title">{title}</h1>
		<p class="error-text">{text}</p>
		<a href={resolve('/')} class="btn btn-primary">{translate('common.goHome')}</a>
	</div>
</main>

<style>
	.error-page {
		min-height: 100vh;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 2rem 1.5rem;
	}

	.error-card {
		width: 100%;
		max-width: 420px;
		text-align: center;
		padding: 3rem 2rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		box-shadow: var(--shadow);
	}

	.error-status {
		display: block;
		font-family: var(--font-mono);
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-faint);
		margin-bottom: 1rem;
	}

	.error-title {
		font-family: var(--font-serif);
		font-size: 2rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: var(--text);
		margin: 0 0 0.75rem;
	}

	.error-text {
		font-family: var(--font-body);
		font-size: 1rem;
		line-height: 1.7;
		color: var(--text-muted);
		margin: 0 0 2rem;
		font-weight: 300;
	}
</style>
