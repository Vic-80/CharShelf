<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
	import { t } from '$lib/i18n';

	type Variant = 'landing' | 'profile';

	interface Props {
		/** Which page context renders this footer. */
		variant: Variant;
		/** Landing: current user's handle. Profile: viewed profile handle. */
		username?: string;
		/** Landing variant only: whether a session exists. */
		isLoggedIn?: boolean;
		/** Profile variant only: whether the viewer owns the profile. */
		isOwner?: boolean;
	}

	let { variant, username = '', isLoggedIn = false, isOwner = false }: Props = $props();

	// TODO(A2): replace with useT() helper once available.
	let translate = $state<(key: string) => string>(get(t));

	onMount(() => {
		const unsubscribe = t.subscribe((value) => {
			translate = value;
		});

		return unsubscribe;
	});

	let profileHref = $derived(resolve('/@[username]', { username }));
</script>

<footer class="site-footer">
	<div class="footer-grid">
		<div class="footer-col">
			<span class="footer-logo">CharShelf</span>
			<p class="footer-tag">{translate('landing.footer.tagline')}</p>
		</div>

		<div class="footer-col">
			<span class="footer-heading">{translate('landing.footer.product')}</span>
			{#if variant === 'landing'}
				<a href="#features" class="footer-link">{translate('landing.footer.features')}</a>
				<a href="#how-it-works" class="footer-link">{translate('landing.footer.howItWorks')}</a>
			{:else}
				<a href={resolve('/')} class="footer-link">{translate('landing.footer.howItWorks')}</a>
				<a href={profileHref} class="footer-link">{translate('landing.footer.myLibrary')}</a>
			{/if}
		</div>

		<div class="footer-col">
			<span class="footer-heading">{translate('landing.footer.account')}</span>
			{#if variant === 'landing' && isLoggedIn}
				<a href={profileHref} class="footer-link">{translate('landing.footer.myLibrary')}</a>
				<a href={resolve('/add')} class="footer-link">{translate('landing.footer.addWork')}</a>
			{:else if variant === 'profile' && isOwner}
				<a href={resolve('/add')} class="footer-link">{translate('landing.footer.addWork')}</a>
				<a href={resolve('/settings')} class="footer-link">{translate('nav.auth.settings')}</a>
			{:else}
				<a href={resolve('/auth/signup')} class="footer-link">
					{translate('landing.footer.createAccount')}
				</a>
				<a href={resolve('/auth/login')} class="footer-link">
					{translate('landing.footer.login')}
				</a>
			{/if}
		</div>
	</div>
	<div class="footer-bottom">
		<span>{translate('landing.footer.rights')}</span>
	</div>
</footer>

<style>
	.site-footer {
		border-top: 1px solid var(--border);
		background: var(--surface);
	}

	.footer-grid {
		max-width: 1100px;
		margin: 0 auto;
		padding: 2.5rem 1.5rem;
		display: grid;
		grid-template-columns: 2fr 1fr 1fr;
		gap: 2rem;
	}

	.footer-logo {
		font-family: var(--font-serif);
		font-size: 1.1rem;
		font-weight: 700;
		color: var(--text);
	}

	.footer-tag {
		font-family: var(--font-serif);
		font-size: 0.85rem;
		color: var(--text-muted);
		margin: 0.5rem 0 0;
		max-width: 280px;
	}

	.footer-heading {
		display: block;
		font-family: var(--font-body);
		font-size: 0.72rem;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--text-faint);
		margin-bottom: 0.75rem;
		font-weight: 500;
	}

	.footer-col {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		align-items: flex-start;
	}

	.footer-link {
		font-family: var(--font-body);
		font-size: 0.8rem;
		color: var(--text-muted);
		text-decoration: none;
		transition: color 0.3s var(--ease-smooth);
	}

	.footer-link:hover {
		color: var(--brand);
	}

	.footer-bottom {
		display: flex;
		justify-content: center;
		max-width: 1100px;
		margin: 0 auto;
		padding: 1rem 1.5rem;
		border-top: 1px solid var(--border-soft);
		font-family: var(--font-body);
		font-size: 0.7rem;
		color: var(--text-faint);
	}

	@media (max-width: 720px) {
		.footer-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
