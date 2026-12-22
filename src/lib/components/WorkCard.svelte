<script lang="ts">
	import { resolve } from '$app/paths';
	import { locale, t } from '$lib/i18n';
	import type { Locale } from '$lib/i18n/types';
	import type { WorkType } from '$lib/types/database';
	import { sanitizeAsciiHtml } from '$lib/utils/sanitizeAscii';

	interface WorkSummary {
		id: string;
		title: string;
		type: WorkType;
		year: number | null;
		created_at: string;
		ascii_art?: string | null;
	}

	interface Props {
		work: WorkSummary;
		isOwner?: boolean;
		onOpen?: (id: string) => void;
	}

	let { work, isOwner = false, onOpen }: Props = $props();

	// eslint-disable-next-line svelte/prefer-writable-derived
	let safeAsciiArt = $state<string | null>(null);

	$effect(() => {
		safeAsciiArt = work.ascii_art ? sanitizeAsciiHtml(work.ascii_art) : null;
	});

	let coverEl = $state<HTMLElement>();
	let asciiEl = $state<HTMLElement>();
	let asciiTransform = $state('scale(1)');
	let asciiLeft = $state('0px');
	let asciiTop = $state('0px');

	$effect(() => {
		if (!work.ascii_art || !safeAsciiArt || !coverEl || !asciiEl) return;

		const cover = coverEl;
		const ascii = asciiEl;

		const measure = () => {
			const wrapperWidth = cover.clientWidth;
			const wrapperHeight = cover.clientHeight;
			const contentWidth = ascii.offsetWidth;
			const contentHeight = ascii.offsetHeight;

			if (!wrapperWidth || !wrapperHeight || !contentWidth || !contentHeight) return;

			const scale = Math.min(wrapperWidth / contentWidth, wrapperHeight / contentHeight, 1);

			const offsetX = (wrapperWidth - contentWidth * scale) / 2;
			const offsetY = (wrapperHeight - contentHeight * scale) / 2;

			asciiLeft = `${offsetX}px`;
			asciiTop = `${offsetY}px`;
			asciiTransform = `scale(${scale})`;
		};

		measure();

		const observer = new ResizeObserver(() => measure());
		observer.observe(cover);

		return () => observer.disconnect();
	});

	type RelativeUnit = 'day' | 'week' | 'month' | 'year';

	function getRelativeTimeParts(iso: string): { value: number; unit: RelativeUnit } {
		const date = new Date(iso);
		const now = new Date();
		const diffMs = now.getTime() - date.getTime();
		const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

		if (diffDays <= 0) return { value: 0, unit: 'day' };
		if (diffDays < 7) return { value: -diffDays, unit: 'day' };
		if (diffDays < 30) return { value: -Math.floor(diffDays / 7), unit: 'week' };
		if (diffDays < 365) return { value: -Math.floor(diffDays / 30), unit: 'month' };

		return { value: -Math.floor(diffDays / 365), unit: 'year' };
	}

	function formatRelativeDate(iso: string, localeValue: Locale): string {
		try {
			const rtf = new Intl.RelativeTimeFormat(localeValue, { numeric: 'auto' });
			const { value, unit } = getRelativeTimeParts(iso);
			return rtf.format(value, unit);
		} catch {
			return iso;
		}
	}

	let typeLabel = $derived($t(`workType.${work.type}`));
	let relativeDate = $derived(formatRelativeDate(work.created_at, $locale));

	function handleClick(event: MouseEvent) {
		if (
			onOpen &&
			event.button === 0 &&
			!event.defaultPrevented &&
			!event.metaKey &&
			!event.ctrlKey &&
			!event.shiftKey &&
			!event.altKey
		) {
			event.preventDefault();
			onOpen(work.id);
		}
	}
</script>

<article class="work-card">
	{#if isOwner}
		<a
			href={resolve('/works/[id]/edit', { id: work.id })}
			class="card-edit-btn"
			aria-label={$t('workDetail.edit')}
			title={$t('workDetail.edit')}
		>
			<span aria-hidden="true">✎</span>
		</a>
	{/if}

	{#if work.ascii_art}
		<div class="card-cover" bind:this={coverEl} aria-hidden="true">
			<div
				class="ascii-inner"
				bind:this={asciiEl}
				style:transform={asciiTransform}
				style:left={asciiLeft}
				style:top={asciiTop}
			>
				<!-- eslint-disable-next-line svelte/no-at-html-tags -->
				{@html safeAsciiArt ?? ''}
			</div>
		</div>
	{:else}
		<div class="card-cover card-cover-empty" aria-hidden="true">
			<span class="cover-initial">{work.title.slice(0, 1)}</span>
		</div>
	{/if}

	<div class="card-body">
		<header class="card-header">
			<span class="card-type">{typeLabel}</span>
			{#if work.year}
				<span class="card-year">{work.year}</span>
			{/if}
		</header>

		<h3 class="card-title">
			<a
				href={resolve('/works/[id]', { id: work.id })}
				class="card-title-link"
				onclick={handleClick}
			>
				{work.title}
			</a>
		</h3>

		<footer class="card-footer">
			<span class="card-date">{relativeDate}</span>
		</footer>
	</div>
</article>

<style>
	.work-card {
		position: relative;
		display: flex;
		flex-direction: column;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		overflow: hidden;
		box-shadow: var(--shadow);
		transition: all 0.4s var(--ease-smooth);
	}

	.work-card:hover,
	.work-card:focus-within {
		border-color: var(--brand);
		box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
		transform: translateY(-4px);
	}

	.card-edit-btn {
		position: absolute;
		top: 0.65rem;
		right: 0.65rem;
		z-index: 2;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.95rem;
		height: 1.95rem;
		border-radius: var(--radius-full);
		border: 1px solid var(--border);
		background: var(--surface);
		color: var(--text-muted);
		text-decoration: none;
		font-size: 0.8rem;
		line-height: 1;
		box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
		transition: all 0.2s var(--ease-smooth);
	}

	.card-edit-btn:hover {
		color: var(--brand);
		border-color: var(--brand);
		background: var(--brand-soft);
		transform: scale(1.08);
	}

	.card-edit-btn:focus-visible {
		outline: 2px solid var(--brand);
		outline-offset: 2px;
	}

	.card-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 0.65rem;
	}

	.card-type {
		display: inline-block;
		padding: 0.18rem 0.55rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-full);
		font-family: var(--font-mono);
		font-size: 0.65rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
		background: transparent;
		transition: all 0.3s var(--ease-smooth);
	}

	.work-card:hover .card-type,
	.work-card:focus-within .card-type {
		border-color: var(--brand);
		color: var(--brand);
	}

	.card-year {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--text-faint);
	}

	.card-title {
		font-family: var(--font-serif);
		font-size: 1.2rem;
		font-weight: 600;
		color: var(--text);
		margin: 0 0 1rem;
		line-height: 1.3;
		letter-spacing: -0.015em;
	}

	.card-title-link {
		color: inherit;
		text-decoration: none;
		outline: none;
		transition: color 0.3s var(--ease-smooth);
	}

	/* El enlace estirado cubre toda la tarjeta manteniendo z-index inferior al botón de editar */
	.card-title-link::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
		cursor: pointer;
	}

	.work-card:hover .card-title-link,
	.work-card:focus-within .card-title-link {
		color: var(--brand);
	}

	.card-title-link:focus-visible {
		text-decoration: underline;
		text-underline-offset: 4px;
	}

	.card-footer {
		margin-top: auto;
		padding-top: 0.85rem;
		border-top: 1px solid var(--border-soft);
	}

	.card-date {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		color: var(--text-faint);
	}

	.card-cover {
		position: relative;
		display: block;
		width: 100%;
		min-height: 150px;
		background: var(--cover-bg);
		border-bottom: 1px solid var(--border);
		overflow: hidden;
	}

	.ascii-inner {
		position: absolute;
		top: 0;
		left: 0;
		width: max-content;
		transform-origin: top left;
		white-space: pre;
		font-family: var(--font-mono);
		font-size: 0.3rem;
		line-height: 1;
		color: var(--text);
		font-variant-ligatures: none;
		font-feature-settings:
			'liga' 0,
			'calt' 0;
	}

	.card-cover-empty {
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 2.75rem;
		font-family: var(--font-serif);
		font-weight: 700;
		color: var(--text-faint);
		white-space: normal;
	}

	.cover-initial {
		position: relative;
		z-index: 1;
	}

	.card-body {
		display: flex;
		flex-direction: column;
		flex: 1;
		padding: 1rem 1.1rem 1.1rem;
	}
</style>
