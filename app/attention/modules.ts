export type AttentionIconKey = "filter" | "zap" | "gauge" | "compass";

export const attentionModules = {
  "clear-noise": {
    title: "清除干扰",
    description: "减少残留、杂讯、错频输入",
    placeholder: "今天有什么干扰了你？哪些输入让你分心？",
    iconKey: "filter" as AttentionIconKey,
  },
  "reduce-friction": {
    title: "降低摩擦",
    description: "减少决策，建立仪式与习惯",
    placeholder: "今天哪里卡住了？有哪些步骤让你觉得麻烦？",
    iconKey: "zap" as AttentionIconKey,
  },
  "match-energy": {
    title: "做好匹配",
    description: "让任务难度与能量状态匹配",
    placeholder: "今天的任务和你的能量状态匹配吗？哪里不匹配？",
    iconKey: "gauge" as AttentionIconKey,
  },
  "align-self": {
    title: "协调内在",
    description: "统一身份、本我与长期目标",
    placeholder: "你今天的选择，和你想成为的人一致吗？",
    iconKey: "compass" as AttentionIconKey,
  },
} as const;

export type AttentionModuleKey = keyof typeof attentionModules;