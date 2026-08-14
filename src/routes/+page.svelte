<script lang="ts">
	import type { PageData } from './$types';
	import { resolve } from '$app/paths';
	import LanguageToggle from '$lib/components/LanguageToggle.svelte';

	let { data } = $props<{ data: PageData }>();
</script>

<svelte:head>
	<title>PaperShelf — Tu biblioteca personal</title>
</svelte:head>

<!-- ============ NAV ============ -->
<header class="landing-nav">
	<a href={resolve('/')} class="nav-logo">PaperShelf</a>
	<nav class="nav-links">
		<a href="#caracteristicas" class="nav-link">Características</a>
		<a href="#como-funciona" class="nav-link">Cómo funciona</a>
	</nav>
	<div class="nav-auth">
		<LanguageToggle />
		{#if data.user}
			<a href={resolve('/@[username]', { username: data.username ?? '' })} class="nav-cta">
				@{data.username}
			</a>
		{:else}
			<a href={resolve('/auth/login')} class="nav-link">Iniciar sesión</a>
			<a href={resolve('/auth/signup')} class="nav-cta">Crear cuenta</a>
		{/if}
	</div>
</header>

<!-- ============ HERO ============ -->
<section class="hero">
	<p class="hero-eyebrow">Tu biblioteca personal minimalista</p>
	<h1 class="hero-title">Tu estantería,<br />hecha de texto.</h1>
	<p class="hero-subtitle">
		Convierte portadas de películas, series, anime, juegos y libros en arte ASCII a color. Una
		colección pública y ligera.
	</p>

	<div class="hero-ctas">
		{#if data.user}
			<a
				href={resolve('/@[username]', { username: data.username ?? '' })}
				class="btn btn-primary btn-large"
			>
				Ir a mi biblioteca
			</a>
			<a href={resolve('/add')} class="btn btn-secondary btn-large">+ Agregar obra</a>
		{:else}
			<a href={resolve('/auth/signup')} class="btn btn-primary btn-large">Comenzar ahora</a>
			<a href="#como-funciona" class="btn btn-secondary btn-large">Ver cómo funciona</a>
		{/if}
	</div>

	<div class="hero-stats">
		<div class="stat">
			<span class="stat-value">100%</span><span class="stat-label">en tu navegador</span>
		</div>
		<div class="stat">
			<span class="stat-value">0</span><span class="stat-label">imágenes en servidores</span>
		</div>
		<div class="stat">
			<span class="stat-value">5</span><span class="stat-label">tipos de obra</span>
		</div>
	</div>
</section>

<!-- ============ FEATURES ============ -->
<section id="caracteristicas" class="features">
	<h2 class="section-heading">Todo lo que una estantería debe ser.</h2>
	<p class="section-subheading">Usa una parte o todo. Integrado como una plataforma.</p>

	<div class="features-grid">
		<article class="feature-card">
			<h3 class="feature-title">Motor ASCII art</h3>
			<p class="feature-text">
				Cada portada se convierte en pixel art de texto a color, generado píxel a píxel en tu
				navegador.
			</p>
		</article>

		<article class="feature-card">
			<h3 class="feature-title">Biblioteca pública</h3>
			<p class="feature-text">
				Tu colección vive en <code class="inline-code">/@username</code>, lista para compartirse y
				visitarse.
			</p>
		</article>

		<article class="feature-card">
			<h3 class="feature-title">Privacidad primero</h3>
			<p class="feature-text">
				Las imágenes nunca se suben. Solo se guarda el texto ASCII resultante.
			</p>
		</article>

		<article class="feature-card">
			<h3 class="feature-title">Auth con RLS</h3>
			<p class="feature-text">
				Cuentas con email y contraseña, protegidas por Row Level Security de Supabase.
			</p>
		</article>

		<article class="feature-card">
			<h3 class="feature-title">Búsqueda y filtros</h3>
			<p class="feature-text">Encuentra cualquier obra por título o por tipo al instante.</p>
		</article>

		<article class="feature-card">
			<h3 class="feature-title">ASCII ajustable</h3>
			<p class="feature-text">
				Columnas, contraste, set de caracteres e inversión de color, en tiempo real.
			</p>
		</article>
	</div>
</section>

<!-- ============ HOW IT WORKS ============ -->
<section id="como-funciona" class="how">
	<h2 class="section-heading">De imagen a estantería en tres pasos.</h2>

	<div class="how-grid">
		<div class="how-step">
			<span class="how-number">1</span>
			<h3 class="feature-title">Sube una imagen</h3>
			<p class="feature-text">Elige la portada de tu obra. Se procesa localmente, sin subirse.</p>
		</div>
		<div class="how-step">
			<span class="how-number">2</span>
			<h3 class="feature-title">Ajusta el ASCII</h3>
			<p class="feature-text">Mueve columnas, contraste y colores hasta que se vea perfecto.</p>
		</div>
		<div class="how-step">
			<span class="how-number">3</span>
			<h3 class="feature-title">Comparte tu estantería</h3>
			<p class="feature-text">
				Tu biblioteca pública queda lista en <code class="inline-code">/@username</code>.
			</p>
		</div>
	</div>
</section>

<!-- ============ FOOTER ============ -->
<footer class="landing-footer">
	<div class="footer-grid">
		<div class="footer-col">
			<span class="footer-logo">PaperShelf</span>
			<p class="footer-tag">Una biblioteca personal minimalista, hecha de texto.</p>
		</div>

		<div class="footer-col">
			<span class="footer-heading">Producto</span>
			<a href="#caracteristicas" class="footer-link">Características</a>
			<a href="#como-funciona" class="footer-link">Cómo funciona</a>
		</div>

		<div class="footer-col">
			<span class="footer-heading">Cuenta</span>
			{#if data.user}
				<a href={resolve('/@[username]', { username: data.username ?? '' })} class="footer-link"
					>Mi biblioteca</a
				>
				<a href={resolve('/add')} class="footer-link">Agregar obra</a>
			{:else}
				<a href={resolve('/auth/signup')} class="footer-link">Crear cuenta</a>
				<a href={resolve('/auth/login')} class="footer-link">Iniciar sesión</a>
			{/if}
		</div>
	</div>

	<div class="footer-bottom">
		<span>© 2026 PaperShelf.</span>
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
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--text-muted);
		text-decoration: none;
		transition: color 0.2s ease;
	}

	.nav-link:hover {
		color: var(--text);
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
		background: var(--accent);
		color: var(--accent-text);
		border: 1px solid var(--accent);
		border-radius: 6px;
		font-family: var(--font-mono);
		font-size: 0.78rem;
		text-decoration: none;
		transition: background-color 0.2s ease;
	}

	.nav-cta:hover {
		background: var(--accent-hover);
	}

	/* ---------- HERO ---------- */
	.hero {
		max-width: 800px;
		margin: 0 auto;
		padding: 5rem 1.5rem 4rem;
		text-align: center;
	}

	.hero-eyebrow {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--text-muted);
		margin: 0 0 1rem;
	}

	.hero-title {
		font-family: var(--font-serif);
		font-size: 3.25rem;
		font-weight: 700;
		letter-spacing: -0.03em;
		line-height: 1.1;
		color: var(--text);
		margin: 0 0 1.25rem;
	}

	.hero-subtitle {
		font-family: var(--font-serif);
		font-size: 1.1rem;
		line-height: 1.6;
		color: var(--text-muted);
		margin: 0 auto 2rem;
		max-width: 560px;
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
		color: var(--text);
	}

	.stat-label {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		color: var(--text-faint);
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
		font-family: var(--font-serif);
		font-size: 0.95rem;
		color: var(--text-muted);
		text-align: center;
		font-style: italic;
		margin: 0 0 2.5rem;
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
		transition: all 0.25s ease;
	}

	.feature-card:hover {
		border-color: var(--text-faint);
		transform: translateY(-3px);
		box-shadow: var(--shadow-hover);
	}

	.feature-title {
		font-family: var(--font-serif);
		font-size: 1.1rem;
		font-weight: 700;
		color: var(--text);
		margin: 0 0 0.5rem;
	}

	.feature-text {
		font-family: var(--font-serif);
		font-size: 0.9rem;
		line-height: 1.6;
		color: var(--text-muted);
		margin: 0;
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
		transition: all 0.25s ease;
	}

	.how-step:hover {
		border-style: solid;
		border-color: var(--text-faint);
		transform: translateY(-3px);
		box-shadow: var(--shadow-hover);
	}

	.how-number {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		background: var(--accent);
		color: var(--accent-text);
		font-family: var(--font-mono);
		font-weight: 700;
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
		font-family: var(--font-mono);
		font-size: 0.72rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-faint);
		margin-bottom: 0.75rem;
	}

	.footer-col {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		align-items: flex-start;
	}

	.footer-link {
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--text-muted);
		text-decoration: none;
		transition: color 0.2s ease;
	}

	.footer-link:hover {
		color: var(--text);
	}

	.footer-bottom {
		display: flex;
		justify-content: center;
		max-width: 1100px;
		margin: 0 auto;
		padding: 1rem 1.5rem;
		border-top: 1px solid var(--border-soft);
		font-family: var(--font-mono);
		font-size: 0.7rem;
		color: var(--text-faint);
	}

	@media (max-width: 720px) {
		.nav-links {
			display: none;
		}

		.hero-title {
			font-size: 2.25rem;
		}

		.footer-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
