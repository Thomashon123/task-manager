"use client";

import { useEffect, useMemo, useState } from "react";
import { getProjects, type ProjectItem } from "@/lib/project-storage";

type Task = {
  topic: string;
  description: string;
  status: string;
  stakeholder: string;
  note: string;
};

const initialCurrentTasks: Task[] = [
  {
    topic: "Build dashboard UI",
    description: "Create the dashboard page with current and done task tables",
    status: "In Progress",
    stakeholder: "Thomas",
    note: "Need clean and simple layout",
  },
  {
    topic: "Connect database",
    description: "Plan task storage structure for future backend integration",
    status: "Pending",
    stakeholder: "Developer",
    note: "PostgreSQL / Supabase discussion",
  },
];

const initialDoneTasks: Task[] = [
  {
    topic: "Project setup",
    description: "Initialize Next.js project and basic structure",
    status: "Done",
    stakeholder: "Thomas",
    note: "Completed successfully",
  },
  {
    topic: "GitHub connection",
    description: "Connect local project to GitHub repository",
    status: "Done",
    stakeholder: "Thomas",
    note: "Remote origin added",
  },
];

function getStatusStyle(status: string) {
  const value = status.toLowerCase();

  if (value === "done") return "bg-emerald-100 text-emerald-700";
  if (value === "in progress") return "bg-amber-100 text-amber-700";
  if (value === "pending") return "bg-yellow-100 text-yellow-700";

  return "bg-neutral-100 text-neutral-700";
}

export default function DashboardPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");

  const [currentTasks, setCurrentTasks] = useState<Task[]>(initialCurrentTasks);
  const [doneTasks, setDoneTasks] = useState<Task[]>(initialDoneTasks);

  const [editingCurrent, setEditingCurrent] = useState(false);
  const [editingDone, setEditingDone] = useState(false);

  const [draftCurrentTasks, setDraftCurrentTasks] =
    useState<Task[]>(initialCurrentTasks);
  const [draftDoneTasks, setDraftDoneTasks] = useState<Task[]>(initialDoneTasks);

  const [selectedCurrentRows, setSelectedCurrentRows] = useState<number[]>([]);
  const [selectedDoneRows, setSelectedDoneRows] = useState<number[]>([]);

  useEffect(() => {
    const storedProjects = getProjects();
    setProjects(storedProjects);

    if (storedProjects.length > 0) {
      setSelectedProjectId(storedProjects[0].id);
    }
  }, []);

  const selectedProject = useMemo(() => {
    return projects.find((project) => project.id === selectedProjectId);
  }, [projects, selectedProjectId]);

  function handleTaskChange(
    section: "current" | "done",
    index: number,
    field: keyof Task,
    value: string
  ) {
    if (section === "current") {
      const updated = [...draftCurrentTasks];
      updated[index] = { ...updated[index], [field]: value };
      setDraftCurrentTasks(updated);
    } else {
      const updated = [...draftDoneTasks];
      updated[index] = { ...updated[index], [field]: value };
      setDraftDoneTasks(updated);
    }
  }

  function handleEditCurrent() {
    setDraftCurrentTasks(currentTasks);
    setSelectedCurrentRows([]);
    setEditingCurrent(true);
  }

  function handleEditDone() {
    setDraftDoneTasks(doneTasks);
    setSelectedDoneRows([]);
    setEditingDone(true);
  }

  function handleSaveCurrent() {
    setCurrentTasks(draftCurrentTasks);
    setSelectedCurrentRows([]);
    setEditingCurrent(false);
  }

  function handleSaveDone() {
    setDoneTasks(draftDoneTasks);
    setSelectedDoneRows([]);
    setEditingDone(false);
  }

  function handleCancelCurrent() {
    setDraftCurrentTasks(currentTasks);
    setSelectedCurrentRows([]);
    setEditingCurrent(false);
  }

  function handleCancelDone() {
    setDraftDoneTasks(doneTasks);
    setSelectedDoneRows([]);
    setEditingDone(false);
  }

  function toggleRowSelection(section: "current" | "done", index: number) {
    if (section === "current") {
      setSelectedCurrentRows((prev) =>
        prev.includes(index)
          ? prev.filter((item) => item !== index)
          : [...prev, index]
      );
    } else {
      setSelectedDoneRows((prev) =>
        prev.includes(index)
          ? prev.filter((item) => item !== index)
          : [...prev, index]
      );
    }
  }

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-neutral-900">
              Dashboard
            </h1>
            <p className="mt-1 text-sm text-neutral-500">
              {selectedProject
                ? `Viewing project: ${selectedProject.name}`
                : "Select a project to view related data."}
            </p>
          </div>

          <div className="w-full md:w-[320px]">
            <label className="mb-2 block text-sm font-medium text-neutral-700">
              Select Project
            </label>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-700 outline-none focus:border-neutral-500"
            >
              {projects.length === 0 ? (
                <option value="">No project available</option>
              ) : (
                projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-neutral-900">
              Current Task
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              Tasks that are currently active or in progress.
            </p>
          </div>

          <div className="flex gap-2">
            {!editingCurrent ? (
              <button
                onClick={handleEditCurrent}
                className="rounded-xl border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100"
              >
                Edit
              </button>
            ) : (
              <>
                <button
                  onClick={handleCancelCurrent}
                  className="rounded-xl border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveCurrent}
                  className="rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
                >
                  Save
                </button>
              </>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                {editingCurrent && (
                  <th className="w-14 px-4 py-3 text-sm font-semibold text-neutral-700">
                    Edit
                  </th>
                )}
                <th className="px-4 py-3 text-sm font-semibold text-neutral-700">
                  Topic
                </th>
                <th className="px-4 py-3 text-sm font-semibold text-neutral-700">
                  Description
                </th>
                <th className="px-4 py-3 text-sm font-semibold text-neutral-700">
                  Status
                </th>
                <th className="px-4 py-3 text-sm font-semibold text-neutral-700">
                  Stakeholder
                </th>
                <th className="px-4 py-3 text-sm font-semibold text-neutral-700">
                  Note
                </th>
              </tr>
            </thead>
            <tbody>
              {(editingCurrent ? draftCurrentTasks : currentTasks).map(
                (task, index) => {
                  const rowEditable = selectedCurrentRows.includes(index);

                  return (
                    <tr
                      key={index}
                      className="border-b border-neutral-100 last:border-b-0"
                    >
                      {editingCurrent && (
                        <td className="px-4 py-4 align-top">
                          <input
                            type="checkbox"
                            checked={rowEditable}
                            onChange={() =>
                              toggleRowSelection("current", index)
                            }
                            className="h-4 w-4 rounded border-neutral-300"
                          />
                        </td>
                      )}

                      <td className="px-4 py-4 text-sm text-neutral-800 align-top">
                        {editingCurrent && rowEditable ? (
                          <input
                            value={task.topic}
                            onChange={(e) =>
                              handleTaskChange(
                                "current",
                                index,
                                "topic",
                                e.target.value
                              )
                            }
                            className="w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none focus:border-neutral-500"
                          />
                        ) : (
                          task.topic
                        )}
                      </td>

                      <td className="px-4 py-4 text-sm text-neutral-600 align-top">
                        {editingCurrent && rowEditable ? (
                          <textarea
                            value={task.description}
                            onChange={(e) =>
                              handleTaskChange(
                                "current",
                                index,
                                "description",
                                e.target.value
                              )
                            }
                            className="min-h-[80px] w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none focus:border-neutral-500"
                          />
                        ) : (
                          task.description
                        )}
                      </td>

                      <td className="px-4 py-4 text-sm align-top">
                        {editingCurrent && rowEditable ? (
                          <select
                            value={task.status}
                            onChange={(e) =>
                              handleTaskChange(
                                "current",
                                index,
                                "status",
                                e.target.value
                              )
                            }
                            className="w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none focus:border-neutral-500"
                          >
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Done">Done</option>
                          </select>
                        ) : (
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(
                              task.status
                            )}`}
                          >
                            {task.status}
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-4 text-sm text-neutral-600 align-top">
                        {editingCurrent && rowEditable ? (
                          <input
                            value={task.stakeholder}
                            onChange={(e) =>
                              handleTaskChange(
                                "current",
                                index,
                                "stakeholder",
                                e.target.value
                              )
                            }
                            className="w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none focus:border-neutral-500"
                          />
                        ) : (
                          task.stakeholder
                        )}
                      </td>

                      <td className="px-4 py-4 text-sm text-neutral-600 align-top">
                        {editingCurrent && rowEditable ? (
                          <textarea
                            value={task.note}
                            onChange={(e) =>
                              handleTaskChange(
                                "current",
                                index,
                                "note",
                                e.target.value
                              )
                            }
                            className="min-h-[80px] w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none focus:border-neutral-500"
                          />
                        ) : (
                          task.note
                        )}
                      </td>
                    </tr>
                  );
                }
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-neutral-900">
              Done Task
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              Tasks that have already been completed.
            </p>
          </div>

          <div className="flex gap-2">
            {!editingDone ? (
              <button
                onClick={handleEditDone}
                className="rounded-xl border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100"
              >
                Edit
              </button>
            ) : (
              <>
                <button
                  onClick={handleCancelDone}
                  className="rounded-xl border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveDone}
                  className="rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
                >
                  Save
                </button>
              </>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                {editingDone && (
                  <th className="w-14 px-4 py-3 text-sm font-semibold text-neutral-700">
                    Edit
                  </th>
                )}
                <th className="px-4 py-3 text-sm font-semibold text-neutral-700">
                  Topic
                </th>
                <th className="px-4 py-3 text-sm font-semibold text-neutral-700">
                  Description
                </th>
                <th className="px-4 py-3 text-sm font-semibold text-neutral-700">
                  Status
                </th>
                <th className="px-4 py-3 text-sm font-semibold text-neutral-700">
                  Stakeholder
                </th>
                <th className="px-4 py-3 text-sm font-semibold text-neutral-700">
                  Note
                </th>
              </tr>
            </thead>
            <tbody>
              {(editingDone ? draftDoneTasks : doneTasks).map((task, index) => {
                const rowEditable = selectedDoneRows.includes(index);

                return (
                  <tr
                    key={index}
                    className="border-b border-neutral-100 last:border-b-0"
                  >
                    {editingDone && (
                      <td className="px-4 py-4 align-top">
                        <input
                          type="checkbox"
                          checked={rowEditable}
                          onChange={() => toggleRowSelection("done", index)}
                          className="h-4 w-4 rounded border-neutral-300"
                        />
                      </td>
                    )}

                    <td className="px-4 py-4 text-sm text-neutral-800 align-top">
                      {editingDone && rowEditable ? (
                        <input
                          value={task.topic}
                          onChange={(e) =>
                            handleTaskChange(
                              "done",
                              index,
                              "topic",
                              e.target.value
                            )
                          }
                          className="w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none focus:border-neutral-500"
                        />
                      ) : (
                        task.topic
                      )}
                    </td>

                    <td className="px-4 py-4 text-sm text-neutral-600 align-top">
                      {editingDone && rowEditable ? (
                        <textarea
                          value={task.description}
                          onChange={(e) =>
                            handleTaskChange(
                              "done",
                              index,
                              "description",
                              e.target.value
                            )
                          }
                          className="min-h-[80px] w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none focus:border-neutral-500"
                        />
                      ) : (
                        task.description
                      )}
                    </td>

                    <td className="px-4 py-4 text-sm align-top">
                      {editingDone && rowEditable ? (
                        <select
                          value={task.status}
                          onChange={(e) =>
                            handleTaskChange(
                              "done",
                              index,
                              "status",
                              e.target.value
                            )
                          }
                          className="w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none focus:border-neutral-500"
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Done">Done</option>
                        </select>
                      ) : (
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(
                            task.status
                          )}`}
                        >
                          {task.status}
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4 text-sm text-neutral-600 align-top">
                      {editingDone && rowEditable ? (
                        <input
                          value={task.stakeholder}
                          onChange={(e) =>
                            handleTaskChange(
                              "done",
                              index,
                              "stakeholder",
                              e.target.value
                            )
                          }
                          className="w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none focus:border-neutral-500"
                        />
                      ) : (
                        task.stakeholder
                      )}
                    </td>

                    <td className="px-4 py-4 text-sm text-neutral-600 align-top">
                      {editingDone && rowEditable ? (
                        <textarea
                          value={task.note}
                          onChange={(e) =>
                            handleTaskChange(
                              "done",
                              index,
                              "note",
                              e.target.value
                            )
                          }
                          className="min-h-[80px] w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none focus:border-neutral-500"
                        />
                      ) : (
                        task.note
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}