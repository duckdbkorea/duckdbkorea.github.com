-- ============================================================================
-- DuckDB Korea UGC Hands-on Lab 02: Parquet 변환 · Window Function · ASOF JOIN
-- 실행 방법: duckdb < labs/02_parquet_httpfs.sql
-- ============================================================================

-- 1. 대용량 샘플 데이터를 ZSTD 압축 Parquet으로 저장
COPY (
    SELECT
        i AS tx_id,
        ['KRW-BTC', 'KRW-ETH', 'KRW-SOL'][(i % 3) + 1] AS symbol,
        TIMESTAMP '2026-12-01 09:00:00' + INTERVAL (i * 7) SECOND AS trade_time,
        ROUND(100000 + (i * 137) % 50000, 0) AS trade_price,
        (i % 10) + 1 AS qty
    FROM range(1, 50001) t(i)
) TO '/tmp/kr_trades.parquet' (FORMAT PARQUET, COMPRESSION ZSTD);

-- 2. Parquet 메타데이터만 스캔하여 스키마 및 행 수 확인
DESCRIBE SELECT * FROM '/tmp/kr_trades.parquet';
SELECT COUNT(*) AS parquet_rows FROM '/tmp/kr_trades.parquet';

-- 3. Window Function: 종목별 5건 이동 평균가 계산
SELECT
    symbol,
    trade_time,
    trade_price,
    ROUND(AVG(trade_price) OVER (
        PARTITION BY symbol
        ORDER BY trade_time
        ROWS BETWEEN 4 PRECEDING AND CURRENT ROW
    ), 1) AS ma5_price
FROM '/tmp/kr_trades.parquet'
LIMIT 10;

-- 4. ASOF JOIN: 체결 시점 직전의 가장 가까운 호가(Quote) 매칭
CREATE OR REPLACE TEMP TABLE quotes AS
SELECT
    ['KRW-BTC', 'KRW-ETH', 'KRW-SOL'][(i % 3) + 1] AS symbol,
    TIMESTAMP '2026-12-01 09:00:00' + INTERVAL (i * 10) SECOND AS quote_time,
    ROUND(99950 + (i * 131) % 50000, 0) AS best_bid
FROM range(1, 10001) t(i);

SELECT
    t.symbol,
    t.trade_time,
    t.trade_price,
    q.quote_time,
    q.best_bid,
    t.trade_price - q.best_bid AS spread
FROM '/tmp/kr_trades.parquet' t
ASOF JOIN quotes q
  ON t.symbol = q.symbol AND t.trade_time >= q.quote_time
LIMIT 10;
