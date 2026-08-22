<script lang="ts">
	import { supabase } from '$lib/supabase';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
	import { t } from '$lib/i18n';
	import LanguageToggle from '$lib/components/LanguageToggle.svelte';
	import type { User } from '@supabase/supabase-js';

	let user = $state<User | null>(null);
	let username = $state<string | null>(null);
	let isSigningOut = $state(false);
	let translate = $state<(key: string) => string>(get(t));

	async function loadUsername(userId: string) {
		const { data } = await supabase.from('profiles').select('username').eq('id', userId).single();
		username = data?.username ?? null;
	}

	onMount(() => {
		async function load() {
			const { data } = await supabase.auth.getSession();
			user = data.session?.user ?? null;
			if (user) await loadUsername(user.id);
		}

		load();

		const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
			setTimeout(async () => {
				user = session?.user ?? null;
				if (user) {
					await loadUsername(user.id);
				} else {
					username = null;
				}
			}, 0);
		});

		const unsubscribe = t.subscribe((value) => {
			translate = value;
		});

		return () => {
			sub.subscription.unsubscribe();
			unsubscribe();
		};
	});

	async function handleSignOut() {
		isSigningOut = true;
		await supabase.auth.signOut();
		window.location.href = '/';
	}
</script>

<nav class="masthead" aria-label="PaperShelf">
	<div class="masthead-inner">
		<a href={resolve('/')} class="masthead-brand">
			<span class="brand-mark" aria-hidden="true">▤</span>
			<span>PaperShelf</span>
		</a>

		<div class="masthead-cluster">
			{#if user}
				{#if username}
					<a href={resolve('/@[username]', { username })} class="masthead-user">
						<span class="user-at" aria-hidden="true">@</span>{username}
					</a>
				{/if}

				<span class="masthead-divider" aria-hidden="true"></span>

				<div class="masthead-tools">
					<LanguageToggle />
					<a
						href={resolve('/settings')}
						class="masthead-gear"
						aria-label={translate('nav.auth.settings')}
					>
						<span aria-hidden="true">⚙</span>
					</a>
					<a href={resolve('/add')} class="masthead-add">
						{translate('nav.auth.addWork')}
					</a>
					<button class="masthead-signout" onclick={handleSignOut} disabled={isSigningOut}>
						{isSigningOut ? translate('nav.auth.signingOut') : translate('nav.auth.signOut')}
					</button>
				</div>
			{:else}
				<div class="masthead-tools">
					<LanguageToggle />
					<a href={resolve('/auth/login')} class="masthead-signout">
						{translate('landing.nav.login')}
					</a>
					<a href={resolve('/auth/signup')} class="masthead-add">
						{translate('landing.nav.signup')}
					</a>
				</div>
			{/if}
		</div>
	</div>
</nav>

<style>
	.masthead {
		position: sticky;
		top: 0;
		z-index: 50;
		background: color-mix(in srgb, var(--bg) 86%, transparent);
		backdrop-filter: blur(12px);
		border-bottom: 1px solid var(--border);
	}

	.masthead-inner {
		max-width: 1200px;
		margin: 0 auto;
		height: 3.5rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0 1.5rem;
	}

	.masthead-brand {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-family: var(--font-serif);
		font-size: 1.2rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: var(--text);
		text-decoration: none;
	}

	.brand-mark {
		font-family: var(--font-mono);
		color: var(--brand);
		font-size: 1rem;
	}

	.masthead-cluster {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		min-width: 0;
	}

	.masthead-user {
		display: inline-flex;
		align-items: baseline;
		gap: 0.1rem;
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--text-muted);
		text-decoration: none;
		transition: color 0.18s ease;
	}

	.masthead-user:hover {
		color: var(--text);
	}

	.user-at {
		color: var(--brand);
		font-weight: 700;
	}

	.masthead-divider {
		width: 1px;
		height: 1.25rem;
		background: var(--border);
	}

	.masthead-tools {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}

	.masthead-add {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.4rem 0.9rem;
		background: var(--accent);
		color: var(--accent-text);
		border: 1px solid var(--accent);
		border-radius: var(--radius-sm);
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 600;
		text-decoration: none;
		transition:
			background-color 0.18s ease,
			transform 0.18s ease;
	}

	.masthead-add:hover {
		background: var(--accent-hover);
		transform: translateY(-1px);
	}

	.masthead-signout {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 0.4rem 0.75rem;
		background: transparent;
		color: var(--text-muted);
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		font-family: var(--font-mono);
		font-size: 0.75rem;
		text-decoration: none;
		cursor: pointer;
		transition:
			color 0.18s ease,
			border-color 0.18s ease;
	}

	.masthead-signout:hover:not(:disabled) {
		color: var(--brand);
		border-color: var(--brand);
	}

	.masthead-signout:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	@media (max-width: 640px) {
		.masthead-inner {
			padding: 0 1rem;
			gap: 0.5rem;
		}

		.masthead-cluster {
			gap: 0.5rem;
		}
	}
	.masthead-gear {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		padding: 0;
		background: transparent;
		color: var(--text-muted);
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		font-size: 0.9rem;
		text-decoration: none;
		transition:
			color 0.18s ease,
			border-color 0.18s ease;
	}

	.masthead-gear:hover {
		color: var(--brand);
		border-color: var(--brand);
	}
</style>
