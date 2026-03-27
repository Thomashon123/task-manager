"use client";

import { useFocusTimer } from "./FocusTimerProvider";

export default function FocusGuardian() {
  const { status, todayCount, todayMinutes } = useFocusTimer();

  const isMeditating = status === "running";

  const imageSrc = isMeditating
    ? "/guardian-meditating.png"
    : "/guardian-normal.png";

  return (
    <div className="flex flex-col items-center">
      <div className="mb-3 flex gap-4 text-center text-sm text-neutral-600">
        <span>Lv. <strong className="text-neutral-900">{todayCount}</strong></span>
        <span><strong className="text-neutral-900">{todayMinutes}</strong> mins</span>
      </div>
      <div className="flex items-end justify-center">
        <img
        src={imageSrc}
        alt="Focus Guardian"
        width={480}
        height={480}
        className="h-auto w-[480px] max-w-full object-contain pixelated"
      />
      </div>
    </div>
  );
}