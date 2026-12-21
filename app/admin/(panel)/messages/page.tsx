import type { Metadata } from "next";
import { Suspense } from "react";
import { MessagesView } from "@/components/admin/MessagesView";
import { Spinner } from "@/components/admin/ui";

// Signed-in screens load their data in the browser after the session check:
// no shared prefetch shell to validate.
export const instant = false;

export const metadata: Metadata = { title: "Messages" };

export default function AdminMessagesPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <MessagesView />
    </Suspense>
  );
}
