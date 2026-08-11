<script lang="ts">
	import { page } from '$app/stores';
	import { resolve } from '$app/paths';

	// Check if user just confirmed their email
	let confirmed = $derived($page.url.searchParams.get('confirmed') === 'true');
	let error = $derived($page.url.searchParams.get('error'));
</script>

<svelte:head>
	<title>Iniciar sesión — PaperShelf</title>
</svelte:head>

<div class="login-content">
	<h1 class="login-title">Iniciar sesión</h1>

	{#if confirmed}
		<div class="alert alert-success" role="alert">
			<span class="alert-icon">✓</span>
			<span>¡Email confirmado exitosamente! La página de login estará disponible pronto.</span>
		</div>
	{:else if error}
		<div class="alert alert-error" role="alert">
			<span class="alert-icon">✕</span>
			<span>Error en la confirmación. Intenta de nuevo.</span>
		</div>
	{/if}

	<div class="coming-soon">
		<p class="coming-soon-text">
			<span class="status-dot"></span>
			Próximamente
		</p>
		<p class="coming-soon-desc">
			La funcionalidad de inicio de sesión se implementará en el siguiente issue.
		</p>
	</div>

	<div class="auth-switch">
		<p>
			¿No tienes cuenta?
			<a href={resolve('/auth/signup')} class="auth-link">Crear cuenta</a>
		</p>
	</div>
</div>

<style>
	.login-content {
		width: 100%;
	}

	.login-title {
		font-family: Georgia, 'Times New Roman', serif;
		font-size: 1.5rem;
		font-weight: 700;
		color: #1a1a1a;
		margin-bottom: 1.5rem;
	}

	.alert {
		display: flex;
		align-items: flex-start;
		gap: 0.5rem;
		padding: 0.75rem 1rem;
		border-radius: 8px;
		font-size: 0.85rem;
		margin-bottom: 1.5rem;
		font-family: 'Courier New', monospace;
	}

	.alert-success {
		background: #f0fdf4;
		border: 1px solid #bbf7d0;
		color: #166534;
	}

	.alert-error {
		background: #fef2f2;
		border: 1px solid #fecaca;
		color: #991b1b;
	}

	.alert-icon {
		font-weight: bold;
		flex-shrink: 0;
	}

	.coming-soon {
		padding: 2rem;
		background: #fafafa;
		border: 1px solid #e8e6e3;
		border-radius: 8px;
		text-align: center;
		margin-bottom: 1.5rem;
	}

	.coming-soon-text {
		font-family: 'Courier New', monospace;
		font-size: 0.9rem;
		font-weight: 600;
		color: #666;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		margin-bottom: 0.5rem;
	}

	.status-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: #fbbf24;
		animation: pulse 2s infinite;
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

	.coming-soon-desc {
		font-family: Georgia, serif;
		font-size: 0.85rem;
		color: #999;
		font-style: italic;
	}

	.auth-switch {
		text-align: center;
	}

	.auth-switch p {
		font-size: 0.85rem;
		color: #666;
		font-family: Georgia, serif;
	}

	.auth-link {
		color: #1a1a1a;
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.auth-link:hover {
		color: #555;
	}

	@media (prefers-color-scheme: dark) {
		.login-title {
			color: #f0f0f0;
		}
		.coming-soon {
			background: #2a2a2a;
			border-color: #444;
		}
		.coming-soon-text {
			color: #ccc;
		}
		.coming-soon-desc {
			color: #888;
		}
		.auth-switch p {
			color: #999;
		}
		.auth-link {
			color: #f0f0f0;
		}
		.alert-success {
			background: #052e16;
			border-color: #166534;
			color: #4ade80;
		}
		.alert-error {
			background: #450a0a;
			border-color: #991b1b;
			color: #fca5a5;
		}
	}
</style>
