"use client";

// date 决定 key
// key = checkin:${date}（所有数据都围绕它）

// useEffect([key]) 只负责“读”
// key 变就读，读不到就 reset。

// save() 只负责“写 + 锁”
// setItem → setSaved(true) → setLocked(true)

// edit 只负责“解锁”
// setLocked(false)

// history 只负责“切 date”
// setDate(iso) → 自动触发读取

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type TimeBlock =
  | "06-07" | "07-08" | "08-09" | "09-10" | "10-11" | "11-12"
  | "12-13" | "13-14" | "14-15" | "15-16" | "16-17" | "17-18"
  | "18-19" | "19-20" | "20-21" | "21-22" | "22-23" | "23-24";

type EnergyEntry = {
  block: TimeBlock;
  note: string;
};

const ALL_BLOCKS: TimeBlock[] = [
  "06-07","07-08","08-09","09-10","10-11","11-12",
  "12-13","13-14","14-15","15-16","16-17","17-18",
  "18-19","19-20","20-21","21-22","22-23","23-24",
];


function fmtLabel(b: TimeBlock) {
  const [a, c] = b.split("-");
  const to12h = (h: number) => {
    const normalized = h === 24 ? 0 : h;
    const ap = normalized  >= 12 ? "pm" : "am";
    const hh = normalized  % 12 === 0 ? 12 : normalized  % 12;
    return `${hh}${ap}`;
  };
  return `${to12h(Number(a))}–${to12h(Number(c))}`;
}

function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** 在 ISO 日期上加/减天数，返回新的 ISO 字符串 */
function addDaysISO(iso: string, days: number): string {
  const d = new Date(iso + "T12:00:00");
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function Chip({
  active,
  disabled,
  label,
  onClick,
}: {
  active: boolean;
  disabled?: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={[
        "select-none rounded-full px-3 py-2 text-sm transition border",
        active
          ? "bg-black text-white border-black"
          : "bg-transparent text-black border-black/15 hover:border-black/40",
        disabled ? "opacity-40 cursor-not-allowed hover:border-black/15" : "",
      ].join(" ")}
    >
      {label}
    </button>
  );
}

export default function Page() {

  const router = useRouter();

  const today = useMemo(() => todayISO(), []);
  const yesterday = useMemo(() => addDaysISO(today, -1), [today]);
  const [date, setDate] = useState<string>(yesterday);


  const [debugData, setDebugData] = useState<any>(null);
  const [highEnergy, setHighEnergy] = useState<EnergyEntry[]>([]);
  const [lowEnergy, setLowEnergy] = useState<EnergyEntry[]>([]);
  const [saved, setSaved] = useState(false);
  const [locked, setLocked] = useState(false);
  const [historyDates, setHistoryDates] = useState<string[]>([]);

  const key = useMemo(() => `checkin:${date}`, [date]);

  useEffect(() => {
    const raw = localStorage.getItem(key);
    if (!raw) {
      setDebugData(null);
      setHighEnergy([]);
      setLowEnergy([]);
      setSaved(false);
      setLocked(false);
      return;
    }

    try {
      const parsed = JSON.parse(raw) as {
        highEnergy?: EnergyEntry[];
        lowEnergy?: EnergyEntry[];
      };
      setDebugData(parsed);
      setHighEnergy(parsed.highEnergy || []);
      setLowEnergy(parsed.lowEnergy || []);
      setSaved(true);
      setLocked(true);
    } catch {
      // 如果坏数据，就清掉避免一直报错
      setDebugData(raw);
      setSaved(false);
      setLocked(false);
    }
  }, [key]);

  useEffect(() => {
    const dates: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      if (!k.startsWith("checkin:")) continue;
      const iso = k.slice("checkin:".length);
      if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) dates.push(iso);
    }
    dates.sort((a, b) => (a < b ? 1 : -1));
    const window: string[] = [];
    for (let d = 0; d < 7; d++) window.push(addDaysISO(today, -d));
    const windowSet = new Set(window);
    setHistoryDates(dates.filter((iso) => windowSet.has(iso)));
  }, [today, saved, key]);


  function toggleEntry(
    current: EnergyEntry[],
    setCurrent: (v: EnergyEntry[]) => void,
    b: TimeBlock,
    max: number
  ){
    const exists = current.some((item) => item.block === b);
  
    if (exists) {
      setCurrent(current.filter((item) => item.block !== b));
      return;
    }
  
    if (current.length >= max) return;
  
    setCurrent([...current, { block: b, note: "" }]);
  }

  function updateEntryNote(
    current: EnergyEntry[],
    setCurrent: (v: EnergyEntry[]) => void,
    block: TimeBlock,
    note: string
  ) {
    setCurrent(
      current.map((item) =>
        item.block === block ? { ...item, note } : item
      )
    );
  }

  function save() {
    const payload = { highEnergy, lowEnergy };
    localStorage.setItem(key, JSON.stringify(payload));
    setDebugData(payload);
    setSaved(true);
    setLocked(true);
  }

  function clearToday() {
    localStorage.removeItem(key);
    setHighEnergy([]);
    setLowEnergy([]);
    setDebugData(null);
    setSaved(false);
    setLocked(false);
  }

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="mx-auto max-w-3xl px-5 py-10">
        {/* -------- 页面标题 -------- */}
        <div className="mb-6 flex items-start justify-between">
          <h1 className="text-4xl font-bold text-black">Daily Check-in</h1>

          <button
            onClick={() => router.push("/")}
            className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-black transition hover:bg-neutral-200"
          >
            Back
          </button>
        </div>

        <h2 className="mt-10 text-lg font-semibold">High Energy Windows</h2>
        <p className="mt-2 text-black/60">选出你昨天最容易深度专注的 1–3 个时间段。</p>

        {/* -------- Panel 1: 昨天深度专注窗口 (Deep Focus) -------- */}
        <div className="mt-4 grid grid-cols-6 gap-3 w-full justify-center">
          {ALL_BLOCKS.map((b) => {
            const active = highEnergy.some((item) => item.block === b);
            const disabled = locked || (!active && highEnergy.length >= 3);
            return (
              <Chip
                key={b}
                active={active}
                disabled={disabled}
                label={fmtLabel(b)}
                onClick={() => toggleEntry(highEnergy, setHighEnergy, b, 3)}
              />
            );
          })}
        </div>

        <div className="mt-4 text-sm text-black/70">
          已选 {highEnergy.length} / 3
        </div>
        {highEnergy.length > 0 && (
          <div className="mt-4 space-y-3">
            {highEnergy.map((item) => (
              <div key={item.block} className="rounded-2xl border border-black/10 p-4">
                <div className="mb-2 text-sm font-medium text-black">
                  {fmtLabel(item.block)}
                </div>
                <textarea
                  value={item.note}
                  disabled={locked}
                  onChange={(e) =>
                    updateEntryNote(
                      highEnergy,
                      setHighEnergy,
                      item.block,
                      e.target.value
                    )
                  }
                  placeholder="这个时间段你做了什么？为什么状态好？"
                  className="w-full rounded-xl border border-black/15 px-3 py-2 text-sm outline-none focus:border-black"
                  rows={3}
                />
              </div>
            ))}
          </div>
        )}  

        {/* -------- Panel 2: 昨天低能量窗口 (Low Energy) -------- */}
        <h2 className="mt-10 text-lg font-semibold w-full justify-center">Low Energy Windows</h2>
        <p className="mt-2 text-black/60 text-sm">选出你昨天最疲惫/最容易分心的 1–3 个时间段。</p>

        <div className="mt-4 grid grid-cols-6 gap-3">
        {ALL_BLOCKS.map((b) => {
            const active = lowEnergy.some((item) => item.block === b);
            const disabled = locked || (!active && lowEnergy.length >= 3);
            return (
            <Chip
                key={`low-${b}`}
                active={active}
                disabled={disabled}
                label={fmtLabel(b)}
                onClick={() => toggleEntry(lowEnergy, setLowEnergy, b, 3)}
            />
            );
        })}
        </div>

        <div className="mt-2 text-sm text-black/70">已选 {lowEnergy.length} / 3</div>

        {lowEnergy.length > 0 && (
          <div className="mt-4 space-y-3">
            {lowEnergy.map((item) => (
              <div key={item.block} className="rounded-2xl border border-black/10 p-4">
                <div className="mb-2 text-sm font-medium text-black">
                  {fmtLabel(item.block)}
                </div>
                <textarea
                  value={item.note}
                  disabled={locked}
                  onChange={(e) =>
                    updateEntryNote(
                      lowEnergy,
                      setLowEnergy,
                      item.block,
                      e.target.value
                    )
                  }
                  placeholder="这个时间段你在做什么？为什么状态低？"
                  className="w-full rounded-xl border border-black/15 px-3 py-2 text-sm outline-none focus:border-black"
                  rows={3}
                />
              </div>
            ))}
          </div>
        )}

        {/* -------- 保存按钮 -------- */}
        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={save}
            disabled={(highEnergy.length < 1 && lowEnergy.length < 1) || locked}
            className={[
              "rounded-xl px-4 py-2 font-medium transition",
              (highEnergy.length >= 1 || lowEnergy.length >= 1) && !locked ? "bg-black text-white hover:opacity-90" : "bg-black/20 text-black/50 cursor-not-allowed",
            ].join(" ")}
          >
            Save
          </button>

          {saved && locked && (
            <button
              type="button"
              onClick={() => setLocked(false)}
              className="rounded-xl px-4 py-2 border border-black/20 text-black/80 hover:border-black/50"
            >
              Edit
            </button>
          )}

          {saved && !locked && (
            <button
                type="button"
                onClick={clearToday}
                className="rounded-xl px-4 py-2 border border-black/20 text-black/80 hover:border-black/50"
            >
                Clear today
            </button>
          )}
          {saved ? <span className="text-sm text-black/70">Saved ✔</span> : null}
        </div>

        {/* -------- Panel: History (最近 7 天) -------- */}
        <div className="mt-10 rounded-2xl border border-black/10 bg-black/5 p-5">
          <div className="text-sm text-black/60 mb-3">History (last 7 days)</div>
          {historyDates.length === 0 ? (
            <div className="text-sm text-black/50">暂无记录</div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {historyDates.map((iso) => (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setDate(iso)}
                  className="rounded-xl px-3 py-2 border border-black/20 text-sm hover:border-black/50"
                >
                  {iso}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-10 rounded-2xl border border-yellow-400/50 bg-yellow-50 p-5">
            <div className="text-sm text-yellow-800 mb-2">Debug: localStorage</div>

            <pre className="text-xs text-yellow-900 whitespace-pre-wrap">
                {JSON.stringify(debugData, null, 2)}
            </pre>
        </div>
      </div>
    </div>
  );
}