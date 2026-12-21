import type { Metadata } from "next";
import { Suspense } from "react";
import { ExperienceEditor } from "@/components/admin/ExperienceEditor";
import { Spinner } from "@/components/admin/ui";

// Signed-in screens load their data in the browser after the session check:
// no shared prefetch shell to validate.
export const instant = false;

export const metadata: Metadata = { title: "Modifier" };

export default function AdminExperienceEditPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <ExperienceEditor />
    </Suspense>
  );
}
