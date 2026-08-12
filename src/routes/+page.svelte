<script lang="ts">
	import type { PageData } from './$types';
	import WorkCard from '$lib/components/WorkCard.svelte';
	import { resolve } from '$app/paths';
	import TypeFilter from '$lib/components/TypeFilter.svelte';
	import type { TypeFilterValue } from '$lib/components/TypeFilter.svelte';
	import { applyFilters } from '$lib/utils/search';

	let searchQuery = $state('');
	let typeFilter = $state<TypeFilterValue>('all');

	let { data } = $props<{ data: PageData }>();

	let filteredWorks = $derived(applyFilters(data.works, { query: searchQuery, type: typeFilter }));
	let isFiltering = $derived(searchQuery.trim() !== '' || typeFilter !== 'all');
</script>

<svelte:head>
	<title>{data.user ? 'Mi biblioteca' : 'PaperShelf'} — Tu biblioteca personal minimalista</title>
</svelte:head>

{#if data.user}
	<main class="library">
		<header class="library-header">
			<h1 class="library-title">Mi biblioteca</h1>
			<p class="library-subtitle">
				{#if isFiltering}
					{filteredWorks.length} de {data.works.length} obras coinciden.
				{:else if data.works.length === 0}
					Aún no has agregado obras.
				{:else}
					{data.works.length} {data.works.length === 1 ? 'obra' : 'obras'} en tu colección.
				{/if}
			</p>
		</header>

		{#if data.works.length > 0}
			<div class="library-toolbar">
				<div class="search-bar">
					<input
						type="search"
						class="form-input search-input"
						placeholder="Buscar por título…"
						bind:value={searchQuery}
						aria-label="Buscar obras por título"
					/>
				</div>
				<TypeFilter bind:value={typeFilter} />
			</div>
		{/if}

		{#if data.works.length === 0}
			<div class="empty-state">
				<div class="empty-icon">📚</div>
				<h2 class="empty-title">Tu biblioteca está vacía</h2>
				<p class="empty-text">
					Comienza a construir tu colección personal de películas, series, anime, juegos y libros.
				</p>
				<a href={resolve('/add')} class="btn btn-primary btn-large">+ Agregar tu primera obra</a>
			</div>
		{:else if filteredWorks.length === 0}
			<div class="empty-state">
				<div class="empty-icon">🔍</div>
				<h2 class="empty-title">Sin resultados</h2>
			</div>
		{:else}
			<div class="works-grid">
				{#each filteredWorks as work (work.id)}
					<WorkCard {work} />
				{/each}
			</div>
		{/if}
	</main>
{:else}
	<!-- Anonymous visitor → Landing page -->
	<main class="landing">
		<h1 class="brand">PaperShelf</h1>
		<p class="tagline">Tu biblioteca personal minimalista.</p>

		<section class="status-card" aria-live="polite">
			<div class="status-header">
				<span class="dot ok"></span>
				<span class="status-text">All systems operational</span>
			</div>
		</section>

		<div class="auth-links">
			<a href={resolve('/auth/signup')} class="btn btn-primary">Crear cuenta</a>
			<a href={resolve('/auth/login')} class="btn btn-secondary">Iniciar sesión</a>
		</div>
	</main>
{/if}

<style>
	/* Library View */
	.library {
		min-height: 100vh;
		padding: 2rem 1.5rem;
		max-width: 1200px;
		margin: 0 auto;
	}

	.library-header {
		margin-bottom: 2rem;
	}

	.library-title {
		font-family: var(--font-serif);
		font-size: 2rem;
		font-weight: 700;
		color: var(--text);
		margin: 0 0 0.5rem;
		letter-spacing: -0.02em;
	}

	.library-subtitle {
		font-family: var(--font-serif);
		font-size: 0.95rem;
		color: var(--text-muted);
		font-style: italic;
		margin: 0;
	}

	/* Empty State */
	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-height: 50vh;
		text-align: center;
		padding: 2rem;
	}

	.empty-icon {
		font-size: 4rem;
		margin-bottom: 1rem;
		opacity: 0.6;
	}

	.empty-title {
		font-family: var(--font-serif);
		font-size: 1.5rem;
		font-weight: 700;
		color: var(--text);
		margin: 0 0 0.75rem;
	}

	.empty-text {
		font-family: var(--font-serif);
		font-size: 0.95rem;
		color: var(--text-muted);
		margin: 0 0 2rem;
		max-width: 400px;
		line-height: 1.6;
	}

	.btn-large {
		padding: 0.8rem 2rem;
		font-size: 0.95rem;
	}

	/* Works Grid */
	.works-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: 1.25rem;
	}

	/* Landing View (simplified, no health check) */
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
	}

	.auth-links {
		display: flex;
		gap: 1rem;
	}

	.search-bar {
		margin-bottom: 1.5rem;
		max-width: 420px;
	}

	.search-input {
		width: 100%;
	}

	.library-toolbar {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		margin-bottom: 1.5rem;
	}

	.search-bar {
		max-width: 420px;
	}

	/* Responsive */
	@media (max-width: 640px) {
		.works-grid {
			grid-template-columns: 1fr;
		}

		.library-title {
			font-size: 1.5rem;
		}
	}
</style>
