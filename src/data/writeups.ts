/**
 * Writeups and research, shown in the Writeups panel and rendered as pages
 * under `/writeups/<slug>`.
 *
 * Source: one Markdown file per writeup under `content/writeups/`. These files
 * are the editable content: add or edit them by hand, or through the Sveltia
 * CMS at `/admin`. Drafts (`draft: true`, the default) are filtered out here.
 */

import { getCollection } from "astro:content";

export type Severity = "critical" | "high" | "medium" | "low" | "info";

export interface Writeup {
	/** Entry id / filename slug, used for the `/writeups/<slug>` URL. */
	slug: string;
	/** Headline. Keep it specific — the reader skims these. */
	title: string;
	/** Short summary of the finding or the idea. One or two sentences. */
	summary: string;
	/** Classes of issue or technique covered, e.g. "SQLi", "race condition". */
	tags: string[];
	/** Year, or a short date. Shown in the tile header. */
	date: string;
	/** Drives the tile fill. See `Severity`. */
	severity: Severity;
}

export async function getWriteups(): Promise<Writeup[]> {
	const entries = await getCollection("writeups", ({ data }) => !data.draft);
	return entries
		.map((entry) => ({
			slug: entry.id,
			title: entry.data.title,
			summary: entry.data.summary,
			tags: entry.data.tags,
			date: entry.data.date,
			severity: entry.data.severity as Severity,
		}))
		.sort((a, b) => (b.date || "").localeCompare(a.date || "") || a.title.localeCompare(b.title));
}
