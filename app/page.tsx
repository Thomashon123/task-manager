"use client";

import { useRouter } from "next/navigation";
import { Filter, Zap, Gauge, Compass } from "lucide-react";

const modules = [
  {
    title: "清除干扰",
    subtitle: "减少残留、杂讯、错频输入",
    href: "/attention/clear-noise",
    icon: Filter,
  },
  {
    title: "降低摩擦",
    subtitle: "减少决策，建立仪式与习惯",
    href: "/attention/reduce-friction",
    icon: Zap,
  },
  {
    title: "做好匹配",
    subtitle: "让任务难度与能量状态匹配",
    href: "/attention/match-energy",
    icon: Gauge,
  },
  {
    title: "协调内在",
    subtitle: "统一身份、本我与长期目标",
    href: "/attention/align-self",
    icon: Compass,
  },
];

export default function HomePage() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-neutral-50 p-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="rounded-3xl border border-neutral-200 bg-white p-8">
          <h1 className="text-4xl font-bold text-neutral-900">Attention System</h1>
          <p className="mt-3 text-neutral-600">
            用四大机制记录自己的状态，累积给未来 AI 做分析。
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {modules.map((item) => {
            const Icon = item.icon;
            return (
            <button
              key={item.title}
              onClick={() => router.push(item.href)}
              className="rounded-3xl border border-neutral-200 bg-white p-8 text-left transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100">
                  <Icon className="h-5 w-5 text-neutral-700" />
                </div>
                <h2 className="text-2xl font-semibold text-neutral-900">{item.title}</h2>
              </div>
              <p className="mt-2 text-sm text-neutral-500">{item.subtitle}</p>
              <p className="mt-4 text-sm text-neutral-600">点击进入记录页面</p>
            </button>
          );
        })}
        </div>
      </div>
    </main>
  );
}