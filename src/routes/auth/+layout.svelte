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
		background-color: #faf9f7;
		/* Subtle paper texture */
		background-image: url("data:image/svg+xml,%3Csvg width='6' height='6' viewBox='0 0 6 6' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23000000' fill-opacity='0.02' fill-rule='evenodd'%3E%3Cpath d='M5 0h1L0 6V5zM6 5v1H5z'/%3E%3C/g%3E%3C/svg%3E");
	}

	.auth-card {
		width: 100%;
		max-width: 420px;
		padding: 2.5rem;
		background: #ffffff;
		border: 1px solid #e8e6e3;
		border-radius: 12px;
		box-shadow:
			0 1px 3px rgba(0, 0, 0, 0.04),
			0 4px 12px rgba(0, 0, 0, 0.02);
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
		font-family: Georgia, 'Times New Roman', serif;
		font-size: 1.75rem;
		font-weight: 700;
		color: #1a1a1a;
		text-decoration: none;
		letter-spacing: -0.02em;
	}

	.auth-logo:hover {
		color: #4a4a4a;
	}

	.auth-footer {
		margin-top: 2rem;
		padding-top: 1.5rem;
		border-top: 1px solid #f0eeeb;
		text-align: center;
	}

	.auth-footer p {
		font-family: Georgia, serif;
		font-size: 0.8rem;
		color: #999;
		font-style: italic;
	}

	/* Dark mode support (driven by data-theme, not OS preference) */
	:root[data-theme='dark'] .auth-container {
		background-color: #1a1a1a;
		background-image: url("data:image/svg+xml,%3Csvg width='6' height='6' viewBox='0 0 6 6' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.02' fill-rule='evenodd'%3E%3Cpath d='M5 0h1L0 6V5zM6 5v1H5z'/%3E%3C/g%3E%3C/svg%3E");
	}
	:root[data-theme='dark'] .auth-card {
		background: #242424;
		border-color: #333;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
	}
	:root[data-theme='dark'] .auth-logo {
		color: #f0f0f0;
	}
	:root[data-theme='dark'] .auth-footer {
		border-top-color: #333;
	}
	:root[data-theme='dark'] .auth-footer p {
		color: #666;
	}
</style>
