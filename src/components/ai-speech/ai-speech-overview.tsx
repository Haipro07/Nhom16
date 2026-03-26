type AiSpeechOverviewProps = {
  description: string;
  inputDescription: string;
  inputTitle: string;
  optionsDescription: string;
  optionsTitle: string;
  resultDescription: string;
  resultTitle: string;
  title: string;
  toolBadge: string;
};

export function AiSpeechOverview({
  description,
  inputDescription,
  inputTitle,
  optionsDescription,
  optionsTitle,
  resultDescription,
  resultTitle,
  title,
  toolBadge,
}: AiSpeechOverviewProps) {
  return (
    <div className="space-y-6">
      <div className="inline-flex items-center gap-3 rounded-full border border-sky-200 bg-white px-4 py-2 text-sm font-medium text-sky-700 shadow-sm backdrop-blur">
        <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
        {toolBadge}
      </div>

      <div className="space-y-4">
        <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-zinc-950 sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        <p className="max-w-2xl text-base leading-8 text-zinc-600 sm:text-lg">
          {description}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-[1.75rem] border border-sky-100 bg-white p-5 shadow-sm backdrop-blur">
          <p className="text-2xl font-semibold text-zinc-950">{inputTitle}</p>
          <p className="mt-2 text-sm leading-7 text-zinc-500">
            {inputDescription}
          </p>
        </div>
        <div className="rounded-[1.75rem] border border-sky-100 bg-white p-5 shadow-sm backdrop-blur">
          <p className="text-2xl font-semibold text-zinc-950">{optionsTitle}</p>
          <p className="mt-2 text-sm leading-7 text-zinc-500">
            {optionsDescription}
          </p>
        </div>
        <div className="rounded-[1.75rem] border border-sky-100 bg-white p-5 shadow-sm backdrop-blur">
          <p className="text-2xl font-semibold text-zinc-950">{resultTitle}</p>
          <p className="mt-2 text-sm leading-7 text-zinc-500">
            {resultDescription}
          </p>
        </div>
      </div>
    </div>
  );
}
