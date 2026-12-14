// Public Sanity settings, safe for the browser. Secrets (read tokens, webhook
// secrets) must never go here: read them from server-only modules instead.
//
// The project ID and dataset are public, so they default to this site's project;
// set the env vars only to point a deployment at another project or dataset.

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "9mnvlk40";

export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

// Pinned on purpose: bump it by hand when adopting newer API behaviour.
export const apiVersion = "2026-12-11";
