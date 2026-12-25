/* ==========================================================================
   DuckDB Korea UGC — Giscus Widget Loader & Dark/Light Theme Sync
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

  function mountGiscus() {
    const container = document.getElementById('giscus-thread');
    if (!container) return;

    const cfg = window.GISCUS_CONFIG || {};
    const ready = Boolean(cfg.repo && cfg.repoId && cfg.categoryId);

    if (!ready) {
      const repoUrl = window.DUCKDB_KR_REPO_URL || '';
      container.innerHTML = `
        <div class="callout">
          <h4>💬 Giscus 위젯 연동 대기 중 (ID 2개만 입력하면 즉시 활성화됩니다)</h4>
          <p style="margin-bottom: 12px;">
            저장소에서 <strong>GitHub Discussions</strong>를 켜고 <strong>giscus 앱</strong>을 설치한 뒤,
            <a href="https://giscus.app/ko" target="_blank" rel="noopener" style="text-decoration: underline; font-weight: 700;">giscus.app/ko ↗</a>에서
            발급된 <code>repoId</code>와 <code>categoryId</code>를 <code>assets/js/giscus-config.js</code>에 입력하면
            이 영역에 실시간 댓글·토론 위젯이 자동 표시됩니다.
          </p>
          <div style="display: flex; flex-wrap: wrap; gap: 10px;">
            <a class="btn btn-primary btn-sm" href="https://giscus.app/ko" target="_blank" rel="noopener">1. giscus.app/ko에서 ID 발급 ↗</a>
            <a class="btn btn-secondary btn-sm" href="${repoUrl}/settings" target="_blank" rel="noopener">2. 저장소 Discussions 켜기 ↗</a>
            <a class="btn btn-secondary btn-sm" href="${repoUrl}/discussions" target="_blank" rel="noopener">GitHub Discussions 바로가기 ↗</a>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = '';
    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.setAttribute('data-repo', cfg.repo);
    script.setAttribute('data-repo-id', cfg.repoId);
    script.setAttribute('data-category', cfg.category || 'General');
    script.setAttribute('data-category-id', cfg.categoryId);
    script.setAttribute('data-mapping', cfg.mapping || 'pathname');
    script.setAttribute('data-strict', cfg.strict || '0');
    script.setAttribute('data-reactions-enabled', cfg.reactionsEnabled || '1');
    script.setAttribute('data-emit-metadata', cfg.emitMetadata || '0');
    script.setAttribute('data-input-position', cfg.inputPosition || 'top');
    script.setAttribute('data-theme', getGiscusTheme());
    script.setAttribute('data-lang', cfg.lang || 'ko');
    script.setAttribute('crossorigin', 'anonymous');
    script.async = true;
    container.appendChild(script);
  }

  window.addEventListener('duckdb-theme-change', syncGiscusTheme);
  document.addEventListener('DOMContentLoaded', mountGiscus);
})();
