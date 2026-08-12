<script lang="ts">
	import type { PageData } from './$types';
	import WorkCard from '$lib/components/WorkCard.svelte';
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
	<title>@{data.profile.username} — PaperShelf</title>
</svelte:head>

<main class="library">
	<header class="library-header">
		<h1 class="library-title">@{data.profile.username}</h1>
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
		<!-- empty states existentes (owner / visitante) sin cambios -->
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

	.search-bar {
		margin-bottom: 1.5rem;
		max-width: 420px;
	}

	.works-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: 1.25rem;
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

	@media (max-width: 640px) {
		.works-grid {
			grid-template-columns: 1fr;
		}

		.library-title {
			font-size: 1.5rem;
		}
	}
</style>
