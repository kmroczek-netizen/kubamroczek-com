"use client";

import { useEffect, useState } from "react";
import { CopyIcon } from "./Icons";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className={`inline-flex h-12 min-w-28 items-center justify-center gap-2 border px-4 font-mono text-sm transition-colors duration-150 ${
          copied ? "border-layout-blue text-layout-blue" : "border-ink text-ink hover:bg-ink hover:text-paper"
        }`}
        aria-label={copied ? "Email copied" : `Copy email address ${email}`}
      >
        <CopyIcon />
        {copied ? "Copied" : "Copy"}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Email address copied to clipboard" : ""}
      </span>
    </>
  );
}
