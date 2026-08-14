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

{#if user}
	<nav class="auth-nav">
		<a href={resolve('/')} class="nav-logo">PaperShelf</a>
		<div class="nav-actions">
			{#if username}
				<a href={resolve('/@[username]', { username })} class="nav-user">@{username}</a>
			{/if}
			<LanguageToggle />
			<a href={resolve('/add')} class="nav-add">{translate('nav.auth.addWork')}</a>
			<button class="nav-signout" onclick={handleSignOut} disabled={isSigningOut}>
				{isSigningOut ? translate('nav.auth.signingOut') : translate('nav.auth.signOut')}
			</button>
		</div>
	</nav>
{/if}

<style>
	.auth-nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.75rem 1.5rem;
		border-bottom: 1px solid var(--border);
		background: var(--surface);
	}

	.nav-logo {
		font-family: var(--font-serif);
		font-size: 1.1rem;
		font-weight: 700;
		color: var(--text);
		text-decoration: none;
		letter-spacing: -0.02em;
	}

	.nav-logo:hover {
		color: var(--text-muted);
	}

	.nav-actions {
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	.nav-user {
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--text-muted);
	}

	.nav-add {
		padding: 0.35rem 0.9rem;
		background: var(--accent);
		color: var(--accent-text);
		border: 1px solid var(--accent);
		border-radius: 6px;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		text-decoration: none;
		transition: background-color 0.2s ease;
	}

	.nav-add:hover {
		background: var(--accent-hover);
	}

	.nav-signout {
		padding: 0.35rem 0.9rem;
		background: transparent;
		color: var(--text);
		border: 1px solid var(--border);
		border-radius: 6px;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		cursor: pointer;
		transition: border-color 0.2s ease;
	}

	.nav-signout:hover:not(:disabled) {
		border-color: var(--text-faint);
	}

	.nav-signout:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.nav-user {
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--text-muted);
		text-decoration: none;
		transition: color 0.2s ease;
	}

	.nav-user:hover {
		color: var(--text);
	}
</style>
