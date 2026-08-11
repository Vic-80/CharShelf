<script lang="ts">
	import '../app.css';
	import AuthNav from '$lib/components/AuthNav.svelte';
	import { page } from '$app/stores';
	import type { Snippet } from 'svelte';

	// Svelte 5: children snippet instead of <slot />
	let { children }: { children: Snippet } = $props();

	// Hide the nav on auth pages (they have their own card layout)
	let showNav = $derived(!$page.url.pathname.startsWith('/auth'));
</script>

{#if showNav}
	<AuthNav />
{/if}

{@render children()}
