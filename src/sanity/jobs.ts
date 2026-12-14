import type { Job } from "@/config/jobs";

import { sanityFetch } from "./client";
import { JOBS_QUERY } from "./queries";

/**
 * Open roles from Sanity, refreshed at most once a minute. If Sanity can't be
 * reached, returns no roles so /jobs still renders its general application.
 */
export async function getJobs(): Promise<Job[]> {
  try {
    const jobs: Job[] | null = await sanityFetch({ query: JOBS_QUERY, revalidate: 60 });
    return jobs ?? [];
  } catch (error) {
    console.error("Failed to load job openings from Sanity", error);
    return [];
  }
}
