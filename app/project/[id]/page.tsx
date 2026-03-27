"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  addProjectData,
  getProjectById,
  type ProjectItem,
} from "@/lib/project-storage";
import { FileText, Upload, PlusCircle } from "lucide-react";

export default function ProjectDetailPage() {
  const params = useParams();
  const projectId = params.id as string;

  const [project, setProject] = useState<ProjectItem | undefined>(undefined);
  const [manualTitle, setManualTitle] = useState("");
  const [manualContent, setManualContent] = useState("");

  const projectDataCount = useMemo(() => project?.data.length ?? 0, [project]);

  function refreshProject() {
    const found = getProjectById(projectId);
    setProject(found);
  }

  useEffect(() => {
    refreshProject();
  }, [projectId]);

  function handleManualAdd() {
    if (!manualTitle.trim() || !manualContent.trim()) return;

    addProjectData(projectId, {
      type: "manual",
      title: manualTitle.trim(),
      content: manualContent.trim(),
    });

    setManualTitle("");
    setManualContent("");
    refreshProject();
  }

  async function handleWordFileUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    const fileName = file.name;
    const lowerName = fileName.toLowerCase();

    if (!lowerName.endsWith(".doc") && !lowerName.endsWith(".docx")) {
      alert("Please upload a Word file (.doc or .docx)");
      return;
    }

    // 第一版先不真正解析 Word 内容
    // 先把文件名记录进去，之后你要的话我再帮你接 mammoth 解析 .docx 文本
    addProjectData(projectId, {
      type: "word",
      title: file.name,
      content: `Uploaded Word file: ${file.name}`,
      fileName: file.name,
    });

    refreshProject();
    event.target.value = "";
  }

  if (!project) {
    return (
      <div className="rounded-3xl border border-neutral-200 bg-white p-8">
        <h1 className="text-2xl font-bold text-neutral-900">Project not found</h1>
        <p className="mt-2 text-sm text-neutral-600">
          This project does not exist or has been removed.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-bold text-neutral-900">{project.name}</h1>
        <p className="mt-2 text-sm text-neutral-600">
          {project.description || "No description yet."}
        </p>
        <p className="mt-4 text-sm text-neutral-500">
          Total data: {projectDataCount}
        </p>
      </div>

      {/* Drop Word File */}
      <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Upload size={20} className="text-neutral-700" />
          <h2 className="text-xl font-semibold text-neutral-900">
            Drop Word File
          </h2>
        </div>

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-neutral-300 bg-neutral-50 px-6 py-12 text-center transition hover:border-neutral-500 hover:bg-neutral-100">
          <FileText size={34} className="mb-3 text-neutral-500" />
          <span className="text-sm font-medium text-neutral-700">
            Click to upload Word file
          </span>
          <span className="mt-1 text-xs text-neutral-500">
            Supported: .doc, .docx
          </span>
          <input
            type="file"
            accept=".doc,.docx"
            onChange={handleWordFileUpload}
            className="hidden"
          />
        </label>
      </section>

      {/* Add Manually */}
      <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <PlusCircle size={20} className="text-neutral-700" />
          <h2 className="text-xl font-semibold text-neutral-900">
            Add Manually
          </h2>
        </div>

        <div className="grid gap-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-700">
              Title
            </label>
            <input
              value={manualTitle}
              onChange={(e) => setManualTitle(e.target.value)}
              placeholder="Data title"
              className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none placeholder:text-neutral-400 focus:border-neutral-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-700">
              Content
            </label>
            <textarea
              value={manualContent}
              onChange={(e) => setManualContent(e.target.value)}
              placeholder="Write your project data here..."
              rows={6}
              className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none placeholder:text-neutral-400 focus:border-neutral-500"
            />
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleManualAdd}
              className="rounded-2xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800"
            >
              Save Data
            </button>
          </div>
        </div>
      </section>

      {/* All Data */}
      <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-neutral-900">All Data</h2>

        <div className="mt-4 space-y-4">
          {project.data.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-8 text-center text-sm text-neutral-500">
              No data yet for this project.
            </div>
          ) : (
            project.data.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-neutral-900 px-2.5 py-1 text-xs font-medium text-white">
                        {item.type}
                      </span>
                      <h3 className="text-base font-semibold text-neutral-900">
                        {item.title}
                      </h3>
                    </div>

                    <p className="mt-3 whitespace-pre-wrap text-sm text-neutral-700">
                      {item.content}
                    </p>
                  </div>
                </div>

                <div className="mt-4 text-xs text-neutral-500">
                  {new Date(item.createdAt).toLocaleString()}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}