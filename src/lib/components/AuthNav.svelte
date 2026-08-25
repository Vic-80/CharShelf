<script lang="ts">
	import { supabase } from '$lib/supabase';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
	import { t } from '$lib/i18n';
	import LanguageToggle from '$lib/components/LanguageToggle.svelte';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';
	import type { User } from '@supabase/supabase-js';

	let user = $state<User | null>(null);
	let username = $state<string | null>(null);
	let isSigningOut = $state(false);
	let profileMenuOpen = $state(false);
	let scrolled = $state(false);
	let translate = $state<(key: string) => string>(get(t));

	let initial = $derived(username ? username.charAt(0).toUpperCase() : '@');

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

		window.addEventListener('scroll', handleScroll, { passive: true });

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
			window.removeEventListener('scroll', handleScroll);
		};
	});

	function handleScroll() {
		scrolled = window.scrollY > 60;
	}

	async function handleSignOut() {
		isSigningOut = true;
		await supabase.auth.signOut();
		profileMenuOpen = false;
		await goto(resolve('/'));
	}

	function closeMenu() {
		profileMenuOpen = false;
	}

	function goToSearch() {
		closeMenu();
		if (username) {
			goto(resolve('/@[username]', { username }));
		}
	}
	function clickOutside(node: HTMLElement, callback: () => void) {
		const handler = (event: MouseEvent) => {
			if (!node.contains(event.target as Node)) {
				callback();
			}
		};

		document.addEventListener('click', handler);

		return {
			destroy() {
				document.removeEventListener('click', handler);
			}
		};
	}
</script>

<a class="skip-link" href="#main-content">{translate('common.skipToContent')}</a>

<nav
	class="masthead"
	class:scrolled
	aria-label="PaperShelf"
	use:clickOutside={() => (profileMenuOpen = false)}
>
	<div class="masthead-inner">
		<a href={resolve('/')} class="masthead-brand" onclick={closeMenu}>
			<span class="brand-mark" aria-hidden="true">▤</span>
			<span>PaperShelf</span>
		</a>

		<div class="masthead-actions">
			{#if user}
				<button
					type="button"
					class="masthead-icon"
					onclick={goToSearch}
					aria-label={translate('nav.auth.search')}
					title={translate('nav.auth.search')}
				>
					<span aria-hidden="true">⌕</span>
				</button>

				<a
					href={resolve('/add')}
					class="masthead-add"
					aria-current={page.url.pathname === '/add' ? 'page' : undefined}
					onclick={closeMenu}
				>
					{translate('nav.auth.addWork')}
				</a>

				<button
					type="button"
					class="masthead-avatar"
					onclick={() => (profileMenuOpen = !profileMenuOpen)}
					aria-label={translate('nav.auth.menu')}
					aria-expanded={profileMenuOpen}
					title={username ?? translate('nav.auth.setUsername')}
				>
					<span class="avatar-initial" aria-hidden="true">{initial}</span>
				</button>
			{:else}
				<LanguageToggle />
				<ThemeToggle />
				<a href={resolve('/auth/login')} class="masthead-signout">
					{translate('landing.nav.login')}
				</a>
				<a href={resolve('/auth/signup')} class="masthead-add">
					{translate('landing.nav.signup')}
				</a>
			{/if}
		</div>
	</div>

	{#if user && profileMenuOpen}
		<div class="profile-menu" role="menu">
			{#if username}
				<a
					href={resolve('/@[username]', { username })}
					class="profile-menu-item"
					onclick={closeMenu}
					role="menuitem"
				>
					<span class="user-at" aria-hidden="true">@</span>{username}
				</a>
			{:else}
				<a
					href={resolve('/auth/username')}
					class="profile-menu-item"
					onclick={closeMenu}
					role="menuitem"
				>
					{translate('nav.auth.setUsername')}
				</a>
			{/if}

			<a href={resolve('/settings')} class="profile-menu-item" onclick={closeMenu} role="menuitem">
				<span aria-hidden="true">⚙</span>
				{translate('nav.auth.settings')}
			</a>

			<div class="profile-menu-row">
				<LanguageToggle />
				<ThemeToggle />
			</div>

			<button
				class="profile-menu-signout"
				onclick={handleSignOut}
				disabled={isSigningOut}
				role="menuitem"
			>
				{isSigningOut ? translate('nav.auth.signingOut') : translate('nav.auth.signOut')}
			</button>
		</div>
	{/if}
</nav>

<style>
	.skip-link {
		position: absolute;
		top: -100%;
		left: 1rem;
		z-index: 200;
		padding: 0.5rem 1rem;
		background: var(--surface);
		color: var(--text);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		font-family: var(--font-mono);
		font-size: 0.8rem;
	}

	.skip-link:focus {
		top: 1rem;
	}

	.masthead {
		position: sticky;
		top: 0;
		z-index: 50;
		background: rgba(250, 249, 247, 0.85);
		backdrop-filter: blur(20px);
		-webkit-backdrop-filter: blur(20px);
		transition:
			background 0.5s var(--ease-smooth),
			box-shadow 0.5s var(--ease-smooth);
	}

	:root[data-theme='dark'] .masthead {
		background: rgba(15, 14, 11, 0.85);
	}

	.masthead.scrolled {
		background: rgba(250, 249, 247, 0.95);
		box-shadow: 0 1px 0 var(--border);
	}

	:root[data-theme='dark'] .masthead.scrolled {
		background: rgba(15, 14, 11, 0.95);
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
		transition: color 0.3s var(--ease-smooth);
	}

	.brand-mark {
		font-family: var(--font-mono);
		color: var(--brand);
		font-size: 1rem;
		transition: color 0.3s var(--ease-smooth);
	}

	.masthead-brand:hover .brand-mark {
		color: var(--brand-hover);
	}

	.masthead-actions {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		min-width: 0;
	}

	.masthead-icon {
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

	.masthead-icon:hover {
		color: var(--brand);
		border-color: var(--brand);
		background: var(--brand-soft);
	}

	.masthead-add {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.4rem 0.9rem;
		background: var(--brand);
		color: var(--bg);
		border: 1px solid var(--brand);
		border-radius: var(--radius-md);
		font-family: var(--font-body);
		font-size: 0.75rem;
		font-weight: 500;
		text-decoration: none;
		white-space: nowrap;
		transition: all 0.3s var(--ease-smooth);
	}

	.masthead-add:hover {
		background: var(--brand-hover);
		border-color: var(--brand-hover);
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(176, 138, 75, 0.25);
	}

	.masthead-add[aria-current='page'] {
		box-shadow: inset 0 0 0 1px var(--brand);
	}

	.masthead-avatar {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2.25rem;
		height: 2.25rem;
		padding: 0;
		background: var(--surface);
		color: var(--text);
		border: 1px solid var(--border);
		border-radius: var(--radius-full);
		font-family: var(--font-body);
		font-size: 0.85rem;
		font-weight: 600;
		cursor: pointer;
		transition: all 0.3s var(--ease-smooth);
	}

	.masthead-avatar:hover,
	.masthead-avatar[aria-expanded='true'] {
		color: var(--brand);
		border-color: var(--brand);
		background: var(--brand-soft);
	}

	.avatar-initial {
		line-height: 1;
	}

	.masthead-signout {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 0.4rem 0.75rem;
		background: transparent;
		color: var(--text-muted);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		font-family: var(--font-body);
		font-size: 0.75rem;
		text-decoration: none;
		cursor: pointer;
		transition: all 0.3s var(--ease-smooth);
	}

	.masthead-signout:hover:not(:disabled) {
		color: var(--brand);
		border-color: var(--brand);
	}

	.masthead-signout:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.profile-menu {
		position: absolute;
		top: calc(3.5rem + 1px);
		right: 1.5rem;
		z-index: 60;
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		min-width: 14rem;
		padding: 0.75rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		box-shadow: var(--shadow-hover);
		animation: menu-in 0.2s var(--ease-out) both;
	}

	@keyframes menu-in {
		from {
			opacity: 0;
			transform: translateY(-8px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.profile-menu-item {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem 0.75rem;
		background: transparent;
		color: var(--text);
		border: none;
		border-radius: var(--radius-md);
		font-family: var(--font-body);
		font-size: 0.85rem;
		text-decoration: none;
		cursor: pointer;
		text-align: left;
		transition: background-color 0.2s var(--ease-smooth);
	}

	.profile-menu-item:hover {
		background: var(--input-bg);
	}

	.user-at {
		color: var(--brand);
		font-weight: 700;
	}

	.profile-menu-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.25rem 0;
	}

	.profile-menu-signout {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		margin-top: 0.25rem;
		padding: 0.5rem 0.75rem;
		background: transparent;
		color: var(--text-muted);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		font-family: var(--font-body);
		font-size: 0.8rem;
		cursor: pointer;
		transition: all 0.3s var(--ease-smooth);
	}

	.profile-menu-signout:hover:not(:disabled) {
		color: var(--brand);
		border-color: var(--brand);
	}

	.profile-menu-signout:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	@media (max-width: 640px) {
		.masthead-inner {
			padding: 0 1rem;
			gap: 0.5rem;
		}

		.masthead-actions {
			gap: 0.5rem;
		}

		.profile-menu {
			right: 1rem;
		}
	}
</style>
