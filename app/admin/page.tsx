"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { isSandbox } from "@/lib/pi-mode";

type WindowStats = { daily: number; weekly: number; monthly: number; total: number };
type SourceKey = "pi_mainnet" | "pi_testnet" | "pi_browser" | "web";
type DayPoint = { date: string; uv: number; pv: number };
type Stats = {
  daily: number;
  weekly: number;
  monthly: number;
  total: number;
  pvToday: number;
  pvTotal: number;
  today: string;
  timezone: string;
  bySource: Record<SourceKey, WindowStats>;
  last14: DayPoint[];
};

type Phase = "checking" | "auth" | "loading" | "ready" | "denied" | "error";

const SOURCE_ORDER: SourceKey[] = ["pi_mainnet", "pi_testnet", "pi_browser", "web"];
const SOURCE_LABEL: Record<SourceKey, string> = {
  pi_mainnet: "Pi 메인넷 (7090)",
  pi_testnet: "Pi 테스트넷 (6815)",
  pi_browser: "Pi Browser 일반",
  web: "일반 웹",
};

function isPiBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  return /PiBrowser/i.test(navigator.userAgent) || /Pi\s?Browser/i.test(navigator.userAgent);
}

function waitForPi(timeoutMs: number): Promise<Window["Pi"] | null> {
  return new Promise((resolve) => {
    const started = Date.now();
    const tick = () => {
      const pi = window.Pi;
      if (pi && typeof pi.init === "function") {
        resolve(pi);
        return;
      }
      if (Date.now() - started >= timeoutMs) {
        resolve(null);
        return;
      }
      setTimeout(tick, 120);
    };
    tick();
  });
}

function fmt(n: number): string {
  return Number.isFinite(n) ? n.toLocaleString("ko-KR") : "0";
}

function mmdd(date: string): string {
  const parts = date.split("-");
  return parts.length === 3 ? `${parts[1]}/${parts[2]}` : date;
}

export default function AdminPage() {
  const [phase, setPhase] = useState<Phase>("checking");
  const [username, setUsername] = useState("");
  const [stats, setStats] = useState<Stats | null>(null);
  const [message, setMessage] = useState("");
  const [passwordLogin, setPasswordLogin] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const loadStats = useCallback(async () => {
    setPhase("loading");
    setMessage("");
    try {
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      if (res.status === 401) {
        setPhase("auth");
        return;
      }
      const data: unknown = await res.json().catch(() => null);
      const record = typeof data === "object" && data !== null ? (data as Record<string, unknown>) : null;
      if (!res.ok || !record || record.ok !== true) {
        setPhase("error");
        setMessage(`통계를 불러오지 못했습니다 (${res.status})`);
        return;
      }
      setStats(record.stats as Stats);
      if (typeof record.username === "string") setUsername(record.username);
      setPhase("ready");
    } catch {
      setPhase("error");
      setMessage("네트워크 오류로 통계를 불러오지 못했습니다.");
    }
  }, []);

  const piAuth = useCallback(async () => {
    setPhase("checking");
    setMessage("");
    const pi = await waitForPi(8000);
    if (!pi || typeof pi.authenticate !== "function") {
      setPhase("auth");
      setMessage("Pi SDK를 찾지 못했습니다. Pi Browser에서 이 주소를 다시 열어 주세요.");
      return;
    }
    try {
      pi.init({ version: "2.0", sandbox: isSandbox(window.location.hostname) });
    } catch {
      /* 이미 초기화된 경우 무시 */
    }
    try {
      const auth = await pi.authenticate(["username"]);
      const accessToken = auth && typeof auth.accessToken === "string" ? auth.accessToken : "";
      if (!accessToken) throw new Error("pi_no_access_token");
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ accessToken }),
      });
      const data: unknown = await res.json().catch(() => null);
      const record = typeof data === "object" && data !== null ? (data as Record<string, unknown>) : null;
      if (res.ok && record && record.master === true) {
        if (typeof record.username === "string") setUsername(record.username);
        await loadStats();
        return;
      }
      if (res.status === 403) {
        setPhase("denied");
        return;
      }
      setPhase("auth");
      setMessage(`Pi 인증 확인 실패 (${record && typeof record.error === "string" ? record.error : res.status})`);
    } catch {
      setPhase("auth");
      setMessage("Pi 인증이 취소되었거나 실패했습니다. 다시 시도해 주세요.");
    }
  }, [loadStats]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/admin/session", { cache: "no-store" });
        const data: unknown = await res.json().catch(() => null);
        const record = typeof data === "object" && data !== null ? (data as Record<string, unknown>) : null;
        if (!cancelled && record && typeof record.passwordLogin === "boolean") {
          setPasswordLogin(record.passwordLogin);
        }
        if (res.ok && record && record.master === true) {
          if (typeof record.username === "string" && !cancelled) setUsername(record.username);
          if (!cancelled) await loadStats();
          return;
        }
      } catch {
        /* 아래에서 다시 시도 */
      }
      if (cancelled) return;
      if (isPiBrowser()) await piAuth();
      else setPhase("auth");
    })();
    return () => {
      cancelled = true;
    };
  }, [loadStats, piAuth]);

  const submitPassword = async () => {
    if (!password || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data: unknown = await res.json().catch(() => null);
      const record = typeof data === "object" && data !== null ? (data as Record<string, unknown>) : null;
      if (res.ok && record && record.master === true) {
        setPassword("");
        setUsername("admin");
        await loadStats();
      } else {
        setMessage(
          `비밀번호가 맞지 않습니다 (${record && typeof record.error === "string" ? record.error : res.status})`,
        );
      }
    } catch {
      setMessage("로그인 요청에 실패했습니다.");
    } finally {
      setBusy(false);
    }
  };

  const sourceSum = useMemo(() => {
    if (!stats) return 0;
    return SOURCE_ORDER.reduce((sum, key) => sum + (stats.bySource[key]?.total ?? 0), 0);
  }, [stats]);

  const maxUv = useMemo(() => {
    if (!stats || !stats.last14.length) return 1;
    return Math.max(1, ...stats.last14.map((d) => d.uv));
  }, [stats]);

  return (
    <div className="grAdmPage">
      <header className="grAdmHead">
        <div>
          <span className="grAdmKicker">GLOBAL ROBOT · MASTER</span>
          <h1>👑 마스터 통계</h1>
          <p className="grAdmSub">
            {username ? `@${username} · ` : ""}
            KST(Asia/Seoul) 기준{stats?.today ? ` · 오늘 ${stats.today}` : ""}
          </p>
        </div>
        <div className="grAdmHeadActs">
          <a className="grAdmGhost" href="/">
            앱으로
          </a>
          {phase === "ready" ? (
            <button type="button" className="grAdmGhost" onClick={() => void loadStats()}>
              ↻ 새로고침
            </button>
          ) : null}
        </div>
      </header>

      {phase === "checking" || phase === "loading" ? (
        <section className="grAdmCard grAdmMsg">
          <span className="grAdmSpin" aria-hidden="true" />
          {phase === "loading" ? "통계를 불러오는 중…" : "마스터 확인 중…"}
        </section>
      ) : null}

      {phase === "denied" ? (
        <section className="grAdmCard grAdmMsg">
          <b>이 Pi 계정은 마스터로 등록되어 있지 않습니다.</b>
          <p>
            Pi Browser에서 <b>@Wylee090705</b> 계정으로 접속한 뒤 다시 열어 주세요.
          </p>
        </section>
      ) : null}

      {phase === "error" ? (
        <section className="grAdmCard grAdmMsg bad">
          <b>{message || "통계를 불러오지 못했습니다."}</b>
          <button type="button" className="grAdmBtn" onClick={() => void loadStats()}>
            다시 시도
          </button>
        </section>
      ) : null}

      {phase === "auth" ? (
        <section className="grAdmCard grAdmLogin">
          <h2>마스터 전용 화면</h2>
          <p>
            Pi Browser에서 <b>@Wylee090705</b> 계정으로 앱을 열면 자동으로 마스터로 인식됩니다.
            <br />
            <b>후원</b> 탭의 <b>👑 마스터 통계</b> 버튼으로도 들어올 수 있습니다.
          </p>
          {message ? <div className="grAdmNote bad">{message}</div> : null}
          {isPiBrowser() ? (
            <button type="button" className="grAdmBtn" onClick={() => void piAuth()}>
              Pi 계정으로 다시 확인
            </button>
          ) : null}
          {passwordLogin ? (
            <div className="grAdmPw">
              <label htmlFor="grAdmPassword">관리자 비밀번호</label>
              <div>
                <input
                  id="grAdmPassword"
                  type="password"
                  value={password}
                  autoComplete="current-password"
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void submitPassword();
                  }}
                />
                <button type="button" className="grAdmBtn" disabled={busy || !password} onClick={() => void submitPassword()}>
                  들어가기
                </button>
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      {phase === "ready" && stats ? (
        <>
          <section className="grAdmStats" aria-label="방문 요약">
            <div className="grAdmStat grAdmStatHero">
              <span>오늘 방문 (UV)</span>
              <b>{fmt(stats.daily)}</b>
              <i>페이지뷰 {fmt(stats.pvToday)}</i>
            </div>
            <div className="grAdmStat">
              <span>최근 7일</span>
              <b>{fmt(stats.weekly)}</b>
              <i>오늘 포함 7일</i>
            </div>
            <div className="grAdmStat">
              <span>최근 30일</span>
              <b>{fmt(stats.monthly)}</b>
              <i>오늘 포함 30일</i>
            </div>
            <div className="grAdmStat">
              <span>총 누적 방문</span>
              <b>{fmt(stats.total)}</b>
              <i>페이지뷰 {fmt(stats.pvTotal)}</i>
            </div>
          </section>

          <section className="grAdmCard" aria-label="유입 경로">
            <h2>유입 경로</h2>
            <p className="grAdmHint">접속한 주소(7090 / 6815)와 Pi Browser 여부로 서버가 판별합니다.</p>
            <div className="grAdmSources">
              {SOURCE_ORDER.map((key) => {
                const s = stats.bySource[key] ?? { daily: 0, weekly: 0, monthly: 0, total: 0 };
                const pct = sourceSum > 0 ? Math.round((s.total / sourceSum) * 100) : 0;
                return (
                  <div key={key} className="grAdmSource">
                    <div className="grAdmSourceTop">
                      <b>{SOURCE_LABEL[key]}</b>
                      <span>
                        {fmt(s.total)}명 · {pct}%
                      </span>
                    </div>
                    <div className="grAdmBar" aria-hidden="true">
                      <i style={{ width: `${pct}%` }} />
                    </div>
                    <div className="grAdmSourceNums">
                      <span>오늘 {fmt(s.daily)}</span>
                      <span>7일 {fmt(s.weekly)}</span>
                      <span>30일 {fmt(s.monthly)}</span>
                      <span>누적 {fmt(s.total)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="grAdmCard" aria-label="최근 14일 추이">
            <h2>최근 14일 추이</h2>
            <p className="grAdmHint">막대 = 일별 고유 방문(UV) · 숫자는 그날 UV</p>
            <div className="grAdmChart" role="img" aria-label="최근 14일 일별 고유 방문 막대 그래프">
              {stats.last14.map((d) => (
                <div key={d.date} className="grAdmCol">
                  <span className="grAdmColVal">{d.uv > 0 ? d.uv : ""}</span>
                  <div className="grAdmColTrack">
                    <i style={{ height: `${Math.round((d.uv / maxUv) * 100)}%` }} />
                  </div>
                  <span className="grAdmColDate">{mmdd(d.date)}</span>
                </div>
              ))}
            </div>
            <div className="grAdmTableWrap">
              <table className="grAdmTable">
                <thead>
                  <tr>
                    <th scope="col">날짜</th>
                    <th scope="col">고유 방문(UV)</th>
                    <th scope="col">페이지뷰</th>
                  </tr>
                </thead>
                <tbody>
                  {[...stats.last14].reverse().map((d) => (
                    <tr key={d.date} className={d.date === stats.today ? "today" : ""}>
                      <td>{d.date}</td>
                      <td>{fmt(d.uv)}</td>
                      <td>{fmt(d.pv)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <p className="grAdmFoot">
            익명 방문자 ID(localStorage) 기준, KST 하루 1회 중복 제거로 고유 방문을 셉니다. 같은 사람이 여러 경로로
            들어오면 경로별로 각각 잡힐 수 있습니다.
          </p>
        </>
      ) : null}
    </div>
  );
}
