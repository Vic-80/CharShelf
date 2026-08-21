<script lang="ts">
	import { WORK_TYPES } from '$lib/types/database';
	import type { WorkType } from '$lib/types/database';
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
	import { t } from '$lib/i18n';

	export type TypeFilterValue = 'all' | WorkType;

	let { value = $bindable('all') } = $props<{ value: TypeFilterValue }>();
	let translate = $state<(key: string) => string>(get(t));

	onMount(() => {
		const unsubscribe = t.subscribe((translateFn) => {
			translate = translateFn;
		});

		return unsubscribe;
	});
</script>

<div class="type-filter" role="group" aria-label={translate('library.filters.ariaLabel')}>
	<button type="button" class="chip" class:active={value === 'all'} onclick={() => (value = 'all')}>
		{translate('library.filters.all')}
	</button>
	{#each WORK_TYPES as workType (workType.value)}
		<button
			type="button"
			class="chip"
			class:active={value === workType.value}
			onclick={() => (value = workType.value)}
		>
			{translate(`workType.${workType.value}`)}
		</button>
	{/each}
</div>

<style>
	.type-filter {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
	}

	.chip {
		padding: 0.38rem 0.8rem;
		background: transparent;
		color: var(--text-muted);
		border: 1px solid var(--border);
		border-bottom-width: 2px;
		border-radius: var(--radius-sm);
		font-family: var(--font-mono);
		font-size: 0.72rem;
		font-weight: 500;
		letter-spacing: 0.02em;
		text-transform: uppercase;
		cursor: pointer;
		transition:
			color 0.18s ease,
			border-color 0.18s ease,
			background-color 0.18s ease;
	}

	.chip:hover {
		color: var(--text);
		border-color: var(--text-faint);
	}

	.chip.active {
		color: var(--text);
		border-color: var(--text);
		border-bottom-color: var(--brand);
		background: var(--surface);
	}
</style>
