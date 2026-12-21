import type { Metadata } from "next";
import { TransfersView } from "@/components/admin/TransfersView";

// Signed-in screens load their data in the browser after the session check:
// no shared prefetch shell to validate.
export const instant = false;

export const metadata: Metadata = { title: "Transferts" };

export default function AdminTransfersPage() {
  return <TransfersView />;
}
