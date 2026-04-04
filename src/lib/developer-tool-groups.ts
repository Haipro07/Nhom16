import {
  AI_DEVELOPER_TOOL_SLUGS,
  type AiDeveloperToolSlug,
  getAiDeveloperInputLabel,
  getAiDeveloperOutputLabel,
} from "@/lib/ai-developer-tools";

type Translate = (key: string) => string;

export type TransformToolCard = {
  href: string;
  title: string;
  description: string;
  inputLabel: string;
  outputLabel: string;
};

export type RsaToolCard = {
  href: string;
  title: string;
  description: string;
};

export function getTransformToolCards(t: Translate): TransformToolCard[] {
  return AI_DEVELOPER_TOOL_SLUGS.filter((slug) => !slug.startsWith("rsa-")).map(
    (slug) => {
      const content = getToolContent(slug, t);

      return {
        ...content,
        href: `/tool-developer/${slug}`,
        inputLabel: getAiDeveloperInputLabel(slug),
        outputLabel: getAiDeveloperOutputLabel(slug),
      };
    }
  );
}

export function getRsaToolCards(t: Translate): RsaToolCard[] {
  return [
    {
      href: "/tool-developer/rsa-key-generator",
      title: t("aiDeveloper.optionRsaKeyGeneratorTitle"),
      description: t("aiDeveloper.optionRsaKeyGeneratorDescription"),
    },
    {
      href: "/tool-developer/rsa-sign",
      title: t("aiDeveloper.optionRsaSignTitle"),
      description: t("aiDeveloper.optionRsaSignDescription"),
    },
    {
      href: "/tool-developer/rsa-verify",
      title: t("aiDeveloper.optionRsaVerifyTitle"),
      description: t("aiDeveloper.optionRsaVerifyDescription"),
    },
    {
      href: "/tool-developer/rsa-encrypt",
      title: t("aiDeveloper.optionRsaEncryptTitle"),
      description: t("aiDeveloper.optionRsaEncryptDescription"),
    },
    {
      href: "/tool-developer/rsa-decrypt",
      title: t("aiDeveloper.optionRsaDecryptTitle"),
      description: t("aiDeveloper.optionRsaDecryptDescription"),
    },
  ];
}

function getToolContent(slug: AiDeveloperToolSlug, t: Translate) {
  switch (slug) {
    case "json-to-ts":
      return {
        title: t("aiDeveloper.optionJsonToTsTitle"),
        description: t("aiDeveloper.optionJsonToTsDescription"),
      };
    case "ts-to-default-value":
      return {
        title: t("aiDeveloper.optionTsToDefaultValueTitle"),
        description: t("aiDeveloper.optionTsToDefaultValueDescription"),
      };
    case "json-to-string":
      return {
        title: t("aiDeveloper.optionJsonToStringTitle"),
        description: t("aiDeveloper.optionJsonToStringDescription"),
      };
    case "json-to-yaml":
      return {
        title: t("aiDeveloper.optionJsonToYamlTitle"),
        description: t("aiDeveloper.optionJsonToYamlDescription"),
      };
    case "yaml-to-json":
      return {
        title: t("aiDeveloper.optionYamlToJsonTitle"),
        description: t("aiDeveloper.optionYamlToJsonDescription"),
      };
    case "format-json":
      return {
        title: t("aiDeveloper.optionFormatJsonTitle"),
        description: t("aiDeveloper.optionFormatJsonDescription"),
      };
    default:
      return {
        title: t("aiDeveloper.optionFormatJsonTitle"),
        description: t("aiDeveloper.optionFormatJsonDescription"),
      };
  }
}
