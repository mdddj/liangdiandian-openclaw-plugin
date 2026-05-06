import { promptRulesFeature } from "./prompt-rules.js";
import { scriptCapabilitiesFeature } from "./script-capabilities.js";
import { voiceReplyFeature } from "./voice-reply.js";

const SYSTEM_CONTEXT_FEATURES = [
  scriptCapabilitiesFeature,
  voiceReplyFeature,
  promptRulesFeature,
];

export function buildSystemContext(config, context) {
  const sections = [];

  for (const feature of SYSTEM_CONTEXT_FEATURES) {
    const section = feature.buildSystemContext({ config, ...context });
    if (typeof section === "string" && section.trim()) {
      sections.push(section.trim());
    }
  }

  return sections.join("\n\n");
}
