import type { Metadata } from "next";
import { DashboardView } from "@/components/admin/DashboardView";

// Signed-in screens load their data in the browser after the session check:
// no shared prefetch shell to validate.
export const instant = false;

export const metadata: Metadata = { title: "Tableau de bord" };

export default function AdminDashboardPage() {
  return <DashboardView />;
}
