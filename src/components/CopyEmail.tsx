"use client";

import { useState } from "react";

/** "Copy email" button; the label flips to a confirmation that screen readers announce. */
export function CopyEmail({ email, label, done, className }: { email: string; label: string; done: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        await navigator.clipboard.writeText(email);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
    >
      <span aria-live="polite">{copied ? done : label}</span>
    </button>
  );
}
