<script lang="ts">
	import { resolve } from '$app/paths';
	import { WORK_TYPE_LABELS } from '$lib/types/database';
	import type { WorkType } from '$lib/types/database';

	interface WorkSummary {
		id: string;
		title: string;
		type: WorkType;
		year: number | null;
		created_at: string;
	}

	let { work }: { work: WorkSummary } = $props();

	function formatRelativeDate(iso: string): string {
		const date = new Date(iso);
		const now = new Date();
		const diffMs = now.getTime() - date.getTime();
		const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

		if (diffDays === 0) return 'Hoy';
		if (diffDays === 1) return 'Ayer';
		if (diffDays < 7) return `Hace ${diffDays} días`;
		if (diffDays < 30) return `Hace ${Math.floor(diffDays / 7)} semanas`;
		if (diffDays < 365) return `Hace ${Math.floor(diffDays / 30)} meses`;
		return `Hace ${Math.floor(diffDays / 365)} años`;
	}
</script>

<a href={resolve('/works/[id]', { id: work.id })} class="work-card">
	<header class="card-header">
		<span class="card-type">{WORK_TYPE_LABELS[work.type]}</span>
		{#if work.year}
			<span class="card-year">{work.year}</span>
		{/if}
	</header>

	<h3 class="card-title">{work.title}</h3>

	<footer class="card-footer">
		<span class="card-date">{formatRelativeDate(work.created_at)}</span>
	</footer>
</a>

<style>
	.work-card {
		display: flex;
		flex-direction: column;
		padding: 1.25rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 8px;
		text-decoration: none;
		transition: all 0.2s ease;
		box-shadow: var(--shadow);
	}

	.work-card:hover {
		border-color: var(--text-faint);
		transform: translateY(-2px);
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
	}

	.card-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 0.75rem;
	}

	.card-type {
		display: inline-block;
		padding: 0.15rem 0.5rem;
		border: 1px solid var(--border);
		border-radius: 3px;
		font-family: var(--font-mono);
		font-size: 0.65rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
	}

	.card-year {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--text-faint);
	}

	.card-title {
		font-family: var(--font-serif);
		font-size: 1.1rem;
		font-weight: 600;
		color: var(--text);
		margin: 0 0 1rem;
		line-height: 1.3;
		letter-spacing: -0.01em;
	}

	.card-footer {
		margin-top: auto;
		padding-top: 0.75rem;
		border-top: 1px solid var(--border-soft);
	}

	.card-date {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		color: var(--text-faint);
	}
</style>
