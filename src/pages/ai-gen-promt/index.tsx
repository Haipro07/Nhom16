import type { GetStaticProps } from "next";

import { AiPromptStudio } from "@/components/ai-prompt/ai-prompt-studio";
import { getStaticTranslationProps } from "@/lib/get-static-translation-props";

export default function AiGenPromtPage() {
  return <AiPromptStudio />;
}

export const getStaticProps: GetStaticProps = getStaticTranslationProps;
