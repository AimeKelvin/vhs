import React from "react";

export default function EmptyState({ title, message }) {
  return (
    <div className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center">
      <h2 className="text-lg text-neutral-900">{title}</h2>
      <p className="mt-2 text-sm text-neutral-500">{message}</p>
    </div>
  );
}
