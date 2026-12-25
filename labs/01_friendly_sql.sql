-- ============================================================================
-- DuckDB Korea UGC Hands-on Lab 01: Friendly SQL 기초
-- 실행 방법: duckdb < labs/01_friendly_sql.sql
-- ============================================================================

-- 1. 실습용 샘플 주문 테이블 생성
CREATE OR REPLACE TABLE orders_kr AS
SELECT
    row_number() OVER () AS order_id,
    ['서울', '부산', '대구', '인천', '대전'][(i % 5) + 1] AS region,
    ['전자제품', '도서', '식품', '패션'][(i % 4) + 1] AS category,
    DATE '2026-01-01' + INTERVAL (i % 365) DAY AS order_date,
    ROUND((15000 + (i * 7919) % 185000), -2) AS amount_krw,
    'internal_token_' || i::VARCHAR AS internal_token
FROM range(1, 10001) t(i);

-- 2. SUMMARIZE로 전체 테이블 통계 즉시 파악
SUMMARIZE orders_kr;

-- 3. FROM-First + EXCLUDE + REPLACE 구문
FROM orders_kr
SELECT * EXCLUDE (internal_token)
         REPLACE (amount_krw / 1000.0 AS amount_thousand_krw)
LIMIT 5;

-- 4. GROUP BY ALL & ORDER BY ALL
SELECT
    region,
    category,
    COUNT(*) AS order_cnt,
    SUM(amount_krw) AS total_sales_krw,
    ROUND(AVG(amount_krw), 0) AS avg_order_krw
FROM orders_kr
GROUP BY ALL
ORDER BY total_sales_krw DESC
LIMIT 10;

-- 5. PIVOT으로 지역별·카테고리별 매출 교차표 생성
PIVOT orders_kr
ON category
USING SUM(amount_krw)
GROUP BY region
ORDER BY region;
