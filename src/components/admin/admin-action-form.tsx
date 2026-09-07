"use client";

import { useState, useTransition } from "react";
import type { ActionResult } from "@/app/admin/(protected)/actions";
import { Button } from "@/components/ui";

export function AdminActionForm({
  action,
  children,
  className = "",
  submitLabel = "Save",
  pendingLabel = "Saving…",
}: {
  action: (formData: FormData) => Promise<ActionResult>;
  children: React.ReactNode;
  className?: string;
  submitLabel?: string;
  pendingLabel?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);

  return (
    <form
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(async () => {
          const next = await action(formData);
          setResult(next);
        });
      }}
    >
      {children}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? pendingLabel : submitLabel}
        </Button>
        {result?.ok ? (
          <p className="text-sm text-[var(--color-accent)]">{result.message}</p>
        ) : null}
        {result && !result.ok ? (
          <p className="text-sm text-red-600">{result.error}</p>
        ) : null}
      </div>
    </form>
  );
}
