import tier from "../../../../tools/pro/tier.json";
import type { Group } from "../showcase/catalog";

/**
 * Which catalogue entries are Agentic DS Pro. tools/pro/tier.json is the one
 * list; the CLI, the MCP server and the licence server read it too.
 */
export const PRO_GROUPS = tier.proGroups as Group[];
/** Agentic DS Pro, by catalogue entry: its group is Pro and it isn't one of the free exceptions. */
export const isProEntry = (entry: { slug: string; group: Group }) => PRO_GROUPS.includes(entry.group) && !tier.free.includes(entry.slug);
