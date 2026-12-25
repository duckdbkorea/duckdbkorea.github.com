/* ==========================================================================
   DuckDB Korea UGC — Giscus Dark/Light Theme Sync
   ========================================================================== */

(function () {
  function getGiscusTheme() {
    const t = document.documentElement.getAttribute('data-theme');
    return t === 'dark' ? 'dark_dimmed' : 'light';
  }

  function syncGiscusTheme() {
    const iframe = document.querySelector('iframe.giscus-frame');
    if (!iframe || !iframe.contentWindow) return;
    iframe.contentWindow.postMessage(
      { giscus: { setConfig: { theme: getGiscusTheme() } } },
      'https://giscus.app'
    );
  }

  // Sync theme when user toggles dark/light mode
  window.addEventListener('duckdb-theme-change', syncGiscusTheme);

  // Sync theme once Giscus iframe finishes loading
  window.addEventListener('message', event => {
    if (event.origin === 'https://giscus.app' && event.data && event.data.giscus) {
      syncGiscusTheme();
    }
  });
})();
