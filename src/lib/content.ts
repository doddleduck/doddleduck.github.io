/**
 * Shared helpers for reading content files at build time.
 *
 * Astro components and data modules run in Node during the build, so `node:fs`
 * is available. Centralising `projectRoot` here keeps every reader consistent:
 * Vite relocates modules into `dist/.prerender/chunks/`, so `import.meta.url`
 * cannot be trusted to locate a sibling file — walking up to `package.json`
 * from `process.cwd()` is the reliable anchor.
 */
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";

export function projectRoot(): string {
	let dir = process.cwd();
	for (;;) {
		if (existsSync(join(dir, "package.json"))) return dir;
		const parent = dirname(dir);
		if (parent === dir) return process.cwd();
		dir = parent;
	}
}

export { existsSync, join };
