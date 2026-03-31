type AiSpeechQuickFillProps = {
  prompts: string[];
  quickFillTitle: string;
  onSelectPrompt: (prompt: string) => void;
};

export function AiSpeechQuickFill({
  prompts,
  quickFillTitle,
  onSelectPrompt,
}: AiSpeechQuickFillProps) {
  return (
    <div className="rounded-[2rem] border border-sky-100 bg-white p-6 shadow-[0_18px_60px_rgba(14,165,233,0.10)] backdrop-blur">
      <p className="text-sm font-semibold uppercase text-sky-500">
        {quickFillTitle}
      </p>
      <div className="mt-5 space-y-3">
        {prompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onSelectPrompt(prompt)}
            className="w-full cursor-pointer rounded-[1.5rem] border border-sky-100 bg-sky-50 px-4 py-4 text-left text-sm leading-7 text-zinc-700 transition-colors hover:bg-sky-100"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}
