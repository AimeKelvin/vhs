import React from "react";

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-100 p-5">
      <section className="w-full max-w-xl rounded-lg border border-neutral-200 bg-white p-6">
        <div className="mb-6">
          <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded bg-neutral-900 text-white">
            V
          </div>
          <h1 className="text-2xl text-neutral-900">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-neutral-500">{subtitle}</p>
        </div>
        {children}
      </section>
    </main>
  );
}
