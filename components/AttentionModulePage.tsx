"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Compass,
  Filter,
  Gauge,
  Trash2,
  Zap,
  type LucideIcon,
} from "lucide-react";

type ModuleData = {
  title: string;
  description: string;
  placeholder: string;
  iconKey: "filter" | "zap" | "gauge" | "compass";
};

type Entry = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
};

type Props = {
  moduleKey: string;
  moduleData: ModuleData;
};

const iconMap: Record<ModuleData["iconKey"], LucideIcon> = {
  filter: Filter,
  zap: Zap,
  gauge: Gauge,
  compass: Compass,
};

export default function AttentionModulePage({
  moduleKey,
  moduleData,
}: Props) {
  const Icon = iconMap[moduleData.iconKey];

  const storageKey = useMemo(
    () => `attention-${moduleKey}-entries`,
    [moduleKey]
  );

  const [entries, setEntries] = useState<Entry[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);

    if (!saved) return;

    try {
      setEntries(JSON.parse(saved));
    } catch {
      setEntries([]);
    }
  }, [storageKey]);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(entries));
  }, [entries, storageKey]);

  function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!title.trim() || !content.trim()) return;

    const newEntry: Entry = {
      id: crypto.randomUUID(),
      title: title.trim(),
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };

    setEntries((prev) => [newEntry, ...prev]);
    setTitle("");
    setContent("");
  }

  function handleDelete(id: string) {
    setEntries((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-neutral-200 bg-white p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="rounded-2xl bg-neutral-100 p-3">
              <Icon className="h-6 w-6 text-neutral-700" />
            </div>

            <div>
              <h1 className="text-4xl font-bold text-neutral-900">
                {moduleData.title}
              </h1>
              <p className="mt-2 text-neutral-600">
                {moduleData.description}
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="rounded-xl border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100"
          >
            Back
          </Link>
        </div>
      </div>

      <div className="rounded-3xl border border-neutral-200 bg-white p-8">
        <h2 className="text-2xl font-bold text-neutral-900">新增文章</h2>
        <p className="mt-2 text-sm text-neutral-500">
          在这个模块记录你的想法，之后可以给 AI 做分析。
        </p>

        <form onSubmit={handleSave} className="mt-6 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-700">
              标题
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="输入标题"
              className="w-full rounded-2xl border border-neutral-200 px-4 py-3 outline-none transition focus:border-neutral-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-700">
              内容
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={moduleData.placeholder}
              rows={8}
              className="w-full rounded-2xl border border-neutral-200 px-4 py-3 outline-none transition focus:border-neutral-400"
            />
          </div>

          <button
            type="submit"
            className="rounded-2xl bg-black px-5 py-3 text-sm font-medium text-white transition hover:opacity-90"
          >
            保存文章
          </button>
        </form>
      </div>

      <div className="rounded-3xl border border-neutral-200 bg-white p-8">
        <h2 className="text-2xl font-bold text-neutral-900">已保存文章</h2>

        {entries.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-neutral-200 p-6 text-neutral-500">
            目前还没有记录，先写下第一篇吧。
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="rounded-2xl border border-neutral-200 p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-semibold text-neutral-900">
                      {entry.title}
                    </h3>
                    <p className="mt-1 text-sm text-neutral-500">
                      {new Date(entry.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(entry.id)}
                    className="rounded-xl border border-neutral-200 p-2 text-neutral-600 transition hover:bg-neutral-100"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-4 whitespace-pre-wrap text-neutral-700">
                  {entry.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}