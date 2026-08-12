<script lang="ts">
	import type { PageData } from './$types';
	import WorkCard from '$lib/components/WorkCard.svelte';
	import { resolve } from '$app/paths';

	let { data } = $props<{ data: PageData }>();
</script>

<svelte:head>
	<title>@{data.profile.username} — PaperShelf</title>
</svelte:head>

<main class="library">
	<header class="library-header">
		<h1 class="library-title">@{data.profile.username}</h1>
		<p class="library-subtitle">
			{#if data.works.length === 0}
				Aún no hay obras en esta biblioteca.
			{:else}
				{data.works.length} {data.works.length === 1 ? 'obra' : 'obras'} en esta colección.
			{/if}
		</p>

		{#if data.isOwner}
			<span class="owner-badge">Esta es tu biblioteca</span>
		{/if}
	</header>

	{#if data.works.length === 0}
		<div class="empty-state">
			<div class="empty-icon">📚</div>
			{#if data.isOwner}
				<h2 class="empty-title">Tu biblioteca está vacía</h2>
				<p class="empty-text">
					Comienza a construir tu colección personal de películas, series, anime, juegos y libros.
				</p>
				<a href={resolve('/add')} class="btn btn-primary btn-large">+ Agregar tu primera obra</a>
			{:else}
				<h2 class="empty-title">Esta biblioteca está vacía</h2>
				<p class="empty-text">Aún no hay obras públicas que mostrar.</p>
			{/if}
		</div>
	{:else}
		<div class="works-grid">
			{#each data.works as work (work.id)}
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

	.btn-large {
		padding: 0.8rem 2rem;
		font-size: 0.95rem;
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
