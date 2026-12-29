<script lang="ts">
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';

  onMount(() => {
    goto('/');
  });
</script>

<svelte:head>
  <meta http-equiv="refresh" content="0;url=/" />
  <title>Redirecting to Observability Engine...</title>
</svelte:head>

<div style="background: #070a11; height: 100vh; display: flex; align-items: center; justify-content: center; color: #38bdf8; font-family: monospace;">
  Redirecting to Nova Multi-Agent Observability Engine...
</div>
