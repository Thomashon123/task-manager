"use client";

import { useEffect, useMemo, useState } from "react";

type RoutinePeriod = "morning" | "work-start" | "afternoon-reset" | "night";

type RoutineItem = {
  id: string;
  title: string;
  description?: string;
  period: RoutinePeriod;
  enabled: boolean;
};

const STORAGE_KEY = "ai-advisor-routines";

const periodLabels: Record<RoutinePeriod, string> = {
  morning: "Morning",
  "work-start": "Work Start",
  "afternoon-reset": "Afternoon Reset",
  night: "Night",
};

function getCurrentPeriod(): RoutinePeriod {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 11) return "morning";
  if (hour >= 11 && hour < 16) return "work-start";
  if (hour >= 16 && hour < 19) return "afternoon-reset";
  return "night";
}

export default function RoutinePage() {
  const [routines, setRoutines] = useState<RoutineItem[]>([]);
  const [mounted, setMounted] = useState(false);
  
  const [isManageMode, setIsManageMode] = useState(false);

  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [period, setPeriod] = useState<RoutinePeriod>("morning");

  const [editingId, setEditingId] = useState<string | null>(null);

  const currentPeriod = useMemo(() => getCurrentPeriod(), []);
  const currentRoutines = routines.filter(
    (item) => item.period === currentPeriod && item.enabled
  );

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        setRoutines(JSON.parse(saved));
      } catch {
        setRoutines([]);
      }
    } else {
      const starterData: RoutineItem[] = [
        {
          id: crypto.randomUUID(),
          title: "Write today’s top focus",
          description: "Define the most important task before starting.",
          period: "morning",
          enabled: true,
        },
        {
          id: crypto.randomUUID(),
          title: "Start focus timer",
          description: "Begin work with a clear first session.",
          period: "work-start",
          enabled: true,
        },
        {
          id: crypto.randomUUID(),
          title: "Brain dump everything in mind",
          description: "Unload mental clutter before resting.",
          period: "night",
          enabled: true,
        },
      ];

      setRoutines(starterData);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(starterData));
    }

    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(routines));
  }, [routines, mounted]);

  function resetForm() {
    setTitle("");
    setDescription("");
    setPeriod("morning");
    setEditingId(null);
  }

  function handleSave() {
    if (!title.trim()) return;

    if (editingId) {
      setRoutines((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                title: title.trim(),
                description: description.trim(),
                period,
              }
            : item
        )
      );
    } else {
      const newItem: RoutineItem = {
        id: crypto.randomUUID(),
        title: title.trim(),
        description: description.trim(),
        period,
        enabled: true,
      };

      setRoutines((prev) => [newItem, ...prev]);
    }

    resetForm();
    setShowForm(false);
  }

  function handleEdit(item: RoutineItem) {
    setEditingId(item.id);
    setTitle(item.title);
    setDescription(item.description || "");
    setPeriod(item.period);
    setShowForm(true);
    setIsManageMode(true);
  }

  function handleDelete(id: string) {
    setRoutines((prev) => prev.filter((item) => item.id !== id));

    if (editingId === id) {
      resetForm();
    }
  }

  function toggleEnabled(id: string) {
    setRoutines((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, enabled: !item.enabled } : item
      )
    );
  }

  const groupedRoutines = {
    morning: routines.filter((item) => item.period === "morning"),
    "work-start": routines.filter((item) => item.period === "work-start"),
    "afternoon-reset": routines.filter((item) => item.period === "afternoon-reset"),
    night: routines.filter((item) => item.period === "night"),
  };

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-neutral-200 bg-white p-8">
        <h1 className="text-3xl font-bold text-neutral-900">Routine</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Build rituals for each part of the day and keep your execution consistent.
        </p>
      </section>

      <section className="rounded-3xl border border-neutral-200 bg-white p-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-neutral-900">
              Current Period Rituals
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              Current period: {periodLabels[currentPeriod]}
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {currentRoutines.length > 0 ? (
            currentRoutines.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4"
              >
                <h3 className="text-lg font-semibold text-neutral-900">
                  {item.title}
                </h3>
                {item.description ? (
                  <p className="mt-1 text-sm text-neutral-600">
                    {item.description}
                  </p>
                ) : null}
              </div>
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-neutral-300 p-6 text-sm text-neutral-500">
              No ritual set for this time period yet.
            </div>
          )}
        </div>
      </section>


      <section className="rounded-3xl border border-neutral-200 bg-white p-8">
        <div className="flex items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold text-neutral-900">All Rituals</h2>

            <div className="flex items-center gap-3">
                <button
                onClick={() => setIsManageMode((prev) => !prev)}
                className="rounded-2xl border border-neutral-300 px-5 py-3 text-sm font-medium text-neutral-700"
                >
                {isManageMode ? "Done" : "Edit"}
                </button>
            </div>
        </div>
          
        <div className="mt-6 space-y-8">
          {(Object.keys(groupedRoutines) as RoutinePeriod[]).map((key) => (
            <div key={key}>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
                {periodLabels[key]}
              </h3>

              <div className="mt-3 grid gap-4 md:grid-cols-2">
                {groupedRoutines[key].length > 0 ? (
                  groupedRoutines[key].map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-neutral-200 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="text-base font-semibold text-neutral-900">
                            {item.title}
                          </h4>
                          {item.description ? (
                            <p className="mt-1 text-sm text-neutral-600">
                              {item.description}
                            </p>
                          ) : null}
                        </div>

                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            item.enabled
                              ? "bg-green-100 text-green-700"
                              : "bg-neutral-100 text-neutral-500"
                          }`}
                        >
                          {item.enabled ? "Active" : "Off"}
                        </span>
                      </div>

                      {isManageMode ? (
                        <div className="mt-4 flex flex-wrap gap-2">
                            <button
                            onClick={() => handleEdit(item)}
                            className="rounded-xl border border-neutral-300 px-3 py-2 text-sm text-neutral-700"
                            >
                            Edit item
                            </button>

                            <button
                            onClick={() => toggleEnabled(item.id)}
                            className="rounded-xl border border-neutral-300 px-3 py-2 text-sm text-neutral-700"
                            >
                            {item.enabled ? "Disable" : "Enable"}
                            </button>

                            <button
                            onClick={() => handleDelete(item.id)}
                            className="rounded-xl border border-red-200 px-3 py-2 text-sm text-red-600"
                            >
                            Delete
                            </button>
                        </div>
                        ) : null}
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-neutral-300 p-4 text-sm text-neutral-500">
                    No rituals in this period yet.
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8">
            {!showForm ? (
                <button
                    onClick={() => {
                    resetForm();
                    setShowForm(true);
                    }}
                    className="rounded-2xl bg-neutral-900 px-5 py-3 text-sm font-medium text-white"
                >
                    Add Ritual
                </button>
                ) : null}
        </div>
      </section>

      {showForm ? (
        <section className="rounded-3xl border border-neutral-200 bg-white p-8">
            <h2 className="text-2xl font-semibold text-neutral-900">
            {editingId ? "Edit Ritual" : "Create Ritual"}
            </h2>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium text-neutral-700">Title</label>
                <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Write tomorrow’s first task"
                className="w-full rounded-2xl border border-neutral-300 px-4 py-3 outline-none focus:border-neutral-500"
                />
            </div>

            <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium text-neutral-700">
                Description
                </label>
                <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional details for this ritual"
                rows={4}
                className="w-full rounded-2xl border border-neutral-300 px-4 py-3 outline-none focus:border-neutral-500"
                />
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-700">Period</label>
                <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as RoutinePeriod)}
                className="w-full rounded-2xl border border-neutral-300 px-4 py-3 outline-none focus:border-neutral-500"
                >
                {Object.entries(periodLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                    {label}
                    </option>
                ))}
                </select>
            </div>
            </div>

            <div className="mt-6 flex gap-3">
            <button
                onClick={handleSave}
                className="rounded-2xl bg-neutral-900 px-5 py-3 text-sm font-medium text-white"
            >
                {editingId ? "Update Ritual" : "Save Ritual"}
            </button>

            <button
                onClick={() => {
                resetForm();
                setShowForm(false);
                }}
                className="rounded-2xl border border-neutral-300 px-5 py-3 text-sm font-medium text-neutral-700"
            >
                Cancel
            </button>
            </div>
        </section>
        ) : null}
    </div>
  );
}