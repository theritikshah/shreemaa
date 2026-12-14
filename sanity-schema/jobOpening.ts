/**
 * Sanity schema for the open roles on /jobs.
 *
 * This file belongs to the standalone Studio, not to this Next.js app: copy it
 * into the Studio's `schemaTypes/` folder, add `jobOpening` to the exported
 * `schemaTypes` array, then run `npx sanity schemas deploy` from the Studio.
 * The app's `JOBS_QUERY` (src/sanity/queries.ts) reads these field names.
 *
 * To close a role, unpublish or delete it; the site only lists published roles.
 */
import { defineArrayMember, defineField, defineType } from "sanity";

export const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Internship"] as const;

export const jobOpening = defineType({
  name: "jobOpening",
  title: "Job opening",
  type: "document",
  fields: [
    defineField({
      name: "title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "department",
      type: "string",
      description: "Roles are grouped and filtered by this on the site, so spell it the same way each time.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "location",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "employmentType",
      type: "string",
      options: { list: [...EMPLOYMENT_TYPES], layout: "radio" },
      initialValue: "Full-time",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "level",
      type: "string",
      description: "For example: Entry, Mid, Senior, Lead.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "experience",
      type: "string",
      description: "For example: 2–4 years.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "summary",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "responsibilities",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  orderings: [
    {
      title: "Department",
      name: "departmentAsc",
      by: [
        { field: "department", direction: "asc" },
        { field: "title", direction: "asc" },
      ],
    },
  ],
  preview: {
    select: { title: "title", department: "department", location: "location" },
    prepare: ({ title, department, location }) => ({
      title,
      subtitle: [department, location].filter(Boolean).join(" · "),
    }),
  },
});
