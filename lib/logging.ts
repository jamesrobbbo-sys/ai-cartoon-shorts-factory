import type { LogEntry, ProjectStatus } from "./types";

export function createLogEntry(input: {
  action: string;
  projectId?: string;
  version?: number;
  statusBefore?: ProjectStatus;
  statusAfter?: ProjectStatus;
  errorDetails?: string;
}): LogEntry {
  return {
    id: `log-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    timestamp: new Date().toISOString(),
    ...input
  };
}
