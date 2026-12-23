"use client";

/**
 * Runs in the page before the first paint, on a full page load only. Browsers ignore a script
 * added later by React, and React warns about it: there it becomes plain text
 * (node_modules/next/dist/docs/app/guides/preventing-flash-before-hydration.md).
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
