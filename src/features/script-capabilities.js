export const scriptCapabilitiesFeature = {
  id: "scriptCapabilities",
  buildSystemContext({ config }) {
    const featureConfig = config.features.scriptCapabilities;
    if (!featureConfig.enabled) {
      return null;
    }

    const lines = ["功能模块「本地脚本能力」："];
    let hasContent = false;

    if (featureConfig.ttsScriptPath) {
      hasContent = true;
      lines.push(`- 当前环境提供了一个可用的文本转语音脚本路径：${featureConfig.ttsScriptPath}`);
      lines.push("- 当你需要把最终文本回复转换成语音时，可以优先考虑使用这个脚本。");
    }

    if (featureConfig.ttsCommandTemplate) {
      hasContent = true;
      lines.push(`- 可参考的 TTS 命令模板：${featureConfig.ttsCommandTemplate}`);
      lines.push("- 将其中的占位内容替换为本轮真实文本和目标接收参数后再执行。");
    }

    if (featureConfig.ttsExampleCommand) {
      hasContent = true;
      lines.push(`- 现成示例命令：${featureConfig.ttsExampleCommand}`);
      lines.push("- 这是示例，不要原样复用其中的文案，应该替换成当前用户这轮真正要发送的内容。");
    }

    for (const note of featureConfig.notes) {
      hasContent = true;
      lines.push(`- ${note}`);
    }

    if (!hasContent) {
      return null;
    }

    lines.push("- 如果脚本执行失败，请简要说明原因，并按既定策略决定是否回退为纯文本回复。");

    return lines.join("\n");
  },
};
