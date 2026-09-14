<script lang="ts">
	import WorkCard from '$lib/components/WorkCard.svelte';
	import type { LibraryWork } from '$lib/utils/search';

	interface Props {
		works: LibraryWork[];
		showFeatured: boolean;
		onOpen: (id: string) => void;
	}

	let { works, showFeatured, onOpen }: Props = $props();
</script>

<div class="shelf-grid">
	{#each works as work, i (work.id)}
		<div class="shelf-cell" class:featured={showFeatured && i === 0}>
			<WorkCard {work} {onOpen} />
		</div>
	{/each}
</div>

<style>
	.shelf-grid {
		display: grid;
		grid-template-columns: repeat(12, 1fr);
		gap: 1.25rem;
		align-items: start;
	}

	.shelf-cell {
		grid-column: span 4;
		display: flex;
	}

	.shelf-cell.featured {
		grid-column: span 8;
	}

	.shelf-cell :global(.work-card) {
		width: 100%;
	}

	.shelf-cell.featured :global(.card-cover) {
		min-height: 340px;
	}

	.shelf-cell.featured :global(.card-title) {
		font-size: 1.65rem;
	}

	@media (max-width: 960px) {
		.shelf-cell {
			grid-column: span 6;
		}

		.shelf-cell.featured {
			grid-column: span 12;
		}

		.shelf-cell.featured :global(.card-cover) {
			min-height: 260px;
		}
	}

	@media (max-width: 600px) {
		.shelf-cell,
		.shelf-cell.featured {
			grid-column: span 12;
		}

		.shelf-cell.featured :global(.card-cover) {
			min-height: 220px;
		}
	}
</style>
