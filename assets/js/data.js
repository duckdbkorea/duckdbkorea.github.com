/* ==========================================================================
   DuckDB Korea User Group Community — Structured Data Catalog
   Updated for DuckDB 2.0.1 LTS (2026)
   ========================================================================== */

window.DUCKDB_KR_DATA = {
  repoOwner: 'duckdbkorea',
  repoName: 'duckdbkorea.github.com',
  upstreamRepo: 'duckdb/duckdb',
  latestVersion: '2.0.1 LTS',
  codename: 'Cinnamon Teal',

  installCommands: {
    cli: {
      label: 'CLI',
      lang: 'bash',
      cmd: 'curl https://install.duckdb.org | bash\n# macOS Homebrew\nbrew install duckdb',
      note: 'macOS, Linux, Windows 단일 바이너리 지원 · 최신 버전 v2.0.1 LTS'
    },
    python: {
      label: 'Python',
      lang: 'bash',
      cmd: 'pip install duckdb --upgrade\n# 또는 uv 사용 시\nuv add duckdb',
      note: 'Pandas, Polars, PyArrow DataFrame 제로카피(Zero-Copy) 쿼리 지원'
    },
    nodejs: {
      label: 'Node.js',
      lang: 'bash',
      cmd: 'npm install @duckdb/node-api',
      note: '차세대 DuckDB Node Neo 클라이언트 · TypeScript 네이티브 지원'
    },
    java: {
      label: 'Java (JDBC)',
      lang: 'xml',
      cmd: '<dependency>\n  <groupId>org.duckdb</groupId>\n  <artifactId>duckdb_jdbc</artifactId>\n  <version>2.0.1.0</version>\n</dependency>',
      note: '청크 스트리밍 결과셋 및 Java Table Function 지원'
    },
    go: {
      label: 'Go',
      lang: 'bash',
      cmd: 'go get github.com/duckdb/duckdb-go/v2',
      note: 'database/sql 표준 드라이버 및 Appender 고속 적재 지원'
    },
    rust: {
      label: 'Rust',
      lang: 'bash',
      cmd: 'cargo add duckdb --features bundled',
      note: 'bundled 피처로 C++ 라이브러리 자동 정적 링크'
    },
    wasm: {
      label: 'Wasm',
      lang: 'bash',
      cmd: 'npm install @duckdb/duckdb-wasm',
      note: '브라우저 내 OPFS 영구 스토리지 및 Iceberg 직접 조회 지원'
    }
  },

  duckStack: {
    duckdb: {
      title: 'DuckDB — 인프로세스 분석용 SQL 데이터베이스',
      desc: '별도의 DB 서버 설치 없이 애플리케이션, 노트북, CLI 내부에서 바로 실행되는 초고속 컬럼 지향 OLAP 엔진입니다. Parquet, CSV, JSON, Arrow 데이터를 복사 없이 직접 질의합니다.',
      nodes: ['CSV / Parquet / JSON', 'DuckDB Engine (In-Process)', 'Python / CLI / BI'],
      codeTitle: 'quickstart.sql',
      code: `-- 로컬 및 원격 Parquet 파일 즉시 분석
SELECT
    region,
    COUNT(*) AS orders,
    ROUND(SUM(amount), 0) AS revenue
FROM 's3://my-bucket/sales/2026/*.parquet'
WHERE status = 'COMPLETED'
GROUP BY ALL
ORDER BY revenue DESC
LIMIT 10;`
    },
    quack: {
      title: 'Quack — DuckDB 클라이언트-서버 프로토콜',
      desc: 'DuckDB 2.0에서 정식 고도화된 클라이언트-서버 프로토콜입니다. 클라이언트와 서버 모두 완전한 DuckDB 인스턴스로 동작하여 원격 DB 접근과 로컬 연산을 매끄럽게 결합합니다.',
      nodes: ['Local DuckDB / Notebook', 'Quack Protocol (HTTP)', 'Remote DuckDB Server'],
      codeTitle: 'quack_connect.sql',
      code: `-- DuckDB 2.0 신규 CONNECT 문으로 원격 Quack 서버 연결
CONNECT 'quack://localhost:8080/prod_dw';

-- 원격 테이블과 로컬 CSV를 단일 SQL로 조인
SELECT
    r.customer_id,
    l.campaign_group,
    SUM(r.purchase_krw) AS total_spend
FROM prod_dw.orders r
JOIN 'local_campaign.csv' l USING (customer_id)
GROUP BY ALL;`
    },
    ducklake: {
      title: 'DuckLake v1.0 — SQL 기반 오픈 레이크하우스 포맷',
      desc: '복잡한 JSON/Avro 메타데이터 파일 대신 표준 SQL 데이터베이스(PostgreSQL, SQLite, DuckDB 등)를 카탈로그로 사용하는 차세대 레이크하우스 포맷입니다. ACID 트랜잭션, 타임트래블, 스트리밍 인라이닝을 지원합니다.',
      nodes: ['Multiple DuckDB Clients', 'SQL Catalog (Postgres/DuckDB)', 'Object Storage (S3/GCS)'],
      codeTitle: 'ducklake_setup.sql',
      code: `INSTALL ducklake;
LOAD ducklake;

-- PostgreSQL을 메타데이터 카탈로그로, S3를 데이터 저장소로 연결
ATTACH 'ducklake:postgres:dbname=lake_meta host=127.0.0.1'
    AS my_lake (DATA_PATH 's3://kr-datalake/warehouse/');

USE my_lake;
CREATE TABLE events AS SELECT * FROM 'raw_events.parquet';

-- 타임트래블 쿼리 (특정 스냅샷/시점 조회)
SELECT COUNT(*) FROM events AT (VERSION => 1);`
    },
    iceberg: {
      title: 'Apache Iceberg — 일급(First-Class) 읽기·쓰기 지원',
      desc: 'Apache Iceberg REST Catalog, AWS S3 Tables, Unity Catalog와 연동하여 대규모 데이터 레이크 테이블의 조회뿐만 아니라 INSERT, UPDATE, DELETE까지 고성능으로 수행합니다.',
      nodes: ['DuckDB 2.0', 'Iceberg REST / S3 Tables', 'Parquet Data Files'],
      codeTitle: 'iceberg_catalog.sql',
      code: `INSTALL iceberg;
LOAD iceberg;

-- Iceberg REST Catalog 연결
ATTACH 'warehouse' AS ice (
    TYPE iceberg,
    ENDPOINT 'http://localhost:8181'
);

-- Iceberg 테이블 직접 조회 및 업데이트
SELECT category, AVG(price)
FROM ice.commerce.products
GROUP BY ALL;

UPDATE ice.commerce.products
SET discount_rate = 0.15
WHERE stock_qty > 500;`
    }
  },

  news: [
    {
      id: 'hex-agent-infra',
      date: '2026-12-23',
      category: 'case-study',
      categoryLabel: '응용사례',
      title: 'Hex의 DuckDB 활용기: SQL 브리지에서 AI 에이전트 인프라까지',
      summary: '데이터 분석 플랫폼 Hex가 사용자 노트북의 빠른 SQL 브리지로 시작한 DuckDB를 AI 에이전트의 샌드박스 분석 인프라로 확장한 아키텍처를 공개했습니다.',
      url: 'https://duckdb.org/news/',
      readTime: '9분',
      tags: ['AI Agent', 'Hex', 'Architecture']
    },
    {
      id: 'dux-local-ui',
      date: '2026-12-16',
      category: 'release',
      categoryLabel: '신규 기능',
      title: 'dux — DuckDB를 위한 차세대 로컬 사용자 인터페이스(Preview)',
      summary: 'Hannes Mühleisen이 공개한 경량 로컬 UI dux 프리뷰. 브라우저에서 스키마 탐색, 쿼리 프로파일링, 결과 시각화를 즉시 수행할 수 있습니다.',
      url: 'https://duckdb.org/news/',
      readTime: '9분',
      tags: ['dux', 'Local UI', 'DX']
    },
    {
      id: 'aws-athena-duckdb',
      date: '2026-12-01',
      category: 'community',
      categoryLabel: '생태계',
      title: 'DuckDB Scales와 Amazon Athena의 DuckDB 엔진 통합',
      summary: 'AWS re:Invent 2026에서 발표된 Amazon Athena 내 DuckDB 엔진 지원 및 AI 시대의 분석 데이터베이스 수요 대응 전략을 요약합니다.',
      url: 'https://duckdb.org/news/',
      readTime: '5분',
      tags: ['AWS', 'Athena', 'Cloud']
    },
    {
      id: 'atlan-spark-to-duckdb',
      date: '2026-12-01',
      category: 'case-study',
      categoryLabel: '응용사례',
      title: 'Atlan이 Spark와 StarRocks를 S3 위 DuckDB로 전환한 과정',
      summary: '대규모 메타데이터 플랫폼 Atlan이 클러스터 운영 부담이 컸던 Spark·StarRocks 파이프라인을 S3 기반 DuckDB로 마이그레이션하여 비용과 지연을 대폭 줄인 사례입니다.',
      url: 'https://duckdb.org/news/',
      readTime: '7분',
      tags: ['Migration', 'Spark', 'S3']
    },
    {
      id: 'duckdb-201-lts',
      date: '2026-11-20',
      category: 'release',
      categoryLabel: '릴리즈',
      title: 'DuckDB 2.0.1 LTS 출시 — 커스텀 확장 저장소(Extension Repository) 지원',
      summary: '2.0 LTS 라인의 첫 번째 패치 릴리즈. CREATE EXTENSION REPOSITORY 구문을 통해 조직 자체 도메인이나 GitHub Pages에서 서명된 확장을 안전하게 배포할 수 있습니다.',
      url: 'https://duckdb.org/2026/11/20/announcing-duckdb-201',
      readTime: '11분',
      tags: ['v2.0.1 LTS', 'Extensions', 'Security']
    },
    {
      id: 'duckdb-200-lts',
      date: '2026-10-21',
      category: 'release',
      categoryLabel: '메이저 릴리즈',
      title: 'DuckDB 2.0.0 LTS "Cinnamon Teal" 정식 출시',
      summary: '새로운 PEG 기반 SQL 파서, C API v2, 고도화된 Quack 프로토콜과 CONNECT 구문, VARIANT 타입 강화 등 약 2만 건의 커밋이 담긴 LTS 메이저 릴리즈입니다.',
      url: 'https://duckdb.org/2026/10/21/announcing-duckdb-200',
      readTime: '15분',
      tags: ['v2.0.0 LTS', 'PEG Parser', 'Quack']
    },
    {
      id: 'cli-agent-mode',
      date: '2026-10-09',
      category: 'engineering',
      categoryLabel: '엔지니어링',
      title: 'DuckDB CLI의 Agent Mode 소개',
      summary: 'AI 코딩 에이전트 및 자동화 파이프라인이 DuckDB CLI와 안전하고 구조화된 방식으로 상호작용할 수 있도록 설계된 Agent Mode를 살펴봅니다.',
      url: 'https://duckdb.org/news/',
      readTime: '11분',
      tags: ['CLI', 'Agent Mode', 'AI']
    },
    {
      id: 'dbt-v2-duckdb',
      date: '2026-09-22',
      category: 'engineering',
      categoryLabel: '생태계',
      title: 'dbt v2에 기본 탑재된 DuckDB',
      summary: '이제 dbt v2 설치만으로 별도 어댑터 설정 없이 로컬 개발 및 프로덕션 소규모·중규모 데이터 변환 파이프라인에 DuckDB를 바로 활용할 수 있습니다.',
      url: 'https://duckdb.org/news/',
      readTime: '8분',
      tags: ['dbt', 'ETL', 'Modern Data Stack']
    },
    {
      id: 'ducklake-v1',
      date: '2026-04-13',
      category: 'lakehouse',
      categoryLabel: '레이크하우스',
      title: 'DuckLake v1.0 프로덕션 정식 출시',
      summary: 'SQL 데이터베이스를 카탈로그로 활용하는 오픈 레이크하우스 포맷 DuckLake가 데이터 인라이닝(스트리밍)과 함께 v1.0 프로덕션 준비를 마쳤습니다.',
      url: 'https://duckdb.org/news/',
      readTime: '10분',
      tags: ['DuckLake', 'Lakehouse', 'SQL']
    }
  ],

  extensions: [
    {
      name: 'httpfs',
      tier: 'Core · Primary',
      category: 'storage',
      categoryLabel: '스토리지·클라우드',
      summary: 'HTTP(S), Amazon S3, Cloudflare R2, Google Cloud Storage의 원격 파일(Parquet, CSV, JSON)을 스트리밍으로 직접 읽고 씁니다.',
      install: 'INSTALL httpfs;\nLOAD httpfs;',
      example: `-- S3 인증 시크릿 등록 후 원격 Parquet 직접 쿼리
CREATE SECRET s3_kr (
    TYPE S3,
    KEY_ID 'AKIA...',
    SECRET '...',
    REGION 'ap-northeast-2'
);

SELECT DATE_TRUNC('day', ts) AS dt, COUNT(*)
FROM 's3://korea-analytics/logs/2026-12-*.parquet'
GROUP BY ALL ORDER BY dt;`
    },
    {
      name: 'ducklake',
      tier: 'Core · Secondary',
      category: 'lakehouse',
      categoryLabel: '레이크하우스',
      summary: 'SQL 카탈로그 기반의 오픈 레이크하우스 포맷 DuckLake를 지원합니다. ACID, 스냅샷, 타임트래블, 데이터 인라이닝을 제공합니다.',
      install: 'INSTALL ducklake;\nLOAD ducklake;',
      example: `-- 로컬 SQLite/DuckDB 또는 원격 Postgres를 카탈로그로 연결
ATTACH 'ducklake:catalog.ducklake' AS lake (DATA_PATH './lake_files');
USE lake;

CREATE TABLE metrics (ts TIMESTAMP, service VARCHAR, latency_ms DOUBLE);
INSERT INTO metrics VALUES (NOW(), 'api-kr', 12.4);

-- 스냅샷 목록 확인
SELECT * FROM ducklake_snapshots('lake');`
    },
    {
      name: 'iceberg',
      tier: 'Core · Secondary',
      category: 'lakehouse',
      categoryLabel: '레이크하우스',
      summary: 'Apache Iceberg 테이블과 REST Catalog / AWS S3 Tables의 고성능 읽기·쓰기(INSERT/UPDATE/DELETE) 및 타임트래블을 지원합니다.',
      install: 'INSTALL iceberg;\nLOAD iceberg;',
      example: `-- Iceberg 테이블 직접 스캔 및 메타데이터 조회
SELECT * FROM iceberg_scan('s3://my-bucket/iceberg/orders');

-- Iceberg REST Catalog 연결
ATTACH 'my_warehouse' AS ice_cat (
    TYPE iceberg,
    ENDPOINT 'http://localhost:8181'
);`
    },
    {
      name: 'delta',
      tier: 'Core · Secondary',
      category: 'lakehouse',
      categoryLabel: '레이크하우스',
      summary: 'Databricks Delta Lake 테이블 읽기·쓰기, Unity Catalog 연동, 타임트래블을 네이티브로 지원합니다.',
      install: 'INSTALL delta;\nLOAD delta;',
      example: `-- Delta Lake 테이블 조회 및 스키마 확인
SELECT user_tier, COUNT(*) AS cnt, AVG(ltv) AS avg_ltv
FROM delta_scan('s3://analytics-lake/delta/customers')
GROUP BY ALL;`
    },
    {
      name: 'spatial',
      tier: 'Core · Secondary',
      category: 'geo-ai',
      categoryLabel: '공간·벡터·AI',
      summary: 'PostGIS 스타일의 공간 데이터 타입(GEOMETRY), GeoParquet/Shapefile/GeoJSON 입출력, 고속 Spatial Join을 제공합니다.',
      install: 'INSTALL spatial;\nLOAD spatial;',
      example: `-- 서울시 행정동 GeoJSON과 매장 좌표의 공간 조인
SELECT d.dong_name, COUNT(s.store_id) AS store_count
FROM ST_Read('seoul_dong.geojson') d
JOIN (
    SELECT store_id, ST_Point(lon, lat) AS geom
    FROM 'stores_kr.parquet'
) s ON ST_Contains(d.geom, s.geom)
GROUP BY ALL ORDER BY store_count DESC;`
    },
    {
      name: 'vss',
      tier: 'Core · Secondary',
      category: 'geo-ai',
      categoryLabel: '공간·벡터·AI',
      summary: 'HNSW(Hierarchical Navigable Small World) 인덱스 기반의 고속 벡터 유사도 검색(Vector Similarity Search)을 SQL로 수행합니다.',
      install: 'INSTALL vss;\nLOAD vss;',
      example: `-- HNSW 벡터 인덱스 생성 및 코사인 유사도 TOP-5 검색
SET hnsw_enable_experimental_persistence = true;

CREATE TABLE docs (id INT, title VARCHAR, emb FLOAT[768]);
CREATE INDEX docs_hnsw ON docs USING HNSW (emb) WITH (metric = 'cosine');

SELECT id, title, array_cosine_distance(emb, $query_vec::FLOAT[768]) AS dist
FROM docs
ORDER BY dist ASC
LIMIT 5;`
    },
    {
      name: 'fts',
      tier: 'Core · Secondary',
      category: 'geo-ai',
      categoryLabel: '공간·벡터·AI',
      summary: 'BM25 기반 전문 검색(Full-Text Search) 인덱스를 생성하여 문서·로그 텍스트 랭킹 검색을 수행합니다.',
      install: 'INSTALL fts;\nLOAD fts;',
      example: `-- 전문 검색 인덱스 생성 및 BM25 점수 정렬
PRAGMA create_fts_index('articles', 'doc_id', 'title', 'body');

SELECT title, fts_main_articles.match_bm25(doc_id, 'duckdb lakehouse') AS score
FROM articles
WHERE score IS NOT NULL
ORDER BY score DESC LIMIT 10;`
    },
    {
      name: 'postgres',
      tier: 'Core · Secondary',
      category: 'database',
      categoryLabel: 'DB 커넥터',
      summary: '운영 중인 PostgreSQL 데이터베이스를 직접 ATTACH하여 별도 ETL 없이 실시간 조인 및 Parquet 추출을 수행합니다.',
      install: 'INSTALL postgres;\nLOAD postgres;',
      example: `-- PostgreSQL 연결 후 Parquet으로 고속 스냅샷 덤프
ATTACH 'dbname=prod host=127.0.0.1 user=readonly' AS pg (TYPE POSTGRES, READ_ONLY);

COPY (
    SELECT * FROM pg.public.orders WHERE created_at >= '2026-01-01'
) TO 'orders_2026.parquet' (FORMAT PARQUET, COMPRESSION ZSTD);`
    },
    {
      name: 'mysql',
      tier: 'Core · Secondary',
      category: 'database',
      categoryLabel: 'DB 커넥터',
      summary: 'MySQL / MariaDB 서버에 직접 연결하여 테이블을 읽고 쓰며 DuckDB 로컬 데이터와 크로스 조인합니다.',
      install: 'INSTALL mysql;\nLOAD mysql;',
      example: `ATTACH 'host=127.0.0.1 user=analyst database=shop' AS my (TYPE MYSQL);

SELECT p.category, SUM(o.qty) AS total_qty
FROM my.order_items o
JOIN 'local_products.csv' p USING (product_id)
GROUP BY ALL;`
    },
    {
      name: 'sqlite',
      tier: 'Core · Secondary',
      category: 'database',
      categoryLabel: 'DB 커넥터',
      summary: 'SQLite .db 파일을 네이티브로 마운트하여 분석 쿼리를 가속하거나 DuckDB 포맷으로 마이그레이션합니다.',
      install: 'INSTALL sqlite;\nLOAD sqlite;',
      example: `ATTACH 'legacy_app.sqlite' AS sq (TYPE SQLITE);

-- SQLite 테이블을 DuckDB 네이티브 테이블로 일괄 복사
CREATE TABLE analytics_users AS SELECT * FROM sq.users;`
    },
    {
      name: 'excel',
      tier: 'Core · Secondary',
      category: 'formats',
      categoryLabel: '파일 포맷',
      summary: 'Microsoft Excel(.xlsx) 시트를 별도 Python 변환 없이 SQL로 직접 읽고 내보냅니다.',
      install: 'INSTALL excel;\nLOAD excel;',
      example: `-- Excel 특정 시트와 셀 범위 직접 쿼리
SELECT *
FROM read_xlsx('2026_budget_kr.xlsx', sheet = 'Q4_Summary', header = true);

-- 쿼리 결과를 Excel 파일로 바로 저장
COPY (SELECT * FROM monthly_kpi) TO 'kpi_report.xlsx' WITH (FORMAT xlsx, HEADER true);`
    },
    {
      name: 'json',
      tier: 'Core · Primary',
      category: 'formats',
      categoryLabel: '파일 포맷',
      summary: '대용량 NDJSON / 중첩 JSON 파일의 스키마 자동 추론, 벡터화 파싱, JSONPath 추출 및 VARIANT 변환을 지원합니다.',
      install: 'INSTALL json;\nLOAD json;',
      example: `-- 중첩 JSON 로그에서 필드 추출 및 자동 스키마 파싱
SELECT
    event_time::TIMESTAMP AS ts,
    payload->>'$.user.id' AS user_id,
    (payload->>'$.latency_ms')::DOUBLE AS latency
FROM read_json_auto('logs/*.jsonl.gz')
WHERE latency > 200;`
    },
    {
      name: 'vortex',
      tier: 'Third-Party · Official',
      category: 'formats',
      categoryLabel: '파일 포맷',
      summary: '초고속 랜덤 액세스와 압축률을 제공하는 차세대 컬럼 포맷 Vortex 읽기·쓰기를 지원합니다.',
      install: 'INSTALL vortex;\nLOAD vortex;',
      example: `-- Parquet 데이터를 Vortex 포맷으로 변환 및 조회
COPY (SELECT * FROM 'events.parquet') TO 'events.vortex' (FORMAT vortex);
SELECT COUNT(*) FROM 'events.vortex';`
    },
    {
      name: 'lance',
      tier: 'Third-Party · Official',
      category: 'formats',
      categoryLabel: '파일 포맷',
      summary: '멀티모달 AI/ML 데이터셋과 벡터 검색에 최적화된 Lance 레이크하우스 포맷을 DuckDB에서 직접 쿼리합니다.',
      install: 'INSTALL lance;\nLOAD lance;',
      example: `-- Lance 데이터셋 조회
SELECT image_id, label, score
FROM lance_scan('s3://ml-datasets/korean-ocr.lance')
WHERE score > 0.95;`
    },
    {
      name: 'ui',
      tier: 'Third-Party · Official',
      category: 'tools',
      categoryLabel: '개발 도구',
      summary: 'CLI에서 duckdb -ui 또는 CALL start_ui() 한 줄로 로컬 웹 노트북 인터페이스를 실행합니다.',
      install: 'INSTALL ui;\nLOAD ui;',
      example: `-- 로컬 브라우저에서 DuckDB UI 실행
CALL start_ui();
-- 또는 터미널에서:
-- duckdb -ui my_analytics.duckdb`
    },
    {
      name: 'ai',
      tier: 'Community',
      category: 'geo-ai',
      categoryLabel: '공간·벡터·AI',
      summary: 'SQL 쿼리 내부에서 로컬 LLM 또는 35개 이상의 호스팅 LLM API를 호출해 분류, 요약, 구조화 추출, 임베딩을 수행합니다.',
      install: 'INSTALL ai FROM community;\nLOAD ai;',
      example: `-- SQL로 고객 리뷰 감성 분류 및 요약 실행
SELECT
    review_id,
    ai_classify(comment, ['긍정', '중립', '부정']) AS sentiment
FROM customer_reviews
LIMIT 50;`
    },
    {
      name: 'airport',
      tier: 'Community',
      category: 'storage',
      categoryLabel: '스토리지·클라우드',
      summary: 'Apache Arrow Flight 프로토콜을 지원하여 원격 Flight 서버의 데이터를 초고속으로 스트리밍 조회·수정합니다.',
      install: 'INSTALL airport FROM community;\nLOAD airport;',
      example: `ATTACH '' AS flight_db (
    TYPE AIRPORT,
    LOCATION 'grpc://127.0.0.1:8815'
);
SELECT * FROM flight_db.public.live_metrics LIMIT 20;`
    },
    {
      name: 'aws / azure',
      tier: 'Core · Secondary',
      category: 'storage',
      categoryLabel: '스토리지·클라우드',
      summary: 'AWS Credential Chain(SSO, IAM Role) 및 Azure Blob/ADLS Gen2 인증과 파일시스템 추상화를 네이티브로 제공합니다.',
      install: 'INSTALL aws; LOAD aws;\nINSTALL azure; LOAD azure;',
      example: `-- AWS 로컬 프로파일 / IAM Role 자동 인증
CREATE SECRET (TYPE S3, PROVIDER CREDENTIAL_CHAIN);

-- Azure Blob Storage 조회
CREATE SECRET (TYPE AZURE, PROVIDER CREDENTIAL_CHAIN);
SELECT COUNT(*) FROM 'az://analytics/2026/*.parquet';`
    }
  ],

  useCases: [
    {
      id: 'atlan-migration',
      category: 'data-platform',
      categoryLabel: '데이터 플랫폼 전환',
      org: 'Atlan',
      metric: '클러스터 관리 제거 · S3 직접 처리',
      title: 'Spark와 StarRocks에서 S3 위 DuckDB로 데이터 플랫폼 전환',
      problem: '상시 기동되는 Spark 및 StarRocks 클러스터의 높은 인프라 비용과 복잡한 운영 관리가 병목이었습니다.',
      solution: 'S3에 저장된 Parquet/Iceberg 데이터를 온디맨드 DuckDB 워커로 처리하도록 전환하여 콜드 스타트와 비용을 획기적으로 절감했습니다.',
      code: `-- S3 파티션 Parquet 데이터를 서버리스 워커에서 즉시 집계
COPY (
    SELECT tenant_id, asset_type, COUNT(*) AS total_assets
    FROM read_parquet('s3://atlan-lake/metadata/dt=2026-12-*/*.parquet', hive_partitioning=true)
    GROUP BY ALL
) TO 's3://atlan-lake/aggregates/daily_summary.parquet' (FORMAT PARQUET);`
    },
    {
      id: 'hex-ai-agent',
      category: 'ai-agent',
      categoryLabel: 'AI & 에이전트',
      org: 'Hex',
      metric: '서브초 단위 에이전트 SQL 샌드박스',
      title: 'SQL 브리지에서 AI 에이전트 분석 인프라까지',
      problem: 'AI 에이전트가 사용자의 데이터프레임과 웨어하우스 결과를 반복적으로 탐색할 때 원격 DB 왕복 지연이 UX를 저해했습니다.',
      solution: '세션당 경량 DuckDB 인프로세스 엔진을 배치하여 에이전트가 안전하게 SQL을 검증·실행하고 중간 결과를 캐싱하도록 구현했습니다.',
      code: `# Python 세션 내 DuckDB로 DataFrame과 Parquet을 통합 질의
import duckdb, pandas as pd

con = duckdb.connect(':memory:')
con.execute("SET memory_limit = '2GB'; SET threads = 4;")
result = con.sql("""
    SELECT segment, AVG(conversion_rate) AS avg_cvr
    FROM user_df
    GROUP BY ALL
    ORDER BY avg_cvr DESC
""").df()`
    },
    {
      id: 'sproutme-ci',
      category: 'engineering',
      categoryLabel: '개발·테스트 자동화',
      org: 'SproutMe',
      metric: '통합 테스트 시간 92.9% 단축',
      title: '무거운 DB 컨테이너 대신 DuckDB로 통합 테스트 92.9% 가속',
      problem: 'CI 파이프라인마다 외부 RDBMS/DW 컨테이너를 띄우고 시드 데이터를 적재하는 데 수십 분이 소요되었습니다.',
      solution: '인메모리 DuckDB와 Parquet 테스트 픽스처로 분석 쿼리 테스트를 전환하여 수 초 만에 전체 테스트 스위트를 완료합니다.',
      code: `# pytest fixture 예시: 밀리초 단위로 격리된 인메모리 DB 생성
import duckdb, pytest

@pytest.fixture
def analytics_db():
    con = duckdb.connect(':memory:')
    con.execute("CREATE TABLE orders AS SELECT * FROM 'tests/fixtures/orders.parquet'")
    yield con
    con.close()`
    },
    {
      id: 'jetbrains-datagrip',
      category: 'bi-ide',
      categoryLabel: 'BI & 개발도구',
      org: 'JetBrains DataGrip',
      metric: '이기종 DB 실시간 크로스 쿼리',
      title: 'DataGrip 내장 DuckDB 기반 크로스 데이터베이스 쿼리',
      problem: 'PostgreSQL, MySQL, CSV, Parquet에 흩어진 데이터를 개발자가 IDE 안에서 한 번에 조인해 검증하기 어려웠습니다.',
      solution: 'DuckDB의 ATTACH 멀티 데이터베이스 기능을 엔진으로 활용해 서로 다른 DB와 로컬 파일을 단일 SQL로 조인합니다.',
      code: `ATTACH 'dbname=app host=127.0.0.1' AS pg (TYPE POSTGRES);
ATTACH 'host=127.0.0.1 database=billing' AS my (TYPE MYSQL);

SELECT pg.users.email, SUM(my.invoices.amount) AS billed
FROM pg.users
JOIN my.invoices ON pg.users.id = my.invoices.user_id
GROUP BY ALL;`
    },
    {
      id: 'browser-healthcare',
      category: 'wasm-edge',
      categoryLabel: '브라우저·엣지',
      org: 'Healthcare Pricing Transparency',
      metric: '서버 비용 $0 · 브라우저 내 대용량 분석',
      title: 'DuckDB-Wasm과 OPFS로 브라우저에서 의료 가격 데이터 분석',
      problem: '수백 MB 규모의 공공 의료 수가 데이터를 웹에서 탐색할 때 백엔드 쿼리 서버 비용이 폭증했습니다.',
      solution: 'GitHub Pages/CDN에 Parquet 파일만 호스팅하고 클라이언트 브라우저의 DuckDB-Wasm이 HTTP Range Request로 필요한 컬럼만 읽어 분석합니다.',
      code: `// 브라우저 내 DuckDB-Wasm 초기화 및 정적 호스팅 Parquet 조회
import * as duckdb from '@duckdb/duckdb-wasm';

const conn = await db.connect();
const res = await conn.query(\`
  SELECT hospital_name, procedure_code, MIN(price_krw) AS min_price
  FROM './data/healthcare_prices_2026.parquet'
  WHERE region = '서울'
  GROUP BY ALL ORDER BY min_price ASC LIMIT 20
\`);`
    },
    {
      id: 'kr-public-data',
      category: 'korea-local',
      categoryLabel: '국내 실무 시나리오',
      org: 'Korea Data Community',
      metric: '노트북 1대로 수천만 행 공공데이터 분석',
      title: '국내 공공데이터(국토부 실거래가·교통카드·상권) 초고속 분석',
      problem: '수십 개 월별 CSV(EUC-KR/CP949)로 나뉜 국내 공공데이터를 Excel이나 Pandas로 열면 메모리 부족(OOM)이 빈번합니다.',
      solution: 'DuckDB encodings 확장과 글롭 패턴(*.csv)으로 한 번에 읽어 ZSTD 압축 Parquet으로 변환하고 1초 내로 집계합니다.',
      code: `INSTALL encodings; LOAD encodings;

-- 수십 개 CP949 공공데이터 CSV를 한 번에 Parquet으로 변환
COPY (
    SELECT * FROM read_csv('raw_apt_202*.csv', encoding = 'CP949', union_by_name = true)
) TO 'apt_trades_kr.parquet' (FORMAT PARQUET, COMPRESSION ZSTD);

-- 구별·연도별 평당가 즉시 집계
SELECT 시군구, YEAR(계약일자) AS yr, ROUND(AVG(거래금액 / 전용면적 * 3.3058), 0) AS 평당가
FROM 'apt_trades_kr.parquet'
GROUP BY ALL ORDER BY yr DESC, 평당가 DESC;`
    }
  ],

  educationTracks: [
    {
      step: 'TRACK 01 · 입문',
      level: 'beginner',
      duration: '2시간 · 실습 1개',
      title: 'DuckDB 첫걸음과 Friendly SQL',
      desc: '설치부터 CLI 사용법, CSV/Parquet 직접 조회, 그리고 생산성을 2배 높이는 DuckDB Friendly SQL 문법을 익힙니다.',
      syllabus: [
        'DuckDB 설치 (CLI / Python) 및 dux 로컬 UI 실행',
        'FROM-first 구문, GROUP BY ALL, EXCLUDE / REPLACE',
        '수백만 행 CSV를 1초 만에 Parquet으로 변환하기',
        '실습 파일: labs/01_friendly_sql.sql'
      ],
      labFile: 'labs/01_friendly_sql.sql'
    },
    {
      step: 'TRACK 02 · 데이터 분석 실무',
      level: 'intermediate',
      duration: '3시간 · 실습 1개',
      title: 'Python + Parquet + S3 클라우드 데이터 분석',
      desc: 'Pandas·Polars와의 제로카피 연동, Out-of-Core 메모리 관리, httpfs를 이용한 원격 S3/HTTP 데이터 스트리밍 분석을 다룹니다.',
      syllabus: [
        'Python API: DataFrame 직접 SQL 질의 및 Relation API',
        'httpfs 확장과 시크릿 관리(S3, R2, Hugging Face)',
        'Window Function, ASOF JOIN, PIVOT/UNPIVOT 실전 패턴',
        '실습 파일: labs/02_parquet_httpfs.sql'
      ],
      labFile: 'labs/02_parquet_httpfs.sql'
    },
    {
      step: 'TRACK 03 · 데이터 엔지니어링',
      level: 'advanced',
      duration: '4시간 · 실습 1개',
      title: 'DuckLake · Iceberg · Quack · dbt v2 파이프라인',
      desc: '단일 노드를 넘어 DuckLake v1.0, Apache Iceberg, Quack 원격 프로토콜, dbt v2로 현대적인 소규모·중규모 데이터 플랫폼을 설계합니다.',
      syllabus: [
        'DuckLake v1.0 카탈로그 구축 및 타임트래블/스냅샷 관리',
        'Apache Iceberg REST Catalog 읽기·쓰기 실무',
        'Quack 프로토콜과 CONNECT를 활용한 원격 공유 분석',
        '실습 파일: labs/03_ducklake_iceberg.sql'
      ],
      labFile: 'labs/03_ducklake_iceberg.sql'
    },
    {
      step: 'TRACK 04 · 확장 & AI 활용',
      level: 'advanced',
      duration: '3시간 · 프로젝트형',
      title: 'Spatial · VSS 벡터 검색 · DuckDB-Wasm · AI Agent',
      desc: '공간 조인, HNSW 벡터 유사도 검색, 브라우저 내 DuckDB-Wasm 대시보드, CLI Agent Mode 및 커스텀 확장 저장소 구축을 실습합니다.',
      syllabus: [
        'Spatial 확장으로 국내 행정동·상권 공간 조인',
        'VSS(HNSW) + FTS(BM25) 하이브리드 검색 구현',
        'DuckDB-Wasm + GitHub Pages로 서버리스 분석 웹앱 배포',
        'DuckDB 2.0.1 사내 확장 저장소(Extension Repo) 운영'
      ],
      labFile: 'labs/01_friendly_sql.sql'
    }
  ]
};
