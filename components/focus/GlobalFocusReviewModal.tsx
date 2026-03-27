"use client";

import { useState } from "react";
import { type FocusScore, useFocusTimer } from "./FocusTimerProvider";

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

export default function GlobalFocusReviewModal() {
  const { showReview, task, moduleKey, submitReview, resetTimer } = useFocusTimer();
  const [score, setScore] = useState<FocusScore | null>(null);
  const [note, setNote] = useState("");

  if (!showReview) return null;

  const handleSubmit = () => {
    if (!score) return;
    submitReview(score, note);
    setScore(null);
    setNote("");
  };

  const handleCancel = () => {
    resetTimer();
    setScore(null);
    setNote("");
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-lg rounded-[2rem] bg-white p-8 shadow-2xl">
        <h3 className="text-2xl font-bold">这次专注质量如何？</h3>
        <p className="mt-2 text-neutral-600">
          请为刚刚完成的专注 session 打分。
        </p>

        <div className="mt-4 rounded-2xl bg-neutral-50 p-4 text-sm text-neutral-700">
          <p>{task ? `任务：${task}` : "任务：未填写"}</p>
          <p className="mt-1">模块：{getModuleLabel(moduleKey)}</p>
        </div>

        <div className="mt-6 grid grid-cols-5 gap-3">
          {[1, 2, 3, 4, 5].map((item) => {
            const typed = item as FocusScore;
            const active = score === typed;

            return (
              <button
                key={item}
                onClick={() => setScore(typed)}
                className={`rounded-2xl border px-4 py-4 text-lg font-bold transition ${
                  active
                    ? "border-black bg-black text-white"
                    : "border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-50"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        <div className="mt-6">
          <label className="mb-2 block text-sm font-medium text-neutral-700">
            备注（可选）
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="例如：状态不错 / 被手机打断 / 任务太模糊"
            className="min-h-[110px] w-full rounded-2xl border border-neutral-300 px-4 py-3 outline-none transition focus:border-black"
          />
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={handleCancel}
            className="rounded-2xl border border-neutral-300 px-5 py-3 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50"
          >
            取消
          </button>

          <button
            onClick={handleSubmit}
            disabled={!score}
            className="rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            保存记录
          </button>
        </div>
      </div>
    </div>
  );
}