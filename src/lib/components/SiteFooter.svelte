<script lang="ts">
  const path = window.location.pathname
  const current = (href: string) => (path === href ? 'page' : undefined)
</script>

<nav class="footer glass" aria-label="Site">
  <a href="/" aria-current={current('/')}>Home</a>
  <a href="/clock/" aria-current={current('/clock/')}>Clock</a>
</nav>

<style>
  .footer {
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 4px;
    border-radius: var(--radius-full);
    font-size: 14.5px;
    font-weight: 550;
  }

  a {
    display: flex;
    align-items: center;
    min-height: calc(var(--control) - 2px);
    padding: 0 16px;
    border-radius: var(--radius-full);
    text-decoration: none;
    white-space: nowrap;
  }

  a[aria-current='page'] {
    background: var(--fill-2);
  }

  @media (hover: hover) {
    a:hover {
      background: var(--fill-2);
    }
  }

  @media (max-width: 480px) {
    .footer {
      font-size: 13.5px;
    }

    a {
      padding: 0 12px;
    }
  }

  @media (max-width: 350px) {
    a {
      padding: 0 9px;
    }
  }

  @media (max-width: 319px) {
    .footer {
      font-size: 12.5px;
    }

    a {
      padding: 0 6px;
    }
  }
</style>
