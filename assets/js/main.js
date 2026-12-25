/* ==========================================================================
   DuckDB Korea UGC — Shared UI, Navigation, Theme, Copy, Search Modal (Cmd+K)
   ========================================================================== */

(function () {
  const DATA = window.DUCKDB_KR_DATA || {
    repoOwner: 'duckdbkorea',
    repoName: 'duckdbkorea.github.com',
    upstreamRepo: 'duckdb/duckdb'
  };
  const GH_ORIGIN = ['https:', '', 'github.com'].join('/');
  const REPO_URL = `${GH_ORIGIN}/${DATA.repoOwner}/${DATA.repoName}`;
  const UPSTREAM_URL = `${GH_ORIGIN}/${DATA.upstreamRepo}`;
  window.DUCKDB_KR_REPO_URL = REPO_URL;

  const DUCK_LOGO = `<img src="assets/img/logo.png" alt="DuckDB Korea UGC 로고">`;

  const NAV_ITEMS = [
    { href: 'news.html', label: '새소식' },
    { href: 'features.html', label: '기능 소개' },
    { href: 'extensions.html', label: '확장 가이드' },
    { href: 'use-cases.html', label: '응용사례' },
    { href: 'education.html', label: '교육·스터디' },
    { href: 'community.html', label: '커뮤니티' }
  ];

  function currentPage() {
    const path = window.location.pathname.split('/').pop();
    return path || 'index.html';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function initTheme() {
    const saved = localStorage.getItem('duckdb-kr-theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
  }

  function toggleTheme() {
    const cur = document.documentElement.getAttribute('data-theme') || 'light';
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('duckdb-kr-theme', next);
    const btn = document.getElementById('theme-toggle');
    if (btn) btn.textContent = next === 'dark' ? '☀️' : '🌙';
    window.dispatchEvent(new CustomEvent('duckdb-theme-change', { detail: { theme: next } }));
  }

  function hydrateRepoLinks() {
    document.querySelectorAll('[data-repo-path]').forEach(el => {
      const suffix = el.getAttribute('data-repo-path') || '';
      el.setAttribute('href', REPO_URL + suffix);
    });
    document.querySelectorAll('[data-codespace-link]').forEach(el => {
      el.setAttribute('href', `${GH_ORIGIN}/codespaces/new?hide_repo_select=true&ref=main&repo=${DATA.repoOwner}/${DATA.repoName}`);
    });
  }

  function renderLayout() {
    const active = currentPage();
    const theme = document.documentElement.getAttribute('data-theme') || 'light';

    const announcementEl = document.getElementById('site-announcement');
    if (announcementEl) {
      announcementEl.innerHTML = `
        <div class="announcement-bar">
          <a href="news.html">
            <span class="announcement-badge">NEW</span>
            <span>DuckDB <strong>2.0.1 LTS "Cinnamon Teal"</strong> 출시 · 커스텀 확장 저장소 &amp; Quack 프로토콜 지원</span>
            <span class="announcement-link">새소식 보기 →</span>
          </a>
        </div>`;
    }

    const headerEl = document.getElementById('site-header');
    if (headerEl) {
      headerEl.className = 'site-header';
      headerEl.innerHTML = `
        <div class="container header-inner">
          <a class="brand" href="index.html">
            <span class="brand-mark">${DUCK_LOGO}</span>
            <span>DuckDB Korea UGC</span>
          </a>

          <nav class="nav-links" aria-label="주 메뉴">
            ${NAV_ITEMS.map(item => `
              <a href="${item.href}" class="${active === item.href || (active === 'extension-detail.html' && item.href === 'extensions.html') || (active === 'videos.html' && item.href === 'education.html') ? 'active' : ''}">${item.label}</a>
            `).join('')}
          </nav>

          <div class="header-actions">
            <button type="button" class="search-trigger" id="open-search" aria-label="사이트 검색">
              <span>🔍 검색</span>
              <span class="kbd">⌘K</span>
            </button>
            <a class="gh-pill" href="${UPSTREAM_URL}" target="_blank" rel="noopener">
              <span>★</span>
              <span id="upstream-stars">44.4k</span>
            </a>
            <button type="button" class="icon-btn" id="theme-toggle" aria-label="다크/라이트 모드 전환" title="테마 전환">
              ${theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <button type="button" class="icon-btn mobile-menu-btn" id="mobile-menu-btn" aria-label="모바일 메뉴 열기">☰</button>
          </div>
        </div>
        <div class="mobile-nav" id="mobile-nav">
          ${NAV_ITEMS.map(item => `
            <a href="${item.href}" class="${active === item.href || (active === 'extension-detail.html' && item.href === 'extensions.html') || (active === 'videos.html' && item.href === 'education.html') ? 'active' : ''}">${item.label}</a>
          `).join('')}
          <a href="${REPO_URL}" target="_blank" rel="noopener">GitHub 저장소 ↗</a>
        </div>
      `;

      document.getElementById('theme-toggle')?.addEventListener('click', toggleTheme);
      document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
        document.getElementById('mobile-nav')?.classList.toggle('open');
      });
      document.getElementById('open-search')?.addEventListener('click', openSearchModal);
    }

    const footerEl = document.getElementById('site-footer');
    if (footerEl) {
      footerEl.className = 'site-footer';
      footerEl.innerHTML = `
        <div class="container">
          <div class="footer-grid">
            <div>
              <a class="brand" href="index.html" style="margin-bottom: 12px;">
                <span class="brand-mark">${DUCK_LOGO}</span>
                <span>DuckDB Korea UGC</span>
              </a>
              <p style="margin: 8px 0 14px; max-width: 340px;">
                대한민국 DuckDB 사용자 그룹(User Group Community) 공식 허브입니다.
                GitHub Pages, Actions, Discussions, Codespaces를 기반으로 누구나 함께 만들어 갑니다.
              </p>
              <a class="btn btn-secondary btn-sm" href="${REPO_URL}/edit/main/${active}" target="_blank" rel="noopener">
                ✏️ GitHub에서 이 페이지 수정하기
              </a>
            </div>
            <div class="footer-col">
              <h4>문서 및 가이드</h4>
              <ul>
                <li><a href="news.html">새소식 &amp; 릴리즈</a></li>
                <li><a href="features.html">핵심 기능 상세</a></li>
                <li><a href="extensions.html">확장(Extensions) 가이드</a></li>
                <li><a href="use-cases.html">국내외 응용사례</a></li>
                <li><a href="education.html">교육 &amp; 핸즈온 워크숍</a></li>
                <li><a href="videos.html">유튜브 영상 라이브러리</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <h4>GitHub 커뮤니티</h4>
              <ul>
                <li><a href="${REPO_URL}" target="_blank" rel="noopener">GitHub 저장소</a></li>
                <li><a href="${REPO_URL}/discussions" target="_blank" rel="noopener">GitHub Discussions (Q&amp;A)</a></li>
                <li><a href="${REPO_URL}/issues/new/choose" target="_blank" rel="noopener">사례·스터디 제보 (Issues)</a></li>
                <li><a href="community.html">기여 가이드 &amp; 행동강령</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <h4>공식 DuckDB 리소스</h4>
              <ul>
                <li><a href="https://duckdb.org/" target="_blank" rel="noopener">DuckDB.org 공식 사이트 ↗</a></li>
                <li><a href="https://duckdb.org/news/" target="_blank" rel="noopener">DuckDB Engineering Blog ↗</a></li>
                <li><a href="${UPSTREAM_URL}" target="_blank" rel="noopener">duckdb/duckdb GitHub ↗</a></li>
                <li><a href="https://duckdb.org/community_extensions/list_of_extensions" target="_blank" rel="noopener">Community Extensions ↗</a></li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
            <span>© 2026 DuckDB Korea UGC · MIT License · Hosted on GitHub Pages</span>
            <span>DuckDB는 독립 비영리 재단 DuckDB Foundation의 오픈소스 프로젝트입니다.</span>
          </div>
        </div>
      `;
    }

    hydrateRepoLinks();
  }

  function buildSearchIndex() {
    const items = [];
    (DATA.news || []).forEach(n => items.push({
      type: '새소식',
      title: n.title,
      desc: n.summary,
      href: 'news.html#' + n.id
    }));
    (DATA.extensions || []).forEach(e => items.push({
      type: '확장',
      title: `${e.name} (${e.categoryLabel})`,
      desc: e.summary,
      href: 'extension-detail.html?ext=' + encodeURIComponent(e.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))
    }));
    (DATA.useCases || []).forEach(u => items.push({
      type: '응용사례',
      title: `${u.org} — ${u.title}`,
      desc: u.solution,
      href: 'use-cases.html#' + u.id
    }));
    (DATA.educationTracks || []).forEach(t => items.push({
      type: '교육',
      title: `${t.step}: ${t.title}`,
      desc: t.desc,
      href: 'education.html'
    }));
    return items;
  }

  function injectSearchModal() {
    if (document.getElementById('search-modal-backdrop')) return;
    const backdrop = document.createElement('div');
    backdrop.id = 'search-modal-backdrop';
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="search-modal" role="dialog" aria-modal="true" aria-label="DuckDB Korea UGC 통합 검색">
        <div class="search-modal-head">
          <span>🔍</span>
          <input type="text" id="global-search-input" placeholder="기능, 확장(httpfs, ducklake, spatial...), 응용사례, 교육 검색..." autocomplete="off">
          <span class="kbd">ESC</span>
        </div>
        <div class="search-results" id="global-search-results"></div>
      </div>
    `;
    document.body.appendChild(backdrop);

    const index = buildSearchIndex();
    const input = document.getElementById('global-search-input');
    const results = document.getElementById('global-search-results');

    function renderResults(q) {
      const term = (q || '').trim().toLowerCase();
      const matched = term
        ? index.filter(it => (it.title + ' ' + it.desc + ' ' + it.type).toLowerCase().includes(term)).slice(0, 12)
        : index.slice(0, 8);

      if (!matched.length) {
        results.innerHTML = `<div style="padding: 20px; text-align: center; color: var(--text-muted);">검색 결과가 없습니다.</div>`;
        return;
      }
      results.innerHTML = matched.map(it => `
        <a class="search-result-item" href="${it.href}">
          <div>
            <strong>${escapeHtml(it.title)}</strong>
            <small>${escapeHtml(it.desc.slice(0, 95))}${it.desc.length > 95 ? '...' : ''}</small>
          </div>
          <span class="tag">${escapeHtml(it.type)}</span>
        </a>
      `).join('');
    }

    input.addEventListener('input', e => renderResults(e.target.value));
    backdrop.addEventListener('click', e => {
      if (e.target === backdrop) closeSearchModal();
    });
    renderResults('');
  }

  function openSearchModal() {
    injectSearchModal();
    const backdrop = document.getElementById('search-modal-backdrop');
    backdrop?.classList.add('open');
    setTimeout(() => document.getElementById('global-search-input')?.focus(), 30);
  }

  function closeSearchModal() {
    document.getElementById('search-modal-backdrop')?.classList.remove('open');
  }

  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearchModal();
    } else if (e.key === 'Escape') {
      closeSearchModal();
    }
  });

  window.copyText = function (btn, text) {
    navigator.clipboard.writeText(text).then(() => {
      const prev = btn.textContent;
      btn.textContent = '✓ 복사됨';
      btn.classList.add('copied');
      setTimeout(() => {
        btn.textContent = prev;
        btn.classList.remove('copied');
      }, 1500);
    }).catch(() => {});
  };

  window.renderCodeBlock = function (title, code) {
    const encoded = encodeURIComponent(code);
    return `
      <div class="code-block">
        <div class="code-header">
          <span>${escapeHtml(title)}</span>
          <button type="button" class="copy-btn" onclick="copyText(this, decodeURIComponent('${encoded}'))">복사</button>
        </div>
        <pre><code>${escapeHtml(code)}</code></pre>
      </div>
    `;
  };

  function bindStaticCopyButtons() {
    document.querySelectorAll('[data-copy-target]').forEach(btn => {
      btn.addEventListener('click', () => {
        const block = btn.closest('.code-block');
        const codeEl = block?.querySelector('pre code');
        if (codeEl) window.copyText(btn, codeEl.textContent);
      });
    });
  }

  initTheme();
  document.addEventListener('DOMContentLoaded', () => {
    renderLayout();
    bindStaticCopyButtons();
  });
})();
