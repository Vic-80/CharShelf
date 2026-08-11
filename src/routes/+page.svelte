<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';

	interface HealthChecks {
		supabase_connection: boolean;
		profiles_table: boolean;
		works_table: boolean;
	}

	let health = $state<{
		status: 'ok' | 'degraded' | 'error' | 'loading';
		checks: HealthChecks | null;
		message: string;
	}>({
		status: 'loading',
		checks: null,
		message: 'Checking connection...'
	});

	onMount(async () => {
		try {
			const response = await fetch('/api/health');
			const data = await response.json();
			health = {
				status: data.status,
				checks: data.checks,
				message: data.status === 'ok' ? 'All systems operational' : 'Some checks failed'
			};
		} catch {
			health = { status: 'error', checks: null, message: 'Failed to reach API' };
		}
	});
</script>

<svelte:head>
	<title>PaperShelf — Tu biblioteca personal minimalista</title>
</svelte:head>

<main class="landing">
	<h1 class="brand">PaperShelf</h1>
	<p class="tagline">Tu biblioteca personal minimalista.</p>

	<section class="status-card" aria-live="polite">
		<div class="status-header">
			<span
				class="dot"
				class:ok={health.status === 'ok'}
				class:fail={health.status === 'error' || health.status === 'degraded'}
			></span>
			<span class="status-text">{health.message}</span>
		</div>

		{#if health.checks}
			<ul class="checks-list">
				<li class="check-item">
					<span
						class="dot small"
						class:ok={health.checks.supabase_connection}
						class:fail={!health.checks.supabase_connection}
					></span>
					Supabase Connection
				</li>
				<li class="check-item">
					<span
						class="dot small"
						class:ok={health.checks.profiles_table}
						class:fail={!health.checks.profiles_table}
					></span>
					Profiles Table
				</li>
				<li class="check-item">
					<span
						class="dot small"
						class:ok={health.checks.works_table}
						class:fail={!health.checks.works_table}
					></span>
					Works Table
				</li>
			</ul>
		{/if}
	</section>

	<div class="auth-links">
		<a href={resolve('/auth/signup')} class="btn btn-primary">Crear cuenta</a>
		<a href={resolve('/auth/login')} class="btn btn-secondary">Iniciar sesión</a>
	</div>
</main>

<style>
	.landing {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 1.5rem;
		padding: 2rem;
	}

	.brand {
		font-family: var(--font-serif);
		font-size: 2.75rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: var(--text);
		margin: 0;
	}

	.tagline {
		font-family: var(--font-serif);
		font-style: italic;
		color: var(--text-muted);
		margin: 0;
	}

	.status-card {
		padding: 1rem 1.5rem;
		border: 1px solid var(--border);
		border-radius: 8px;
		font-family: var(--font-mono);
		font-size: 0.85rem;
		background: var(--surface);
		box-shadow: var(--shadow);
		min-width: 280px;
	}

	.status-header {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.75rem;
		padding-bottom: 0.75rem;
		border-bottom: 1px solid var(--border-soft);
	}

	.checks-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.check-item {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.auth-links {
		display: flex;
		gap: 1rem;
	}
</style>
