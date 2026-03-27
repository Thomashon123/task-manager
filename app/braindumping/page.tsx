"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "braindumping-night-shutdown";

type BrainDumpData = {
  todayDone: string;
  unloadSpace: string;
  tomorrowTodo: string;
  restClosing: string;
};

const defaultData: BrainDumpData = {
  todayDone: "",
  unloadSpace: "",
  tomorrowTodo: "",
  restClosing: "",
};

export default function BraindumpingPage() {
  const [form, setForm] = useState<BrainDumpData>(defaultData);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        setForm({
          todayDone: parsed.todayDone || "",
          unloadSpace: parsed.unloadSpace || "",
          tomorrowTodo: parsed.tomorrowTodo || "",
          restClosing: parsed.restClosing || "",
        });
      } catch (error) {
        console.error("Failed to parse braindumping data:", error);
      }
    }
  }, []);

  function handleChange(
    field: keyof BrainDumpData,
    value: string
  ) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
    setSaved(false);
  }

  function handleSave() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 2000);
  }

  function handleClear() {
    setForm(defaultData);
    localStorage.removeItem(STORAGE_KEY);
    setSaved(false);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-3xl border border-neutral-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-neutral-500">
          Night Shutdown
        </p>
        <h1 className="mt-2 text-4xl font-bold text-neutral-900">
          Braindumping
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-neutral-600">
          在一天结束前，把事情收进系统，而不是继续留在脑里。先总结今天，
          再卸载杂讯，最后给明天留下一条清晰的路。
        </p>
      </div>

      <div className="grid gap-6">
        <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
          <label className="block">
            <h2 className="text-xl font-semibold text-neutral-900">
              今日完成的事
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              记录今天实际完成了什么，不需要完美，只要诚实。
            </p>
            <textarea
              value={form.todayDone}
              onChange={(e) => handleChange("todayDone", e.target.value)}
              placeholder="例如：完成了 Daily Check-in 调整、修了 time label bug、整理了明天要改的部分……"
              className="mt-4 min-h-[140px] w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-800 outline-none transition focus:border-neutral-400 focus:bg-white"
            />
          </label>
        </section>

        <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
          <label className="block">
            <h2 className="text-xl font-semibold text-neutral-900">
              卸载空间
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              把脑袋里还在转的东西全部倒出来，杂念、焦虑、提醒、想法都可以写。
            </p>
            <textarea
              value={form.unloadSpace}
              onChange={(e) => handleChange("unloadSpace", e.target.value)}
              placeholder="例如：我还担心 database 的设计、怕自己明天效率不好、突然想到可以加一个睡前评分功能……"
              className="mt-4 min-h-[180px] w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-800 outline-none transition focus:border-neutral-400 focus:bg-white"
            />
          </label>
        </section>

        <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
          <label className="block">
            <h2 className="text-xl font-semibold text-neutral-900">
              明日待办
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              留下明天最重要的事，让明天的你一开机就知道要做什么。
            </p>
            <textarea
              value={form.tomorrowTodo}
              onChange={(e) => handleChange("tomorrowTodo", e.target.value)}
              placeholder="例如：1. 完成 check-in save 逻辑 2. 学 PostgreSQL 基础 3. 整理晚间关机页面 UI……"
              className="mt-4 min-h-[140px] w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-800 outline-none transition focus:border-neutral-400 focus:bg-white"
            />
          </label>
        </section>

        <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
          <label className="block">
            <h2 className="text-xl font-semibold text-neutral-900">
              休息结语
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              给今天一个收尾，用一句话告诉自己，现在可以休息了。
            </p>
            <textarea
              value={form.restClosing}
              onChange={(e) => handleChange("restClosing", e.target.value)}
              placeholder="例如：今天已经够了，剩下的留给明天。现在我要安心休息。"
              className="mt-4 min-h-[100px] w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-800 outline-none transition focus:border-neutral-400 focus:bg-white"
            />
          </label>
        </section>
      </div>

      <div className="flex flex-wrap items-center gap-3 pb-6">
        <button
          onClick={handleSave}
          className="rounded-2xl bg-neutral-900 px-5 py-3 text-sm font-medium text-white transition hover:opacity-90"
        >
          Save shutdown note
        </button>

        <button
          onClick={handleClear}
          className="rounded-2xl border border-neutral-300 bg-white px-5 py-3 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50"
        >
          Clear
        </button>

        {saved && (
          <p className="text-sm font-medium text-green-600">
            已保存到 localStorage
          </p>
        )}
      </div>
    </div>
  );
}