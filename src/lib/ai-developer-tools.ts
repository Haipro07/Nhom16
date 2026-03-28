export const AI_DEVELOPER_TOOL_SLUGS = [
  "json-to-ts",
  "json-to-yaml",
  "yaml-to-json",
  "format-json",
] as const;

export type AiDeveloperToolSlug = (typeof AI_DEVELOPER_TOOL_SLUGS)[number];

export function isAiDeveloperToolSlug(
  value: string
): value is AiDeveloperToolSlug {
  return AI_DEVELOPER_TOOL_SLUGS.includes(value as AiDeveloperToolSlug);
}

export function getAiDeveloperInputLabel(slug: AiDeveloperToolSlug) {
  if (slug === "yaml-to-json") {
    return "YAML";
  }

  return "JSON";
}

export function getAiDeveloperOutputLabel(slug: AiDeveloperToolSlug) {
  switch (slug) {
    case "json-to-ts":
      return "TypeScript";
    case "json-to-yaml":
      return "YAML";
    case "yaml-to-json":
      return "JSON";
    case "format-json":
      return "JSON";
    default:
      return "JSON";
  }
}

export function getAiDeveloperDefaultInput(slug: AiDeveloperToolSlug) {
  if (slug === "yaml-to-json") {
    return `project: ai-agent-app
team:
  name: XUXU
  active: true
features:
  - speech
  - prompt
  - remove-bg
  - developer
stats:
  dailyUsers: 1280
  conversionRate: 0.14
`;
  }

  return `{
  "project": "ai-agent-app",
  "team": {
    "name": "XUXU",
    "active": true
  },
  "features": ["speech", "prompt", "remove-bg", "developer"],
  "stats": {
    "dailyUsers": 1280,
    "conversionRate": 0.14
  }
}`;
}
