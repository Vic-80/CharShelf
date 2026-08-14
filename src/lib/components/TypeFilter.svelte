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
		gap: 0.5rem;
	}

	.chip {
		padding: 0.3rem 0.8rem;
		background: transparent;
		color: var(--text-muted);
		border: 1px solid var(--border);
		border-radius: 999px;
		font-family: var(--font-mono);
		font-size: 0.72rem;
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.chip:hover {
		border-color: var(--text-faint);
		color: var(--text);
	}

	.chip.active {
		background: var(--accent);
		color: var(--accent-text);
		border-color: var(--accent);
	}
</style>
