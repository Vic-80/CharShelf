<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		icon: string;
		title: string;
		/** Optional content rendered after the title (e.g. a CTA link). */
		children?: Snippet;
	}

	let { icon, title, children }: Props = $props();
</script>

<div class="empty-state">
	<div class="empty-icon" aria-hidden="true">{icon}</div>
	<h2 class="empty-title">{title}</h2>
	{@render children?.()}
</div>

<style>
	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 1rem;
		padding: 3rem 2rem;
		border: 1px dashed var(--border);
		background: var(--surface);
	}

	.empty-icon {
		font-family: var(--font-serif);
		font-size: 2.5rem;
		line-height: 1;
		color: var(--brand);
	}

	.empty-title {
		font-family: var(--font-serif);
		font-size: 1.5rem;
		font-weight: 600;
		margin: 0;
		color: var(--text);
	}

	/* CTA styling for the optional children slot. The markup lives in the
	   parent (so it can call resolve()), but the visual is part of this
	   component's design system. */
	.empty-state :global(.empty-cta) {
		display: inline-flex;
		align-items: center;
		padding: 0.6rem 1.2rem;
		background: var(--brand);
		color: var(--bg);
		border-radius: var(--radius-sm);
		font-family: var(--font-body);
		font-size: 0.8rem;
		font-weight: 500;
		text-decoration: none;
		transition: all 0.3s var(--ease-smooth);
	}

	.empty-state :global(.empty-cta:hover) {
		background: var(--brand-hover);
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(176, 138, 75, 0.25);
	}
</style>
