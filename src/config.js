const DEFAULT_ENABLED_PROVIDERS = ["feishu"];
const DEFAULT_VOICE_SKILL_TRIGGER = "$feishu-tts";

const VOICE_REPLY_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    enabled: {
      type: "boolean",
      default: true,
    },
    skillTrigger: {
      type: "string",
      default: DEFAULT_VOICE_SKILL_TRIGGER,
    },
    fallbackToText: {
      type: "boolean",
      default: true,
    },
  },
};

const PROMPT_RULES_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    enabled: {
      type: "boolean",
      default: true,
    },
    instructions: {
      type: "array",
      items: { type: "string" },
      default: [],
    },
  },
};

const SCRIPT_CAPABILITIES_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    enabled: {
      type: "boolean",
      default: true,
    },
    ttsScriptPath: {
      type: "string",
    },
    ttsCommandTemplate: {
      type: "string",
    },
    ttsExampleCommand: {
      type: "string",
    },
    notes: {
      type: "array",
      items: { type: "string" },
      default: [],
    },
  },
};

export const CONFIG_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    enabledProviders: {
      type: "array",
      items: { type: "string" },
      default: DEFAULT_ENABLED_PROVIDERS,
    },
    globalInstruction: {
      type: "string",
    },
    features: {
      type: "object",
      additionalProperties: false,
      properties: {
        voiceReply: VOICE_REPLY_SCHEMA,
        promptRules: PROMPT_RULES_SCHEMA,
        scriptCapabilities: SCRIPT_CAPABILITIES_SCHEMA,
      },
    },
  },
};

function normalizeString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeBoolean(value, fallback) {
  return typeof value === "boolean" ? value : fallback;
}

function normalizeSkillTrigger(value, fallback = DEFAULT_VOICE_SKILL_TRIGGER) {
  const raw = normalizeString(value);
  if (!raw) {
    return fallback;
  }
  return raw.startsWith("$") ? raw : `$${raw}`;
}

function normalizeProviders(value) {
  if (!Array.isArray(value) || value.length === 0) {
    return DEFAULT_ENABLED_PROVIDERS;
  }

  return value
    .map((item) => normalizeString(String(item ?? "")).toLowerCase())
    .filter(Boolean);
}

function normalizeInstructionList(...groups) {
  const instructions = [];
  const seen = new Set();

  for (const group of groups) {
    const values = Array.isArray(group) ? group : [group];
    for (const value of values) {
      const instruction = normalizeString(value);
      if (!instruction || seen.has(instruction)) {
        continue;
      }

      seen.add(instruction);
      instructions.push(instruction);
    }
  }

  return instructions;
}

function normalizeOptionalString(value) {
  const normalized = normalizeString(value);
  return normalized || "";
}

export function normalizeConfig(rawConfig) {
  const config = rawConfig && typeof rawConfig === "object" ? rawConfig : {};
  const features = config.features && typeof config.features === "object" ? config.features : {};
  const voiceReply =
    features.voiceReply && typeof features.voiceReply === "object" ? features.voiceReply : {};
  const promptRules =
    features.promptRules && typeof features.promptRules === "object"
      ? features.promptRules
      : {};
  const scriptCapabilities =
    features.scriptCapabilities && typeof features.scriptCapabilities === "object"
      ? features.scriptCapabilities
      : {};

  return {
    enabledProviders: normalizeProviders(config.enabledProviders),
    features: {
      voiceReply: {
        enabled: normalizeBoolean(voiceReply.enabled, true),
        skillTrigger: normalizeSkillTrigger(voiceReply.skillTrigger),
        fallbackToText: normalizeBoolean(voiceReply.fallbackToText, true),
      },
      promptRules: {
        enabled: normalizeBoolean(promptRules.enabled, true),
        instructions: normalizeInstructionList(config.globalInstruction, promptRules.instructions),
      },
      scriptCapabilities: {
        enabled: normalizeBoolean(scriptCapabilities.enabled, true),
        ttsScriptPath: normalizeOptionalString(scriptCapabilities.ttsScriptPath),
        ttsCommandTemplate: normalizeOptionalString(scriptCapabilities.ttsCommandTemplate),
        ttsExampleCommand: normalizeOptionalString(scriptCapabilities.ttsExampleCommand),
        notes: normalizeInstructionList(scriptCapabilities.notes),
      },
    },
  };
}

export function getPluginConfig(event) {
  const rawConfig = event?.context?.pluginConfig ?? event?.pluginConfig ?? event?.config ?? {};
  return normalizeConfig(rawConfig);
}

export function getMessageProvider(event, ctx) {
  const raw =
    ctx?.messageProvider ?? event?.context?.messageProvider ?? event?.messageProvider ?? "";
  const provider = normalizeString(raw).toLowerCase();
  return provider || null;
}

export function shouldApply(provider, enabledProviders) {
  if (!provider) {
    return false;
  }

  if (!Array.isArray(enabledProviders) || enabledProviders.length === 0) {
    return true;
  }

  return enabledProviders.includes(provider);
}
