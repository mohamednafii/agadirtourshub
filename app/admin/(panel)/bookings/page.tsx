import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingsView } from "@/components/admin/BookingsView";
import { Spinner } from "@/components/admin/ui";

// Signed-in screens load their data in the browser after the session check:
// no shared prefetch shell to validate.
export const instant = false;

export const metadata: Metadata = { title: "Réservations" };

export default function AdminBookingsPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <BookingsView />
    </Suspense>
  );
}
