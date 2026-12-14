// Public Sanity settings, safe for the browser. Secrets (read tokens, webhook
// secrets) must never go here: read them from server-only modules instead.

export const projectId = assertValue(
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  "Missing environment variable: NEXT_PUBLIC_SANITY_PROJECT_ID",
);

export const dataset = assertValue(
  process.env.NEXT_PUBLIC_SANITY_DATASET,
  "Missing environment variable: NEXT_PUBLIC_SANITY_DATASET",
);

// Pinned on purpose: bump it by hand when adopting newer API behaviour.
export const apiVersion = "2026-12-11";

function assertValue<T>(value: T | undefined, message: string): T {
  if (value === undefined || value === "") throw new Error(message);
  return value;
}
