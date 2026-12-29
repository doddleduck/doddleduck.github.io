import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/*
	Writeups live as Markdown files under `content/writeups/`, created through
	the Sveltia CMS at `/admin` or edited by hand. `draft` defaults to true so
	an unfinished entry never goes public until the box is unticked.
*/
const writeups = defineCollection({
	loader: glob({ pattern: "*.md", base: "./content/writeups" }),
	schema: z.object({
		title: z.string(),
		date: z.string().default(""),
		summary: z.string().default(""),
		tags: z.array(z.string()).default([]),
		severity: z.enum(["critical", "high", "medium", "low", "info"]).catch("info").default("info"),
		draft: z.boolean().default(true),
	}),
});

export const collections = { writeups };
