import { defineQuery } from "next-sanity";

/** Published job openings, shaped like the site's `Job` type. Schema: sanity-schema/jobOpening.ts */
export const JOBS_QUERY = defineQuery(`
  *[_type == "jobOpening" && defined(title)] | order(department asc, title asc) {
    "id": _id,
    title,
    "dept": coalesce(department, "Other"),
    "location": coalesce(location, ""),
    "type": coalesce(employmentType, "Full-time"),
    "level": coalesce(level, ""),
    "experience": coalesce(experience, ""),
    "summary": coalesce(summary, ""),
    "responsibilities": coalesce(responsibilities, [])
  }
`);
