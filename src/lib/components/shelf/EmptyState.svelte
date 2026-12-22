<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		icon: string;
		title: string;
		description?: string;
		children?: Snippet;
	}

	let { icon, title, description, children }: Props = $props();
</script>

<div class="empty-state">
	<div class="empty-icon" aria-hidden="true">{icon}</div>
	<div class="empty-text">
		<h2 class="empty-title">{title}</h2>
		{#if description}
			<p class="empty-description">{description}</p>
		{/if}
	</div>
	{@render children?.()}
</div>

<style>
	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 1.25rem;
		padding: 3.5rem 2.5rem;
		border: 1px dashed var(--border);
		background: var(--surface);
		border-radius: var(--radius-sm);
	}

	.empty-text {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.empty-icon {
		font-family: var(--font-serif);
		font-size: 2.75rem;
		line-height: 1;
		color: var(--brand);
	}

	.empty-title {
		font-family: var(--font-serif);
		font-size: 1.6rem;
		font-weight: 600;
		margin: 0;
		color: var(--text);
		letter-spacing: -0.015em;
	}

	.empty-description {
		font-family: var(--font-serif);
		font-style: italic;
		font-size: 1rem;
		color: var(--text-muted);
		margin: 0;
		max-width: 55ch;
		line-height: 1.5;
	}

	.empty-state :global(.empty-cta) {
		display: inline-flex;
		align-items: center;
		padding: 0.65rem 1.35rem;
		background: var(--brand);
		color: var(--bg);
		border: 1px solid var(--brand);
		border-radius: var(--radius-sm);
		font-family: var(--font-body);
		font-size: 0.82rem;
		font-weight: 500;
		text-decoration: none;
		cursor: pointer;
		transition: all 0.25s var(--ease-smooth);
	}

	.empty-state :global(.empty-cta:hover) {
		background: var(--brand-hover);
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(176, 138, 75, 0.25);
	}

	.empty-state :global(button.empty-cta) {
		appearance: none;
	}
</style>
