<script lang="ts">
	import '@fontsource-variable/newsreader';
	import '@fontsource-variable/jetbrains-mono';
	import '../app.css';
	import AuthNav from '$lib/components/AuthNav.svelte';
	import { page } from '$app/stores';
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();

	// Hide the nav on auth pages (they have their own card layout)
	// `page` store from $app/stores provides the current URL
	let showNav = $derived(!$page.url.pathname.startsWith('/auth') && $page.url.pathname !== '/');
</script>

{#if showNav}
	<AuthNav />
{/if}

{@render children()}
