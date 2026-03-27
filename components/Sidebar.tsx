"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useFocusTimer } from "./focus/FocusTimerProvider";
import FocusGuardian from "./focus/FocusGuardian";

const overviewItems = [
  { label: "Dashboard", href: "/" },
  { label: "Routine", href: "/routine" },
];

const pageItems = [
  { label: "Focus", href: "/pomodoro" },
  { label: "Daily Check-in", href: "/checkin" },
  { label: "Weekly Planning", href: "/weekly" },
  { label: "Brain dumping", href: "/braindumping" },
];

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function NavItem({
  href,
  label,
  active,
  rightContent,
}: {
  href: string;
  label: string;
  active: boolean;
  rightContent?: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition ${
        active
          ? "bg-black text-white"
          : "text-neutral-700 hover:bg-neutral-100"
      }`}
    >
      <span>{label}</span>
      {rightContent ? <span className="text-xs">{rightContent}</span> : null}
    </Link>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const { status, secondsLeft } = useFocusTimer();

  const showFocusTime = status === "running" || status === "paused";
  const focusTimeLabel = showFocusTime ? formatTime(secondsLeft) : null;

  return (
    <aside className="flex w-[248px] flex-col border-r border-neutral-200 bg-white px-3 py-5">
      <div className="mb-8 px-2">
        <h1 className="text-2xl font-bold">AI Advisor</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Personal system dashboard
        </p>
      </div>

      <div className="mb-6">
        <div className="mb-3 px-2 text-xs font-semibold uppercase tracking-wide text-neutral-400">
          Overview
        </div>
        <div className="space-y-2">
          {overviewItems.map((item) => (
            <NavItem
              key={item.href}
              href={item.href}
              label={item.label}
              active={pathname === item.href}
            />
          ))}
        </div>
      </div>

      <div>
        <div className="mb-3 px-2 text-xs font-semibold uppercase tracking-wide text-neutral-400">
          Pages
        </div>
        <div className="space-y-2">
          {pageItems.map((item) => (
            <NavItem
              key={item.href}
              href={item.href}
              label={item.label}
              active={pathname === item.href}
              rightContent={
                item.href === "/pomodoro" ? focusTimeLabel : undefined
              }
            />
          ))}
        </div>
      </div>

      <div className="mt-auto space-y-4 px-2">
        <FocusGuardian />

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-800 text-sm font-semibold text-white">
          N
        </div>
      </div>
    </aside>
  );
}