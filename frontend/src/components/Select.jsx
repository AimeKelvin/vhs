import React from "react";

export default function Select({ label, children, className = "", ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm text-neutral-600">{label}</span>
      <select
        className={`w-full rounded border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-700 ${className}`}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}
