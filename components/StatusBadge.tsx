import type { ProjectStatus, SafetyStatus } from "@/lib/types";

const statusColor: Record<ProjectStatus, string> = {
  Idea: "bg-slate-100 text-slate-700",
  Researching: "bg-cyan-100 text-cyan-800",
  "Script Ready": "bg-blue-100 text-blue-800",
  "Prompts Ready": "bg-indigo-100 text-indigo-800",
  "Assets Needed": "bg-amber-100 text-amber-800",
  "Assets Generated": "bg-lime-100 text-lime-800",
  "Video Rendered": "bg-emerald-100 text-emerald-800",
  "Needs Review": "bg-orange-100 text-orange-800",
  Rejected: "bg-red-100 text-red-800",
  Revising: "bg-purple-100 text-purple-800",
  Approved: "bg-green-100 text-green-800",
  Posting: "bg-sky-100 text-sky-800",
  Posted: "bg-teal-100 text-teal-800",
  Failed: "bg-rose-100 text-rose-800"
};

const safetyColor: Record<SafetyStatus, string> = {
  "Not Checked": "bg-slate-100 text-slate-700",
  Blocked: "bg-red-100 text-red-800",
  Passed: "bg-green-100 text-green-800"
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return <span className={`rounded-full px-3 py-1 text-xs font-black ${statusColor[status]}`}>{status}</span>;
}

export function SafetyBadge({ status }: { status: SafetyStatus }) {
  return <span className={`rounded-full px-3 py-1 text-xs font-black ${safetyColor[status]}`}>Safety: {status}</span>;
}
