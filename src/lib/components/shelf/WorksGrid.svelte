<script lang="ts">
	import WorkCard from '$lib/components/WorkCard.svelte';
	import type { LibraryWork } from '$lib/utils/search';

	interface Props {
		works: LibraryWork[];
		isOwner?: boolean;
		onOpen: (id: string) => void;
	}

	let { works, isOwner = false, onOpen }: Props = $props();
</script>

<div class="shelf-grid">
	{#each works as work (work.id)}
		<WorkCard {work} {isOwner} {onOpen} />
	{/each}
</div>

<style>
	.shelf-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
		gap: 1.5rem;
		align-items: stretch;
	}

	.shelf-grid :global(.work-card) {
		height: 100%;
	}

	@media (max-width: 600px) {
		.shelf-grid {
			gap: 1rem;
		}
	}
</style>
