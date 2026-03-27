"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FolderPlus, Plus, FolderOpen } from "lucide-react";
import {
  createProject,
  getProjects,
  type ProjectItem,
} from "@/lib/project-storage";

export default function ProjectPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");

  useEffect(() => {
    setProjects(getProjects());
  }, []);

  function handleAddProject() {
    if (!projectName.trim()) return;

    createProject(projectName.trim(), projectDescription.trim());
    setProjects(getProjects());
    setProjectName("");
    setProjectDescription("");
    setShowAddForm(false);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">Projects</h1>
            <p className="mt-1 text-sm text-neutral-600">
              Manage your projects and store project data for dashboard tracking.
            </p>
          </div>

          <button
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-2xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800"
          >
            <Plus size={18} />
            Add Project
          </button>
        </div>

        {showAddForm && (
          <div className="mt-6 grid gap-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-700">
                Project Name
              </label>
              <input
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="Enter project name"
                className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none ring-0 placeholder:text-neutral-400 focus:border-neutral-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-700">
                Description
              </label>
              <textarea
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                placeholder="Optional description"
                rows={3}
                className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none placeholder:text-neutral-400 focus:border-neutral-500"
              />
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleAddProject}
                className="inline-flex items-center gap-2 rounded-2xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800"
              >
                <FolderPlus size={18} />
                Create Project
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {projects.length === 0 ? (
          <div className="col-span-full rounded-3xl border border-dashed border-neutral-300 bg-white p-10 text-center">
            <p className="text-sm text-neutral-500">
              No projects yet. Create your first project to start adding data.
            </p>
          </div>
        ) : (
          projects.map((project) => (
            <Link
              key={project.id}
              href={`/project/${project.id}`}
              className="group rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-neutral-900">
                    {project.name}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-sm text-neutral-600">
                    {project.description || "No description yet."}
                  </p>
                </div>
                <FolderOpen
                  size={20}
                  className="text-neutral-400 transition group-hover:text-neutral-700"
                />
              </div>

              <div className="mt-5 flex items-center justify-between text-sm text-neutral-500">
                <span>{project.data.length} data item(s)</span>
                <span>Open</span>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}