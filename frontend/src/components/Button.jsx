import React from "react";

export default function Button({ children, type = "button", variant = "primary", className = "", ...props }) {
  const variants = {
    primary: "bg-neutral-900 text-white hover:bg-neutral-700",
    secondary: "border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-100",
    danger: "bg-red-600 text-white hover:bg-red-700"
  };

  return (
    <button
      type={type}
      className={`rounded px-4 py-2 text-sm transition ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
