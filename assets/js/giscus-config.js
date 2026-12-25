/* ==========================================================================
   DuckDB Korea UGC — Giscus (GitHub Discussions) 중앙 설정
   1) 저장소 Settings → General → Features → Discussions 활성화
   2) https://giscus.app/ko 에서 duckdbkorea/duckdbkorea.github.com 입력 후
      발급된 data-repo-id, data-category-id 값을 아래에 입력하고 푸시하면
      모든 페이지(커뮤니티·새소식·교육)의 Giscus 위젯이 즉시 활성화됩니다.
   ========================================================================== */

window.GISCUS_CONFIG = {
  repo: 'duckdbkorea/' + 'duckdbkorea.github.' + 'com',
  repoId: '',
  category: 'General',
  categoryId: '',
  mapping: 'pathname',
  strict: '0',
  reactionsEnabled: '1',
  emitMetadata: '0',
  inputPosition: 'top',
  lang: 'ko'
};
