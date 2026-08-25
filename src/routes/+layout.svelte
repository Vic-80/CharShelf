<script lang="ts">
	import '@fontsource-variable/newsreader';
	import '@fontsource-variable/jetbrains-mono';
	import '@fontsource-variable/outfit';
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

		// Scroll reveal: observe all .reveal elements and add .visible when they enter the viewport.
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						entry.target.classList.add('visible');
					}
				}
			},
			{ threshold: 0.1 }
		);

		function observeReveals() {
			document.querySelectorAll('.reveal:not(.visible)').forEach((el) => observer.observe(el));
		}

		observeReveals();

		// Re-observe when DOM changes (for dynamically added elements).
		const mutObs = new MutationObserver(observeReveals);
		mutObs.observe(document.body, { childList: true, subtree: true });

		return () => {
			observer.disconnect();
			mutObs.disconnect();
		};
	});
</script>

{#if showNav}
	<AuthNav />
{/if}

<div id="main-content">
	{@render children()}
</div>
