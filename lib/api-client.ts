/**
 * Browser → API calls. The API is part of this site (app/api/...), so
 * cookies stay first-party and no CORS setup is needed.
 */

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** What went wrong, for a message in the visitor's language (lib/i18n/errors.ts). */
    readonly reason?: string,
  ) {
    super(message);
  }
}

/** Turns API error bodies ({detail: "..."} or a validation list) into one readable sentence. */
export function errorMessage(body: unknown, status: number): string {
  const detail = (body as { detail?: unknown } | null)?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length) {
    const first = detail[0] as { loc?: (string | number)[]; msg?: string };
    const field = first.loc?.filter((x) => x !== "body").join(" → ");
    const msg = (first.msg ?? "Invalid value").replace(/^Value error, /, "");
    return field ? `${field.replace(/_/g, " ")}: ${msg}` : msg;
  }
  if (status === 404) return "The booking service is not available right now.";
  if (status >= 500) return "The server had a problem. Please try again.";
  return `Request failed (${status})`;
}

/** The `code` of an API error, or the name of the first invalid field. */
function errorReason(body: unknown): string | undefined {
  const { code, detail } = (body ?? {}) as { code?: string; detail?: unknown };
  const loc = Array.isArray(detail) ? (detail[0] as { loc?: (string | number)[] } | undefined)?.loc : undefined;
  return code ?? (loc && String(loc[loc.length - 1]));
}

export async function apiFetch<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  let res: Response;
  try {
    res = await fetch(path, {
      ...rest,
      headers: {
        Accept: "application/json",
        ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: json !== undefined ? JSON.stringify(json) : rest.body,
      credentials: "same-origin",
    });
  } catch {
    throw new ApiError("Network error. Check your connection and try again.", 0);
  }
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(errorMessage(body, res.status), res.status, errorReason(body));
  return body as T;
}
