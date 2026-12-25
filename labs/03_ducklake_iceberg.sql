-- ============================================================================
-- DuckDB Korea UGC Hands-on Lab 03: DuckLake v1.0 타임트래블 & 레이크하우스 기초
-- 실행 방법: duckdb < labs/03_ducklake_iceberg.sql
-- 참고: ducklake 확장 설치를 위해 최초 1회 인터넷 연결이 필요합니다.
-- ============================================================================

INSTALL ducklake;
LOAD ducklake;

-- 1. 로컬 DuckDB 파일 카탈로그 + 로컬 데이터 경로로 DuckLake 생성
ATTACH 'ducklake:/tmp/kr_demo_catalog.ducklake' AS kr_lake (
    DATA_PATH '/tmp/kr_demo_lake_data'
);
USE kr_lake;

-- 2. 스냅샷 v1: 초기 테이블 생성 및 데이터 적재
CREATE OR REPLACE TABLE daily_kpi (
    kpi_date DATE,
    service VARCHAR,
    dau BIGINT
);

INSERT INTO daily_kpi VALUES
    ('2026-12-20', 'web', 42000),
    ('2026-12-20', 'mobile', 88500);

-- 3. 스냅샷 v2: 신규 데이터 추가 및 갱신
INSERT INTO daily_kpi VALUES
    ('2026-12-21', 'web', 45100),
    ('2026-12-21', 'mobile', 93200);

-- 4. 스냅샷 이력 확인
SELECT snapshot_id, snapshot_time FROM ducklake_snapshots('kr_lake');

-- 5. 최신 상태 조회 vs 이전 스냅샷 타임트래블
SELECT 'LATEST' AS mode, COUNT(*) AS rows, SUM(dau) AS total_dau FROM daily_kpi;
