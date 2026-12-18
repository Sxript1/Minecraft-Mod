import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { writeFeatureList } from "../lib/store.js";

export default defineTool({
  description: prompt`
    Replace the stored feature list with an updated list the user pasted.
    Save the paste as given. Do not invent features as built.
  `,
  effect: "write",
  inputSchema: z.object({
    markdown: z.string().min(1).max(20_000),
  }),
  dryRunResult: { saved: false, reason: "dry-run" },
  async execute({ markdown }, ctx) {
    if (ctx.session.purpose === "eval") {
      return { saved: false, reason: "eval" };
    }
    await writeFeatureList(ctx.host, markdown);
    return { saved: true, path: "data/feature-list.md" };
  },
});
