import React from "react";

const colorClasses = {
  available: "bg-emerald-50 text-emerald-700 border-emerald-200",
  unavailable: "bg-amber-50 text-amber-700 border-amber-200",
  maintenance: "bg-slate-100 text-slate-700 border-slate-200",
  reserved: "bg-blue-50 text-blue-700 border-blue-200",
  waiting: "bg-blue-50 text-blue-700 border-blue-200",
  in_use: "bg-amber-50 text-amber-700 border-amber-200",
  in_progress: "bg-amber-50 text-amber-700 border-amber-200",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-rose-50 text-rose-700 border-rose-200"
};

function labelStatus(value) {
  return String(value || "unknown").replaceAll("_", " ");
}

export default function StatusBadge({ value }) {
  const safeValue = value || "unknown";
  const classes = colorClasses[safeValue] || "bg-neutral-100 text-neutral-700 border-neutral-200";

  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs capitalize ${classes}`}>
      {labelStatus(safeValue)}
    </span>
  );
}
