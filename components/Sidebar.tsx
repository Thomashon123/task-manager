"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const overviewItems = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Projects", href: "/project" },
];

function navActive(pathname: string, href: string) {
  if (href === "/dashboard") {
    return pathname === "/dashboard" || pathname === "/";
  }
  if (pathname === href) return true;
  return pathname.startsWith(`${href}/`);
}

function NavItem({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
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
    </Link>
  );
}

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-[248px] flex-col border-r border-neutral-200 bg-white px-3 py-5">
      <div className="mb-8 px-2">
        <h1 className="text-2xl font-bold">Task Manager</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Simple task manager dashboard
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
              active={navActive(pathname, item.href)}
            />
          ))}
        </div>
      </div>

      <div className="mt-auto px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-800 text-sm font-semibold text-white">
          N
        </div>
      </div>
    </aside>
  );
}
