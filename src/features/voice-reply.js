export const voiceReplyFeature = {
  id: "voiceReply",
  buildSystemContext({ config, provider }) {
    const featureConfig = config.features.voiceReply;
    if (!featureConfig.enabled) {
      return null;
    }
    const scriptFeatureConfig = config.features.scriptCapabilities;

    const lines = [
      `功能模块「语音回复」适用于消息渠道 "${provider}"：`,
      `本轮请使用已安装的技能触发词 ${featureConfig.skillTrigger} 向用户交付回复。`,
      "将你原本要发送给用户的最终文本内容，作为需要播报的语音内容。",
      "保持播报内容简洁、自然，并适合语音播放。",
      "在正常的实时用户回复中，不要询问本地环境是否就绪。",
      "除非技能明确报告运行时错误或凭证失败，否则默认语音回复工作流本就应当可用。",
    ];

    if (
      scriptFeatureConfig.enabled &&
      (scriptFeatureConfig.ttsScriptPath ||
        scriptFeatureConfig.ttsCommandTemplate ||
        scriptFeatureConfig.ttsExampleCommand)
    ) {
      lines.push("当前环境还额外提供了本地 TTS 脚本能力；如果适合本轮任务，可优先使用该脚本来完成文本转语音与发送。");
    }

    if (featureConfig.fallbackToText) {
      lines.push(
        "如果语音工作流因凭证缺失、渠道限制或运行时错误而失败，请发送一条简短的纯文本兜底回复，并顺带说明音频发送失败。"
      );
    } else {
      lines.push(
        "如果语音工作流失败，请简要说明失败原因，不要无提示地回退为普通文本回复。"
      );
    }

    return lines.join("\n");
  },
};
