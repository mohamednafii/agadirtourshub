/** Runs once when the server starts (not during the build). */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NEXT_PHASE === "phase-production-build") return;
  const { updateContent } = await import("@/lib/server/content-updates");
  // Not awaited: the website answers right away, with or without its database.
  void updateContent();
}
