import { defineConfig } from 'vitest/config';
import { sveltekit } from '@sveltejs/kit/vite';

export default defineConfig({
  plugins: [sveltekit()], // ← sin opciones, todo se lee desde svelte.config.js
  test: {
    // ... (lo demás igual)
  }
});