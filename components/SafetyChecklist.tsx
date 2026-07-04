"use client";

import { safetyItems } from "@/lib/safety";
import type { SafetyChecklist } from "@/lib/types";

export function SafetyChecklist({
  value,
  onChange
}: {
  value: SafetyChecklist;
  onChange: (next: SafetyChecklist) => void;
}) {
  return (
    <div className="grid gap-2">
      {safetyItems.map((item) => (
        <label key={item} className="flex gap-3 rounded-panel border border-slate-200 bg-white p-3 text-sm font-bold text-slate-700">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4 accent-ocean"
            checked={Boolean(value[item])}
            onChange={(event) => onChange({ ...value, [item]: event.target.checked })}
          />
          <span>{item}</span>
        </label>
      ))}
    </div>
  );
}
