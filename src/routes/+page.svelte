<script lang="ts">
	import type { PageData } from './$types';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
	import { t } from '$lib/i18n';
	import LanguageToggle from '$lib/components/LanguageToggle.svelte';

	let { data } = $props<{ data: PageData }>();

	let translate = $state<(key: string) => string>(get(t));

	onMount(() => {
		const unsubscribe = t.subscribe((value) => {
			translate = value;
		});

		return unsubscribe;
	});
</script>

<svelte:head>
	<title>{translate('landing.meta.title')}</title>
</svelte:head>

<!-- ============ NAV ============ -->
<header class="landing-nav">
	<a href={resolve('/')} class="nav-logo">PaperShelf</a>
	<nav class="nav-links">
		<a href="#features" class="nav-link">{translate('landing.nav.features')}</a>
		<a href="#how-it-works" class="nav-link">{translate('landing.nav.howItWorks')}</a>
	</nav>
	<div class="nav-auth">
		<LanguageToggle />
		{#if data.user}
			<a href={resolve('/@[username]', { username: data.username ?? '' })} class="nav-cta">
				@{data.username}
			</a>
		{:else}
			<a href={resolve('/auth/login')} class="nav-link">{translate('landing.nav.login')}</a>
			<a href={resolve('/auth/signup')} class="nav-cta">{translate('landing.nav.signup')}</a>
		{/if}
	</div>
</header>

<!-- ============ HERO ============ -->
<section class="hero reveal">
	<p class="hero-eyebrow">{translate('landing.hero.eyebrow')}</p>
	<h1 class="hero-title">
		{translate('landing.hero.titleLine1')}<br />
		{translate('landing.hero.titleLine2')}
	</h1>
	<p class="hero-subtitle">{translate('landing.hero.subtitle')}</p>
	<div class="hero-ctas">
		{#if data.user}
			<a
				href={resolve('/@[username]', { username: data.username ?? '' })}
				class="btn btn-primary btn-large"
			>
				{translate('landing.hero.goToLibrary')}
			</a>
			<a href={resolve('/add')} class="btn btn-secondary btn-large">
				{translate('landing.hero.addWork')}
			</a>
		{:else}
			<a href={resolve('/auth/signup')} class="btn btn-primary btn-large">
				{translate('landing.hero.getStarted')}
			</a>
			<a href="#how-it-works" class="btn btn-secondary btn-large">
				{translate('landing.hero.seeHowItWorks')}
			</a>
		{/if}
	</div>
	<div class="hero-stats">
		<div class="stat">
			<span class="stat-value">100%</span>
			<span class="stat-label">{translate('landing.hero.statsBrowser')}</span>
		</div>
		<div class="stat">
			<span class="stat-value">0</span>
			<span class="stat-label">{translate('landing.hero.statsImages')}</span>
		</div>
		<div class="stat">
			<span class="stat-value">5</span>
			<span class="stat-label">{translate('landing.hero.statsTypes')}</span>
		</div>
	</div>
</section>

<!-- ============ FEATURES ============ -->
<section id="features" class="features reveal">
	<h2 class="section-heading">{translate('landing.features.heading')}</h2>
	<p class="section-subheading">{translate('landing.features.subheading')}</p>
	<div class="features-grid">
		<article class="feature-card reveal">
			<h3 class="feature-title">{translate('landing.features.asciiEngineTitle')}</h3>
			<p class="feature-text">{translate('landing.features.asciiEngineText')}</p>
		</article>
		<article class="feature-card reveal">
			<h3 class="feature-title">{translate('landing.features.publicLibraryTitle')}</h3>
			<p class="feature-text">
				{translate('landing.features.publicLibraryTextStart')}
				<code class="inline-code">{translate('landing.features.publicLibraryCode')}</code>
				{translate('landing.features.publicLibraryTextEnd')}
			</p>
		</article>
		<article class="feature-card reveal">
			<h3 class="feature-title">{translate('landing.features.privacyTitle')}</h3>
			<p class="feature-text">{translate('landing.features.privacyText')}</p>
		</article>
		<article class="feature-card reveal">
			<h3 class="feature-title">{translate('landing.features.authTitle')}</h3>
			<p class="feature-text">{translate('landing.features.authText')}</p>
		</article>
		<article class="feature-card reveal">
			<h3 class="feature-title">{translate('landing.features.searchTitle')}</h3>
			<p class="feature-text">{translate('landing.features.searchText')}</p>
		</article>
		<article class="feature-card reveal">
			<h3 class="feature-title">{translate('landing.features.adjustableTitle')}</h3>
			<p class="feature-text">{translate('landing.features.adjustableText')}</p>
		</article>
	</div>
</section>

<!-- ============ HOW IT WORKS ============ -->
<section id="how-it-works" class="how reveal">
	<h2 class="section-heading">{translate('landing.how.heading')}</h2>
	<div class="how-grid">
		<div class="how-step reveal">
			<span class="how-number">1</span>
			<h3 class="feature-title">{translate('landing.how.uploadTitle')}</h3>
			<p class="feature-text">{translate('landing.how.uploadText')}</p>
		</div>
		<div class="how-step reveal">
			<span class="how-number">2</span>
			<h3 class="feature-title">{translate('landing.how.adjustTitle')}</h3>
			<p class="feature-text">{translate('landing.how.adjustText')}</p>
		</div>
		<div class="how-step reveal">
			<span class="how-number">3</span>
			<h3 class="feature-title">{translate('landing.how.shareTitle')}</h3>
			<p class="feature-text">
				{translate('landing.how.shareTextStart')}
				<code class="inline-code">{translate('landing.how.shareCode')}</code>
				{translate('landing.how.shareTextEnd')}
			</p>
		</div>
	</div>
</section>

<!-- ============ FOOTER ============ -->
<footer class="landing-footer">
	<div class="footer-grid">
		<div class="footer-col">
			<span class="footer-logo">PaperShelf</span>
			<p class="footer-tag">{translate('landing.footer.tagline')}</p>
		</div>
		<div class="footer-col">
			<span class="footer-heading">{translate('landing.footer.product')}</span>
			<a href="#features" class="footer-link">{translate('landing.footer.features')}</a>
			<a href="#how-it-works" class="footer-link">{translate('landing.footer.howItWorks')}</a>
		</div>
		<div class="footer-col">
			<span class="footer-heading">{translate('landing.footer.account')}</span>
			{#if data.user}
				<a href={resolve('/@[username]', { username: data.username ?? '' })} class="footer-link">
					{translate('landing.footer.myLibrary')}
				</a>
				<a href={resolve('/add')} class="footer-link">{translate('landing.footer.addWork')}</a>
			{:else}
				<a href={resolve('/auth/signup')} class="footer-link">
					{translate('landing.footer.createAccount')}
				</a>
				<a href={resolve('/auth/login')} class="footer-link">
					{translate('landing.footer.login')}
				</a>
			{/if}
		</div>
	</div>
	<div class="footer-bottom">
		<span>{translate('landing.footer.rights')}</span>
	</div>
</footer>

<style>
	/* ---------- NAV ---------- */
	.landing-nav {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 1rem 1.5rem;
		max-width: 1200px;
		margin: 0 auto;
	}

	.nav-logo {
		font-family: var(--font-serif);
		font-size: 1.25rem;
		font-weight: 700;
		color: var(--text);
		display: flex;
		flex: 1;
		text-decoration: none;
		letter-spacing: -0.02em;
		justify-content: flex-start;
	}

	.nav-links {
		display: flex;
		gap: 1.25rem;
	}

	.nav-link {
		font-family: var(--font-body);
		font-size: 0.8rem;
		color: var(--text-muted);
		text-decoration: none;
		transition: color 0.3s var(--ease-smooth);
	}

	.nav-link:hover {
		color: var(--brand);
	}

	.nav-auth {
		display: flex;
		align-items: center;
		gap: 1rem;
		flex: 1;
		justify-content: end;
	}

	.nav-cta {
		padding: 0.4rem 1rem;
		background: var(--brand);
		color: var(--bg);
		border: 1px solid var(--brand);
		border-radius: 6px;
		font-family: var(--font-body);
		font-size: 0.78rem;
		font-weight: 500;
		text-decoration: none;
		transition: all 0.3s var(--ease-smooth);
	}

	.nav-cta:hover {
		background: var(--brand-hover);
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(176, 138, 75, 0.25);
	}

	/* ---------- HERO ---------- */
	.hero {
		max-width: 800px;
		margin: 0 auto;
		padding: 5rem 1.5rem 4rem;
		text-align: center;
	}

	.hero-eyebrow {
		font-family: var(--font-body);
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.15em;
		color: var(--brand);
		margin: 0 0 1rem;
		font-weight: 500;
	}

	.hero-title {
		font-family: var(--font-serif);
		font-size: clamp(2.5rem, 5vw, 3.5rem);
		font-weight: 700;
		letter-spacing: -0.03em;
		line-height: 1.1;
		color: var(--text);
		margin: 0 0 1.25rem;
	}

	.hero-subtitle {
		font-family: var(--font-body);
		font-size: 1.1rem;
		line-height: 1.7;
		color: var(--text-muted);
		margin: 0 auto 2rem;
		max-width: 560px;
		font-weight: 300;
	}

	.hero-ctas {
		display: flex;
		justify-content: center;
		gap: 0.75rem;
		flex-wrap: wrap;
		margin-bottom: 3rem;
	}

	.btn-large {
		padding: 0.8rem 1.75rem;
		font-size: 0.9rem;
	}

	.hero-stats {
		display: flex;
		justify-content: center;
		gap: 3rem;
		flex-wrap: wrap;
	}

	.stat {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.stat-value {
		font-family: var(--font-serif);
		font-size: 1.5rem;
		font-weight: 700;
		color: var(--brand);
	}

	.stat-label {
		font-family: var(--font-body);
		font-size: 0.7rem;
		color: var(--text-faint);
		text-transform: uppercase;
		letter-spacing: 0.08em;
	}

	/* ---------- SECTIONS ---------- */
	.section-heading {
		font-family: var(--font-serif);
		font-size: 2rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: var(--text);
		text-align: center;
		margin: 0 0 0.5rem;
	}

	.section-subheading {
		font-family: var(--font-body);
		font-size: 0.95rem;
		color: var(--text-muted);
		text-align: center;
		font-style: italic;
		margin: 0 0 2.5rem;
		font-weight: 300;
	}

	/* ---------- FEATURES ---------- */
	.features {
		max-width: 1100px;
		margin: 0 auto;
		padding: 3rem 1.5rem;
	}

	.features-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
		gap: 1.25rem;
	}

	/* ---------- FEATURES ---------- */
	.feature-card {
		padding: 1.5rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 10px;
		box-shadow: var(--shadow);
		transition: all 0.4s var(--ease-smooth);
	}

	.feature-card:hover {
		border-color: var(--brand);
		transform: translateY(-4px);
		box-shadow: 0 20px 50px rgba(0, 0, 0, 0.1);
	}

	.feature-title {
		font-family: var(--font-serif);
		font-size: 1.1rem;
		font-weight: 700;
		color: var(--text);
		margin: 0 0 0.5rem;
	}

	.feature-text {
		font-family: var(--font-body);
		font-size: 0.9rem;
		line-height: 1.7;
		color: var(--text-muted);
		margin: 0;
		font-weight: 300;
	}

	.inline-code {
		font-family: var(--font-mono);
		font-size: 0.85em;
		background: var(--input-bg);
		border: 1px solid var(--border);
		border-radius: 4px;
		padding: 0.05rem 0.3rem;
	}

	/* ---------- HOW ---------- */
	.how {
		max-width: 1100px;
		margin: 0 auto;
		padding: 3rem 1.5rem 4rem;
	}

	.how-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 1.25rem;
		margin-top: 2.5rem;
	}

	/* ---------- HOW ---------- */
	.how-step {
		padding: 1.5rem;
		border: 1px dashed var(--border);
		border-radius: 10px;
		transition: all 0.4s var(--ease-smooth);
	}

	.how-step:hover {
		border-style: solid;
		border-color: var(--brand);
		transform: translateY(-4px);
		box-shadow: 0 20px 50px rgba(0, 0, 0, 0.1);
	}

	.how-number {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		background: var(--brand);
		color: var(--bg);
		font-family: var(--font-body);
		font-weight: 600;
		margin-bottom: 0.75rem;
	}

	/* ---------- FOOTER ---------- */
	.landing-footer {
		border-top: 1px solid var(--border);
		background: var(--surface);
	}

	.footer-grid {
		max-width: 1100px;
		margin: 0 auto;
		padding: 2.5rem 1.5rem;
		display: grid;
		grid-template-columns: 2fr 1fr 1fr;
		gap: 2rem;
	}

	.footer-logo {
		font-family: var(--font-serif);
		font-size: 1.1rem;
		font-weight: 700;
		color: var(--text);
	}

	.footer-tag {
		font-family: var(--font-serif);
		font-size: 0.85rem;
		color: var(--text-muted);
		margin: 0.5rem 0 0;
		max-width: 280px;
	}

	.footer-heading {
		display: block;
		font-family: var(--font-body);
		font-size: 0.72rem;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--text-faint);
		margin-bottom: 0.75rem;
		font-weight: 500;
	}

	.footer-col {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		align-items: flex-start;
	}

	.footer-link {
		font-family: var(--font-body);
		font-size: 0.8rem;
		color: var(--text-muted);
		text-decoration: none;
		transition: color 0.3s var(--ease-smooth);
	}

	.footer-link:hover {
		color: var(--brand);
	}

	.footer-bottom {
		display: flex;
		justify-content: center;
		max-width: 1100px;
		margin: 0 auto;
		padding: 1rem 1.5rem;
		border-top: 1px solid var(--border-soft);
		font-family: var(--font-body);
		font-size: 0.7rem;
		color: var(--text-faint);
	}

	@media (max-width: 720px) {
		.nav-links {
			display: none;
		}

		.hero-title {
			font-size: clamp(2rem, 4.5vw, 3.25rem);
		}

		.footer-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
