/**
 * Certifications, sourced from `content/certs.json` so they can be edited
 * through the Sveltia CMS instead of being hard-coded in the component.
 *
 * Returns an empty list when the file is missing or malformed, so a fresh
 * clone still builds.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { projectRoot } from "../lib/content";

export interface Cert {
	name: string;
	status: string;
	verify?: string;
}

function coerce(value: unknown): Cert | null {
	if (typeof value !== "object" || value === null) return null;
	const raw = value as Record<string, unknown>;
	if (typeof raw.name !== "string" || !raw.name) return null;
	return {
		name: raw.name,
		status: typeof raw.status === "string" ? raw.status : "",
		...(typeof raw.verify === "string" && raw.verify ? { verify: raw.verify } : {}),
	};
}

const FILE = join(projectRoot(), "content", "certs.json");

function load(): Cert[] {
	if (!existsSync(FILE)) return [];
	try {
		const parsed: unknown = JSON.parse(readFileSync(FILE, "utf8"));
		if (!Array.isArray(parsed)) return [];
		return parsed.map(coerce).filter((c): c is Cert => c !== null);
	} catch {
		return [];
	}
}

export const certs: Cert[] = load();
