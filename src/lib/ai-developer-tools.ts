export const AI_DEVELOPER_TOOL_SLUGS = [
  "json-to-ts",
  "ts-to-default-value",
  "json-to-default-value",
  "json-to-yaml",
  "yaml-to-json",
  "format-json",
  "rsa-key-generator",
  "rsa-sign",
  "rsa-verify",
  "rsa-encrypt",
  "rsa-decrypt",
] as const;

export type AiDeveloperToolSlug = (typeof AI_DEVELOPER_TOOL_SLUGS)[number];

export function isAiDeveloperToolSlug(
  value: string
): value is AiDeveloperToolSlug {
  return AI_DEVELOPER_TOOL_SLUGS.includes(value as AiDeveloperToolSlug);
}

export function getAiDeveloperInputLabel(slug: AiDeveloperToolSlug) {
  if (slug.startsWith("rsa-")) {
    return "RSA";
  }

  if (slug === "yaml-to-json") {
    return "YAML";
  }

  if (slug === "ts-to-default-value") {
    return "TypeScript";
  }

  return "JSON";
}

export function getAiDeveloperOutputLabel(slug: AiDeveloperToolSlug) {
  switch (slug) {
    case "rsa-key-generator":
      return "PEM";
    case "rsa-sign":
    case "rsa-encrypt":
    case "rsa-decrypt":
      return "Output";
    case "rsa-verify":
      return "Verification";
    case "json-to-ts":
      return "TypeScript";
    case "ts-to-default-value":
      return "Default Value";
    case "json-to-default-value":
      return "Default Value";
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

  if (slug === "ts-to-default-value") {
    return `interface ProjectConfig {
  project: string;
  active: boolean;
  retries: number;
  tags: string[];
  owner: {
    name: string;
    email?: string;
  };
  stats?: {
    dailyUsers: number;
    conversionRate: number;
  };
}`;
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
