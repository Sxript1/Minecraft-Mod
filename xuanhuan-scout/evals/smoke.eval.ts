import { defineEval, includes } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  description: "A feature-list question reads the stored list and does not invent built work.",
  async test(t) {
    await t.send("What features are already built in the xuan mod? Use the feature list.");
    t.succeeded();
    t.calledTool("read_feature_list");
    t.check(t.reply, includes(/Book of Understanding|body attachment|consume rules/i));
  },
});
