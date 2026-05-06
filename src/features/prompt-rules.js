export const promptRulesFeature = {
  id: "promptRules",
  buildSystemContext({ config }) {
    const featureConfig = config.features.promptRules;
    if (!featureConfig.enabled || featureConfig.instructions.length === 0) {
      return null;
    }

    const lines = ["功能模块「补充提示规则」："];
    for (const instruction of featureConfig.instructions) {
      lines.push(`- ${instruction}`);
    }

    return lines.join("\n");
  },
};
