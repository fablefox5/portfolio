"use client";

import { Check, Copy, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { buttonClass } from "./button-styles";
import { Icon } from "./Icon";

/** The email address, a Copy button with a polite "copied" announcement, and a mailto link. */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="grid max-w-[520px] gap-4">
      <div
        id="email"
        className="rounded-md border border-line bg-surface px-4 py-3 font-mono text-ui wrap-anywhere text-ink"
      >
        {email}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={copy}
          aria-describedby="email"
          className={buttonClass(
            "primary",
            copied ? "bg-success-soft text-success hover:bg-success-soft hover:text-success" : "",
          )}
        >
          {copied ? (
            <Icon icon={Check} className="animate-[pop_var(--duration-base)_var(--ease-out)]" />
          ) : (
            <Icon icon={Copy} />
          )}
          <span>{copied ? "Copied" : "Copy email"}</span>
        </button>
        <a href={`mailto:${email}`} className={buttonClass("secondary")}>
          <Icon icon={Mail} />
          Email me
        </a>
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {copied ? "Email address copied to clipboard" : ""}
      </p>
    </div>
  );
}
