/* ==========================================================================
   DuckDB Korea UGC — Live GitHub REST API Integration
   - Fetches live duckdb/duckdb stars & latest releases
   - Fetches community issues (events, studies, case studies) & contributors
   - Gracefully falls back to cached/static data when offline or rate-limited
   ========================================================================== */

(function () {
  const CACHE_TTL = 1000 * 60 * 15; // 15 minutes
  const API_BASE = 'https://api.github.com';

  async function fetchCached(key, path) {
    try {
      const raw = sessionStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Date.now() - parsed.ts < CACHE_TTL) return parsed.data;
      }
    } catch (_) {}

    const res = await fetch(API_BASE + path, {
      headers: { Accept: 'application/vnd.github+json' }
    });
    if (!res.ok) throw new Error('GitHub API status ' + res.status);
    const data = await res.json();
    try {
      sessionStorage.setItem(key, JSON.stringify({ ts: Date.now(), data }));
    } catch (_) {}
    return data;
  }

  function formatCompact(num) {
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return String(num);
  }

  async function hydrateUpstreamStats() {
    try {
      const repo = await fetchCached('gh_duckdb_repo', '/repos/duckdb/duckdb');
      const stars = formatCompact(repo.stargazers_count || 44400);
      document.querySelectorAll('#upstream-stars, [data-gh-upstream-stars]').forEach(el => {
        el.textContent = stars;
      });
    } catch (_) {
      // Keep default fallback (44.4k)
    }
  }

  async function hydrateReleases() {
    const container = document.getElementById('live-github-releases');
    if (!container) return;

    try {
      const releases = await fetchCached('gh_duckdb_releases', '/repos/duckdb/duckdb/releases?per_page=5');
      if (!Array.isArray(releases) || !releases.length) return;

      container.innerHTML = releases.map(rel => {
        const date = (rel.published_at || '').slice(0, 10);
        const name = rel.name || rel.tag_name;
        return `
          <article class="card card-interactive">
            <div class="card-meta">
              <span class="tag tag-yellow">${rel.tag_name}</span>
              <span>${date}</span>
              ${rel.prerelease ? '<span class="tag tag-purple">Pre-release</span>' : '<span class="tag tag-green">Stable</span>'}
            </div>
            <h3>${name}</h3>
            <p>${(rel.body || 'GitHub 릴리즈 노트를 확인하세요.').replace(/[#*`]/g, '').slice(0, 140)}...</p>
            <div class="card-footer">
              <span>GitHub Releases</span>
              <a href="${rel.html_url}" target="_blank" rel="noopener">릴리즈 노트 보기 ↗</a>
            </div>
          </article>
        `;
      }).join('');
    } catch (_) {
      // Static fallback already present in HTML
    }
  }

  async function hydrateCommunityIssues() {
    const container = document.getElementById('live-community-issues');
    if (!container) return;

    try {
      const issues = await fetchCached(
        'gh_kr_issues',
        '/repos/duckdbkorea/duckdbkorea.github.com/issues?state=open&per_page=6'
      );
      const filtered = Array.isArray(issues) ? issues.filter(i => !i.pull_request) : [];
      if (!filtered.length) return;

      container.innerHTML = filtered.map(issue => {
        const labels = (issue.labels || []).map(l => `<span class="tag">${l.name}</span>`).join('');
        return `
          <article class="card card-interactive">
            <div class="card-meta">
              <span>#${issue.number}</span>
              <span>${(issue.created_at || '').slice(0, 10)}</span>
              ${labels}
            </div>
            <h3>${issue.title}</h3>
            <p>작성자: @${issue.user?.login || 'community'} · 댓글 ${issue.comments}개</p>
            <div class="card-footer">
              <span>GitHub Issue</span>
              <a href="${issue.html_url}" target="_blank" rel="noopener">참여하기 ↗</a>
            </div>
          </article>
        `;
      }).join('');
    } catch (_) {
      // Keep default seeded community items
    }
  }

  async function hydrateContributors() {
    const container = document.getElementById('live-contributors');
    if (!container) return;

    try {
      const list = await fetchCached(
        'gh_kr_contributors',
        '/repos/duckdbkorea/duckdbkorea.github.com/contributors?per_page=18'
      );
      if (!Array.isArray(list) || !list.length) return;

      container.innerHTML = list.map(u => `
        <a class="contributor-chip" href="${u.html_url}" target="_blank" rel="noopener">
          <img src="${u.avatar_url}" alt="${u.login}" loading="lazy">
          <span>@${u.login}</span>
          <span class="tag">${u.contributions}</span>
        </a>
      `).join('');
    } catch (_) {
      // Keep default message
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    hydrateUpstreamStats();
    hydrateReleases();
    hydrateCommunityIssues();
    hydrateContributors();
  });
})();
