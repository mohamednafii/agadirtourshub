import { adminRoute, body, idParam, noContent, ok, type IdCtx } from "@/lib/server/http";
import { deleteBooking, getBooking, updateBooking } from "@/lib/server/inbox";
import { bookingStatusChanged } from "@/lib/server/notify";
import { bookingUpdateIn } from "@/lib/server/schemas";

export const GET = adminRoute<IdCtx>(async (_req, ctx) => ok(await getBooking(await idParam(ctx))));

export const PATCH = adminRoute<IdCtx>(async (req, ctx) => {
  const data = await body(req, bookingUpdateIn);
  const { booking, statusChanged } = await updateBooking(await idParam(ctx), data);
  if (data.notify_customer && statusChanged) bookingStatusChanged(booking);
  return ok(booking);
});

export const DELETE = adminRoute<IdCtx>(async (_req, ctx) => {
  await deleteBooking(await idParam(ctx));
  return noContent();
});
