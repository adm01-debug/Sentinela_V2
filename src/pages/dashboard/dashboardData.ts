import { SEVERITY_CLASS, SEVERITY_LABEL } from "@/lib/severity";

export type Period = "day" | "week" | "month";

export const severityStyles: Record<string, string> = SEVERITY_CLASS;
export const severityLabels: Record<string, string> = SEVERITY_LABEL;
