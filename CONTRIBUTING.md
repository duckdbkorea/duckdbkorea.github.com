# DuckDB Korea 커뮤니티 기여 가이드 (Contributing)

DuckDB Korea User Group 홈페이지에 기여해 주셔서 감사합니다!

## 기여할 수 있는 방법

1. **새소식 & 공식 블로그 번역 요약**: `assets/js/data.js`의 `news` 배열에 항목을 추가하거나 Issue Form으로 제보해 주세요.
2. **확장(Extensions) 사용법 보완**: `assets/js/data.js`의 `extensions` 배열에 실전 SQL 예제를 추가해 주세요.
3. **국내외 응용사례 공유**: `use-cases.html` 또는 `assets/js/data.js`의 `useCases` 배열에 아키텍처와 코드를 추가해 주세요.
4. **교육 자료 & 실습 SQL 추가**: `labs/` 폴더에 실행 가능한 `.sql` 또는 `.ipynb` 실습 파일을 추가해 주세요.

## 로컬 확인 방법

```bash
python3 -m http.server 8000
```

변경 사항을 확인한 뒤 Pull Request를 열어 주시면 운영진 리뷰 후 `main` 브랜치에 병합되어 GitHub Actions로 자동 배포됩니다.
