<script lang="ts">
	import type { PageData } from './$types';
	import WorkCard from '$lib/components/WorkCard.svelte';
	import { filterByTitle } from '$lib/utils/search';

	let searchQuery = $state('');
	let { data } = $props<{ data: PageData }>();
	let filteredWorks = $derived(filterByTitle(data.works, searchQuery));
</script>

<svelte:head>
	<title>@{data.profile.username} — PaperShelf</title>
</svelte:head>

<main class="library">
	<header class="library-header">
		<h1 class="library-title">@{data.profile.username}</h1>
		<p class="library-subtitle">
			{#if searchQuery}
				{filteredWorks.length} de {data.works.length} obras coinciden.
			{:else if data.works.length === 0}
				Aún no hay obras en esta biblioteca.
			{:else}
				{data.works.length} {data.works.length === 1 ? 'obra' : 'obras'} en esta colección.
			{/if}
		</p>

		{#if data.isOwner}
			<span class="owner-badge">Esta es tu biblioteca</span>
		{/if}
	</header>

	{#if data.works.length > 0}
		<div class="search-bar">
			<input
				type="search"
				class="form-input search-input"
				placeholder="Buscar por título…"
				bind:value={searchQuery}
				aria-label="Buscar obras por título"
			/>
		</div>
	{/if}

	{#if data.works.length === 0}
		<!-- empty states existentes (owner / visitante) sin cambios -->
	{:else if filteredWorks.length === 0}
		<div class="empty-state">
			<div class="empty-icon">🔍</div>
			<h2 class="empty-title">Sin resultados</h2>
			<p class="empty-text">Ninguna obra coincide con “{searchQuery}”.</p>
		</div>
	{:else}
		<div class="works-grid">
			{#each filteredWorks as work (work.id)}
				<WorkCard {work} />
			{/each}
		</div>
	{/if}
</main>

<style>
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

	.owner-badge {
		display: inline-block;
		margin-top: 0.75rem;
		padding: 0.2rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: 4px;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
	}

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

	.works-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: 1.25rem;
	}

	@media (max-width: 640px) {
		.works-grid {
			grid-template-columns: 1fr;
		}

		.library-title {
			font-size: 1.5rem;
		}
	}
</style>
