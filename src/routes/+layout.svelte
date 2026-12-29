<script lang="ts">
  import '../app.css';
</script>

<slot />

<style>
  :global(:root) {
    --ink: #12233b;
    --ink-soft: #1e3352;
    --parchment: #f7f5f0;
    --parchment-deep: #efebe1;
    --paper: #ffffff;
    --slate: #5b6b7f;
    --slate-light: #8a96a6;
    --rule: #d9d3c4;
    --brass: #a9822c;
    --brass-soft: #c9a75b;
    --risk: #a3372e;
    --risk-bg: #fbedeb;
    --opp: #3e6b4f;
    --opp-bg: #ebf2ed;
    --watch: #8a6d1f;
    --watch-bg: #fbf3df;
    --serif: 'Source Serif 4', Georgia, serif;
    --sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    --mono: 'JetBrains Mono', monospace;
  }

  :global(*) {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  :global(body) {
    font-family: var(--sans);
    background: var(--parchment);
    color: var(--ink);
    line-height: 1.6;
    font-size: 15px;
    min-height: 100vh;
  }

  :global(a) {
    color: var(--ink-soft);
  }
</style>
