/* ==========================================================================
   DuckDB Korea UGC — Comprehensive Extension Detail Documentation (18 Extensions)
   ========================================================================== */

window.DUCKDB_EXT_DETAILS = {
  'httpfs': {
    slug: 'httpfs',
    overview: 'httpfs는 DuckDB가 로컬 디스크뿐만 아니라 HTTP(S), Amazon S3, Cloudflare R2, Google Cloud Storage(GCS), Hugging Face 등 원격 오브젝트 스토리지의 파일을 직접 읽고 쓸 수 있게 해주는 핵심 파일시스템 확장입니다. HTTP Range Request를 지원하므로 수 GB짜리 Parquet 파일에서도 필요한 컬럼과 Row Group만 선별적으로 스트리밍 다운로드해 분석할 수 있습니다.',
    keyFeatures: [
      'HTTP(S) 및 S3 호환 API(AWS S3, Cloudflare R2, MinIO, Naver Cloud Object Storage) 네이티브 지원',
      'Parquet / CSV / JSON 원격 파일의 Projection & Filter Pushdown으로 네트워크 전송량 최소화',
      'Secret Manager(CREATE SECRET)를 통한 안전한 자격 증명 및 리전 관리',
      'S3 버킷 글롭 패턴(s3://bucket/dt=2026-*/*.parquet) 및 원격 쓰기(COPY TO s3://...) 지원'
    ],
    reference: [
      { item: 'CREATE SECRET (TYPE S3, ...)', desc: 'S3/R2/MinIO 접속 키, 리전, 엔드포인트를 안전하게 등록' },
      { item: 'SET http_timeout = 30000;', desc: '원격 HTTP 요청 타임아웃(ms) 조정' },
      { item: 'SET http_retries = 3;', desc: '일시적 네트워크 오류 시 자동 재시도 횟수 설정' },
      { item: 'SET s3_url_style = \'path\';', desc: 'MinIO 등 사내 S3 호환 스토리지 접속 시 경로 스타일 지정' }
    ],
    recipes: [
      {
        title: '레시피 1. AWS S3(서울 리전) 시크릿 등록 및 파티션 Parquet 집계',
        code: `INSTALL httpfs;
LOAD httpfs;

CREATE SECRET s3_seoul (
    TYPE S3,
    KEY_ID 'AKIA...',
    SECRET 'YOUR_SECRET_KEY',
    REGION 'ap-northeast-2'
);

-- Hive 파티션 경로에서 2026년 12월 데이터만 스트리밍 집계
SELECT
    DATE_TRUNC('day', event_time) AS dt,
    COUNT(*) AS events,
    SUM(amount_krw) AS revenue
FROM read_parquet('s3://korea-datalake/orders/year=2026/month=12/*.parquet', hive_partitioning = true)
GROUP BY ALL
ORDER BY dt;`
      },
      {
        title: '레시피 2. Cloudflare R2 / MinIO 및 원격 결과 저장(COPY TO)',
        code: `-- 사내 MinIO 또는 Cloudflare R2 연결
CREATE SECRET r2_secret (
    TYPE R2,
    KEY_ID 'R2_ACCESS_KEY',
    SECRET 'R2_SECRET_KEY',
    ACCOUNT_ID 'YOUR_CF_ACCOUNT_ID'
);

-- 집계 결과를 다시 오브젝트 스토리지에 ZSTD Parquet으로 저장
COPY (
    SELECT region, SUM(revenue) AS total_revenue
    FROM 'r2://analytics/raw_2026.parquet'
    GROUP BY ALL
) TO 'r2://analytics/summary/regional_2026.parquet' (FORMAT PARQUET, COMPRESSION ZSTD);`
      }
    ],
    tips: 'S3에서 수백 개 파일을 읽을 때는 Parquet 포맷과 Hive 파티셔닝(hive_partitioning = true)을 함께 사용하면 불필요한 파일 목록 스캔과 네트워크 왕복을 크게 줄일 수 있습니다. AWS IAM Role/SSO를 쓰신다면 aws 확장의 CREDENTIAL_CHAIN 프로바이더를 함께 사용하세요.',
    related: ['aws-azure', 'ducklake', 'iceberg', 'airport']
  },

  'ducklake': {
    slug: 'ducklake',
    overview: 'DuckLake v1.0은 복잡한 JSON/Avro 메타데이터 파일 트리를 유지하는 기존 레이크하우스 포맷의 한계를 해결하기 위해, 표준 SQL 데이터베이스(PostgreSQL, SQLite, DuckDB 등)를 메타데이터 카탈로그로 사용하는 차세대 오픈 레이크하우스 포맷입니다. 실제 데이터는 S3/로컬의 Parquet 파일로 저장하며, 트랜잭션 일관성(ACID), 타임트래블, 스키마 진화, 스트리밍 데이터 인라이닝을 극도로 단순하게 제공합니다.',
    keyFeatures: [
      'PostgreSQL, SQLite, DuckDB 등 기존 SQL DB를 그대로 메타데이터 카탈로그로 활용',
      '다중 클라이언트의 동시 읽기·쓰기와 완전한 ACID 스냅샷 격리 보장',
      'AT (VERSION => N) / AT (TIMESTAMP => ...) 문법의 초고속 타임트래블 쿼리',
      'Data Inlining: 소규모 스트리밍 INSERT를 카탈로그에 임시 적재 후 Parquet으로 일괄 병합'
    ],
    reference: [
      { item: 'ATTACH \'ducklake:...\' AS lake (DATA_PATH ...)', desc: 'SQL 카탈로그와 Parquet 데이터 저장 경로를 연결' },
      { item: 'ducklake_snapshots(\'lake\')', desc: '레이크하우스의 모든 스냅샷 버전과 생성 시각 조회' },
      { item: 'SELECT * FROM tbl AT (VERSION => 2)', desc: '특정 스냅샷 시점의 테이블 상태 타임트래블 조회' },
      { item: 'CALL ducklake_merge_adjacent_files(\'lake\')', desc: '작은 Parquet 파일들을 최적 크기로 자동 컴팩션' }
    ],
    recipes: [
      {
        title: '레시피 1. PostgreSQL 카탈로그 + S3 스토리지 프로덕션 구성',
        code: `INSTALL ducklake;
LOAD ducklake;

-- 메타데이터는 Postgres, 데이터 파일은 S3에 저장
ATTACH 'ducklake:postgres:dbname=ducklake_meta host=127.0.0.1 user=lake_admin'
    AS prod_lake (DATA_PATH 's3://kr-company-lake/warehouse/');

USE prod_lake;

CREATE TABLE orders (
    order_id BIGINT,
    order_date DATE,
    region VARCHAR,
    amount_krw BIGINT
);

INSERT INTO orders VALUES (1001, '2026-12-25', '서울', 45000);`
      },
      {
        title: '레시피 2. 스냅샷 이력 확인 및 타임트래블 비교',
        code: `-- 전체 스냅샷 목록 확인
SELECT snapshot_id, snapshot_time, schema_version
FROM ducklake_snapshots('prod_lake')
ORDER BY snapshot_id DESC;

-- 현재 상태와 버전 1 시점의 행 수 비교
SELECT 'v1' AS ver, COUNT(*) AS cnt FROM orders AT (VERSION => 1)
UNION ALL
SELECT 'latest' AS ver, COUNT(*) AS cnt FROM orders;`
      }
    ],
    tips: '로컬 개발 및 테스트 단계에서는 별도 DB 서버 없이 ATTACH \'ducklake:local.ducklake\' AS lake (DATA_PATH \'./lake_data\')로 1초 만에 시작할 수 있고, 운영 환경으로 올릴 때 연결 문자열만 PostgreSQL + S3로 바꾸면 동일한 SQL을 그대로 사용할 수 있습니다.',
    related: ['iceberg', 'delta', 'httpfs', 'postgres']
  },

  'iceberg': {
    slug: 'iceberg',
    overview: 'iceberg 확장은 오픈 테이블 포맷의 사실상 표준인 Apache Iceberg를 DuckDB에서 일급(First-Class)으로 읽고 쓸 수 있도록 지원합니다. DuckDB 1.4/1.5를 거쳐 2.0 LTS에서는 Iceberg REST Catalog, AWS S3 Tables, Glue/Polaris 연동뿐 아니라 INSERT, UPDATE, DELETE 쓰기 연산과 삭제 벡터(Deletion Vectors)까지 고성능으로 처리합니다.',
    keyFeatures: [
      'Iceberg REST Catalog, AWS S3 Tables, 로컬/S3 메타데이터 파일 직접 연결',
      'SELECT 스캔뿐만 아니라 INSERT, UPDATE, DELETE 트랜잭션 쓰기 지원',
      '스냅샷 메타데이터 조회(iceberg_snapshots, iceberg_metadata) 및 타임트래블',
      '파티션 프루닝(Partition Pruning)과 스탯 기반 파일 스킵으로 대규모 레이크 고속 스캔'
    ],
    reference: [
      { item: 'ATTACH \'wh\' AS ice (TYPE iceberg, ENDPOINT ...)', desc: 'Iceberg REST Catalog를 데이터베이스처럼 마운트' },
      { item: 'iceberg_scan(\'s3://.../table\')', desc: '카탈로그 없이 Iceberg 테이블 경로를 직접 스캔' },
      { item: 'iceberg_snapshots(\'s3://.../table\')', desc: '테이블의 스냅샷 ID, 시퀀스 번호, 타임스탬프 조회' },
      { item: 'iceberg_metadata(\'s3://.../table\')', desc: '매니페스트에 등록된 개별 Parquet 데이터 파일 목록 조회' }
    ],
    recipes: [
      {
        title: '레시피 1. Iceberg REST Catalog 연결 및 읽기·쓰기',
        code: `INSTALL iceberg;
LOAD iceberg;

ATTACH 'warehouse' AS ice_cat (
    TYPE iceberg,
    ENDPOINT 'http://localhost:8181'
);

-- 네임스페이스 및 테이블 조회
SHOW ALL TABLES;

SELECT category, COUNT(*) AS items, AVG(price_krw) AS avg_price
FROM ice_cat.commerce.products
GROUP BY ALL;

-- 조건부 업데이트 실행
UPDATE ice_cat.commerce.products
SET discount_rate = 0.10
WHERE stock_qty > 300;`
      },
      {
        title: '레시피 2. S3 Iceberg 테이블 직접 스캔 및 스냅샷 점검',
        code: `-- 버전 힌트 없이 최신 메타데이터 자동 추론 스캔
SELECT *
FROM iceberg_scan('s3://my-lake/iceberg/user_events', allow_moved_paths = true)
WHERE event_date >= DATE '2026-12-01'
LIMIT 50;

-- 스냅샷 이력 확인
SELECT snapshot_id, timestamp_ms
FROM iceberg_snapshots('s3://my-lake/iceberg/user_events');`
      }
    ],
    tips: 'S3에 있는 Iceberg 테이블을 로컬로 복사해 테스트할 때는 allow_moved_paths = true 옵션을 주면 메타데이터 내부의 절대 경로 불일치 오류 없이 정상 스캔할 수 있습니다.',
    related: ['ducklake', 'delta', 'httpfs', 'aws-azure']
  },

  'delta': {
    slug: 'delta',
    overview: 'delta 확장은 Databricks 및 Spark 생태계에서 널리 쓰이는 Delta Lake 테이블을 DuckDB에서 네이티브로 읽고 쓸 수 있게 해줍니다. delta-kernel-rs 기반으로 구현되어 Deletion Vectors, Column Mapping, Unity Catalog 연동, 타임트래블 조회를 안정적으로 지원합니다.',
    keyFeatures: [
      '로컬 및 S3/Azure/GCS의 Delta Lake 트랜잭션 로그(_delta_log) 네이티브 파싱',
      'Unity Catalog 연동(unity_catalog 확장 병용) 및 타임트래블 지원',
      '파티션 프루닝 및 Row Group 필터 푸시다운으로 대규모 Delta 테이블 고속 분석',
      'Spark 클러스터 없이 노트북/서버리스 워커에서 Delta 테이블 즉시 검증'
    ],
    reference: [
      { item: 'delta_scan(\'path_or_s3_uri\')', desc: 'Delta Lake 테이블을 직접 스캔하는 테이블 함수' },
      { item: 'delta_scan(..., version = N)', desc: '특정 커밋 버전의 Delta 테이블 타임트래블 조회' },
      { item: 'unity_catalog 확장 연동', desc: 'Databricks Unity Catalog의 관리형 Delta 테이블 ATTACH' }
    ],
    recipes: [
      {
        title: '레시피 1. S3 Delta Lake 테이블 분석 및 로컬 Parquet 추출',
        code: `INSTALL delta;
LOAD delta;

-- S3의 Delta 테이블 직접 집계
SELECT
    country,
    plan_type,
    COUNT(DISTINCT user_id) AS active_users,
    SUM(mrr_usd) AS total_mrr
FROM delta_scan('s3://company-lakehouse/gold/subscriptions')
WHERE status = 'active'
GROUP BY ALL
ORDER BY total_mrr DESC;`
      },
      {
        title: '레시피 2. 로컬 데이터와 Delta 테이블 크로스 조인',
        code: `SELECT
    d.customer_id,
    d.segment,
    c.campaign_name
FROM delta_scan('s3://company-lakehouse/gold/customers') d
JOIN 'local_kr_campaigns.csv' c
  ON d.customer_id = c.customer_id
LIMIT 100;`
      }
    ],
    tips: 'Delta 스캔 성능을 극대화하려면 Delta 테이블에 Z-Ordering 또는 Liquid Clustering이 적용된 컬럼으로 WHERE 필터를 걸어 파일 프루닝 효과를 높이세요.',
    related: ['iceberg', 'ducklake', 'httpfs', 'aws-azure']
  },

  'spatial': {
    slug: 'spatial',
    overview: 'spatial 확장은 DuckDB에 PostGIS 스타일의 공간 데이터 타입(GEOMETRY)과 수백 개의 공간 연산 함수(ST_*)를 추가합니다. GDAL 기반으로 Shapefile(.shp), GeoJSON, GeoPackage(.gpkg), GeoParquet 등 거의 모든 GIS 포맷을 직접 읽고 쓸 수 있으며, R-Tree 공간 인덱스를 활용한 고속 Spatial Join을 수행합니다.',
    keyFeatures: [
      'GeoJSON, Shapefile, GeoPackage, FlatGeobuf, GeoParquet 등 주요 GIS 포맷 직접 입출력',
      'ST_Contains, ST_Intersects, ST_Distance, ST_Buffer, ST_Transform 등 풍부한 공간 함수',
      '대용량 포인트-폴리곤 공간 조인(Spatial Join)의 자동 R-Tree 최적화',
      '좌표계 변환(예: WGS84 EPSG:4326 ↔ 한국 중부원점 EPSG:5179/5186) 지원'
    ],
    reference: [
      { item: 'ST_Read(\'file.geojson\')', desc: 'GeoJSON, Shapefile, GPKG 등 벡터 GIS 파일 읽기' },
      { item: 'ST_Point(lon, lat)', desc: '경도·위도 숫자 컬럼을 GEOMETRY 포인트로 변환' },
      { item: 'ST_Contains(poly, pt)', desc: '폴리곤 내부에 포인트가 포함되는지 공간 포함 여부 판정' },
      { item: 'ST_Transform(geom, \'EPSG:4326\', \'EPSG:5179\')', desc: '거리/면적 계산을 위한 미터 단위 좌표계 변환' }
    ],
    recipes: [
      {
        title: '레시피 1. 서울시 행정동 GeoJSON과 전국 매장 좌표 공간 조인',
        code: `INSTALL spatial;
LOAD spatial;

WITH stores AS (
    SELECT store_id, brand, ST_Point(lon, lat) AS geom
    FROM 'stores_kr_2026.parquet'
)
SELECT
    d.adm_nm AS 행정동,
    COUNT(s.store_id) AS 매장수
FROM ST_Read('seoul_adm_dong.geojson') d
JOIN stores s
  ON ST_Contains(d.geom, s.geom)
GROUP BY ALL
ORDER BY 매장수 DESC
LIMIT 20;`
      },
      {
        title: '레시피 2. 좌표계 변환 후 반경 500m 내 상권 분석',
        code: `-- WGS84(EPSG:4326) -> 한국 미터 좌표계(EPSG:5179) 변환 후 500m 반경 계산
WITH station AS (
    SELECT ST_Transform(ST_Point(127.0276, 37.4979), 'EPSG:4326', 'EPSG:5179', always_xy := true) AS pt
),
cafes AS (
    SELECT name, ST_Transform(ST_Point(lon, lat), 'EPSG:4326', 'EPSG:5179', always_xy := true) AS pt
    FROM 'cafes_seoul.parquet'
)
SELECT c.name, ROUND(ST_Distance(c.pt, s.pt), 1) AS dist_m
FROM cafes c, station s
WHERE ST_DWithin(c.pt, s.pt, 500)
ORDER BY dist_m ASC;`
      }
    ],
    tips: 'ST_Transform 사용 시 경도(X), 위도(Y) 순서 혼동을 막기 위해 always_xy := true 옵션을 명시하는 것을 권장합니다. Shapefile을 GeoParquet으로 한 번 변환해 두면 이후 분석 속도가 수십 배 빨라집니다.',
    related: ['vss', 'excel', 'json', 'ducklake']
  },

  'vss': {
    slug: 'vss',
    overview: 'vss(Vector Similarity Search) 확장은 DuckDB의 고정 길이 배열(FLOAT[N]) 컬럼에 HNSW(Hierarchical Navigable Small World) 인덱스를 구축해 밀리초 단위의 근사 최근접 이웃(ANN) 벡터 검색을 수행합니다. 별도의 전용 벡터 DB를 띄우지 않고도 관계형 필터링(WHERE)과 벡터 유사도 검색을 단일 SQL로 결합할 수 있습니다.',
    keyFeatures: [
      'L2(유클리드), Cosine(코사인), Inner Product(내적) 거리 메트릭 기반 HNSW 인덱스 지원',
      '고정 크기 FLOAT[N] 배열 타입과 네이티브 SIMD 가속 거리 연산',
      '메타데이터 필터링 + 벡터 검색 + FTS(BM25) 하이브리드 RAG 파이프라인 구현',
      '단일 .duckdb 파일 내 영구 저장(hnsw_enable_experimental_persistence)'
    ],
    reference: [
      { item: 'CREATE INDEX ... USING HNSW (col) WITH (metric = \'cosine\')', desc: '벡터 컬럼에 코사인 거리 기준 HNSW 인덱스 생성' },
      { item: 'array_cosine_distance(a, b)', desc: '두 벡터 간 코사인 거리 계산 (작을수록 유사)' },
      { item: 'array_distance(a, b)', desc: '두 벡터 간 유클리드(L2) 거리 계산' },
      { item: 'SET hnsw_enable_experimental_persistence = true;', desc: '디스크 영구 DB 파일에 HNSW 인덱스 저장 활성화' }
    ],
    recipes: [
      {
        title: '레시피 1. 문서 임베딩 테이블 생성 및 HNSW 코사인 검색',
        code: `INSTALL vss;
LOAD vss;

SET hnsw_enable_experimental_persistence = true;

CREATE TABLE kb_chunks (
    chunk_id INT,
    category VARCHAR,
    content VARCHAR,
    embedding FLOAT[768]
);

CREATE INDEX kb_hnsw_idx ON kb_chunks
USING HNSW (embedding)
WITH (metric = 'cosine');

-- 질의 벡터($q)와 가장 유사한 상위 5개 문서 검색
SELECT
    chunk_id,
    category,
    content,
    array_cosine_distance(embedding, $q::FLOAT[768]) AS dist
FROM kb_chunks
ORDER BY dist ASC
LIMIT 5;`
      },
      {
        title: '레시피 2. Python에서 임베딩 적재 후 SQL 하이브리드 검색',
        code: `import duckdb

con = duckdb.connect('rag_local.duckdb')
con.execute("INSTALL vss; LOAD vss; SET hnsw_enable_experimental_persistence = true;")

# 메타데이터 필터와 벡터 검색 결합
rows = con.execute("""
    SELECT chunk_id, content,
           1 - array_cosine_distance(embedding, ?::FLOAT[768]) AS similarity
    FROM kb_chunks
    WHERE category = 'duckdb-guide'
    ORDER BY array_cosine_distance(embedding, ?::FLOAT[768]) ASC
    LIMIT 5
""", [query_vec, query_vec]).fetchall()`
      }
    ],
    tips: 'HNSW 인덱스가 자동 활용되려면 CREATE INDEX 시 지정한 metric(예: cosine)과 정확히 일치하는 거리 함수(array_cosine_distance)를 ORDER BY ... ASC LIMIT K 형태로 사용해야 합니다.',
    related: ['fts', 'ai', 'lance', 'spatial']
  },

  'fts': {
    slug: 'fts',
    overview: 'fts(Full-Text Search) 확장은 SQLite FTS5와 유사하게 DuckDB 테이블의 텍스트 컬럼에 역색인(Inverted Index)을 생성하고, 정보 검색 표준 알고리즘인 BM25 점수 기반의 키워드 랭킹 검색을 제공합니다. vss 확장과 결합하면 키워드 + 의미 기반 하이브리드 검색(RRF)을 단일 파일 DB 안에서 구현할 수 있습니다.',
    keyFeatures: [
      'PRAGMA create_fts_index 한 줄로 다중 텍스트 컬럼에 역색인 자동 구축',
      'BM25(k, b 파라미터 조정 가능) 기반 관련도 점수 산출 및 랭킹 정렬',
      '스톱워드, 어간 추출(Stemmer), 정규식 토크나이저 커스터마이징 지원',
      'VSS 벡터 검색과 조합한 로컬 하이브리드 RAG 검색 엔진 구성'
    ],
    reference: [
      { item: 'PRAGMA create_fts_index(table, id_col, col1, col2, ...)', desc: '지정 테이블에 전문 검색 역색인 생성' },
      { item: 'fts_main_<table>.match_bm25(id_col, \'query\')', desc: '질의어에 대한 문서별 BM25 유사도 점수 반환' },
      { item: 'PRAGMA drop_fts_index(table)', desc: '기존 전문 검색 인덱스 삭제 후 재생성 시 사용' }
    ],
    recipes: [
      {
        title: '레시피 1. 기술 문서 테이블 전문 검색 인덱스 생성 및 BM25 조회',
        code: `INSTALL fts;
LOAD fts;

CREATE TABLE posts (
    post_id INT,
    title VARCHAR,
    body VARCHAR
);

INSERT INTO posts VALUES
    (1, 'DuckDB 2.0 LTS 출시', 'PEG 파서와 Quack 프로토콜이 도입되었습니다.'),
    (2, 'DuckLake 레이크하우스', 'SQL 카탈로그 기반의 오픈 레이크하우스 포맷입니다.');

-- 한국어/영문 공백·기호 기반 토크나이징(stemmer = 'none' 권장)
PRAGMA create_fts_index('posts', 'post_id', 'title', 'body', stemmer = 'none', overwrite = 1);

SELECT
    post_id,
    title,
    fts_main_posts.match_bm25(post_id, 'DuckLake 레이크하우스') AS score
FROM posts
WHERE score IS NOT NULL
ORDER BY score DESC;`
      },
      {
        title: '레시피 2. FTS(BM25) + VSS(Cosine) Reciprocal Rank Fusion(RRF)',
        code: `-- 키워드 순위와 벡터 순위를 RRF 공식으로 통합
WITH kw AS (
    SELECT doc_id, ROW_NUMBER() OVER (ORDER BY fts_main_docs.match_bm25(doc_id, $q_text) DESC) AS r_kw
    FROM docs
    WHERE fts_main_docs.match_bm25(doc_id, $q_text) IS NOT NULL
),
vec AS (
    SELECT doc_id, ROW_NUMBER() OVER (ORDER BY array_cosine_distance(emb, $q_vec::FLOAT[768]) ASC) AS r_vec
    FROM docs
    LIMIT 50
)
SELECT
    COALESCE(kw.doc_id, vec.doc_id) AS doc_id,
    COALESCE(1.0 / (60 + kw.r_kw), 0) + COALESCE(1.0 / (60 + vec.r_vec), 0) AS rrf_score
FROM kw FULL OUTER JOIN vec USING (doc_id)
ORDER BY rrf_score DESC
LIMIT 10;`
      }
    ],
    tips: '한국어 문서에 FTS를 적용할 때는 영어 어간 추출기가 한글을 변형하지 않도록 stemmer = \'none\' 옵션을 지정하고, 데이터가 대량 갱신된 후에는 overwrite = 1로 인덱스를 재생성하세요.',
    related: ['vss', 'ai', 'json']
  },

  'postgres': {
    slug: 'postgres',
    overview: 'postgres 확장은 DuckDB가 PostgreSQL 네이티브 바이너리 프로토콜(libpq)로 운영 중인 PostgreSQL 서버에 직접 연결(ATTACH)해 테이블을 읽고 쓸 수 있게 합니다. 별도의 ETL 도구나 CSV 덤프 없이 운영 DB의 테이블을 Parquet으로 초고속 추출하거나 로컬 파일과 실시간 크로스 조인할 수 있습니다.',
    keyFeatures: [
      'PostgreSQL 바이너리 전송 프로토콜을 활용한 고속 병렬 스캔',
      'READ_ONLY 모드 지원으로 운영 OLTP DB에 안전한 분석 쿼리 실행',
      '필터 푸시다운(Filter Pushdown)으로 필요한 행만 Postgres에서 전송',
      'postgres_execute()로 원격 Postgres 서버에 DDL/DML 직접 실행 가능'
    ],
    reference: [
      { item: 'ATTACH \'dbname=... host=...\' AS pg (TYPE POSTGRES, READ_ONLY)', desc: 'PostgreSQL DB를 읽기 전용 카탈로그로 마운트' },
      { item: 'CREATE SECRET pg_sec (TYPE POSTGRES, ...)', desc: '접속 비밀번호를 쿼리에 노출하지 않고 안전하게 저장' },
      { item: 'CALL postgres_execute(\'pg\', \'ANALYZE orders;\')', desc: '연결된 Postgres 서버에 직접 SQL 명령 전달' }
    ],
    recipes: [
      {
        title: '레시피 1. 운영 PostgreSQL에서 Parquet 데이터 레이크로 초고속 추출',
        code: `INSTALL postgres;
LOAD postgres;

CREATE SECRET pg_prod (
    TYPE POSTGRES,
    HOST '127.0.0.1',
    PORT 5432,
    DATABASE 'commerce',
    USER 'readonly_analyst',
    PASSWORD 'SECRET'
);

ATTACH '' AS pg (TYPE POSTGRES, SECRET pg_prod, READ_ONLY);

-- 운영 테이블의 2026년 데이터를 ZSTD Parquet으로 덤프
COPY (
    SELECT * FROM pg.public.orders
    WHERE created_at >= TIMESTAMP '2026-01-01'
) TO 'orders_2026.parquet' (FORMAT PARQUET, COMPRESSION ZSTD);`
      },
      {
        title: '레시피 2. Postgres 마스터 테이블과 S3 로그 Parquet 실시간 조인',
        code: `SELECT
    u.company_name,
    u.plan_tier,
    COUNT(*) AS api_calls
FROM 's3://api-logs/2026-12/*.parquet' l
JOIN pg.public.users u
  ON l.user_id = u.id
GROUP BY ALL
ORDER BY api_calls DESC
LIMIT 20;`
      }
    ],
    tips: '운영 중인 OLTP PostgreSQL에 붙을 때는 반드시 READ_ONLY 옵션을 지정하고, 가능하면 Read Replica 엔드포인트에 연결해 서비스 부하를 격리하세요.',
    related: ['mysql', 'sqlite', 'ducklake', 'httpfs']
  },

  'mysql': {
    slug: 'mysql',
    overview: 'mysql 확장은 MySQL 및 MariaDB 데이터베이스를 DuckDB에 직접 ATTACH하여 분석 쿼리, 데이터 마이그레이션, Parquet 아카이빙을 수행할 수 있게 해줍니다. OLTP 중심의 MySQL에서 무거운 집계 쿼리를 돌리는 대신 데이터를 스트리밍해 DuckDB의 벡터화 엔진으로 빠르게 처리할 수 있습니다.',
    keyFeatures: [
      'MySQL 8.x / MariaDB 네이티브 프로토콜 직접 연결 및 스키마 자동 인식',
      'READ_ONLY 안전 연결 및 Secret Manager 기반 인증 정보 보호',
      'MySQL ↔ Parquet / DuckDB / PostgreSQL 간 무중단 크로스 조인 및 데이터 이관',
      'mysql_execute()를 통한 원격 쿼리 실행 지원'
    ],
    reference: [
      { item: 'ATTACH \'host=... user=... database=...\' AS my (TYPE MYSQL)', desc: 'MySQL 데이터베이스 마운트' },
      { item: 'CREATE SECRET my_sec (TYPE MYSQL, ...)', desc: 'MySQL 접속 자격 증명 시크릿 등록' },
      { item: 'CALL mysql_clear_cache()', desc: '원격 MySQL 스키마 변경 시 로컬 메타데이터 캐시 초기화' }
    ],
    recipes: [
      {
        title: '레시피 1. MySQL 주문 데이터를 DuckDB 로컬 분석 DB로 적재',
        code: `INSTALL mysql;
LOAD mysql;

ATTACH 'host=127.0.0.1 port=3306 user=analyst password=secret database=shop'
    AS my (TYPE MYSQL, READ_ONLY);

-- MySQL 테이블과 로컬 상품 Excel 마스터 조인
SELECT
    p.category_kr,
    COUNT(*) AS order_cnt,
    SUM(o.total_price) AS revenue_krw
FROM my.orders o
JOIN read_xlsx('product_master.xlsx') p
  ON o.product_id = p.product_id
WHERE o.order_date >= DATE '2026-01-01'
GROUP BY ALL;`
      },
      {
        title: '레시피 2. 오래된 MySQL 로그 테이블을 Parquet으로 아카이빙',
        code: `COPY (
    SELECT * FROM my.audit_logs
    WHERE created_at < DATE '2026-01-01'
) TO 'archive/audit_logs_pre_2026.parquet' (FORMAT PARQUET, COMPRESSION ZSTD);`
      }
    ],
    tips: 'MySQL의 TINYINT(1)이 BOOLEAN으로 매핑되거나 문자셋(utf8mb4) 이슈가 있을 경우, 연결 문자열 옵션과 CAST를 명시하면 타입 불일치를 예방할 수 있습니다.',
    related: ['postgres', 'sqlite', 'excel']
  },

  'sqlite': {
    slug: 'sqlite',
    overview: 'sqlite 확장은 전 세계에서 가장 널리 쓰이는 임베디드 DB인 SQLite(.sqlite, .db) 파일을 별도 변환 없이 DuckDB에서 직접 열고 분석할 수 있게 해줍니다. 행(Row) 기반인 SQLite 파일을 DuckDB의 컬럼 지향 병렬 엔진으로 스캔해 복잡한 집계·윈도우 함수 성능을 수십 배 가속할 수 있습니다.',
    keyFeatures: [
      '기존 .sqlite / .db 파일 직접 ATTACH 및 읽기·쓰기 지원',
      'SQLite → DuckDB 또는 SQLite → Parquet 초고속 일괄 변환',
      'SQLite의 느슨한 동적 타입을 DuckDB 정적 타입으로 자동 추론(sqlite_all_varchar 옵션 제공)',
      '모바일 앱·브라우저 히스토리·로컬 도구 DB의 즉석 분석'
    ],
    reference: [
      { item: 'ATTACH \'app.sqlite\' AS sq (TYPE SQLITE)', desc: 'SQLite 데이터베이스 파일 마운트' },
      { item: 'SET sqlite_all_varchar = true;', desc: '혼합 타입 컬럼 오류 방지를 위해 모든 컬럼을 VARCHAR로 읽기' },
      { item: 'sqlite_scan(\'app.sqlite\', \'table_name\')', desc: 'ATTACH 없이 단일 테이블만 즉시 스캔' }
    ],
    recipes: [
      {
        title: '레시피 1. SQLite 데이터베이스 전체를 DuckDB로 마이그레이션',
        code: `INSTALL sqlite;
LOAD sqlite;

ATTACH 'legacy_app.sqlite' AS sq (TYPE SQLITE, READ_ONLY);

-- SQLite 테이블 목록 확인
SHOW TABLES FROM sq;

-- 분석용 DuckDB 테이블로 고속 복사
CREATE TABLE users_analytics AS SELECT * FROM sq.users;
CREATE TABLE events_analytics AS SELECT * FROM sq.events;`
      },
      {
        title: '레시피 2. 혼합 타입 SQLite 파일 안전하게 읽기',
        code: `SET sqlite_all_varchar = true;

SELECT status, COUNT(*) AS cnt
FROM sqlite_scan('messy_legacy.db', 'records')
GROUP BY ALL;`
      }
    ],
    tips: 'SQLite는 한 컬럼에 숫자와 문자열이 섞여 들어갈 수 있어 타입 변환 에러가 날 때가 있습니다. 이럴 때 SET sqlite_all_varchar = true;를 설정한 뒤 TRY_CAST로 정제하면 안전합니다.',
    related: ['postgres', 'mysql', 'ducklake']
  },

  'excel': {
    slug: 'excel',
    overview: 'excel 확장은 Microsoft Excel(.xlsx) 통합 문서의 시트와 셀 범위를 Python(openpyxl/pandas) 없이 순수 SQL로 직접 읽고 내보낼 수 있는 확장입니다. 사내 보고서, 예산표, 마스터 코드표 등 엑셀 파일을 대용량 Parquet/DB 데이터와 즉시 조인하고 결과를 다시 .xlsx로 출력하는 업무 자동화에 탁월합니다.',
    keyFeatures: [
      'read_xlsx() 테이블 함수로 특정 시트(sheet) 및 셀 범위(range) 직접 쿼리',
      'COPY ... TO \'report.xlsx\' WITH (FORMAT xlsx)로 쿼리 결과를 엑셀 파일로 바로 저장',
      '컬럼 타입 자동 추론 및 헤더(header = true) 인식 지원',
      '여러 엑셀 시트와 CSV/Parquet/DB 테이블을 단일 SQL로 통합 분석'
    ],
    reference: [
      { item: 'read_xlsx(\'file.xlsx\', sheet = \'Sheet1\', header = true)', desc: '지정 시트를 테이블로 읽기' },
      { item: 'read_xlsx(\'file.xlsx\', range = \'A1:F100\')', desc: '특정 셀 범위만 정확히 지정해 읽기' },
      { item: 'COPY (...) TO \'out.xlsx\' WITH (FORMAT xlsx, HEADER true)', desc: 'SQL 결과를 Excel 파일로 내보내기' }
    ],
    recipes: [
      {
        title: '레시피 1. Excel 예산표와 실제 매출 Parquet 조인 후 리포트 생성',
        code: `INSTALL excel;
LOAD excel;

-- 부서별 예산(Excel) vs 실제 매출(Parquet) 실적 달성률 계산
WITH budget AS (
    SELECT dept_code, dept_name, target_krw
    FROM read_xlsx('2026_budget_kr.xlsx', sheet = 'Q4_Target', header = true)
),
actual AS (
    SELECT dept_code, SUM(amount_krw) AS actual_krw
    FROM 'sales_2026_q4.parquet'
    GROUP BY ALL
)
COPY (
    SELECT
        b.dept_name AS 부서명,
        b.target_krw AS 목표금액,
        COALESCE(a.actual_krw, 0) AS 실적금액,
        ROUND(COALESCE(a.actual_krw, 0) * 100.0 / b.target_krw, 1) AS 달성률_pct
    FROM budget b
    LEFT JOIN actual a USING (dept_code)
    ORDER BY 달성률_pct DESC
) TO 'q4_performance_report.xlsx' WITH (FORMAT xlsx, HEADER true);`
      },
      {
        title: '레시피 2. 상단 설명 행이 있는 엑셀에서 특정 셀 범위만 추출',
        code: `SELECT *
FROM read_xlsx('raw_survey.xlsx', sheet = '응답결과', range = 'B4:H500', header = true)
WHERE 응답상태 = '완료';`
      }
    ],
    tips: '엑셀 상단에 병합 셀이나 제목 행이 섞여 있으면 range = \'A4:G100\'처럼 실제 표가 시작되는 셀 범위를 명시하면 깔끔하게 파싱됩니다.',
    related: ['json', 'spatial', 'postgres']
  },

  'json': {
    slug: 'json',
    overview: 'json 확장은 DuckDB의 Primary Core 확장으로, 대용량 NDJSON(.jsonl), 중첩 JSON 배열, 압축된 .json.gz 파일을 초고속 SIMD 벡터화 파서로 스캔합니다. 스키마를 자동으로 추론해 구조체(STRUCT)·리스트(LIST) 컬럼으로 변환하거나, DuckDB 2.0의 VARIANT 타입으로 저장해 유연하게 분석할 수 있습니다.',
    keyFeatures: [
      'read_json_auto()로 중첩 JSON 스키마 및 컬럼 타입 자동 추론',
      'JSONPath 연산자(->, ->>), json_extract_string(), json_transform() 완벽 지원',
      '수 GB급 .jsonl.gz 로그 파일의 멀티스레드 병렬 파싱',
      'DuckDB 2.0 VARIANT 타입 변환으로 스키마가 자주 바뀌는 API 페이로드 고속 처리'
    ],
    reference: [
      { item: 'read_json_auto(\'logs/*.jsonl.gz\')', desc: '압축/분할 JSON 로그 자동 스키마 추론 스캔' },
      { item: 'col->>\'$.user.id\'', desc: 'JSON 객체에서 문자열 값 추출' },
      { item: 'json_structure(col)', desc: 'JSON 컬럼의 내부 스키마 구조 확인' },
      { item: 'to_json(struct_or_row)', desc: '관계형 행이나 STRUCT를 JSON 문자열로 직렬화' }
    ],
    recipes: [
      {
        title: '레시피 1. 대용량 압축 JSONL 앱 로그에서 에러 및 지연시간 분석',
        code: `-- JSON 확장은 자동 로드되지만 명시적으로 로드 가능
LOAD json;

SELECT
    DATE_TRUNC('hour', (event_time)::TIMESTAMP) AS hr,
    payload->>'$.service' AS service,
    COUNT(*) AS req_cnt,
    QUANTILE_CONT((payload->>'$.latency_ms')::DOUBLE, 0.95) AS p95_ms
FROM read_json_auto('logs/2026-12-*.jsonl.gz', ignore_errors = true)
WHERE (payload->>'$.status_code')::INT >= 500
GROUP BY ALL
ORDER BY hr DESC, p95_ms DESC;`
      },
      {
        title: '레시피 2. 중첩 JSON 배열을 UNNEST로 평탄화해 Parquet 변환',
        code: `COPY (
    SELECT
        order_id,
        item.sku AS sku,
        item.qty::INT AS qty,
        item.price::BIGINT AS price
    FROM read_json_auto('orders_nested.json'),
         UNNEST(items) AS t(item)
) TO 'order_items_flat.parquet' (FORMAT PARQUET, COMPRESSION ZSTD);`
      }
    ],
    tips: '로그 파일 중간에 깨진 JSON 줄이 섞여 있을 때는 ignore_errors = true를, 파일마다 필드 구성이 조금씩 다를 때는 union_by_name = true 옵션을 함께 사용하세요.',
    related: ['httpfs', 'excel', 'vortex', 'lance']
  },

  'vortex': {
    slug: 'vortex',
    overview: 'vortex 확장은 차세대 오픈 컬럼 파일 포맷인 Vortex를 DuckDB에서 읽고 쓸 수 있게 해줍니다. Vortex는 Parquet보다 훨씬 빠른 랜덤 액세스(Point Lookup), 경량 인코딩, GPU/벡터화 엔진 친화적인 압축 구조를 제공해 분석과 머신러닝 데이터 로딩을 동시에 가속합니다.',
    keyFeatures: [
      '초고속 컬럼 스캔 및 Parquet 대비 대폭 향상된 랜덤 액세스 성능',
      'COPY ... TO \'file.vortex\' (FORMAT vortex) 한 줄로 기존 데이터 변환',
      '로컬 및 원격 스토리지(httpfs 연동)에서 직접 Vortex 파일 조회',
      'Linux 및 macOS 환경 공식 지원'
    ],
    reference: [
      { item: 'COPY (...) TO \'data.vortex\' (FORMAT vortex)', desc: '테이블 또는 쿼리 결과를 Vortex 파일로 저장' },
      { item: 'SELECT * FROM \'data.vortex\'', desc: 'Vortex 파일 직접 스캔 및 집계' }
    ],
    recipes: [
      {
        title: '레시피 1. Parquet 데이터를 Vortex 포맷으로 변환하고 쿼리 비교',
        code: `INSTALL vortex;
LOAD vortex;

-- 기존 Parquet 데이터를 Vortex 포맷으로 저장
COPY (
    SELECT * FROM 'events_2026.parquet'
) TO 'events_2026.vortex' (FORMAT vortex);

-- Vortex 파일에서 직접 조건부 집계
SELECT event_type, COUNT(*) AS cnt
FROM 'events_2026.vortex'
WHERE user_id BETWEEN 10000 AND 20000
GROUP BY ALL;`
      }
    ],
    tips: '반복적인 선택적 조회(Selective Point Lookup)나 AI 피처 스토어용 읽기 비중이 높은 워크로드에서 Parquet과 Vortex의 스캔 속도 및 파일 크기를 EXPLAIN ANALYZE로 직접 비교해 보세요.',
    related: ['lance', 'json', 'httpfs']
  },

  'lance': {
    slug: 'lance',
    overview: 'lance 확장은 멀티모달 AI/ML 데이터셋(이미지, 오디오, 텍스트, 임베딩)과 벡터 검색에 특화된 오픈 레이크하우스 포맷인 Lance를 DuckDB에서 직접 쿼리할 수 있게 해줍니다. LanceDB나 PyTorch 학습 파이프라인에 저장된 .lance 데이터셋을 별도 변환 없이 SQL로 탐색·필터링할 수 있습니다.',
    keyFeatures: [
      '로컬 및 S3에 저장된 .lance 멀티모달 데이터셋 직접 SQL 스캔',
      '대규모 임베딩 및 바이너리 컬럼이 포함된 테이블에서 메타데이터만 빠르게 탐색',
      'AI/ML 학습 데이터 품질 검증 및 서브셋 추출 파이프라인에 최적화'
    ],
    reference: [
      { item: 'lance_scan(\'path_or_s3_uri\')', desc: 'Lance 포맷 데이터셋을 테이블로 스캔' }
    ],
    recipes: [
      {
        title: '레시피 1. Lance 멀티모달 데이터셋 레이블 분포 검증',
        code: `INSTALL lance;
LOAD lance;

SELECT
    label,
    COUNT(*) AS sample_cnt,
    ROUND(AVG(confidence), 4) AS avg_conf
FROM lance_scan('s3://ml-datasets/korean-ocr-2026.lance')
WHERE confidence >= 0.90
GROUP BY ALL
ORDER BY sample_cnt DESC;`
      }
    ],
    tips: '바이너리(이미지/오디오) 컬럼이 포함된 Lance 데이터셋을 탐색할 때는 SELECT * 대신 메타데이터 컬럼만 명시하면 불필요한 대용량 I/O를 피할 수 있습니다.',
    related: ['vortex', 'vss', 'ai', 'httpfs']
  },

  'ui': {
    slug: 'ui',
    overview: 'ui 확장은 DuckDB CLI에서 단 한 줄의 명령으로 브라우저 기반 로컬 웹 노트북 인터페이스를 실행합니다. 별도의 BI 도구나 DBeaver/DataGrip을 설치하지 않고도 테이블 스키마 탐색, SQL 셀 실행, 결과 정렬·필터링 및 즉석 차트 확인을 로컬 머신에서 쾌적하게 수행할 수 있습니다. (DuckDB 2.0 생태계에서는 차세대 경량 로컬 UI인 dux 프리뷰도 함께 발전하고 있습니다.)',
    keyFeatures: [
      'duckdb -ui 또는 SQL 내부 CALL start_ui();로 로컬 웹 UI 즉시 실행',
      '노트북 스타일의 다중 SQL 셀, 스키마 브라우저, 실행 시간 표시',
      '100% 로컬 실행으로 사내 민감 데이터를 외부 클라우드로 전송하지 않음',
      'GitHub Codespaces 포트 포워딩(4213)과 결합해 브라우저 실습 환경 구성 가능'
    ],
    reference: [
      { item: 'duckdb -ui [db_file.duckdb]', desc: '터미널에서 지정 DB 파일로 로컬 UI 즉시 실행' },
      { item: 'CALL start_ui();', desc: '이미 열린 DuckDB CLI/Python 세션 내부에서 UI 서버 기동' },
      { item: 'CALL stop_ui_server();', desc: '실행 중인 로컬 UI 서버 종료' }
    ],
    recipes: [
      {
        title: '레시피 1. CLI에서 로컬 데이터 파일 분석용 UI 바로 열기',
        code: `# 터미널에서 로컬 DB 파일과 함께 UI 실행
duckdb -ui my_analytics.duckdb

# 또는 DuckDB SQL 프롬프트 내부에서 실행
INSTALL ui;
LOAD ui;
CALL start_ui();`
      }
    ],
    tips: '로컬 UI는 기본적으로 localhost:4213 포트에서 실행됩니다. DuckDB Korea UGC 저장소의 GitHub Codespaces 환경(.devcontainer)에는 4213 포트가 이미 포워딩 설정되어 있어 클라우드에서도 바로 열어볼 수 있습니다.',
    related: ['httpfs', 'excel', 'ducklake']
  },

  'ai': {
    slug: 'ai',
    overview: 'ai 커뮤니티 확장은 SQL 쿼리 내부에서 로컬 LLM 또는 35개 이상의 호스팅 LLM API를 직접 호출해 텍스트 분류, 요약, 구조화 필드 추출, 임베딩 생성을 수행합니다. Python 배치 스크립트를 별도로 짜지 않고도 데이터베이스 테이블의 고객 리뷰, 문의 로그, 문서 데이터를 선언적 SQL로 일괄 가공할 수 있습니다.',
    keyFeatures: [
      'SQL SELECT 절에서 텍스트 분류, 요약, 구조화 JSON 추출, 임베딩 직접 실행',
      '로컬 오픈소스 모델과 주요 클라우드 LLM API 모두 지원',
      'DuckDB의 Parquet/CSV/DB 커넥터와 결합해 엔드투엔드 AI 데이터 파이프라인 구성'
    ],
    reference: [
      { item: 'INSTALL ai FROM community; LOAD ai;', desc: '커뮤니티 확장 저장소에서 ai 확장 설치 및 로드' },
      { item: 'ai_classify(text, labels)', desc: '텍스트를 지정된 카테고리 목록 중 하나로 분류' },
      { item: 'ai_summarize(text)', desc: '긴 문서나 리뷰 텍스트를 핵심 요약문으로 생성' }
    ],
    recipes: [
      {
        title: '레시피 1. 고객 리뷰 감성 분류 및 요약 결과를 Parquet으로 저장',
        code: `INSTALL ai FROM community;
LOAD ai;

COPY (
    SELECT
        review_id,
        product_name,
        ai_classify(comment, ['긍정', '중립', '부정']) AS sentiment,
        ai_summarize(comment) AS short_summary
    FROM 'customer_reviews_kr.parquet'
    LIMIT 100
) TO 'reviews_enriched.parquet' (FORMAT PARQUET);`
      }
    ],
    tips: '외부 LLM API 호출 시 비용과 속도를 통제하려면 먼저 LIMIT 10으로 프롬프트 결과를 검증한 뒤 전체 테이블에 적용하고, 결과는 반드시 별도 테이블이나 Parquet에 캐싱해 중복 호출을 방지하세요.',
    related: ['vss', 'fts', 'lance']
  },

  'airport': {
    slug: 'airport',
    overview: 'airport 커뮤니티 확장은 DuckDB에 Apache Arrow Flight 프로토콜 지원을 추가합니다. 원격 Arrow Flight 서버에 노출된 테이블과 함수를 DuckDB 카탈로그처럼 ATTACH하여 직렬화 오버헤드 없이 초고속 컬럼 스트리밍으로 조회·수정할 수 있습니다.',
    keyFeatures: [
      'gRPC 기반 Apache Arrow Flight 프로토콜을 통한 제로카피 지향 고속 데이터 스트리밍',
      '원격 Flight 서버를 일반 DB처럼 ATTACH하여 로컬 파일과 크로스 조인',
      '마이크로서비스·데이터 플랫폼 간 초고속 데이터 공유 인터페이스 구축'
    ],
    reference: [
      { item: 'INSTALL airport FROM community; LOAD airport;', desc: '커뮤니티 저장소에서 airport 확장 설치' },
      { item: 'ATTACH \'\' AS fl (TYPE AIRPORT, LOCATION \'grpc://...\')', desc: 'Arrow Flight 서버를 카탈로그로 연결' }
    ],
    recipes: [
      {
        title: '레시피 1. 원격 Arrow Flight 서버 연결 및 실시간 지표 조회',
        code: `INSTALL airport FROM community;
LOAD airport;

ATTACH '' AS flight_srv (
    TYPE AIRPORT,
    LOCATION 'grpc://127.0.0.1:8815'
);

SELECT *
FROM flight_srv.public.realtime_orders
WHERE region = 'KR'
LIMIT 50;`
      }
    ],
    tips: '사내 데이터 플랫폼이 Arrow Flight SQL/Flight 엔드포인트를 제공한다면 JDBC/ODBC보다 훨씬 높은 처리량으로 대용량 결과셋을 DuckDB로 스트리밍할 수 있습니다.',
    related: ['httpfs', 'postgres', 'ducklake']
  },

  'aws-azure': {
    slug: 'aws-azure',
    overview: 'aws 및 azure 확장은 클라우드 환경에서 DuckDB를 안전하게 운영하기 위한 인증·스토리지 통합 확장입니다. 하드코딩된 액세스 키 대신 AWS Credential Chain(IAM Role, SSO, ~/.aws/credentials)과 Azure Credential Chain(Managed Identity, Azure CLI)을 자동으로 인식해 S3 및 Azure Blob/ADLS Gen2에 안전하게 접속합니다.',
    keyFeatures: [
      'AWS IAM Role, SSO, 환경변수, 프로파일을 자동 탐지하는 CREDENTIAL_CHAIN 지원',
      'Azure Blob Storage(az://) 및 ADLS Gen2(abfss://) 네이티브 파일시스템 추상화',
      'EC2, AWS Lambda, GitHub Actions OIDC, AKS/VM 등 클라우드 실행 환경과 무설정 연동'
    ],
    reference: [
      { item: 'CREATE SECRET (TYPE S3, PROVIDER CREDENTIAL_CHAIN)', desc: 'AWS SDK 표준 인증 체인으로 S3 자동 인증' },
      { item: 'CREATE SECRET (TYPE AZURE, PROVIDER CREDENTIAL_CHAIN)', desc: 'Azure CLI / Managed Identity 기반 자동 인증' },
      { item: 'SELECT * FROM duckdb_secrets();', desc: '현재 세션에 등록된 시크릿 목록 및 스코프 확인' }
    ],
    recipes: [
      {
        title: '레시피 1. AWS 프로파일 / IAM Role 자동 인증으로 S3 조회',
        code: `INSTALL aws;
LOAD aws;
INSTALL httpfs;
LOAD httpfs;

-- 로컬 AWS SSO 프로파일 또는 EC2/Lambda IAM Role 자동 사용
CREATE SECRET aws_auto (
    TYPE S3,
    PROVIDER CREDENTIAL_CHAIN
);

SELECT COUNT(*) FROM 's3://kr-prod-datalake/events/2026/*.parquet';`
      },
      {
        title: '레시피 2. Azure Blob / ADLS Gen2 자동 인증 조회',
        code: `INSTALL azure;
LOAD azure;

CREATE SECRET az_auto (
    TYPE AZURE,
    PROVIDER CREDENTIAL_CHAIN,
    ACCOUNT_NAME 'krstorageacct'
);

SELECT region, SUM(sales) AS total
FROM 'az://analytics/2026/*.parquet'
GROUP BY ALL;`
      }
    ],
    tips: '코드나 노트북에 비밀 키를 직접 적지 말고 항상 PROVIDER CREDENTIAL_CHAIN을 사용하세요. 특정 AWS 프로파일을 지정해야 할 때는 CHAIN \'config\', PROFILE \'my-profile\' 옵션을 추가하면 됩니다.',
    related: ['httpfs', 'iceberg', 'delta', 'ducklake']
  }
};
