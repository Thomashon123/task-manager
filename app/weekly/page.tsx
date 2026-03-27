"use client"; // 声明为客户端组件，可使用 Hooks 和事件

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type Weekday = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun"; // 星期枚举

type WeeklyPlan = {
  weekId: string; // 周 ID，如 2026-W10
  title: string; // 周标题（可选）
  goals: string; // 周目标/策略（自由文本）
  top3: [string, string, string]; // 本周最想完成的 3 件事
  days: Record<Weekday, { focus: string; tasks: string }>; // 每日 focus + 任务
  updatedAt: number; // 最后更新时间戳
};

const WEEKDAYS: Weekday[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]; // 固定顺序

function pad2(n: number) {
  return String(n).padStart(2, "0"); // 数字补零到 2 位，如 3 -> "03"
}

/** 返回 ISO 周 ID（YYYY-Www），周一为周起始 */
function getISOWeekId(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7; // 1..7 (Mon..Sun)，周日转为 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum); // 跳到该周周四
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1)); // 当年 1 月 1 日
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7); // 计算周数
  return `${d.getUTCFullYear()}-W${pad2(weekNo)}`; // 返回如 "2026-W10"
}

function addDays(date: Date, days: number) {
  const d = new Date(date); // 复制一份避免修改原对象
  d.setDate(d.getDate() + days); // 加减天数
  return d;
}

function startOfISOWeek(date: Date) {
  const d = new Date(date);
  const day = d.getDay() || 7; // Sun=0 -> 7，统一为周一=1
  return addDays(d, 1 - day); // 回退到周一
}

function makeEmptyPlan(weekId: string): WeeklyPlan {
  const days = WEEKDAYS.reduce((acc, k) => {
    acc[k] = { focus: "", tasks: "" }; // 初始化每天为空
    return acc;
  }, {} as WeeklyPlan["days"]);

  return {
    weekId,
    title: "",
    goals: "",
    top3: ["", "", ""],
    days,
    updatedAt: Date.now(),
  };
}

function storageKey(weekId: string) {
  return `ai_advisor:weekly_plan:${weekId}`; // localStorage 存储键
}

export default function WeeklyPlanningPage() {
  
  const router = useRouter();

  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date()); // 当前选中的周基准日期
  const weekId = useMemo(() => getISOWeekId(anchorDate), [anchorDate]); // 根据 anchorDate 算出周 ID

  const [plan, setPlan] = useState<WeeklyPlan>(() => makeEmptyPlan(weekId)); // 计划数据
  const [saved, setSaved] = useState(true); // 是否已保存
  const [loadedWeekId, setLoadedWeekId] = useState<string | null>(null); // 已加载的周 ID

  // 周切换时从 localStorage 加载
  useEffect(() => {
    const key = storageKey(weekId);
    const raw = localStorage.getItem(key);

    if (!raw) {
      setPlan(makeEmptyPlan(weekId)); // 无数据则用空计划
      setSaved(true);
      setLoadedWeekId(weekId);
      return;
    }

    try {
      const parsed = JSON.parse(raw) as WeeklyPlan;
      if (!parsed?.weekId) throw new Error("invalid"); // 简单校验
      setPlan({
        ...makeEmptyPlan(weekId),
        ...parsed,
        weekId, // 确保 weekId 与当前周一致
      });
      setSaved(true);
      setLoadedWeekId(weekId);
    } catch {
      setPlan(makeEmptyPlan(weekId)); // 解析失败则清空
      setSaved(false);
      setLoadedWeekId(weekId);
    }
  }, [weekId]);

  // 更新计划任意字段，并标记为未保存
  function updatePlan(partial: Partial<WeeklyPlan>) {
    setPlan((p) => {
      const next = { ...p, ...partial, updatedAt: Date.now() };
      return next;
    });
    setSaved(false);
  }

  // 更新 Top 3 某一项
  function updateTop3(idx: 0 | 1 | 2, value: string) {
    setPlan((p) => {
      const nextTop3 = [...p.top3] as WeeklyPlan["top3"];
      nextTop3[idx] = value;
      return { ...p, top3: nextTop3, updatedAt: Date.now() };
    });
    setSaved(false);
  }

  // 更新某一天 focus 或 tasks
  function updateDay(day: Weekday, partial: { focus?: string; tasks?: string }) {
    setPlan((p) => {
      const next = {
        ...p,
        days: {
          ...p.days,
          [day]: { ...p.days[day], ...partial }, // 合并该天的部分更新
        },
        updatedAt: Date.now(),
      };
      return next;
    });
    setSaved(false);
  }

  function save() {
    const key = storageKey(weekId);
    localStorage.setItem(key, JSON.stringify({ ...plan, weekId, updatedAt: Date.now() }));
    setSaved(true);
  }

  function clearThisWeek() {
    const key = storageKey(weekId);
    localStorage.removeItem(key);
    setPlan(makeEmptyPlan(weekId));
    setSaved(true);
  }

  const weekStart = useMemo(() => startOfISOWeek(anchorDate), [anchorDate]); // 该周周一
  const weekRangeLabel = useMemo(() => {
    const end = addDays(weekStart, 6); // 周日
    const fmt = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    return `${fmt(weekStart)} ~ ${fmt(end)}`; // 如 "2026-03-02 ~ 2026-03-08"
  }, [weekStart]);

  return (
    <main style={{ maxWidth: 980, margin: "0 auto", padding: 16 }}>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold text-black">Weekly Planning</h1>

            <div className="mt-2 text-sm text-neutral-600">
              <span className="font-semibold">{weekId}</span> · {weekRangeLabel}
              {loadedWeekId !== weekId ? " · Loading..." : ""}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            onClick={() => router.push("/")}
            className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800"
          >
            Back
          </button>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
          
          <button onClick={() => setAnchorDate((d) => addDays(d, -7))}>← Prev</button> {/* 上一周 */}
          <button onClick={() => setAnchorDate(new Date())}>This Week</button> {/* 回到本周 */}
          <button onClick={() => setAnchorDate((d) => addDays(d, 7))}>Next →</button> {/* 下一周 */}

          <span style={{ width: 12 }} /> {/* 分隔符 */}

          <button onClick={save} disabled={saved} title={saved ? "Already saved" : "Save changes"}>
            {saved ? "Saved ✅" : "Save"}
          </button>
          <button onClick={clearThisWeek} style={{ opacity: 0.85 }} title="Clear only this week">
            Clear this week
          </button>
        </div>
      </header>

      {/* 周标题 + Top 3 两列布局 */}
      <section style={{ marginTop: 16, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 12 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>Week Title (optional)</h2>
          <input
            value={plan.title}
            onChange={(e) => updatePlan({ title: e.target.value })}
            placeholder="e.g. Ship MVP + fix sleep schedule"
            style={{ width: "100%", padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
          />
        </div>

        <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 12 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>Top 3 Outcomes</h2>
          <div style={{ display: "grid", gap: 8 }}>
            {[0, 1, 2].map((i) => (
              <input
                key={i}
                value={plan.top3[i as 0 | 1 | 2]}
                onChange={(e) => updateTop3(i as 0 | 1 | 2, e.target.value)}
                placeholder={`Outcome #${i + 1}`}
                style={{ width: "100%", padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 周目标/策略 */}
      <section style={{ marginTop: 12, border: "1px solid #ddd", borderRadius: 12, padding: 12 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>Weekly Goals / Strategy</h2>
        <textarea
          value={plan.goals}
          onChange={(e) => updatePlan({ goals: e.target.value })}
          placeholder="Write the plan logic: what matters, what to avoid, main constraints, focus window, etc."
          rows={5}
          style={{ width: "100%", padding: 10, borderRadius: 10, border: "1px solid #ddd", resize: "vertical" }}
        />
      </section>

      {/* 每日计划 */}
      <section style={{ marginTop: 12 }}>
        <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>Daily Plan</h2>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
          {WEEKDAYS.map((day, idx) => {
            const date = addDays(weekStart, idx); // 该天对应的日期
            const label = `${day} · ${pad2(date.getMonth() + 1)}/${pad2(date.getDate())}`; // 如 "Mon · 03/02"
            return (
              <div key={day} style={{ border: "1px solid #ddd", borderRadius: 12, padding: 12 }}>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 8 }}>{label}</h3>
                </div>

                <div style={{ display: "grid", gap: 8 }}>
                  <input
                    value={plan.days[day].focus}
                    onChange={(e) => updateDay(day, { focus: e.target.value })}
                    placeholder="Focus (1 sentence)"
                    style={{ width: "100%", padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
                  />
                  <textarea
                    value={plan.days[day].tasks}
                    onChange={(e) => updateDay(day, { tasks: e.target.value })}
                    placeholder={"Tasks (bullets)\n- ...\n- ..."}
                    rows={5}
                    style={{ width: "100%", padding: 10, borderRadius: 10, border: "1px solid #ddd", resize: "vertical" }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <footer style={{ marginTop: 16, opacity: 0.75, fontSize: 12 }}>
        Storage key: <code>{storageKey(weekId)}</code> {/* 调试用：显示当前存储键 */}
      </footer>
    </main>
  );
}
