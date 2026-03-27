export function normalizePromptLabel(value: string) {
  return value
    .replace(/\bPromt\b/g, "Prompt")
    .replace(/\bpromt\b/g, "prompt");
}

