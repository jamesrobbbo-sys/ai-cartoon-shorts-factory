import type { QualityResult } from "@/lib/qualityControl";

export function QualityScore({ result }: { result: QualityResult }) {
  return (
    <div className="rounded-panel border border-slate-200 bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-black text-ink">Quality Control</h2>
        <span className={`rounded-full px-3 py-1 text-sm font-black ${result.passed ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
          {result.score}/100
        </span>
      </div>
      {result.problems.length ? (
        <div className="mt-4 grid gap-2 text-sm text-slate-700">
          {result.problems.map((problem) => (
            <p key={problem}>Problem: {problem}</p>
          ))}
          {result.suggestedFixes.map((fix) => (
            <p key={fix}>Fix: {fix}</p>
          ))}
        </div>
      ) : (
        <p className="mt-4 text-sm font-bold text-green-700">Passed the V1 quality check.</p>
      )}
    </div>
  );
}
