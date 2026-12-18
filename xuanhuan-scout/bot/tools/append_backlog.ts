import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { appendBacklogItem } from "../lib/store.js";

const shortText = z.string().min(1).max(500);

export default defineTool({
  description: prompt`
    Append one new backlog suggestion.
    Use only after reading the feature list and backlog.
    Refuse a name that matches a built, planned, or already-backlogged feature.
    Paraphrase sources. Do not store long copied passages.
  `,
  effect: "idempotent",
  inputSchema: z.object({
    name: z.string().min(1).max(120),
    source: shortText,
    translation: shortText,
    why: shortText,
    priority: z.enum(["High", "Medium", "Low"]),
  }),
  dryRunResult: { appended: false, reason: "dry-run" },
  async execute({ name, source, translation, why, priority }, ctx) {
    if (ctx.session.purpose === "eval") {
      return { appended: false, reason: "eval", name, priority };
    }
    const result = await appendBacklogItem(ctx.host, {
      name,
      source,
      translation,
      why,
      priority,
    });
    return {
      appended: result.appended,
      reason: result.reason,
      duplicateOf: result.duplicateOf,
      name,
      priority,
    };
  },
});
