-- =============================================================================
-- Global Robot Hub — 일일 방문 통계 (gr_ 접두어 새 테이블/함수만 추가)
-- File: supabase/gr_visits.sql
-- =============================================================================
-- 프로젝트: dblfdsxkedudptgisaid (운명과 타로·햄찌팡과 같은 Supabase 프로젝트)
--   * 기존 테이블(visit_logs, visit_source_logs, profiles …)은 전혀 건드리지 않는다.
--   * 이 파일은 추가 전용이며 여러 번 실행해도 안전하다(idempotent).
--
-- 구성:
--   1) public.gr_visit_logs   — (KST 날짜, 익명 visitor_id) 당 1행. 하루 고유 방문(UV)의 원천.
--   2) public.gr_daily_stats  — 날짜별 페이지뷰(PV) 누적.
--   3) public.gr_track_visit  — POST /api/visit 이 부르는 기록 함수(UV 중복 제거 + PV +1).
--   4) public.gr_get_stats    — GET /api/admin/stats 가 부르는 집계 함수(일/7일/30일/누적,
--                               유입 구분별, 최근 14일 추이).
--   RLS: 두 테이블 모두 RLS 켜고 anon/authenticated 권한 회수. service_role 전용.
--   함수: PUBLIC/anon/authenticated 에서 EXECUTE 회수, service_role 에만 허용.
--
-- 유입 구분(source):
--   pi_mainnet = Pi 메인넷(7090) 주소 (global-robot-hub-pi.vercel.app · globalrobothub7090.pinet.com)
--   pi_testnet = Pi 테스트넷(6815) 주소 (global-robot-app.vercel.app · globalrobothub6815.pinet.com)
--   pi_browser = 위 주소 밖을 Pi Browser에서 연 경우
--   web        = 일반 웹 브라우저
-- =============================================================================

BEGIN;

-- 1) 일일 고유 방문 원천 --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gr_visit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  visit_date date NOT NULL,
  visitor_id text NOT NULL,
  source text NOT NULL
);

ALTER TABLE public.gr_visit_logs
  DROP CONSTRAINT IF EXISTS gr_visit_logs_source_check;
ALTER TABLE public.gr_visit_logs
  ADD CONSTRAINT gr_visit_logs_source_check
  CHECK (source IN ('pi_mainnet', 'pi_testnet', 'pi_browser', 'web'));

CREATE UNIQUE INDEX IF NOT EXISTS gr_visit_logs_date_visitor
  ON public.gr_visit_logs (visit_date, visitor_id);
CREATE INDEX IF NOT EXISTS gr_visit_logs_source_date
  ON public.gr_visit_logs (source, visit_date);

-- 2) 날짜별 페이지뷰 ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gr_daily_stats (
  stat_date date PRIMARY KEY,
  page_views integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3) RLS · 권한 -----------------------------------------------------------------
ALTER TABLE public.gr_visit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gr_daily_stats ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.gr_visit_logs FROM PUBLIC;
REVOKE ALL ON public.gr_visit_logs FROM anon, authenticated;
GRANT SELECT, INSERT ON public.gr_visit_logs TO service_role;

REVOKE ALL ON public.gr_daily_stats FROM PUBLIC;
REVOKE ALL ON public.gr_daily_stats FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.gr_daily_stats TO service_role;

-- 4) 방문 기록 함수 --------------------------------------------------------------
--    같은 (visit_date, visitor_id)는 1행만 남기고(UV), 매 호출마다 PV +1.
CREATE OR REPLACE FUNCTION public.gr_track_visit(
  p_visit_date date,
  p_visitor_id text,
  p_source text
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id text := trim(coalesce(p_visitor_id, ''));
  v_counted boolean := false;
  v_pv integer;
BEGIN
  IF p_visit_date IS NULL THEN
    RAISE EXCEPTION 'visit_date is required';
  END IF;
  IF v_id = '' OR length(v_id) > 100 THEN
    RAISE EXCEPTION 'invalid visitor_id';
  END IF;
  IF p_source IS NULL OR p_source NOT IN ('pi_mainnet', 'pi_testnet', 'pi_browser', 'web') THEN
    RAISE EXCEPTION 'invalid source';
  END IF;

  INSERT INTO public.gr_visit_logs (visit_date, visitor_id, source)
  VALUES (p_visit_date, v_id, p_source)
  ON CONFLICT (visit_date, visitor_id) DO NOTHING;
  v_counted := FOUND;

  INSERT INTO public.gr_daily_stats (stat_date, page_views)
  VALUES (p_visit_date, 1)
  ON CONFLICT (stat_date) DO UPDATE
    SET page_views = public.gr_daily_stats.page_views + 1,
        updated_at = now()
  RETURNING page_views INTO v_pv;

  RETURN json_build_object('counted', v_counted, 'page_views', v_pv);
END;
$$;

REVOKE ALL ON FUNCTION public.gr_track_visit(date, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.gr_track_visit(date, text, text) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.gr_track_visit(date, text, text) TO service_role;

-- 5) 통계 집계 함수 --------------------------------------------------------------
--    daily/weekly(최근 7일)/monthly(최근 30일)/total 은 고유 방문자(UV).
--    bySource: 유입 구분별 고유 방문자(일/7일/30일/누적)
--    last14: 오늘 포함 최근 14일 [{date, uv, pv}] (방문 없는 날은 0)
--    pv_today / pv_total: 페이지뷰
CREATE OR REPLACE FUNCTION public.gr_get_stats(p_today date DEFAULT NULL)
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  t date := COALESCE(p_today, (timezone('Asia/Seoul', now()))::date);
  w7 date := t - 6;
  d30 date := t - 29;
  d14 date := t - 13;
  v_result json;
BEGIN
  WITH logs AS (
    SELECT visitor_id, source, visit_date
    FROM public.gr_visit_logs
    WHERE visit_date <= t
  ),
  per_visitor AS (
    SELECT
      visitor_id,
      bool_or(visit_date = t) AS seen_today,
      bool_or(visit_date >= w7) AS seen_week,
      bool_or(visit_date >= d30) AS seen_month
    FROM logs
    GROUP BY visitor_id
  ),
  totals AS (
    SELECT
      count(*) FILTER (WHERE seen_today) AS daily,
      count(*) FILTER (WHERE seen_week) AS weekly,
      count(*) FILTER (WHERE seen_month) AS monthly,
      count(*) AS total
    FROM per_visitor
  ),
  by_src AS (
    SELECT
      source,
      count(DISTINCT visitor_id) FILTER (WHERE visit_date = t) AS daily,
      count(DISTINCT visitor_id) FILTER (WHERE visit_date >= w7 AND visit_date <= t) AS weekly,
      count(DISTINCT visitor_id) FILTER (WHERE visit_date >= d30 AND visit_date <= t) AS monthly,
      count(DISTINCT visitor_id) AS total
    FROM logs
    GROUP BY source
  ),
  days AS (
    SELECT gs::date AS d
    FROM generate_series(d14, t, interval '1 day') AS gs
  ),
  daily_uv AS (
    SELECT visit_date, count(DISTINCT visitor_id) AS uv
    FROM logs
    WHERE visit_date >= d14
    GROUP BY visit_date
  ),
  series AS (
    SELECT
      to_char(days.d, 'YYYY-MM-DD') AS date,
      COALESCE(u.uv, 0) AS uv,
      COALESCE(pv.page_views, 0) AS pv
    FROM days
    LEFT JOIN daily_uv u ON u.visit_date = days.d
    LEFT JOIN public.gr_daily_stats pv ON pv.stat_date = days.d
  )
  SELECT json_build_object(
    'daily', (SELECT daily FROM totals),
    'weekly', (SELECT weekly FROM totals),
    'monthly', (SELECT monthly FROM totals),
    'total', (SELECT total FROM totals),
    'today', to_char(t, 'YYYY-MM-DD'),
    'timezone', 'Asia/Seoul',
    'pv_today', COALESCE((SELECT page_views FROM public.gr_daily_stats WHERE stat_date = t), 0),
    'pv_total', COALESCE((SELECT sum(page_views) FROM public.gr_daily_stats WHERE stat_date <= t), 0),
    'bySource', COALESCE((
      SELECT json_object_agg(
        source,
        json_build_object('daily', daily, 'weekly', weekly, 'monthly', monthly, 'total', total)
      )
      FROM by_src
    ), '{}'::json),
    'last14', COALESCE((
      SELECT json_agg(json_build_object('date', date, 'uv', uv, 'pv', pv) ORDER BY date)
      FROM series
    ), '[]'::json)
  )
  INTO v_result;

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.gr_get_stats(date) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.gr_get_stats(date) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.gr_get_stats(date) TO service_role;

COMMIT;

-- Make PostgREST pick the new tables/functions up immediately.
NOTIFY pgrst, 'reload schema';

-- =============================================================================
-- 확인용 (실행 후)
-- =============================================================================
-- select relname, relrowsecurity from pg_class
--  where relnamespace = 'public'::regnamespace and relname like 'gr_%';
-- select grantee, privilege_type from information_schema.role_table_grants
--  where table_schema = 'public' and table_name in ('gr_visit_logs', 'gr_daily_stats')
--    and grantee in ('anon', 'authenticated', 'service_role');
-- select public.gr_get_stats(current_date);
