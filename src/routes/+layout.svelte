<script lang="ts">
	import '@fontsource-variable/newsreader';
	import '@fontsource-variable/jetbrains-mono';
	import '../app.css';
	import AuthNav from '$lib/components/AuthNav.svelte';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';
	import { page } from '$app/stores';
	import { onMount } from 'svelte';
	import { initLocale } from '$lib/i18n';
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();

	let showNav = $derived(!$page.url.pathname.startsWith('/auth') && $page.url.pathname !== '/');

	onMount(() => {
		initLocale();
	});
</script>

{#if showNav}
	<AuthNav />
{/if}

{@render children()}

<ThemeToggle />
