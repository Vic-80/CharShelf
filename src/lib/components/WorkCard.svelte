<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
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
		onOpen?: (id: string) => void;
	}

	let { work, onOpen }: Props = $props();

	let translate = $state<(key: string) => string>(get(t));
	let currentLocale = $state<Locale>('en');

	// IMPORTANT: do not use $derived here.
	// `sanitizeAsciiHtml` relies on DOMParser, which does not exist on the server.
	// With $derived, the client value (html) would be computed before hydration
	// and would clash with the server value (null), so Svelte would ignore it.
	// With $state + $effect, the value is assigned AFTER mount, avoiding the
	// hydration mismatch.
	// The `prefer-writable-derived` rule does not account for this SSR case.
	// eslint-disable-next-line svelte/prefer-writable-derived
	let safeAsciiArt = $state<string | null>(null);

	$effect(() => {
		safeAsciiArt = work.ascii_art ? sanitizeAsciiHtml(work.ascii_art) : null;
	});

	type RelativeUnit = 'day' | 'week' | 'month' | 'year';

	onMount(() => {
		const unsubscribeT = t.subscribe((translateFn) => {
			translate = translateFn;
		});

		const unsubscribeLocale = locale.subscribe((value) => {
			currentLocale = value;
		});

		return () => {
			unsubscribeT();
			unsubscribeLocale();
		};
	});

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

	let typeLabel = $derived(translate(`workType.${work.type}`));
	let relativeDate = $derived(formatRelativeDate(work.created_at, currentLocale));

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

<a href={resolve('/works/[id]', { id: work.id })} class="work-card" onclick={handleClick}>
	{#if work.ascii_art}
		<!-- SANITIZED: ascii_art is sanitized with sanitizeAsciiHtml after mount.
			See src/lib/utils/sanitizeAscii.ts. -->
		<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		<div class="card-cover" aria-hidden="true">{@html safeAsciiArt ?? ''}</div>
	{/if}

	<header class="card-header">
		<span class="card-type">{typeLabel}</span>
		{#if work.year}
			<span class="card-year">{work.year}</span>
		{/if}
	</header>

	<h3 class="card-title">{work.title}</h3>

	<footer class="card-footer">
		<span class="card-date">{relativeDate}</span>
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
		transition: all 0.25s ease;
		box-shadow: var(--shadow);
	}

	.work-card:hover {
		border-color: var(--text-faint);
		transform: translateY(-3px);
		box-shadow: var(--shadow-hover);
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

	.card-cover {
		margin-bottom: 0.75rem;
		padding: 0.5rem;
		background: #101010;
		border: 1px solid #2a2a2a;
		border-radius: 6px;
		overflow: hidden;
		max-height: 130px;
		font-family: var(--font-mono);
		font-size: 0.28rem;
		line-height: 0.75;
		white-space: pre;
		color: #e0e0e0;
		text-align: center;
	}
</style>
