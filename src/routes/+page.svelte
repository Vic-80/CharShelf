<script lang="ts">
    import { onMount } from 'svelte'

    interface HealthStatus {
        status: 'ok' | 'error' | 'loading'
        message: string
    }

    let health = $state<HealthStatus>({ 
        status: 'loading', 
        message: 'Checking connection...' 
    })

    onMount(async () => {
        try {
            const response = await fetch('/api/health')
            const data = await response.json()
            health = { status: data.status, message: data.message }
        } catch {
            health = { status: 'error', message: 'Failed to reach API' }
        }
    })
</script>

<main>
    <h1>PaperShelf</h1>
    <p>Tu biblioteca personal minimalista.</p>

    <div class="status-card">
        <span class="status-dot" class:ok={health.status === 'ok'} class:error={health.status === 'error'}></span>
        <span class="status-text">{health.message}</span>
    </div>
</main>

<style>
    main {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        font-family: Georgia, serif;
        gap: 1rem;
    }

    .status-card {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.75rem 1.5rem;
        border: 1px solid #e0e0e0;
        border-radius: 8px;
        font-family: 'Courier New', monospace;
        font-size: 0.85rem;
        background: #fafafa;
    }

    .status-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #ccc;
        animation: pulse 1.5s infinite;
    }

    .status-dot.ok {
        background: #4caf50;
        animation: none;
    }

    .status-dot.error {
        background: #f44336;
        animation: none;
    }

    @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.4; }
    }
</style>