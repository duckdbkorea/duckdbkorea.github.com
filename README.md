# 🦆 DuckDB Korea User Group Community

> **대한민국 DuckDB 사용자 그룹 공식 홈페이지 (`https://duckdbkorea.github.io/`)**  
> DuckDB.org 디자인 철학을 참고하여 최신 새소식, 핵심 기능(Friendly SQL · Duck Stack), 확장(Extensions) 상세 사용법, 국내외 응용사례, 단계별 교육 커리큘럼을 제공하며 **GitHub의 기능(Pages · Actions · Discussions · Issue Forms · Codespaces · REST API)**을 최대한 활용합니다.

---

## 📁 프로젝트 구조

```text
duckdbkorea/
├── index.html                  # 메인 랜딩 페이지 (DuckDB.org 스타일 + 설치 위젯 + Duck Stack)
├── news.html                   # 새소식 & 릴리즈 (DuckDB 2.0 LTS 요약 + 실시간 GitHub Releases API)
├── features.html               # 핵심 기능 상세 가이드 (Friendly SQL, Quack, DuckLake, 언어별 API)
├── extensions.html             # 확장(Extensions) 디렉터리 & 2.0.1 커스텀 저장소 가이드
├── use-cases.html              # 국내외 프로덕션 응용사례 & SQL/Python 패턴
├── education.html              # 4단계 교육 커리큘럼, SQL 치트시트, Codespaces 실습 안내
├── community.html              # GitHub 기반 커뮤니티 허브 (Issues, Discussions, Contributors)
├── assets/
│   ├── css/style.css           # 라이트/다크 모드 지원 디자인 시스템 (#FFF000 Duck Yellow)
│   └── js/
│       ├── data.js             # 새소식·확장·응용사례·교육 데이터 카탈로그
│       ├── main.js             # 공통 헤더/푸터, 테마 전환, 코드 복사, Cmd+K 통합 검색
│       └── github-api.js       # GitHub REST API 실시간 연동 (Stars, Releases, Issues, Contributors)
├── labs/                       # Codespaces & 로컬에서 바로 실행 가능한 SQL 실습 스크립트
│   ├── 01_friendly_sql.sql
│   ├── 02_parquet_httpfs.sql
│   └── 03_ducklake_iceberg.sql
├── .devcontainer/
│   └── devcontainer.json       # GitHub Codespaces 원클릭 실습 환경 (DuckDB 2.0 + Python + Jupyter)
├── .github/
│   ├── workflows/
│   │   ├── deploy.yml          # main 푸시 시 GitHub Pages 자동 배포
│   │   └── sync-duckdb-news.yml# 매주 월요일 duckdb/duckdb 최신 릴리즈 자동 동기화
│   ├── ISSUE_TEMPLATE/         # 응용사례 제보 · 스터디 제안 · 새소식 번역 YAML 폼
│   └── PULL_REQUEST_TEMPLATE.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
└── .nojekyll
```

---

## 🚀 GitHub Pages 배포 가이드 (`duckdbkorea.github.io`)

### 1. Git 저장소 초기화 및 푸시
GitHub에서 `duckdbkorea` 조직(또는 계정) 아래 **`duckdbkorea.github.io`** 저장소를 생성한 뒤 아래 명령을 실행합니다.

```bash
cd /Users/hmvision/duckdbkorea
git init -b main
git add .
git commit -m "feat: initialize DuckDB Korea User Group Community site"
git remote add origin git@github.com:duckdbkorea/duckdbkorea.github.io.git
git push -u origin main
```

### 2. GitHub Pages 활성화 (GitHub Actions 방식)
1. GitHub 저장소 **Settings → Pages** 이동
2. **Build and deployment → Source**에서 **GitHub Actions** 선택
3. `.github/workflows/deploy.yml`이 자동 실행되며 1분 내에 `https://duckdbkorea.github.io/`에 배포됩니다.

### 3. GitHub Discussions 및 Giscus 활성화 (권장)
1. 저장소 **Settings → General → Features**에서 **Discussions** 체크박스 활성화
2. Discussions 카테고리에 `Announcements`, `Q&A`, `Show and tell`, `Study & Events` 생성
3. 웹사이트 내 실시간 댓글이 필요하면 Giscus 설정 페이지에서 `duckdbkorea/duckdbkorea.github.io`를 연결하고 발급된 `<script>`를 `community.html`에 삽입합니다.

---

## 💻 로컬 미리보기

빌드 도구나 별도 프레임워크 설치 없이 정적 파일 서버로 즉시 확인할 수 있습니다.

```bash
cd /Users/hmvision/duckdbkorea
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 열기
```

## 📄 라이선스

본 웹사이트 소스코드는 MIT 라이선스를 따릅니다. DuckDB 로고 및 상표는 DuckDB Foundation의 가이드라인을 준수합니다.
