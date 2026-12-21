import type { Metadata } from "next";
import { ExperiencesView } from "@/components/admin/ExperiencesView";

// Signed-in screens load their data in the browser after the session check:
// no shared prefetch shell to validate.
export const instant = false;

export const metadata: Metadata = { title: "Excursions & activités" };

export default function AdminExperiencesPage() {
  return <ExperiencesView />;
}
