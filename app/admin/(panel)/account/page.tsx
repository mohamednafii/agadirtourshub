import type { Metadata } from "next";
import { AccountView } from "@/components/admin/AccountView";

// Signed-in screens load their data in the browser after the session check:
// no shared prefetch shell to validate.
export const instant = false;

export const metadata: Metadata = { title: "Mon compte" };

export default function AdminAccountPage() {
  return <AccountView />;
}
