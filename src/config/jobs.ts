/**
 * An open role shown on /jobs. Roles are managed in Sanity as `jobOpening`
 * documents (schema: sanity-schema/jobOpening.ts) and fetched by `getJobs()`.
 * While there are none, the page invites a general application instead.
 */
export type Job = {
  id: string;
  title: string;
  dept: string;
  location: string;
  type: "Full-time" | "Part-time" | "Contract" | "Internship";
  level: string;
  experience: string;
  summary: string;
  responsibilities: string[];
};
