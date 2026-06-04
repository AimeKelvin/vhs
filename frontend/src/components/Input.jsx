import React from "react";

export default function Input({ label, error, className = "", ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm text-neutral-600">{label}</span>
      <input
        className={`w-full rounded border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-700 ${className}`}
        {...props}
      />
      {error ? <span className="mt-1 block text-xs text-red-600">{error}</span> : null}
    </label>
  );
}
