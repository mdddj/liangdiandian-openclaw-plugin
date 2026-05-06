import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";

import {
  CONFIG_SCHEMA,
  getMessageProvider,
  getPluginConfig,
  shouldApply,
} from "./config.js";
import { buildSystemContext } from "./features/index.js";

export default definePluginEntry({
  id: "liangdiandian-openclaw-plugin",
  name: "梁典典的 OpenClaw 插件",
  description:
    "一个可扩展的 OpenClaw 增强插件，当前内置语音回复策略和补充提示规则，并为后续新增能力预留模块化结构。",
  configSchema: CONFIG_SCHEMA,
  register(api) {
    api.on(
      "before_prompt_build",
      async (event, ctx) => {
        const config = getPluginConfig(event);
        const provider = getMessageProvider(event, ctx);
        if (!shouldApply(provider, config.enabledProviders)) {
          return;
        }

        const systemContext = buildSystemContext(config, { provider });
        if (!systemContext) {
          return;
        }

        return {
          appendSystemContext: systemContext,
        };
      },
      { priority: 60 },
    );
  },
});
