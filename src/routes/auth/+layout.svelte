<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
	import { t } from '$lib/i18n';
	import LanguageToggle from '$lib/components/LanguageToggle.svelte';

	let { children } = $props();
	let translate = $state<(key: string) => string>(get(t));

	onMount(() => {
		const unsubscribe = t.subscribe((value) => {
			translate = value;
		});

		return unsubscribe;
	});
</script>

<div class="auth-container">
	<div class="auth-card">
		<header class="auth-header">
			<span class="auth-header-toggle">
				<LanguageToggle />
			</span>
			<a href={resolve('/')} class="auth-logo">PaperShelf</a>
		</header>

		{@render children()}

		<footer class="auth-footer">
			<p>{translate('auth.layout.tagline')}</p>
		</footer>
	</div>
</div>

<style>
	.auth-container {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 100vh;
		padding: 2rem;
		background-color: var(--bg);
		background-image: var(--grain);
	}

	.auth-card {
		width: 100%;
		max-width: 420px;
		padding: 2.5rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		box-shadow: var(--shadow);
	}

	.auth-header {
		position: relative;
		text-align: center;
		margin-bottom: 2rem;
	}

	.auth-header-toggle {
		position: absolute;
		top: 0;
		right: 0;
	}

	.auth-logo {
		font-family: var(--font-serif);
		font-size: 1.75rem;
		font-weight: 700;
		color: var(--text);
		text-decoration: none;
		letter-spacing: -0.02em;
		transition: color 0.3s var(--ease-smooth);
	}

	.auth-logo:hover {
		color: var(--brand);
	}

	.auth-footer {
		margin-top: 2rem;
		padding-top: 1.5rem;
		border-top: 1px solid var(--border-soft);
		text-align: center;
	}

	.auth-footer p {
		font-family: var(--font-body);
		font-size: 0.8rem;
		color: var(--text-faint);
		font-style: italic;
		font-weight: 300;
	}
</style>
