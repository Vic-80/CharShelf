<script lang="ts">
	import { page } from '$app/stores';
	import { resolve } from '$app/paths';

	// Check if user just confirmed their email
	let confirmed = $derived($page.url.searchParams.get('confirmed') === 'true');
	let hasError = $derived($page.url.searchParams.get('error'));
</script>

<svelte:head>
	<title>Iniciar sesión — PaperShelf</title>
</svelte:head>

<div class="login-content">
	<h1 class="page-title">Iniciar sesión</h1>

	{#if confirmed}
		<div class="alert alert-success" role="alert">
			<span class="alert-icon">✓</span>
			<span>¡Email confirmado exitosamente! El login completo llega pronto.</span>
		</div>
	{:else if hasError}
		<div class="alert alert-error" role="alert">
			<span class="alert-icon">✕</span>
			<span>Error en la confirmación. Intenta de nuevo.</span>
		</div>
	{/if}

	<div class="coming-soon">
		<p class="coming-soon-text">
			<span class="dot" style="animation: none; background: var(--dot-warn);"></span>Próximamente
		</p>
		<p class="coming-soon-desc">El inicio de sesión se implementará en el Issue #8.</p>
	</div>

	<div class="auth-switch">
		<p>¿No tienes cuenta? <a href={resolve('/auth/signup')} class="auth-link">Crear cuenta</a></p>
	</div>
</div>

<style>
	.page-title {
		font-family: var(--font-serif);
		font-size: 1.5rem;
		font-weight: 700;
		color: var(--text);
		margin: 0 0 1.5rem;
	}

	.coming-soon {
		padding: 2rem;
		background: var(--input-bg);
		border: 1px solid var(--border);
		border-radius: 8px;
		text-align: center;
		margin-bottom: 1.5rem;
	}

	.coming-soon-text {
		font-family: var(--font-mono);
		font-size: 0.9rem;
		font-weight: 600;
		color: var(--text-muted);
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		margin: 0 0 0.5rem;
	}

	.coming-soon-desc {
		font-size: 0.85rem;
		color: var(--text-faint);
		font-style: italic;
		margin: 0;
	}
</style>
