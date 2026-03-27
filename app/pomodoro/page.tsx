"use client";

import { useMemo } from "react";
import { useFocusTimer } from "../../components/focus/FocusTimerProvider";

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function formatClock(iso: string) {
  return new Date(iso).toLocaleTimeString("zh-MY", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getModuleLabel(moduleKey: string | null) {
  switch (moduleKey) {
    case "clear-noise":
      return "清除干扰";
    case "reduce-friction":
      return "降低摩擦";
    case "match-energy":
      return "做好匹配";
    case "align-self":
      return "协调内在";
    default:
      return "未分类";
  }
}

export default function PomodoroPage() {
  const {
    task,
    setTask,
    moduleKey,
    setModuleKey,
    durationMinutes,
    setDurationMinutes,
    secondsLeft,
    status,
    sessions,
    startTimer,
    pauseTimer,
    resetTimer,
  } = useFocusTimer();

  const todaySessions = useMemo(() => {
    const now = new Date();

    return sessions.filter((session) => {
      const created = new Date(session.createdAt);

      return (
        created.getFullYear() === now.getFullYear() &&
        created.getMonth() === now.getMonth() &&
        created.getDate() === now.getDate()
      );
    });
  }, [sessions]);

  const todayCount = todaySessions.length;
  const todayMinutes = todaySessions.reduce(
    (sum, session) => sum + session.durationMinutes,
    0
  );

  const todayAverageScore =
    todaySessions.length > 0
      ? (
          todaySessions.reduce((sum, session) => sum + session.focusScore, 0) /
          todaySessions.length
        ).toFixed(1)
      : "0.0";

  return (
    <div className="min-h-screen bg-neutral-100 px-6 py-10 text-neutral-900">
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h1 className="text-4xl font-bold">Pomodoro Focus</h1>
          <p className="mt-2 text-neutral-600">
            用番茄钟记录你的专注轮次，并在结束后给自己一个 1–5 分的专注评分。
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-neutral-500">今日完成番茄钟</p>
            <p className="mt-2 text-3xl font-bold">{todayCount}</p>
          </div>

          <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-neutral-500">今日累计专注时间</p>
            <p className="mt-2 text-3xl font-bold">{todayMinutes} 分钟</p>
          </div>

          <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-neutral-500">今日平均专注评分</p>
            <p className="mt-2 text-3xl font-bold">{todayAverageScore} / 5</p>
          </div>
        </div>

        <div className="rounded-[2rem] border border-neutral-200 bg-white p-8 shadow-sm">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-neutral-700">
                本次任务
              </label>
              <input
                value={task}
                onChange={(e) => setTask(e.target.value)}
                placeholder="例如：整理 dashboard UI"
                className="w-full rounded-2xl border border-neutral-300 px-4 py-3 outline-none transition focus:border-black"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-700">
                专注时长
              </label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full rounded-2xl border border-neutral-300 px-4 py-3 outline-none transition focus:border-black"
              >
                <option value={25}>25 分钟</option>
                <option value={50}>50 分钟</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <label className="mb-2 block text-sm font-medium text-neutral-700">
                所属模块
              </label>
              <select
                value={moduleKey ?? ""}
                onChange={(e) =>
                  setModuleKey((e.target.value || null) as typeof moduleKey)
                }
                className="w-full rounded-2xl border border-neutral-300 px-4 py-3 outline-none transition focus:border-black"
              >
                <option value="">未分类</option>
                <option value="clear-noise">清除干扰</option>
                <option value="reduce-friction">降低摩擦</option>
                <option value="match-energy">做好匹配</option>
                <option value="align-self">协调内在</option>
              </select>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-center">
            <p className="text-sm uppercase tracking-[0.2em] text-neutral-500">
              Focus Timer
            </p>

            <div className="mt-6 text-7xl font-bold tracking-tight md:text-8xl">
              {formatTime(secondsLeft)}
            </div>

            <p className="mt-3 text-neutral-500">
              {status === "running"
                ? "正在专注中"
                : status === "paused"
                ? "已暂停"
                : status === "review"
                ? "等待评分"
                : "准备开始"}
            </p>

            <div className="mt-3 space-y-1 text-center text-sm text-neutral-500">
              <p>{task ? `任务：${task}` : "任务：未填写"}</p>
              <p>模块：{getModuleLabel(moduleKey)}</p>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {status === "running" ? (
                <button
                  onClick={pauseTimer}
                  className="rounded-2xl bg-black px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
                >
                  暂停
                </button>
              ) : (
                <button
                  onClick={startTimer}
                  className="rounded-2xl bg-black px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
                >
                  {status === "paused" ? "继续" : "开始"}
                </button>
              )}

              <button
                onClick={resetTimer}
                className="rounded-2xl border border-neutral-300 bg-white px-6 py-3 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50"
              >
                重置
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-[2rem] border border-neutral-200 bg-white p-8 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-bold">今日记录</h2>
            <p className="text-sm text-neutral-500">{todayCount} 条</p>
          </div>

          {todaySessions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-6 text-neutral-500">
              今天还没有完成任何专注 session。
            </div>
          ) : (
            <div className="space-y-3">
              {todaySessions.map((session) => (
                <div
                  key={session.id}
                  className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4"
                >
                  <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="font-semibold">
                        {formatClock(session.startTime)} - {formatClock(session.endTime)}
                      </p>
                      <p className="text-sm text-neutral-500">
                        {session.durationMinutes} 分钟 · 评分 {session.focusScore}/5
                      </p>
                      <p className="text-sm text-neutral-500">
                        {getModuleLabel(session.moduleKey)}
                        {session.task ? ` · ${session.task}` : ""}
                      </p>
                    </div>

                    <div className="text-sm text-neutral-600">
                      {session.note ? `备注：${session.note}` : "无备注"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}