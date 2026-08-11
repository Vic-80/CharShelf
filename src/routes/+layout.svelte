<script lang="ts">
	let { children } = $props();
	import '../app.css';
</script>

<div class="auth-container">
	<div class="auth-card">
		{@render children()}
	</div>
</div>

<style>
</style>
