<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';

	interface HealthChecks {
		supabase_connection: boolean;
		profiles_table: boolean;
		works_table: boolean;
	}

	interface HealthStatus {
		status: 'ok' | 'degraded' | 'error' | 'loading';
		checks: HealthChecks | null;
		message: string;
	}

	let health = $state<HealthStatus>({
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
			health = {
				status: 'error',
				checks: null,
				message: 'Failed to reach API'
			};
		}
	});

	function statusColor(ok: boolean): string {
		return ok ? '#4caf50' : '#f44336';
	}
</script>

<main>
	<h1>PaperShelf</h1>
	<p>Tu biblioteca personal minimalista.</p>

	<div class="status-card">
		<div class="status-header">
			<span
				class="status-dot"
				class:ok={health.status === 'ok'}
				class:error={health.status === 'error' || health.status === 'degraded'}
			></span>
			<span class="status-text">{health.message}</span>
		</div>

		<div class="auth-links">
			<a href={resolve('/auth/signup')} class="btn-primary">Crear cuenta</a>
			<a href={resolve('/auth/login')} class="btn-secondary">Iniciar sesión</a>
		</div>

		{#if health.checks}
			<div class="checks-list">
				<div class="check-item">
					<span
						class="check-dot"
						style="background: {statusColor(health.checks.supabase_connection)}"
					></span>
					<span>Supabase Connection</span>
				</div>
				<div class="check-item">
					<span class="check-dot" style="background: {statusColor(health.checks.profiles_table)}"
					></span>
					<span>Profiles Table</span>
				</div>
				<div class="check-item">
					<span class="check-dot" style="background: {statusColor(health.checks.works_table)}"
					></span>
					<span>Works Table</span>
				</div>
			</div>
		{/if}
	</div>
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-height: 100vh;
		font-family: Georgia, serif;
		gap: 1.5rem;
	}

	.status-card {
		padding: 1rem 1.5rem;
		border: 1px solid #e0e0e0;
		border-radius: 8px;
		font-family: 'Courier New', monospace;
		font-size: 0.85rem;
		background: #fafafa;
		min-width: 280px;
	}

	.status-header {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.75rem;
		padding-bottom: 0.75rem;
		border-bottom: 1px solid #eee;
	}

	.status-dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: #ccc;
		animation: pulse 1.5s infinite;
	}

	.status-dot.ok {
		background: #4caf50;
		animation: none;
	}

	.status-dot.error {
		background: #f44336;
		animation: none;
	}

	.checks-list {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.check-item {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.check-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
	}

	@keyframes pulse {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.4;
		}
	}

	.auth-links {
		display: flex;
		gap: 1rem;
		margin-top: 1rem;
	}

	.btn-primary {
		padding: 0.6rem 1.5rem;
		background: #1a1a1a;
		color: #fff;
		text-decoration: none;
		border-radius: 8px;
		font-family: 'Courier New', monospace;
		font-size: 0.85rem;
		transition: background-color 0.2s ease;
	}

	.btn-primary:hover {
		background: #333;
	}

	.btn-secondary {
		padding: 0.6rem 1.5rem;
		background: transparent;
		color: #1a1a1a;
		text-decoration: none;
		border: 1px solid #ddd;
		border-radius: 8px;
		font-family: 'Courier New', monospace;
		font-size: 0.85rem;
		transition: border-color 0.2s ease;
	}

	.btn-secondary:hover {
		border-color: #999;
	}

	@media (prefers-color-scheme: dark) {
		.btn-primary {
			background: #f0f0f0;
			color: #1a1a1a;
		}
		.btn-primary:hover {
			background: #ddd;
		}
		.btn-secondary {
			color: #f0f0f0;
			border-color: #444;
		}
		.btn-secondary:hover {
			border-color: #888;
		}
	}
</style>
