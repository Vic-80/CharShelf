<script lang="ts">
	import '@fontsource-variable/newsreader';
	import '@fontsource-variable/jetbrains-mono';
	import '../app.css';
	import AuthNav from '$lib/components/AuthNav.svelte';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';
	import { page } from '$app/stores';
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();

	let showNav = $derived(!$page.url.pathname.startsWith('/auth') && $page.url.pathname !== '/');
</script>

{#if showNav}
	<AuthNav />
{/if}

{@render children()}

<ThemeToggle />
