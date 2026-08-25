<script lang="ts">
	import '@fontsource-variable/newsreader';
	import '@fontsource-variable/jetbrains-mono';
	import '../app.css';
	import AuthNav from '$lib/components/AuthNav.svelte';
	import { page } from '$app/stores';
	import { onMount } from 'svelte';
	import { initLocale } from '$lib/i18n';
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();

	// Hide the app nav on the landing page (it has its own header) and on auth routes.
	let showNav = $derived(!$page.url.pathname.startsWith('/auth') && $page.url.pathname !== '/');

	onMount(() => {
		initLocale();
	});
</script>

{#if showNav}
	<AuthNav />
{/if}

<div id="main-content">
	{@render children()}
</div>
